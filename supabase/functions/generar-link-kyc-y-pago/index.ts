import { corsHeaders, getServiceSupabase, jsonResponse } from '../_shared/supabase-client.ts';

interface LinkRequest {
  reclamo_id: string;
  forzar_kyc?: boolean;
  provider_kyc?: 'truora' | 'zapsign';
  provider_pago?: 'wompi' | 'bold';
}

async function crearLinkWompi(reclamoId: string, montoCop: number, email?: string | null): Promise<{
  url: string;
  tx_id: string;
}> {
  const wompiPrivateKey = Deno.env.get('WOMPI_PRIVATE_KEY');
  const redirectUrl = Deno.env.get('WOMPI_REDIRECT_URL') ?? 'https://aerocompensa.co/gracias-pago';
  const reference = `AC-${reclamoId.slice(0, 8)}-${Date.now()}`;

  if (wompiPrivateKey) {
    try {
      const resp = await fetch('https://production.wompi.co/v1/payment_links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${wompiPrivateKey}`,
        },
        body: JSON.stringify({
          name: `Gestión Legal AeroCompensa (${reference})`,
          description: 'Radicación formal de reclamación aérea ante aerolínea y SIC',
          single_use: true,
          collect_shipping: false,
          currency: 'COP',
          amount_in_cents: Math.round(montoCop * 100),
          redirect_url: `${redirectUrl}?reclamo_id=${reclamoId}`,
          customer_data: email ? { email } : undefined,
        }),
      });
      if (resp.ok) {
        const json = await resp.json();
        const linkId = json?.data?.id ?? reference;
        return {
          url: `https://checkout.wompi.co/l/${linkId}`,
          tx_id: linkId,
        };
      }
    } catch {
      // Fallback sandbox link
    }
  }

  return {
    url: `https://checkout.wompi.co/l/sandbox-${reference}`,
    tx_id: reference,
  };
}

async function crearLinkKyc(
  reclamoId: string,
  nombre: string,
  email: string | null,
  whatsapp: string,
  provider: 'truora' | 'zapsign',
): Promise<string> {
  if (provider === 'truora') {
    const truoraKey = Deno.env.get('TRUORA_API_KEY');
    const flowId = Deno.env.get('TRUORA_FLOW_ID');
    if (truoraKey && flowId) {
      try {
        const resp = await fetch('https://api.validations.truora.com/v1/processes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Truora-API-Key': truoraKey,
          },
          body: new URLSearchParams({
            flow_id: flowId,
            user_authorized: 'true',
            account_id: reclamoId,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data?.validation_url) return data.validation_url;
        }
      } catch {
        // Fallback URL
      }
    }
    return `https://identity.truora.com/flow/${reclamoId}?phone=${encodeURIComponent(whatsapp)}`;
  }

  const zapSignToken = Deno.env.get('ZAPSIGN_API_TOKEN');
  const templateId = Deno.env.get('ZAPSIGN_MANDATO_TEMPLATE_ID');
  if (zapSignToken && templateId) {
    try {
      const resp = await fetch('https://api.zapsign.com.br/api/v1/models/create-doc/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${zapSignToken}`,
        },
        body: JSON.stringify({
          template_id: templateId,
          signer_name: nombre,
          signer_email: email ?? undefined,
          external_id: reclamoId,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const signUrl = data?.signers?.[0]?.sign_url;
        if (signUrl) return signUrl;
      }
    } catch {
      // Fallback URL
    }
  }

  return `https://app.zapsign.co/mandato/${reclamoId}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido' }, 405);
  }

  try {
    const body: LinkRequest = await req.json();
    if (!body?.reclamo_id) {
      return jsonResponse({ error: 'reclamo_id es obligatorio.' }, 400);
    }

    const supabase = getServiceSupabase();
    const { data: reclamo, error } = await supabase
      .from('reclamos')
      .select('*, clientes(nombre_completo, email, whatsapp)')
      .eq('id', body.reclamo_id)
      .single();

    if (error || !reclamo) {
      return jsonResponse({ error: 'Reclamo no encontrado.' }, 404);
    }

    if (!reclamo.elegible) {
      return jsonResponse({ error: 'El reclamo no es elegible para radicación.' }, 400);
    }

    const cliente = reclamo.clientes as { nombre_completo: string; email: string | null; whatsapp: string };
    const requierePagoPrevio =
      reclamo.modelo_cobro === 'pago_fijo' &&
      reclamo.pago_fijo_estado !== 'pagado' &&
      !body.forzar_kyc;

    if (requierePagoPrevio) {
      const monto = Number(reclamo.pago_fijo_monto) || 69_000;
      const wompi = await crearLinkWompi(reclamo.id, monto, cliente?.email);

      await supabase
        .from('reclamos')
        .update({
          wompi_tx_id: wompi.tx_id,
          wompi_checkout_url: wompi.url,
          pago_fijo_estado: 'pendiente',
          estado: 'pendiente_pago',
        })
        .eq('id', reclamo.id);

      return jsonResponse({
        reclamo_id: reclamo.id,
        tipo_link: 'pago_fijo',
        provider: body.provider_pago ?? 'wompi',
        monto_cop: monto,
        checkout_url: wompi.url,
        wompi_tx_id: wompi.tx_id,
      });
    }

    const kycProvider = body.provider_kyc ?? 'truora';
    const kycUrl = await crearLinkKyc(
      reclamo.id,
      cliente?.nombre_completo ?? 'Pasajero',
      cliente?.email ?? null,
      cliente?.whatsapp ?? '',
      kycProvider,
    );

    await supabase
      .from('reclamos')
      .update({
        kyc_url: kycUrl,
        kyc_provider: kycProvider,
        estado: 'pendiente_kyc',
      })
      .eq('id', reclamo.id);

    return jsonResponse({
      reclamo_id: reclamo.id,
      tipo_link: 'kyc_mandato',
      provider: kycProvider,
      kyc_url: kycUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error generando enlace';
    return jsonResponse({ error: message }, 500);
  }
});
