import { corsHeaders, getServiceSupabase, jsonResponse } from '../_shared/supabase-client.ts';
import { evaluarCasoLegal, type EvaluacionInput, type TramoInput } from '../_shared/legal-engine.ts';

interface ValidarCasoPayload {
  cliente?: {
    nombre_completo: string;
    whatsapp: string;
    email?: string;
    tipo_documento?: 'CC' | 'CE' | 'PASAPORTE' | 'NIT';
    numero_documento?: string;
    pais_residencia?: string;
    ghl_contact_id?: string;
  };
  // Campos planos compatibles con Lety.ai HTTP Tools
  whatsapp?: string;
  nombre_completo?: string;
  email?: string;
  pnr?: string;
  aerolinea_iata?: string;
  aerolinea_nombre?: string;
  tipo_incidente?: EvaluacionInput['tipo_incidente'] | 'equipaje';
  tipo_incidencia?: EvaluacionInput['tipo_incidente'] | 'equipaje';
  fecha_incidente?: string;
  numero_vuelo?: string;
  origen_iata?: string;
  destino_iata?: string;
  mismo_pnr?: boolean;
  retraso_minutos?: number;
  cancelado?: boolean;
  dias_aviso_cancelacion?: number;
  pasajeros_count?: number;
  urls_archivos?: string[];
  tramos?: TramoInput[];
  pasajeros?: Array<{
    nombre_completo: string;
    tipo_documento?: 'CC' | 'CE' | 'PASAPORTE' | 'TI' | 'RC';
    numero_documento?: string;
    es_menor?: boolean;
    email?: string;
    es_titular?: boolean;
  }>;
  clase_ejecutiva?: boolean;
  valor_tiquete_cop?: number;
  valor_tiquete_usd?: number;
  valor_danos_cop?: number;
  acepto_bonos_voluntarios?: boolean;
  circunstancias_extraordinarias?: boolean;
  motivo_extraordinario?: string;
  falla_tecnica?: boolean;
  numero_pir?: string;
  tiene_facturas?: boolean;
  dias_desde_entrega_equipaje?: number;
  dias_sin_entrega_equipaje?: number;
  codigo_referido_agencia?: string;
  ghl_opportunity_id?: string;
  documento?: {
    tipo: 'boarding_pass' | 'tiquete' | 'pir' | 'factura_gastos' | 'cedula_pasaporte';
    base64: string;
    mime_type: string;
    filename?: string;
  };
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function descargarDocumentoUrl(
  url: string,
  tipoIncidente: string,
): Promise<ValidarCasoPayload['documento'] | undefined> {
  try {
    const resp = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) return undefined;
    const mime = resp.headers.get('content-type') ?? 'image/jpeg';
    const buf = new Uint8Array(await resp.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > 10 * 1024 * 1024) return undefined;
    return {
      tipo: tipoIncidente.startsWith('maleta') || tipoIncidente === 'equipaje' ? 'pir' : 'boarding_pass',
      base64: uint8ToBase64(buf),
      mime_type: mime.split(';')[0],
    };
  } catch {
    return undefined;
  }
}

function normalizarTipoIncidente(raw?: string): EvaluacionInput['tipo_incidente'] {
  if (!raw || raw === 'equipaje') return 'maleta_retrasada';
  const validos: EvaluacionInput['tipo_incidente'][] = [
    'retraso',
    'cancelacion',
    'embarque_denegado',
    'conexion_perdida',
    'maleta_danada',
    'maleta_retrasada',
    'maleta_perdida',
  ];
  return (validos.includes(raw as EvaluacionInput['tipo_incidente']) ? raw : 'retraso') as EvaluacionInput['tipo_incidente'];
}

interface OcrExtraction {
  pnr?: string;
  numero_vuelo?: string;
  origen_iata?: string;
  destino_iata?: string;
  provider: 'gemini' | 'openai' | 'fallback';
  raw?: unknown;
}

