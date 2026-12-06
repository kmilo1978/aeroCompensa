/**
 * AeroCompensa Colombia - Triple Motor Legal Determinista
 * Cero llamadas a LLM. Lógica 100% pura y auditable.
 *
 * Motores:
 *  - Motor 1: EU261 (Reglamento CE 261/2004) / UK261
 *  - Motor 2: RAC 3.10 + Ley 1480 + DOT 14 CFR Part 250
 *  - Motor 3: Convenio de Montreal 1999 / Ley 701 de 2001 (Equipaje)
 */

export type TipoIncidente =
  | 'retraso'
  | 'cancelacion'
  | 'embarque_denegado'
  | 'conexion_perdida'
  | 'maleta_danada'
  | 'maleta_retrasada'
  | 'maleta_perdida';

export type LeyAplicable =
  | 'EU261'
  | 'UK261'
  | 'RAC3'
  | 'DOT_250'
  | 'MONTREAL_1999'
  | 'NO_ELEGIBLE';

export type Moneda = 'EUR' | 'GBP' | 'COP' | 'USD' | 'DEG';
export type ModeloCobro = 'comision' | 'pago_fijo';

export interface TramoInput {
  orden: number;
  numero_vuelo: string;
  aerolinea_operadora_iata: string;
  origen_iata: string;
  destino_iata: string;
  mismo_pnr?: boolean;
  fecha_programada_salida?: string;
  fecha_real_salida?: string;
  fecha_programada_llegada?: string;
  fecha_real_llegada?: string;
  retraso_minutos?: number;
  cancelado?: boolean;
  dias_aviso_cancelacion?: number;
  reemplazo_ofrecido?: boolean;
  reemplazo_salida_adelanto_horas?: number;
  reemplazo_llegada_diferencia_horas?: number;
  metar_severo?: boolean;
}

export interface EvaluacionInput {
  tipo_incidente: TipoIncidente;
  tramos: TramoInput[];
  pasajeros: number;
  fecha_incidente: string; // YYYY-MM-DD
  fecha_evaluacion?: string; // YYYY-MM-DD (por defecto hoy)
  clase_ejecutiva?: boolean;
  valor_tiquete_cop?: number;
  valor_tiquete_usd?: number;
  valor_danos_cop?: number;
  acepto_bonos_voluntarios?: boolean;
  circunstancias_extraordinarias?: boolean;
  motivo_extraordinario?: string;
  falla_tecnica?: boolean;
  // Campos específicos de equipaje (Montreal 1999)
  numero_pir?: string;
  tiene_facturas?: boolean;
  dias_desde_entrega_equipaje?: number;
  dias_sin_entrega_equipaje?: number;
}

export interface PlazosLegales {
  prescripcion_anos: number;
  prescripcion_fecha_limite: string;
  respuesta_aerolinea_dias_habiles: number;
  caducidad_montreal_dias?: number;
  dentro_de_plazo: boolean;
}

export interface VeredictoLegal {
  elegible: boolean;
  ley: LeyAplicable;
  monto: number;
  moneda: Moneda;
  pasajeros: number;
  modelo_cobro: ModeloCobro;
  porcentaje_comision: number;
  pago_fijo_monto: number;
  motivo_rechazo: string | null;
  plazos: PlazosLegales;
}

// ============================================================================
// TABLAS DE REFERENCIA AEROPORTUARIA Y AEROLÍNEAS
// ============================================================================

const CO_AIRPORTS = new Set([
  'BOG', 'MDE', 'CLO', 'CTG', 'BAQ', 'BGA', 'PEI', 'ADZ', 'SMR', 'CUC',
  'MTR', 'AXM', 'VUP', 'PSO', 'LET', 'EYP', 'NVA', 'RCH', 'MZL', 'IPI',
]);

