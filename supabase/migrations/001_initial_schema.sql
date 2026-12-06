-- AeroCompensa Colombia - Esquema Inicial de Base de Datos y Storage
-- Migración: 001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Función auxiliar para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. TABLA: clientes
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_completo TEXT NOT NULL,
  whatsapp TEXT NOT NULL UNIQUE,
  email TEXT,
  tipo_documento TEXT CHECK (tipo_documento IN ('CC', 'CE', 'PASAPORTE', 'NIT')),
  numero_documento TEXT,
  pais_residencia TEXT NOT NULL DEFAULT 'CO',
  banco_nombre TEXT,
  banco_tipo_cuenta TEXT CHECK (banco_tipo_cuenta IN ('AHORROS', 'CORRIENTE', 'NEQUI', 'IBAN', 'ACH')),
  banco_numero_cuenta TEXT,
  ghl_contact_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clientes_whatsapp ON public.clientes (whatsapp);
CREATE INDEX IF NOT EXISTS idx_clientes_ghl_contact_id ON public.clientes (ghl_contact_id);

DROP TRIGGER IF EXISTS trg_clientes_updated_at ON public.clientes;
CREATE TRIGGER trg_clientes_updated_at
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 2. TABLA: reclamos
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reclamos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  pnr TEXT NOT NULL,
  aerolinea_iata TEXT NOT NULL,
  aerolinea_nombre TEXT,
  tipo_incidente TEXT NOT NULL CHECK (
    tipo_incidente IN (
      'retraso',
      'cancelacion',
      'embarque_denegado',
      'conexion_perdida',
      'maleta_danada',
      'maleta_retrasada',
      'maleta_perdida'
    )
  ),
  ley_aplicable TEXT NOT NULL CHECK (
    ley_aplicable IN ('EU261', 'UK261', 'RAC3', 'DOT_250', 'MONTREAL_1999', 'NO_ELEGIBLE')
  ),
  estado TEXT NOT NULL DEFAULT 'evaluado' CHECK (
    estado IN (
      'borrador',
      'evaluado',
      'no_elegible',
      'pendiente_pago',
      'pendiente_kyc',
      'listo_radicacion',
      'radicado',
      'en_negociacion',
      'escalado_sic',
      'cerrado_ganado',
      'cerrado_perdido'
    )
  ),
  elegible BOOLEAN NOT NULL DEFAULT FALSE,
  monto_estimado NUMERIC(12, 2) NOT NULL DEFAULT 0,
  moneda TEXT NOT NULL DEFAULT 'EUR' CHECK (moneda IN ('EUR', 'GBP', 'COP', 'USD', 'DEG')),
  motivo_rechazo TEXT,

  -- Modelo de cobro y pasarela Wompi/Bold
  modelo_cobro TEXT NOT NULL CHECK (modelo_cobro IN ('comision', 'pago_fijo')),
  porcentaje_comision NUMERIC(5, 2) DEFAULT 0,
  pago_fijo_monto NUMERIC(12, 2) DEFAULT 0,
  pago_fijo_estado TEXT NOT NULL DEFAULT 'no_aplica' CHECK (
    pago_fijo_estado IN ('no_aplica', 'pendiente', 'pagado', 'fallido', 'reembolsado')
  ),
  wompi_tx_id TEXT,
  wompi_checkout_url TEXT,

  -- KYC y firma de mandato (Truora / ZapSign)
  kyc_verificado BOOLEAN NOT NULL DEFAULT FALSE,
  kyc_url TEXT,
  kyc_provider TEXT CHECK (kyc_provider IN ('truora', 'zapsign')),
  kyc_timestamp TIMESTAMPTZ,
  kyc_ip TEXT,

  -- Reloj legal de términos
  fecha_incidente DATE,
  fecha_radicacion TIMESTAMPTZ,
  fecha_limite_respuesta TIMESTAMPTZ,
  upsell_sic_aceptado BOOLEAN NOT NULL DEFAULT FALSE,

  -- Integración GoHighLevel y detalles del caso
  ghl_opportunity_id TEXT,
  clase_ejecutiva BOOLEAN NOT NULL DEFAULT FALSE,
  valor_tiquete_cop NUMERIC(12, 2) DEFAULT 0,
  valor_danos_cop NUMERIC(12, 2) DEFAULT 0,
  numero_pir TEXT,
  acepto_bonos_voluntarios BOOLEAN NOT NULL DEFAULT FALSE,
  circunstancias_extraordinarias BOOLEAN NOT NULL DEFAULT FALSE,
  motivo_extraordinario TEXT,
  codigo_referido_agencia TEXT,
  notas_legales JSONB DEFAULT '{}'::jsonb,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reclamos_cliente_id ON public.reclamos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_reclamos_pnr ON public.reclamos (pnr);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON public.reclamos (estado);