async function ejecutarOcrConFallback(
  doc?: ValidarCasoPayload['documento'],
): Promise<OcrExtraction | null> {
  if (!doc?.base64) return null;

  const prompt =
    'Extrae en JSON puro: pnr, numero_vuelo, origen_iata, destino_iata de este soporte aéreo. Responde solo JSON.';

  // 1. Intento principal: Gemini Vision
  const geminiKey = Deno.env.get('GEMINI_API_KEY');
  if (geminiKey) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inline_data: { mime_type: doc.mime_type, data: doc.base64 } },
                ],
              },
            ],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        },
      );
      if (resp.ok) {
        const json = await resp.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return { ...parsed, provider: 'gemini', raw: json };
        }
      }
    } catch {
      // Fallback a OpenAI
    }
  }

  // 2. Fallback: OpenAI Vision
  const openaiKey = Deno.env.get('OPENAI_API_KEY');
  if (openaiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                {
                  type: 'image_url',
                  image_url: { url: `data:${doc.mime_type};base64,${doc.base64}` },
                },
              ],
            },
          ],
        }),
      });
      if (resp.ok) {
        const json = await resp.json();
        const text = json?.choices?.[0]?.message?.content;
        if (text) {
          const parsed = JSON.parse(text);
          return { ...parsed, provider: 'openai', raw: json };
        }
      }
    } catch {
      // Fallback manual
    }
  }

  return { provider: 'fallback' };
}