const UK_AIRPORTS = new Set([
  'LHR', 'LGW', 'STN', 'LTN', 'LCY', 'MAN', 'EDI', 'BHX', 'BRS', 'GLA',
  'NCL', 'LBA', 'EMA', 'BFS', 'ABZ',
]);

const EU_AIRPORTS = new Set([
  // España
  'MAD', 'BCN', 'AGP', 'PMI', 'ALC', 'VLC', 'SVQ', 'BIO', 'TFS', 'LPA',
  // Francia
  'CDG', 'ORY', 'NCE', 'LYS', 'MRS', 'TLS', 'BOD',
  // Países Bajos y Bélgica
  'AMS', 'EIN', 'RTM', 'BRU', 'CRL',
  // Alemania, Austria, Suiza
  'FRA', 'MUC', 'BER', 'DUS', 'HAM', 'STR', 'CGN', 'VIE', 'ZRH', 'GVA', 'BSL',
  // Italia, Portugal, Irlanda
  'FCO', 'MXP', 'LIN', 'VCE', 'NAP', 'BGY', 'LIS', 'OPO', 'FAO', 'DUB',
  // Nórdicos y Europa del Este
  'CPH', 'ARN', 'OSL', 'HEL', 'WAW', 'PRG', 'BUD', 'ATH', 'OTP', 'SOF',
]);

const US_AIRPORTS = new Set([
  'MIA', 'FLL', 'MCO', 'JFK', 'EWR', 'LGA', 'ATL', 'IAH', 'DFW', 'ORD',
  'LAX', 'SFO', 'BOS', 'IAD', 'DCA', 'CLT', 'PHL', 'SEA', 'DEN', 'LAS',
  'TPA', 'SAN', 'AUS', 'DTW', 'MSP', 'PHX', 'SLC', 'SJU',
]);

const UK_CARRIERS = new Set(['BA', 'VS', 'U2', 'EZY', 'LS', 'BY', 'TOM']);

const EU_CARRIERS = new Set([
  'IB', 'UX', 'I2', 'VY', 'AF', 'KL', 'HV', 'LH', 'EW', '4Y', 'LX', 'WK',
  'OS', 'SN', 'TP', 'AZ', 'EI', 'SK', 'AY', 'DY', 'FR', 'W6', 'LO', 'OK',
  'A3', 'BT', 'RO',
]);

const PAGO_FIJO_COP = 69_000;
const UMBRAL_DANOS_COMISION_COP = 2_500_000;
const COMISION_ESTANDAR = 25;
const MONTO_EU261_EUR = 600;
const MONTO_UK261_GBP = 520;
const TOPE_MONTREAL_DEG = 1519;
const TOPE_DOT_400_USD = 1550;

// ============================================================================
// HELPERS DETERMINISTAS
// ============================================================================

function norm(code?: string): string {
  return (code ?? '').trim().toUpperCase();
}

function esAeropuertoCO(iata: string): boolean {
  return CO_AIRPORTS.has(norm(iata));
}

function esAeropuertoUK(iata: string): boolean {
  return UK_AIRPORTS.has(norm(iata));
}

function esAeropuertoEU(iata: string): boolean {
  return EU_AIRPORTS.has(norm(iata));
}

function esAeropuertoUS(iata: string): boolean {
  return US_AIRPORTS.has(norm(iata));
}

function esAerolineaUK(iata: string): boolean {
  return UK_CARRIERS.has(norm(iata));
}

function esAerolineaEU(iata: string): boolean {
  return EU_CARRIERS.has(norm(iata));
}

