import { corsHeaders, getServiceSupabase, jsonResponse } from '../_shared/supabase-client.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    let whatsapp: string | null = null;
    let pnr: string | null = null;
    let whatsappOPnr: string | null = null;

    if (req.method === 'GET') {
      const url = new URL(req.url);
      whatsapp = url.searchParams.get('whatsapp');
      pnr = url.searchParams.get('pnr');
      whatsappOPnr = url.searchParams.get('whatsapp_o_pnr');
    } else if (req.method === 'POST') {
      const body = await req.json();
      whatsapp = body?.whatsapp ?? null;
      pnr = body?.pnr ?? null;
      whatsappOPnr = body?.whatsapp_o_pnr ?? null;
    } else {
      return jsonResponse({ error: 'Método no permitido' }, 405);
    }

    if (whatsappOPnr && !whatsapp && !pnr) {
      const cleaned = whatsappOPnr.trim();
      const digitsOnly = cleaned.replace(/\D/g, '');
      if (cleaned.startsWith('+') || digitsOnly.length >= 8) {
        whatsapp = cleaned;
      } else {
        pnr = cleaned;
      }
    }

    if (!whatsapp && !pnr) {
      return jsonResponse({ error: 'Debes enviar whatsapp, pnr o whatsapp_o_pnr para consultar.' }, 400);
    }

    const supabase = getServiceSupabase();

    let query = supabase
      .from('reclamos')
      .select(`
        id,
        pnr,
        aerolinea_iata,
        aerolinea_nombre,
        tipo_incidente,
        ley_aplicable,
        estado,
        elegible,
        monto_estimado,
        moneda,
        modelo_cobro,
        pago_fijo_estado,
        kyc_verificado,
        fecha_incidente,
        fecha_radicacion,
        fecha_limite_respuesta,
        upsell_sic_aceptado,
        created_at,
        clientes!inner(id, nombre_completo, whatsapp, email),
        tramos(orden, numero_vuelo, origen_iata, destino_iata, retraso_minutos, cancelado)
      `)
      .order('created_at', { ascending: false });

    if (pnr) {
      query = query.eq('pnr', pnr.trim().toUpperCase());
    }
    if (whatsapp) {
      query = query.eq('clientes.whatsapp', whatsapp.trim());
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Error consultando reclamos: ${error.message}`);
    }

    return jsonResponse({
      total: data?.length ?? 0,
      reclamos: data ?? [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error consultando estado';
    return jsonResponse({ error: message }, 500);
  }
});