async function verificarVueloYMetar(tramo: TramoInput, fecha: string): Promise<{
  retraso_minutos: number;
  metar_severo: boolean;
  metar_raw: string | null;
  fuente_verificacion: 'flightaware' | 'aviationstack' | 'manual';
}> {
  let retrasoMin = tramo.retraso_minutos ?? 0;
  let fuente: 'flightaware' | 'aviationstack' | 'manual' = 'manual';
  let metarSevero = Boolean(tramo.metar_severo);
  let metarRaw: string | null = null;

  // 1. FlightAware AeroAPI
  const faKey = Deno.env.get('FLIGHTAWARE_API_KEY');
  if (faKey && tramo.numero_vuelo) {
    try {
      const resp = await fetch(
        `https://aeroapi.flightaware.com/aeroapi/flights/${encodeURIComponent(tramo.numero_vuelo)}?start=${fecha}`,
        { headers: { 'x-apikey': faKey } },
      );
      if (resp.ok) {
        const data = await resp.json();
        const flight = data?.flights?.[0];
        if (typeof flight?.arrival_delay === 'number') {
          retrasoMin = Math.max(retrasoMin, Math.round(flight.arrival_delay / 60));
          fuente = 'flightaware';
        }
      }
    } catch {
      // Fallback a AviationStack
    }
  }

  // 2. Fallback: AviationStack
  const avKey = Deno.env.get('AVIATIONSTACK_API_KEY');
  if (fuente === 'manual' && avKey && tramo.numero_vuelo) {
    try {
      const resp = await fetch(
        `https://api.aviationstack.com/v1/flights?access_key=${avKey}&flight_iata=${encodeURIComponent(tramo.numero_vuelo)}`,
      );
      if (resp.ok) {
        const data = await resp.json();
        const flight = data?.data?.[0];
        if (typeof flight?.arrival?.delay === 'number') {
          retrasoMin = Math.max(retrasoMin, flight.arrival.delay);
          fuente = 'aviationstack';
        }
      }
    } catch {
      // Mantiene datos manuales
    }
  }

  // 3. Verificación METAR (AviationWeather.gov)
  try {
    const icaoOrIata = tramo.origen_iata;
    const metarResp = await fetch(
      `https://aviationweather.gov/api/data/metar?ids=${encodeURIComponent(icaoOrIata)}&format=raw`,
    );
    if (metarResp.ok) {
      const text = (await metarResp.text()).trim();
      if (text) {
        metarRaw = text.slice(0, 500);
        if (/\b(TS|TSRA|\+TSRA|SQ|FC|VA|GR)\b/.test(text)) {
          metarSevero = true;
        }
      }
    }
  } catch {
    // Sin bloqueo si METAR no responde
  }

  return { retraso_minutos: retrasoMin, metar_severo: metarSevero, metar_raw: metarRaw, fuente_verificacion: fuente };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido' }, 405);
  }

  try {
    const raw: ValidarCasoPayload = await req.json();
    const whatsapp = raw?.cliente?.whatsapp ?? raw?.whatsapp;
    const tipoIncidente = normalizarTipoIncidente(raw?.tipo_incidente ?? raw?.tipo_incidencia);

    let documento = raw.documento;
    if (!documento && raw.urls_archivos?.length) {
      documento = await descargarDocumentoUrl(raw.urls_archivos[0], tipoIncidente);
    }

    // 1. OCR con fallback (si hay archivo o URL descargable)
    const ocrResult = await ejecutarOcrConFallback(documento);

    const pnr = (raw.pnr ?? ocrResult?.pnr ?? '').trim().toUpperCase();
    const numeroVuelo = (raw.numero_vuelo ?? ocrResult?.numero_vuelo ?? '').trim().toUpperCase();
    const origenIata = (raw.origen_iata ?? ocrResult?.origen_iata ?? '').trim().toUpperCase();
    const destinoIata = (raw.destino_iata ?? ocrResult?.destino_iata ?? '').trim().toUpperCase();
    const aerolineaIata = (
      raw.aerolinea_iata ??
      (numeroVuelo.length >= 2 ? numeroVuelo.slice(0, 2) : '')
    )
      .trim()
      .toUpperCase();

    const tramos: TramoInput[] = raw.tramos?.length
      ? raw.tramos
      : origenIata && destinoIata
        ? [
            {
              orden: 1,
              numero_vuelo: numeroVuelo || `${aerolineaIata || 'XX'}000`,
              aerolinea_operadora_iata: aerolineaIata || 'XX',
              origen_iata: origenIata,
              destino_iata: destinoIata,
              mismo_pnr: raw.mismo_pnr ?? true,
              retraso_minutos: raw.retraso_minutos ?? 0,
              cancelado: raw.cancelado ?? tipoIncidente === 'cancelacion',
              dias_aviso_cancelacion: raw.dias_aviso_cancelacion,
            },
          ]
        : [];

    if (!whatsapp || !pnr || !tramos.length) {
      return jsonResponse(
        {
          error:
            'Faltan campos obligatorios para validar el caso: whatsapp, pnr y origen/destino del vuelo (tramos). Pide al pasajero estos datos o una foto legible del pase de abordar.',
        },
        400,
      );
    }

    const clienteInput = raw.cliente ?? {
      nombre_completo: raw.nombre_completo ?? 'Pasajero WhatsApp',
      whatsapp,
      email: raw.email,
      pais_residencia: 'CO',
    };
    const fechaIncidente = raw.fecha_incidente ?? new Date().toISOString().slice(0, 10);
    const pasajerosCount = Math.max(1, raw.pasajeros?.length ?? raw.pasajeros_count ?? 1);

    const payload = {
      ...raw,
      cliente: clienteInput,
      pnr,
      aerolinea_iata: aerolineaIata || tramos[0].aerolinea_operadora_iata,
      tipo_incidente: tipoIncidente,
      fecha_incidente: fechaIncidente,
      tramos,
      pasajeros:
        raw.pasajeros?.length
          ? raw.pasajeros
          : Array.from({ length: pasajerosCount }, (_, idx) => ({
              nombre_completo: idx === 0 ? clienteInput.nombre_completo : `Pasajero ${idx + 1}`,
              es_titular: idx === 0,
            })),
      documento,
    };

    const supabase = getServiceSupabase();

    // 2. Enriquecimiento de tramos con FlightAware / AviationStack / METAR
    const tramosEnriquecidos = await Promise.all(
      payload.tramos.map(async (t) => {
        const check = await verificarVueloYMetar(t, payload.fecha_incidente);
        return {
          ...t,
          retraso_minutos: check.retraso_minutos,
          metar_severo: check.metar_severo,
          _metar_raw: check.metar_raw,
          _fuente_verificacion: check.fuente_verificacion,
        };
      }),
    );

    // 3. Evaluación determinista Triple Motor Legal
    const veredicto = evaluarCasoLegal({
      tipo_incidente: payload.tipo_incidente,
      tramos: tramosEnriquecidos,
      pasajeros: Math.max(1, payload.pasajeros?.length ?? 1),
      fecha_incidente: payload.fecha_incidente,
      clase_ejecutiva: payload.clase_ejecutiva,
      valor_tiquete_cop: payload.valor_tiquete_cop,
      valor_tiquete_usd: payload.valor_tiquete_usd,
      valor_danos_cop: payload.valor_danos_cop,
      acepto_bonos_voluntarios: payload.acepto_bonos_voluntarios,
      circunstancias_extraordinarias: payload.circunstancias_extraordinarias,
      motivo_extraordinario: payload.motivo_extraordinario,
      falla_tecnica: payload.falla_tecnica,
      numero_pir: payload.numero_pir,
      tiene_facturas: payload.tiene_facturas,
      dias_desde_entrega_equipaje: payload.dias_desde_entrega_equipaje,
      dias_sin_entrega_equipaje: payload.dias_sin_entrega_equipaje,
    });

    // 4. Upsert cliente por whatsapp
    const { data: clienteRow, error: clienteErr } = await supabase
      .from('clientes')
      .upsert(
        {
          nombre_completo: payload.cliente.nombre_completo,
          whatsapp: payload.cliente.whatsapp,
          email: payload.cliente.email ?? null,
          tipo_documento: payload.cliente.tipo_documento ?? null,
          numero_documento: payload.cliente.numero_documento ?? null,
          pais_residencia: payload.cliente.pais_residencia ?? 'CO',
          ghl_contact_id: payload.cliente.ghl_contact_id ?? null,
        },
        { onConflict: 'whatsapp' },
      )
      .select('id')
      .single();

    if (clienteErr || !clienteRow) {
      throw new Error(`Error guardando cliente: ${clienteErr?.message}`);
    }

    const estadoInicial = !veredicto.elegible
      ? 'no_elegible'
      : veredicto.modelo_cobro === 'pago_fijo'
        ? 'pendiente_pago'
        : 'pendiente_kyc';

    // 5. Insertar reclamo
    const { data: reclamoRow, error: reclamoErr } = await supabase
      .from('reclamos')
      .insert({
        cliente_id: clienteRow.id,
        pnr: payload.pnr.toUpperCase(),
        aerolinea_iata: payload.aerolinea_iata.toUpperCase(),
        aerolinea_nombre: payload.aerolinea_nombre ?? null,
        tipo_incidente: payload.tipo_incidente,
        ley_aplicable: veredicto.ley,
        estado: estadoInicial,
        elegible: veredicto.elegible,
        monto_estimado: veredicto.monto,
        moneda: veredicto.moneda,
        motivo_rechazo: veredicto.motivo_rechazo,
        modelo_cobro: veredicto.modelo_cobro,
        porcentaje_comision: veredicto.porcentaje_comision,
        pago_fijo_monto: veredicto.pago_fijo_monto,
        pago_fijo_estado: veredicto.elegible && veredicto.modelo_cobro === 'pago_fijo' ? 'pendiente' : 'no_aplica',
        fecha_incidente: payload.fecha_incidente,
        ghl_opportunity_id: payload.ghl_opportunity_id ?? null,
        clase_ejecutiva: Boolean(payload.clase_ejecutiva),
        valor_tiquete_cop: payload.valor_tiquete_cop ?? 0,
        valor_danos_cop: payload.valor_danos_cop ?? 0,
        numero_pir: payload.numero_pir ?? null,
        acepto_bonos_voluntarios: Boolean(payload.acepto_bonos_voluntarios),
        circunstancias_extraordinarias: Boolean(payload.circunstancias_extraordinarias),
        motivo_extraordinario: payload.motivo_extraordinario ?? null,
        codigo_referido_agencia: payload.codigo_referido_agencia ?? null,
        notas_legales: { plazos: veredicto.plazos, ocr: ocrResult ? { provider: ocrResult.provider } : null },
      })
      .select('id, estado')
      .single();

    if (reclamoErr || !reclamoRow) {
      throw new Error(`Error creando reclamo: ${reclamoErr?.message}`);
    }

    // 6. Insertar tramos y pasajeros
    const tramosInsert = tramosEnriquecidos.map((t) => ({
      reclamo_id: reclamoRow.id,
      orden: t.orden,
      numero_vuelo: t.numero_vuelo,
      aerolinea_operadora_iata: t.aerolinea_operadora_iata.toUpperCase(),
      origen_iata: t.origen_iata.toUpperCase(),
      destino_iata: t.destino_iata.toUpperCase(),
      mismo_pnr: t.mismo_pnr ?? true,
      retraso_minutos: t.retraso_minutos ?? 0,
      cancelado: Boolean(t.cancelado),
      dias_aviso_cancelacion: t.dias_aviso_cancelacion ?? null,
      reemplazo_ofrecido: Boolean(t.reemplazo_ofrecido),
      reemplazo_llegada_diferencia_horas: t.reemplazo_llegada_diferencia_horas ?? null,
      metar_severo: Boolean(t.metar_severo),
      metar_raw: t._metar_raw,
      fuente_verificacion: t._fuente_verificacion,
    }));
    await supabase.from('tramos').insert(tramosInsert);

    if (payload.pasajeros?.length) {
      const pasajerosInsert = payload.pasajeros.map((p, idx) => ({
        reclamo_id: reclamoRow.id,
        nombre_completo: p.nombre_completo,
        tipo_documento: p.tipo_documento ?? null,
        numero_documento: p.numero_documento ?? null,
        es_menor: Boolean(p.es_menor),
        email: p.email ?? null,
        es_titular: p.es_titular ?? idx === 0,
      }));
      await supabase.from('pasajeros').insert(pasajerosInsert);
    }

    // 7. Subir soporte inicial al bucket soportes-viaje si fue enviado
    if (payload.documento?.base64) {
      const ext = payload.documento.mime_type.includes('pdf') ? 'pdf' : 'jpg';
      const storagePath = `${reclamoRow.id}/${Date.now()}-${payload.documento.tipo}.${ext}`;
      const bytes = Uint8Array.from(atob(payload.documento.base64), (c) => c.charCodeAt(0));

      const { error: uploadErr } = await supabase.storage
        .from('soportes-viaje')
        .upload(storagePath, bytes, { contentType: payload.documento.mime_type, upsert: true });

      if (!uploadErr) {
        await supabase.from('documentos').insert({
          reclamo_id: reclamoRow.id,
          tipo: payload.documento.tipo,
          bucket: 'soportes-viaje',
          storage_path: storagePath,
          mime_type: payload.documento.mime_type,
          tamano_bytes: bytes.byteLength,
          ocr_raw: ocrResult ?? null,
          verificado: Boolean(ocrResult && ocrResult.provider !== 'fallback'),
        });
      }
    }

    return jsonResponse({
      reclamo_id: reclamoRow.id,
      cliente_id: clienteRow.id,
      estado: reclamoRow.estado,
      veredicto,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error interno en validar-caso';
    return jsonResponse({ error: message }, 500);
  }
});