function parseDateOnly(dateStr: string): Date {
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Fecha inválida: ${dateStr}`);
  }
  return d;
}

function addYearsISO(dateStr: string, years: number): string {
  const d = parseDateOnly(dateStr);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}

function calcularRetrasoMinutosTramo(tramo: TramoInput): number {
  if (typeof tramo.retraso_minutos === 'number' && tramo.retraso_minutos >= 0) {
    return tramo.retraso_minutos;
  }
  if (tramo.fecha_programada_llegada && tramo.fecha_real_llegada) {
    const prog = new Date(tramo.fecha_programada_llegada).getTime();
    const real = new Date(tramo.fecha_real_llegada).getTime();
    if (!Number.isNaN(prog) && !Number.isNaN(real)) {
      return Math.max(0, Math.round((real - prog) / 60000));
    }
  }
  return 0;
}

function esFallaTecnicaReportada(input: EvaluacionInput): boolean {
  if (input.falla_tecnica === true) return true;
  const motivo = (input.motivo_extraordinario ?? '').toLowerCase();
  return (
    motivo.includes('tecnic') ||
    motivo.includes('técnic') ||
    motivo.includes('mecan') ||
    motivo.includes('mecán') ||
    motivo.includes('mantenimiento') ||
    motivo.includes('tripulacion') ||
    motivo.includes('tripulación')
  );
}

function hayCircunstanciaExtraordinariaReal(input: EvaluacionInput): boolean {
  // Las fallas técnicas o operativas de tripulación NUNCA eximen bajo EU261/UK261
  if (esFallaTecnicaReportada(input)) {
    return false;
  }
  const metarEnAlgunTramo = input.tramos.some((t) => t.metar_severo === true);
  return Boolean(input.circunstancias_extraordinarias || metarEnAlgunTramo);
}

function calcularModeloCobroMotor2y3(input: EvaluacionInput): {
  modelo_cobro: ModeloCobro;
  porcentaje_comision: number;
  pago_fijo_monto: number;
} {
  const esGrupo = input.pasajeros >= 3;
  const esEjecutiva = input.clase_ejecutiva === true;
  const danosAltos = (input.valor_danos_cop ?? 0) > UMBRAL_DANOS_COMISION_COP;

  if (esGrupo || esEjecutiva || danosAltos) {
    return {
      modelo_cobro: 'comision',
      porcentaje_comision: COMISION_ESTANDAR,
      pago_fijo_monto: 0,
    };
  }

  return {
    modelo_cobro: 'pago_fijo',
    porcentaje_comision: 0,
    pago_fijo_monto: PAGO_FIJO_COP,
  };
}

function rechazar(
  pasajeros: number,
  motivo: string,
  plazos: PlazosLegales,
  modelo: ModeloCobro = 'pago_fijo',
): VeredictoLegal {
  return {
    elegible: false,
    ley: 'NO_ELEGIBLE',
    monto: 0,
    moneda: 'COP',
    pasajeros,
    modelo_cobro: modelo,
    porcentaje_comision: 0,
    pago_fijo_monto: 0,
    motivo_rechazo: motivo,
    plazos,
  };
}

// ============================================================================
// MOTOR 3: MONTREAL 1999 / LEY 701 DE 2001 (EQUIPAJE)
// ============================================================================

function evaluarMotor3Montreal(input: EvaluacionInput, fechaEval: string): VeredictoLegal {
  const pasajeros = Math.max(1, input.pasajeros);
  const prescripcionLimite = addYearsISO(input.fecha_incidente, 2);
  const dentroPrescripcion = parseDateOnly(fechaEval) <= parseDateOnly(prescripcionLimite);
  const cobro = calcularModeloCobroMotor2y3(input);

  const tramos = [...input.tramos].sort((a, b) => a.orden - b.orden);
  const origen = norm(tramos[0]?.origen_iata);
  const destino = norm(tramos[tramos.length - 1]?.destino_iata);
  const esInternacional = origen !== '' && destino !== '' && origen !== destino &&
    !(esAeropuertoCO(origen) && esAeropuertoCO(destino));

  const caducidadDias =
    input.tipo_incidente === 'maleta_danada' ? 7 : 21;

  const plazos: PlazosLegales = {
    prescripcion_anos: 2,
    prescripcion_fecha_limite: prescripcionLimite,
    respuesta_aerolinea_dias_habiles: 15,
    caducidad_montreal_dias: caducidadDias,
    dentro_de_plazo: dentroPrescripcion,
  };

  if (!esInternacional) {
    return rechazar(
      pasajeros,
      'El Convenio de Montreal solo aplica a vuelos internacionales.',
      { ...plazos, dentro_de_plazo: false },
      cobro.modelo_cobro,
    );
  }

  if (!dentroPrescripcion) {
    return rechazar(
      pasajeros,
      'Acción prescrita: han transcurrido más de 2 años desde el incidente (Art. 35 Convenio de Montreal).',
      plazos,
      cobro.modelo_cobro,
    );
  }

  if (!input.numero_pir || input.numero_pir.trim().length < 3) {
    return rechazar(
      pasajeros,
      'Se requiere el número de reporte PIR (Property Irregularity Report) emitido en el aeropuerto.',
      plazos,
      cobro.modelo_cobro,
    );
  }

  if (input.tiene_facturas !== true) {
    return rechazar(
      pasajeros,
      'Se requieren facturas o recibos que acrediten los gastos o daños del equipaje.',
      plazos,
      cobro.modelo_cobro,
    );
  }

  if (input.tipo_incidente === 'maleta_danada') {
    const dias = input.dias_desde_entrega_equipaje ?? 0;
    if (dias > 7) {
      return rechazar(
        pasajeros,
        'Caducidad Art. 31 Convenio de Montreal: el daño al equipaje debe protestarse dentro de los 7 días calendario siguientes a la recepción.',
        { ...plazos, dentro_de_plazo: false },
        cobro.modelo_cobro,
      );
    }
  } else if (input.tipo_incidente === 'maleta_retrasada') {
    const dias = input.dias_desde_entrega_equipaje ?? 0;
    if (dias > 21) {
      return rechazar(
        pasajeros,
        'Caducidad Art. 31 Convenio de Montreal: el retraso de equipaje debe protestarse dentro de los 21 días calendario desde la entrega.',
        { ...plazos, dentro_de_plazo: false },
        cobro.modelo_cobro,
      );
    }
  } else if (input.tipo_incidente === 'maleta_perdida') {
    const diasSinEntrega = input.dias_sin_entrega_equipaje ?? 0;
    if (diasSinEntrega <= 21) {
      return rechazar(
        pasajeros,
        'Para declarar pérdida definitiva bajo Montreal 1999 deben haber transcurrido más de 21 días sin entrega del equipaje.',
        plazos,
        cobro.modelo_cobro,
      );
    }
  }

  return {
    elegible: true,
    ley: 'MONTREAL_1999',
    monto: TOPE_MONTREAL_DEG * pasajeros,
    moneda: 'DEG',
    pasajeros,
    modelo_cobro: cobro.modelo_cobro,
    porcentaje_comision: cobro.porcentaje_comision,
    pago_fijo_monto: cobro.pago_fijo_monto,
    motivo_rechazo: null,
    plazos,
  };
}

// ============================================================================
// MOTOR 1: EU261 / UK261
// ============================================================================

function detectarJurisdiccionEuropea(tramos: TramoInput[]): 'UK261' | 'EU261' | null {
  const primerTramo = tramos[0];
  const ultimoTramo = tramos[tramos.length - 1];
  const origen = norm(primerTramo.origen_iata);
  const destino = norm(ultimoTramo.destino_iata);

  // Carrier principal del tramo afectado (o del primer tramo)
  const carrierPrincipal = norm(primerTramo.aerolinea_operadora_iata);
  const algunCarrierUK = tramos.some((t) => esAerolineaUK(t.aerolinea_operadora_iata));
  const algunCarrierEU = tramos.some((t) => esAerolineaEU(t.aerolinea_operadora_iata));

  // UK261: Sale de UK (cualquier aerolínea) OR llega a UK desde fuera en aerolínea UK
  if (esAeropuertoUK(origen)) {
    return 'UK261';
  }
  if (esAeropuertoUK(destino) && (esAerolineaUK(carrierPrincipal) || algunCarrierUK)) {
    return 'UK261';
  }

  // EU261: Sale de EU (cualquier aerolínea) OR llega a EU desde CO/fuera en aerolínea EU
  if (esAeropuertoEU(origen)) {
    return 'EU261';
  }
  if (esAeropuertoEU(destino) && (esAerolineaEU(carrierPrincipal) || algunCarrierEU)) {
    return 'EU261';
  }

  return null;
}

function evaluarMotor1Europa(
  input: EvaluacionInput,
  ley: 'EU261' | 'UK261',
  fechaEval: string,
): VeredictoLegal {
  const pasajeros = Math.max(1, input.pasajeros);
  const prescripcionAnos = 5;
  const prescripcionLimite = addYearsISO(input.fecha_incidente, prescripcionAnos);
  const dentroPrescripcion = parseDateOnly(fechaEval) <= parseDateOnly(prescripcionLimite);

  const plazos: PlazosLegales = {
    prescripcion_anos: prescripcionAnos,
    prescripcion_fecha_limite: prescripcionLimite,
    respuesta_aerolinea_dias_habiles: 30,
    dentro_de_plazo: dentroPrescripcion,
  };

  if (!dentroPrescripcion) {
    return rechazar(
      pasajeros,
      `Reclamo prescrito: han transcurrido más de ${prescripcionAnos} años desde el vuelo.`,
      plazos,
      'comision',
    );
  }

  const tramos = [...input.tramos].sort((a, b) => a.orden - b.orden);
  const ultimoTramo = tramos[tramos.length - 1];

  // Verificar conexión en PNR separados
  if (
    (input.tipo_incidente === 'conexion_perdida' || tramos.length > 1) &&
    tramos.some((t) => t.mismo_pnr === false)
  ) {
    return rechazar(
      pasajeros,
      'Los tramos fueron comprados en reservas separadas (PNR distintos); no aplica protección de conexión única.',
      plazos,
      'comision',
    );
  }

  // Verificar exención por circunstancias extraordinarias (falla técnica NO exime)
  if (hayCircunstanciaExtraordinariaReal(input)) {
    return rechazar(
      pasajeros,
      'Exento por circunstancias extraordinarias acreditadas (clima severo METAR, huelga ATC o cierre de aeropuerto).',
      plazos,
      'comision',
    );
  }

  if (input.tipo_incidente === 'retraso' || input.tipo_incidente === 'conexion_perdida') {
    const retrasoFinalMin = calcularRetrasoMinutosTramo(ultimoTramo);
    if (retrasoFinalMin < 180) {
      return rechazar(
        pasajeros,
        `El retraso en destino final (${retrasoFinalMin} min) es inferior a las 3 horas exigidas por ${ley}.`,
        plazos,
        'comision',
      );
    }
  } else if (input.tipo_incidente === 'cancelacion') {
    const tramoCancelado = tramos.find((t) => t.cancelado) ?? tramos[0];
    const diasAviso = tramoCancelado.dias_aviso_cancelacion ?? 0;

    if (diasAviso >= 14) {
      return rechazar(
        pasajeros,
        `La aerolínea avisó la cancelación con ${diasAviso} días de antelación (>= 14 días).`,
        plazos,
        'comision',
      );
    }

    if (tramoCancelado.reemplazo_ofrecido) {
      const adelanto = tramoCancelado.reemplazo_salida_adelanto_horas ?? 0;
      const difLlegada = tramoCancelado.reemplazo_llegada_diferencia_horas ?? 99;
      if (diasAviso >= 7 && adelanto <= 2 && difLlegada < 4) {
        return rechazar(
          pasajeros,
          'Cancelación con aviso de 7 a 13 días y vuelo alternativo dentro de los márgenes legales (< 4h llegada).',
          plazos,
          'comision',
        );
      }
      if (diasAviso < 7 && adelanto <= 1 && difLlegada < 2) {
        return rechazar(
          pasajeros,
          'Cancelación con aviso < 7 días y vuelo alternativo dentro de los márgenes legales (< 2h llegada).',
          plazos,
          'comision',
        );
      }
    }
  } else if (input.tipo_incidente === 'embarque_denegado') {
    if (input.acepto_bonos_voluntarios === true) {
      return rechazar(
        pasajeros,
        'El pasajero aceptó voluntariamente bonos o compensación alternativa al momento del embarque.',
        plazos,
        'comision',
      );
    }
  }

  const montoUnitario = ley === 'UK261' ? MONTO_UK261_GBP : MONTO_EU261_EUR;
  const moneda: Moneda = ley === 'UK261' ? 'GBP' : 'EUR';

  return {
    elegible: true,
    ley,
    monto: montoUnitario * pasajeros,
    moneda,
    pasajeros,
    modelo_cobro: 'comision',
    porcentaje_comision: COMISION_ESTANDAR,
    pago_fijo_monto: 0,
    motivo_rechazo: null,
    plazos,
  };
}

// ============================================================================
// MOTOR 2: RAC 3.10 + LEY 1480 + DOT 14 CFR PART 250
// ============================================================================

function evaluarMotor2Americas(input: EvaluacionInput, fechaEval: string): VeredictoLegal {
  const pasajeros = Math.max(1, input.pasajeros);
  const prescripcionAnos = 2;
  const prescripcionLimite = addYearsISO(input.fecha_incidente, prescripcionAnos);
  const dentroPrescripcion = parseDateOnly(fechaEval) <= parseDateOnly(prescripcionLimite);
  const cobro = calcularModeloCobroMotor2y3(input);

  const plazos: PlazosLegales = {
    prescripcion_anos: prescripcionAnos,
    prescripcion_fecha_limite: prescripcionLimite,
    respuesta_aerolinea_dias_habiles: 15,
    dentro_de_plazo: dentroPrescripcion,
  };

  if (!dentroPrescripcion) {
    return rechazar(
      pasajeros,
      'Reclamo prescrito bajo normativa colombiana / transporte aéreo.',
      plazos,
      cobro.modelo_cobro,
    );
  }

  const tramos = [...input.tramos].sort((a, b) => a.orden - b.orden);
  const primerTramo = tramos[0];
  const ultimoTramo = tramos[tramos.length - 1];
  const saleDeUS = esAeropuertoUS(primerTramo.origen_iata);

  if (
    (input.tipo_incidente === 'conexion_perdida' || tramos.length > 1) &&
    tramos.some((t) => t.mismo_pnr === false)
  ) {
    return rechazar(
      pasajeros,
      'Conexión perdida con tiquetes en PNR separados; la aerolínea no responde por el segundo trayecto.',
      plazos,
      cobro.modelo_cobro,
    );
  }

  if (hayCircunstanciaExtraordinariaReal(input)) {
    return rechazar(
      pasajeros,
      'Exento por fuerza mayor o caso fortuito comprobado (clima severo / cierre de aeropuerto).',
      plazos,
      cobro.modelo_cobro,
    );
  }

  const retrasoFinalMin = calcularRetrasoMinutosTramo(ultimoTramo);

  // DOT 14 CFR Part 250: Embarque denegado involuntario saliendo de EE.UU. (> 4h de retraso)
  if (saleDeUS && input.tipo_incidente === 'embarque_denegado') {
    if (input.acepto_bonos_voluntarios === true) {
      return rechazar(
        pasajeros,
        'El pasajero cedió voluntariamente su asiento a cambio de compensación en puerta.',
        plazos,
        cobro.modelo_cobro,
      );
    }
    const tarifaUsd = input.valor_tiquete_usd ?? 400;
    const factor = retrasoFinalMin > 240 || retrasoFinalMin === 0 ? 4 : 2;
    const topeUnitario = factor === 4 ? TOPE_DOT_400_USD : 775;
    const montoUnitarioUsd = Math.min(topeUnitario, Math.round(tarifaUsd * factor));

    return {
      elegible: true,
      ley: 'DOT_250',
      monto: montoUnitarioUsd * pasajeros,
      moneda: 'USD',
      pasajeros,
      modelo_cobro: cobro.modelo_cobro,
      porcentaje_comision: cobro.porcentaje_comision,
      pago_fijo_monto: cobro.pago_fijo_monto,
      motivo_rechazo: null,
      plazos,
    };
  }

  // Validación RAC 3.10
  if (input.tipo_incidente === 'retraso' || input.tipo_incidente === 'conexion_perdida') {
    if (retrasoFinalMin <= 300) {
      return rechazar(
        pasajeros,
        `Bajo RAC 3.10 el retraso debe ser superior a 5 horas (300 min); retraso registrado: ${retrasoFinalMin} min.`,
        plazos,
        cobro.modelo_cobro,
      );
    }
  } else if (input.tipo_incidente === 'embarque_denegado') {
    if (input.acepto_bonos_voluntarios === true) {
      return rechazar(
        pasajeros,
        'El pasajero aceptó voluntariamente bonos o reubicación voluntaria.',
        plazos,
        cobro.modelo_cobro,
      );
    }
  }

  const valorBaseCop = input.valor_tiquete_cop ?? 0;
  if (valorBaseCop <= 0) {
    return rechazar(
      pasajeros,
      'Se requiere el valor del tiquete en COP para calcular el 30% de compensación RAC 3.10.',
      plazos,
      cobro.modelo_cobro,
    );
  }

  const montoRacCop = Math.round(valorBaseCop * 0.3);

  return {
    elegible: true,
    ley: 'RAC3',
    monto: montoRacCop,
    moneda: 'COP',
    pasajeros,
    modelo_cobro: cobro.modelo_cobro,
    porcentaje_comision: cobro.porcentaje_comision,
    pago_fijo_monto: cobro.pago_fijo_monto,
    motivo_rechazo: null,
    plazos,
  };
}

// ============================================================================
// PUNTO DE ENTRADA ÚNICO DEL MOTOR LEGAL
// ============================================================================

export function evaluarCasoLegal(input: EvaluacionInput): VeredictoLegal {
  if (!input.tramos || input.tramos.length === 0) {
    throw new Error('Se requiere al menos un tramo de vuelo para evaluar el caso.');
  }

  const fechaEval = input.fecha_evaluacion ?? new Date().toISOString().slice(0, 10);
  const tramosOrdenados = [...input.tramos].sort((a, b) => a.orden - b.orden);
  const inputNormalizado: EvaluacionInput = {
    ...input,
    pasajeros: Math.max(1, input.pasajeros),
    tramos: tramosOrdenados,
  };

  // Motor 3: Incidentes de equipaje
  if (
    inputNormalizado.tipo_incidente === 'maleta_danada' ||
    inputNormalizado.tipo_incidente === 'maleta_retrasada' ||
    inputNormalizado.tipo_incidente === 'maleta_perdida'
  ) {
    return evaluarMotor3Montreal(inputNormalizado, fechaEval);
  }

  // Motor 1: Jurisdicción Europea / Reino Unido
  const jurisdiccionEuropa = detectarJurisdiccionEuropea(tramosOrdenados);
  if (jurisdiccionEuropa) {
    return evaluarMotor1Europa(inputNormalizado, jurisdiccionEuropa, fechaEval);
  }

  // Motor 2: RAC 3.10 + DOT 14 CFR Part 250
  return evaluarMotor2Americas(inputNormalizado, fechaEval);
}
