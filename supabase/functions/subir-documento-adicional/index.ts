import { corsHeaders, getServiceSupabase, jsonResponse } from '../_shared/supabase-client.ts';

type TipoDoc =
  | 'boarding_pass'
  | 'tiquete'
  | 'pir'
  | 'factura_gastos'
  | 'cedula_pasaporte'
  | 'respuesta_aerolinea'
  | 'soporte_bancario'
  | 'otro';

interface SubirDocumentoPayload {
  reclamo_id: string;
  // Formato Lety.ai HTTP Tool
  tipo_doc?: TipoDoc | 'certificado_bancario' | 'documento_identidad' | 'pir_equipaje';
  url_archivo?: string;
  banco_nombre?: string;
  banco_tipo_cuenta?: 'AHORROS' | 'CORRIENTE' | 'NEQUI' | 'IBAN' | 'ACH';
  banco_numero_cuenta?: string;
  // Formato estructurado
  documento?: {
    tipo: TipoDoc;
    base64: string;
    mime_type: string;
    filename?: string;
  };
  datos_bancarios?: {
    banco_nombre: string;
    banco_tipo_cuenta: 'AHORROS' | 'CORRIENTE' | 'NEQUI' | 'IBAN' | 'ACH';
    banco_numero_cuenta: string;
  };
}

function mapearTipoDoc(raw?: SubirDocumentoPayload['tipo_doc']): TipoDoc {
  if (raw === 'certificado_bancario') return 'soporte_bancario';
  if (raw === 'documento_identidad') return 'cedula_pasaporte';
  if (raw === 'pir_equipaje') return 'pir';
  return raw ?? 'otro';
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido' }, 405);
  }

  try {
    const body: SubirDocumentoPayload = await req.json();
    if (!body?.reclamo_id) {
      return jsonResponse({ error: 'reclamo_id es obligatorio.' }, 400);
    }

    const datosBancarios =
      body.datos_bancarios ??
      (body.banco_nombre && body.banco_tipo_cuenta && body.banco_numero_cuenta
        ? {
            banco_nombre: body.banco_nombre,
            banco_tipo_cuenta: body.banco_tipo_cuenta,
            banco_numero_cuenta: body.banco_numero_cuenta,
          }
        : undefined);

    let documentoInput = body.documento;
    if (!documentoInput && body.url_archivo) {
      const resp = await fetch(body.url_archivo, { signal: AbortSignal.timeout(8000) });
      if (!resp.ok) {
        return jsonResponse({ error: `No se pudo descargar url_archivo (HTTP ${resp.status}).` }, 400);
      }
      const mime = (resp.headers.get('content-type') ?? 'application/octet-stream').split(';')[0];
      const buf = new Uint8Array(await resp.arrayBuffer());
      documentoInput = {
        tipo: mapearTipoDoc(body.tipo_doc),
        base64: uint8ToBase64(buf),
        mime_type: mime,
      };
    }

    if (!documentoInput && !datosBancarios) {
      return jsonResponse({ error: 'Debes enviar documento, url_archivo o datos_bancarios.' }, 400);
    }

    const supabase = getServiceSupabase();
    const { data: reclamo, error: recErr } = await supabase
      .from('reclamos')
      .select('id, cliente_id')
      .eq('id', body.reclamo_id)
      .single();

    if (recErr || !reclamo) {
      return jsonResponse({ error: 'Reclamo no encontrado.' }, 404);
    }

    let documentoGuardado = null;

    if (documentoInput?.base64) {
      const ext = documentoInput.mime_type.includes('pdf')
        ? 'pdf'
        : documentoInput.mime_type.includes('png')
          ? 'png'
          : 'jpg';
      const storagePath = `${reclamo.id}/${Date.now()}-${documentoInput.tipo}.${ext}`;
      const bytes = Uint8Array.from(atob(documentoInput.base64), (c) => c.charCodeAt(0));

      const { error: uploadErr } = await supabase.storage
        .from('soportes-viaje')
        .upload(storagePath, bytes, { contentType: documentoInput.mime_type, upsert: true });

      if (uploadErr) {
        throw new Error(`Error subiendo archivo a Storage: ${uploadErr.message}`);
      }

      const { data: docRow, error: docErr } = await supabase
        .from('documentos')
        .insert({
          reclamo_id: reclamo.id,
          tipo: documentoInput.tipo,
          bucket: 'soportes-viaje',
          storage_path: storagePath,
          mime_type: documentoInput.mime_type,
          tamano_bytes: bytes.byteLength,
          verificado: false,
        })
        .select('id, tipo, bucket, storage_path, created_at')
        .single();

      if (docErr) {
        throw new Error(`Error registrando documento: ${docErr.message}`);
      }
      documentoGuardado = docRow;
    }

    let bancoActualizado = false;
    if (datosBancarios) {
      const { error: bankErr } = await supabase
        .from('clientes')
        .update({
          banco_nombre: datosBancarios.banco_nombre,
          banco_tipo_cuenta: datosBancarios.banco_tipo_cuenta,
          banco_numero_cuenta: datosBancarios.banco_numero_cuenta,
        })
        .eq('id', reclamo.cliente_id);

      if (bankErr) {
        throw new Error(`Error actualizando datos bancarios: ${bankErr.message}`);
      }
      bancoActualizado = true;
    }

    return jsonResponse({
      ok: true,
      reclamo_id: reclamo.id,
      documento: documentoGuardado,
      banco_actualizado: bancoActualizado,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error subiendo documento adicional';
    return jsonResponse({ error: message }, 500);
  }
});
