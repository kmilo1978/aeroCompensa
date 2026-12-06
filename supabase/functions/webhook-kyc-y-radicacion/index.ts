import { corsHeaders, getServiceSupabase, jsonResponse } from '../_shared/supabase-client.ts';

interface WebhookPayload {
  source: 'wompi' | 'truora' | 'zapsign';
  reclamo_id?: string;
  wompi_tx_id?: string;
  status?: string;
  kyc_ip?: string;
  data?: {
    transaction?: {
      id?: string;
      reference?: string;
      status?: string;
    };
    external_id?: string;
    account_id?: string;
  };
}

function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let added = 0;
  while (added < businessDays) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) added++;
  }
  return result;
}

function renderCartaHtml(reclamo: Record<string, unknown>, cliente: Record<string, unknown>): string {
  const ley = String(reclamo.ley_aplicable ?? 'RAC3');
  const titulo =
    ley === 'EU261' || ley === 'UK261'
      ? `Reclamación Formal ${ley} - Reglamento (CE) 261/2004`
      : ley === 'MONTREAL_1999'
        ? 'Reclamación Formal de Equipaje - Convenio de Montreal 1999'
        : 'Derecho de Petición / PQR - RAC 3.10 y Ley 1480 de 2011';

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>${titulo}</title></head>
<body style="font-family: Arial, sans-serif; color: #1E293B; line-height: 1.6;">
  <h2>${titulo}</h2>
  <p><strong>Referencia PNR:</strong> ${reclamo.pnr}</p>
  <p><strong>Aerolínea:</strong> ${reclamo.aerolinea_nombre ?? reclamo.aerolinea_iata}</p>
  <p><strong>Pasajero Titular:</strong> ${cliente.nombre_completo} (${cliente.tipo_documento ?? 'ID'} ${cliente.numero_documento ?? ''})</p>
  <p><strong>Tipo de Incidente:</strong> ${reclamo.tipo_incidente}</p>
  <p><strong>Compensación Solicitada:</strong> ${reclamo.monto_estimado} ${reclamo.moneda}</p>
  <p><strong>Fecha del Incidente:</strong> ${reclamo.fecha_incidente}</p>
  <hr />
  <p>Radicado por AeroCompensa Colombia en representación del pasajero titular mediante mandato KYC verificado.</p>
</body>
</html>`;
}

async function enviarCartaPorResend(
  toEmail: string,
  subject: string,
  html: string,
): Promise<{ sent: boolean; provider_id?: string }> {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') ?? 'radicaciones@aerocompensa.co';
  if (!resendKey) return { sent: false };

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        html,
      }),
    });
    if (resp.ok) {
      const json = await resp.json();
      return { sent: true, provider_id: json?.id };
    }
  } catch {
    // No bloquea la actualización del estado
  }
  return { sent: false };
}

async function actualizarEtapaGhl(opportunityId: string | null, stageId: string): Promise<void> {
  const ghlKey = Deno.env.get('GHL_API_KEY');
  if (!ghlKey || !opportunityId) return;

  try {
    await fetch(`https://services.leadconnectorhq.com/opportunities/${opportunityId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ghlKey}`,
        Version: '2021-07-28',
      },
      body: JSON.stringify({ pipelineStageId: stageId }),
    });
  } catch {
    // Log silencioso
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido' }, 405);
  }

  try {
    const payload: WebhookPayload = await req.json();
    const supabase = getServiceSupabase();

    // Resolver reclamo_id según el origen del webhook
    let reclamoId =
      payload.reclamo_id ??
      payload.data?.external_id ??
      payload.data?.account_id ??
      null;

    if (!reclamoId && payload.source === 'wompi') {
      const txId = payload.wompi_tx_id ?? payload.data?.transaction?.id;
      if (txId) {
        const { data: byTx } = await supabase
          .from('reclamos')
          .select('id')
          .eq('wompi_tx_id', txId)
          .single();
        reclamoId = byTx?.id ?? null;
      }
    }

    if (!reclamoId) {
      return jsonResponse({ error: 'No se pudo identificar el reclamo_id en el webhook.' }, 400);
    }

    const { data: reclamo, error: recErr } = await supabase
      .from('reclamos')
      .select('*, clientes(*)')
      .eq('id', reclamoId)
      .single();

    if (recErr || !reclamo) {
      return jsonResponse({ error: 'Reclamo no encontrado.' }, 404);
    }

    // Caso 1: Webhook de pago Wompi aprobado
    if (payload.source === 'wompi') {
      const txStatus = (payload.status ?? payload.data?.transaction?.status ?? 'APPROVED').toUpperCase();
      const pagado = txStatus === 'APPROVED';

      await supabase
        .from('reclamos')
        .update({
          pago_fijo_estado: pagado ? 'pagado' : 'fallido',
          estado: pagado ? 'pendiente_kyc' : 'pendiente_pago',
        })
        .eq('id', reclamo.id);

      return jsonResponse({
        ok: true,
        reclamo_id: reclamo.id,
        pago_fijo_estado: pagado ? 'pagado' : 'fallido',
      });
    }

    // Caso 2: Webhook de KYC firmado (Truora / ZapSign) -> Radicación automática
    const now = new Date();
    const diasHabiles = reclamo.ley_aplicable === 'EU261' || reclamo.ley_aplicable === 'UK261' ? 30 : 15;
    const fechaLimite = addBusinessDays(now, diasHabiles);
    const clientIp = payload.kyc_ip ?? req.headers.get('x-forwarded-for') ?? 'unknown';

    const cliente = reclamo.clientes as Record<string, unknown>;
    const htmlCarta = renderCartaHtml(reclamo, cliente);

    // Guardar carta renderizada en Storage (expedientes-pdf)
    const cartaPath = `${reclamo.id}/carta-radicacion-${Date.now()}.html`;
    await supabase.storage
      .from('expedientes-pdf')
      .upload(cartaPath, new TextEncoder().encode(htmlCarta), {
        contentType: 'text/html; charset=utf-8',
        upsert: true,
      });

    await supabase.from('documentos').insert({
      reclamo_id: reclamo.id,
      tipo: 'carta_reclamacion',
      bucket: 'expedientes-pdf',
      storage_path: cartaPath,
      mime_type: 'text/html',
      verificado: true,
    });

    // Enviar por Resend al correo de notificaciones de la aerolínea o respaldo interno
    const destinoCorreo =
      Deno.env.get('AIRLINE_CLAIMS_FALLBACK_EMAIL') ?? 'radicaciones@aerocompensa.co';
    const envio = await enviarCartaPorResend(
      destinoCorreo,
      `Reclamación Formal PNR ${reclamo.pnr} - ${reclamo.ley_aplicable}`,
      htmlCarta,
    );

    await supabase
      .from('reclamos')
      .update({
        kyc_verificado: true,
        kyc_timestamp: now.toISOString(),
        kyc_ip: clientIp,
        fecha_radicacion: now.toISOString(),
        fecha_limite_respuesta: fechaLimite.toISOString(),
        estado: 'radicado',
      })
      .eq('id', reclamo.id);

    const ghlStageRadicado = Deno.env.get('GHL_STAGE_RADICADO_ID') ?? 'radicado';
    await actualizarEtapaGhl(reclamo.ghl_opportunity_id, ghlStageRadicado);

    return jsonResponse({
      ok: true,
      reclamo_id: reclamo.id,
      kyc_verificado: true,
      estado: 'radicado',
      fecha_radicacion: now.toISOString(),
      fecha_limite_respuesta: fechaLimite.toISOString(),
      email_enviado: envio.sent,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error procesando webhook';
    return jsonResponse({ error: message }, 500);
  }
});