CREATE INDEX IF NOT EXISTS idx_reclamos_wompi_tx_id ON public.reclamos (wompi_tx_id);

DROP TRIGGER IF EXISTS trg_reclamos_updated_at ON public.reclamos;
CREATE TRIGGER trg_reclamos_updated_at
  BEFORE UPDATE ON public.reclamos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 3. TABLA: tramos
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tramos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reclamo_id UUID NOT NULL REFERENCES public.reclamos(id) ON DELETE CASCADE,
  orden INTEGER NOT NULL CHECK (orden >= 1),
  numero_vuelo TEXT NOT NULL,
  aerolinea_operadora_iata TEXT NOT NULL,
  origen_iata TEXT NOT NULL,
  destino_iata TEXT NOT NULL,
  mismo_pnr BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_programada_salida TIMESTAMPTZ,
  fecha_real_salida TIMESTAMPTZ,
  fecha_programada_llegada TIMESTAMPTZ,
  fecha_real_llegada TIMESTAMPTZ,
  retraso_minutos INTEGER NOT NULL DEFAULT 0,
  cancelado BOOLEAN NOT NULL DEFAULT FALSE,
  dias_aviso_cancelacion INTEGER,
  reemplazo_ofrecido BOOLEAN NOT NULL DEFAULT FALSE,
  reemplazo_llegada_diferencia_horas NUMERIC(6, 2),
  metar_severo BOOLEAN NOT NULL DEFAULT FALSE,
  metar_raw TEXT,
  fuente_verificacion TEXT DEFAULT 'manual' CHECK (
    fuente_verificacion IN ('flightaware', 'aviationstack', 'ocr', 'manual')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tramos_reclamo_id ON public.tramos (reclamo_id, orden);

-- ============================================================================
-- 4. TABLA: pasajeros
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.pasajeros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reclamo_id UUID NOT NULL REFERENCES public.reclamos(id) ON DELETE CASCADE,
  nombre_completo TEXT NOT NULL,
  tipo_documento TEXT CHECK (tipo_documento IN ('CC', 'CE', 'PASAPORTE', 'TI', 'RC')),
  numero_documento TEXT,
  es_menor BOOLEAN NOT NULL DEFAULT FALSE,
  email TEXT,
  es_titular BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pasajeros_reclamo_id ON public.pasajeros (reclamo_id);

-- ============================================================================
-- 5. TABLA: documentos
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.documentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reclamo_id UUID NOT NULL REFERENCES public.reclamos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (
    tipo IN (
      'boarding_pass',
      'tiquete',
      'pir',
      'factura_gastos',
      'cedula_pasaporte',
      'kyc_mandato',
      'carta_reclamacion',
      'respuesta_aerolinea',
      'soporte_bancario',
      'otro'
    )
  ),
  bucket TEXT NOT NULL CHECK (bucket IN ('soportes-viaje', 'kyc-firmados', 'expedientes-pdf')),
  storage_path TEXT NOT NULL,
  mime_type TEXT,
  tamano_bytes BIGINT,
  ocr_raw JSONB,
  verificado BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documentos_reclamo_id ON public.documentos (reclamo_id);

-- ============================================================================
-- 6. STORAGE BUCKETS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('soportes-viaje', 'soportes-viaje', FALSE, 15728640, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('kyc-firmados', 'kyc-firmados', FALSE, 15728640, ARRAY['application/pdf', 'image/png', 'image/jpeg']),
  ('expedientes-pdf', 'expedientes-pdf', FALSE, 20971520, ARRAY['application/pdf', 'text/html'])
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reclamos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tramos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pasajeros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;

-- Políticas para service_role (Edge Functions y backend seguro)
CREATE POLICY "service_role_full_clientes" ON public.clientes
  FOR ALL TO service_role USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "service_role_full_reclamos" ON public.reclamos
  FOR ALL TO service_role USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "service_role_full_tramos" ON public.tramos
  FOR ALL TO service_role USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "service_role_full_pasajeros" ON public.pasajeros
  FOR ALL TO service_role USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "service_role_full_documentos" ON public.documentos
  FOR ALL TO service_role USING (TRUE) WITH CHECK (TRUE);

-- Políticas de Storage para service_role en los 3 buckets
CREATE POLICY "service_role_storage_all" ON storage.objects
  FOR ALL TO service_role
  USING (bucket_id IN ('soportes-viaje', 'kyc-firmados', 'expedientes-pdf'))
  WITH CHECK (bucket_id IN ('soportes-viaje', 'kyc-firmados', 'expedientes-pdf'));
