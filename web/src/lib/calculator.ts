import { getAirportByCode } from '../data/airports';
import { getAirlineByCode } from '../data/airlines';

export type IncidentType =
  | 'retraso'
  | 'cancelacion'
  | 'embarque_denegado'
  | 'conexion_perdida'
  | 'maleta';

export type BaggageIssueType = 'dano' | 'retraso' | 'perdida';

export interface CalculatorInput {
  incidentType: IncidentType;
  originCode: string;
  destinationCode: string;
  airlineCode: string;
  delayHours: number;
  noticeDays: number;
  acceptedVoluntaryVoucher: boolean;
  samePnr: boolean;
  extraordinaryCircumstance: boolean;
  baggageIssue: BaggageIssueType;
  hasPir: boolean;
  daysSinceBaggageEvent: number;
  passengers: number;
  ticketValueCop: number;
  businessClass: boolean;
}

export interface CalculatorResult {
  eligible: boolean;
  motor: 'EU261' | 'UK261' | 'RAC3_DOT' | 'MONTREAL' | 'NO_APLICA';
  motorLabel: string;
  compensationHeadline: string;
  compensationDetail: string;
  feeModel: string;
  deadlineNote: string;
  rejectionReason?: string;
  whatsappUrl: string;
}

const WHATSAPP_NUMBER = '573000000000';

function formatCop(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateCompensation(input: CalculatorInput): CalculatorResult {
  const origin = getAirportByCode(input.originCode);
  const destination = getAirportByCode(input.destinationCode);
  const airline = getAirlineByCode(input.airlineCode);

  const passengers = Math.max(1, Math.min(20, Math.floor(input.passengers || 1)));
  const ticketValue = Math.max(0, input.ticketValueCop || 0);

  const originLabel = origin ? `${origin.code} (${origin.city})` : input.originCode;
  const destLabel = destination ? `${destination.code} (${destination.city})` : input.destinationCode;
  const airlineLabel = airline ? airline.name : input.airlineCode;

  const incidentLabels: Record<IncidentType, string> = {
    retraso: 'Retraso de vuelo',
    cancelacion: 'Cancelación de vuelo',
    embarque_denegado: 'Embarque denegado (sobreventa)',
    conexion_perdida: 'Conexión perdida',
    maleta: 'Problema de equipaje',
  };

  const buildWhatsappUrl = (motorText: string, estimateText: string) => {
    const msg = [
      `Hola, quiero reclamar mi vuelo con AeroCompensa Colombia.`,
      `Incidente: ${incidentLabels[input.incidentType]}.`,
      `Ruta: ${originLabel} -> ${destLabel}.`,
      `Aerolínea: ${airlineLabel}.`,
      `Pasajeros: ${passengers}.`,
      `Normativa estimada: ${motorText}.`,
      `Compensación estimada: ${estimateText}.`,
    ].join(' ');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  };

  // Motor 3: Convenio de Montreal 1999 (Equipaje internacional)
  if (input.incidentType === 'maleta') {
    const isGroupOrBusiness = passengers >= 3 || input.businessClass || ticketValue > 2500000;
    const feeModel = isGroupOrBusiness
      ? '25% comisión sobre lo recuperado (grupo 3+ pasajeros o tarifa/daño superior a $2.500.000 COP)'
      : '$69.000 COP tarifa fija de gestión (sin comisión adicional)';

    if (!input.hasPir) {
      return {
        eligible: false,
        motor: 'MONTREAL',
        motorLabel: 'Motor 3: Convenio de Montreal (Ley 701 de 2001)',
        compensationHeadline: 'Requiere reporte PIR en aeropuerto',
        compensationDetail: 'Sin el Parte de Irregularidad de Equipaje (PIR) o radicado previo, la aerolínea presume entrega conforme.',
        feeModel,
        deadlineNote: 'Daño: máximo 7 días calendario. Retraso: máximo 21 días calendario.',
        rejectionReason: 'Falta el reporte PIR emitido en el mostrador de equipajes.',
        whatsappUrl: buildWhatsappUrl('Convenio de Montreal 1999', 'Revisión de caso de equipaje sin PIR'),
      };
    }

    if (input.baggageIssue === 'dano' && input.daysSinceBaggageEvent > 7) {
      return {
        eligible: false,
        motor: 'MONTREAL',
        motorLabel: 'Motor 3: Convenio de Montreal (Ley 701 de 2001)',
        compensationHeadline: 'Plazo vencido para daño de equipaje',
        compensationDetail: 'El Art. 31 del Convenio de Montreal exige reclamar por escrito dentro de los 7 días calendario siguientes a la entrega.',
        feeModel,
        deadlineNote: 'Plazo legal: 7 días calendario desde la recepción de la maleta.',
        rejectionReason: 'Han transcurrido más de 7 días calendario desde la entrega.',
        whatsappUrl: buildWhatsappUrl('Convenio de Montreal 1999', 'Consulta de plazo para daño de equipaje'),
      };
    }

    if (input.baggageIssue === 'retraso' && input.daysSinceBaggageEvent > 21) {
      return {
        eligible: false,
        motor: 'MONTREAL',
        motorLabel: 'Motor 3: Convenio de Montreal (Ley 701 de 2001)',
        compensationHeadline: 'Plazo vencido para retraso de equipaje',
        compensationDetail: 'El reclamo formal por retraso debe presentarse dentro de los 21 días calendario desde que la maleta fue puesta a disposición.',
        feeModel,
        deadlineNote: 'Plazo legal: 21 días calendario.',
        rejectionReason: 'Han transcurrido más de 21 días calendario.',
        whatsappUrl: buildWhatsappUrl('Convenio de Montreal 1999', 'Consulta de plazo para retraso de equipaje'),
      };
    }

    return {
      eligible: true,
      motor: 'MONTREAL',
      motorLabel: 'Motor 3: Convenio de Montreal (Ley 701 de 2001)',
      compensationHeadline: `Hasta 1.519 DEG por pasajero (~$2.000 USD)`,
      compensationDetail: `Tope total estimado para ${passengers} ${passengers === 1 ? 'pasajero' : 'pasajeros'}: hasta ${(1519 * passengers).toLocaleString('es-CO')} DEG. Cubre gastos de primera necesidad con factura y reposición por pérdida definitiva (más de 21 días).`,
      feeModel,
      deadlineNote: 'Prescripción de acción judicial: 2 años desde la fecha de llegada.',
      whatsappUrl: buildWhatsappUrl('Convenio de Montreal 1999', `Hasta ${1519 * passengers} DEG`),
    };
  }

  // Determinar si aplica Motor 1 (EU261 / UK261)
  const originIsEu = origin?.region === 'EU';
  const originIsUk = origin?.region === 'UK';
  const destIsEu = destination?.region === 'EU';
  const destIsUk = destination?.region === 'UK';

  const euCarrier = Boolean(airline?.isEuOrUkCarrier && !airline?.ukCarrier);
  const ukCarrier = Boolean(airline?.ukCarrier);

  const appliesUk261 =
    originIsUk || (destIsUk && ukCarrier);
  const appliesEu261 =
    !appliesUk261 && (originIsEu || (destIsEu && (euCarrier || ukCarrier)));

  if (input.extraordinaryCircumstance) {
    return {
      eligible: false,
      motor: 'NO_APLICA',
      motorLabel: appliesUk261 ? 'UK261' : appliesEu261 ? 'EU261' : 'RAC 3.10',
      compensationHeadline: 'Posible exención por circunstancia extraordinaria',
      compensationDetail: 'El cierre de aeropuerto, clima severo comprobado (METAR) o huelga de control aéreo eximen de indemnización económica, aunque la aerolínea sigue obligada a darte asistencia (comida, hotel y reubicación). Nota: las fallas técnicas NO eximen a la aerolínea.',
      feeModel: 'Sin costo de evaluación por WhatsApp',
      deadlineNote: 'Si la aerolínea alegó clima o falla técnica sin soporte, podemos verificar el historial METAR.',
      rejectionReason: 'Circunstancia extraordinaria declarada por el usuario.',
      whatsappUrl: buildWhatsappUrl('Verificación de circunstancia extraordinaria', 'Auditoría de vuelo y METAR'),
    };
  }

  if (input.incidentType === 'embarque_denegado' && input.acceptedVoluntaryVoucher) {
    return {
      eligible: false,
      motor: 'NO_APLICA',
      motorLabel: appliesUk261 ? 'UK261' : appliesEu261 ? 'EU261' : 'RAC 3.10 / DOT',
      compensationHeadline: 'Renuncia por aceptación voluntaria de bonos',
      compensationDetail: 'Si aceptaste voluntariamente ceder tu silla a cambio de bonos o millas en puerta de embarque, pierdes el derecho a la compensación legal por sobreventa involuntaria.',
      feeModel: 'Sin costo de evaluación',
      deadlineNote: 'Aplica únicamente cuando el embarque fue denegado contra tu voluntad.',
      rejectionReason: 'Se aceptaron bonos voluntarios en puerta.',
      whatsappUrl: buildWhatsappUrl('Revisión de sobreventa', 'Consulta sobre bonos voluntarios'),
    };
  }

  if (input.incidentType === 'conexion_perdida' && !input.samePnr) {
    return {
      eligible: false,
      motor: 'NO_APLICA',
      motorLabel: 'Conexión en tiquetes separados',
      compensationHeadline: 'Sin cobertura automática (PNR separados)',
      compensationDetail: 'Cuando compras dos tiquetes independientes (códigos de reserva distintos), la primera aerolínea solo responde por su tramo individual si supera los umbrales de retraso.',
      feeModel: 'Evaluación individual del primer tramo por WhatsApp',
      deadlineNote: 'Para reclamar la conexión completa ambos vuelos deben estar bajo el mismo código de reserva (PNR).',
      rejectionReason: 'Los vuelos no pertenecen al mismo código de reserva (PNR).',
      whatsappUrl: buildWhatsappUrl('Evaluación de primer tramo', 'Revisión de PNR separados'),
    };
  }

  // Motor 1: EU261 / UK261
  if (appliesEu261 || appliesUk261) {
    const isUk = appliesUk261;
    const perPassenger = isUk ? '£520' : '600 €';
    const totalAmount = isUk
      ? `£${(520 * passengers).toLocaleString('es-CO')}`
      : `${(600 * passengers).toLocaleString('es-CO')} €`;
    const motorLabel = isUk
      ? 'Motor 1: Normativa UK261 (Reino Unido)'
      : 'Motor 1: Reglamento (CE) 261/2004 (Unión Europea)';

    let eligible = false;
    let reason = '';

    if (input.incidentType === 'retraso' || input.incidentType === 'conexion_perdida') {
      eligible = input.delayHours >= 3;
      reason = eligible
        ? `Llegada al destino final con ${input.delayHours} horas de retraso (umbral mínimo: 3 horas según sentencia Sturgeon del TJUE).`
        : `Para EU261/UK261 el retraso al llegar al destino final debe ser de al menos 3 horas (ingresaste ${input.delayHours} h).`;
    } else if (input.incidentType === 'cancelacion') {
      eligible = input.noticeDays < 14;
      reason = eligible
        ? `Cancelación avisada con ${input.noticeDays} días de anticipación (menos de 14 días sin ruta alternativa equivalente).`
        : `Si la aerolínea avisó con 14 o más días de anticipación no hay indemnización fija, aunque sí reembolso o reubicación.`;
    } else if (input.incidentType === 'embarque_denegado') {
      eligible = true;
      reason = 'Denegación involuntaria de embarque por sobreventa.';
    }

    return {
      eligible,
      motor: isUk ? 'UK261' : 'EU261',
      motorLabel,
      compensationHeadline: eligible
        ? `${totalAmount} en efectivo (${perPassenger} por pasajero)`
        : 'No alcanza el umbral de compensación EU261/UK261',
      compensationDetail: reason,
      feeModel: '0 COP por adelantado. Comisión del 20% al 25% únicamente si recuperamos tu dinero.',
      deadlineNote: isUk
        ? 'Prescripción legal: hasta 6 años (Reino Unido).'
        : 'Prescripción legal: hasta 5 años (España) o 3 años (Alemania/Francia).',
      rejectionReason: eligible ? undefined : reason,
      whatsappUrl: buildWhatsappUrl(isUk ? 'UK261' : 'EU261', eligible ? totalAmount : 'Evaluación gratuita'),
    };
  }

  // Motor 2: RAC 3.10 + Ley 1480 + DOT 14 CFR Part 250
  const isGroupOrBusiness = passengers >= 3 || input.businessClass || ticketValue > 2500000;
  const feeModel = isGroupOrBusiness
    ? '25% comisión sobre el monto recuperado (grupo de 3+ pasajeros, clase ejecutiva o cuantía superior a $2.500.000 COP)'
    : '$69.000 COP tarifa fija única de radicación PQR y seguimiento ante SIC (sin comisión sobre tu compensación)';

  const thirtyPercent = Math.round(ticketValue * 0.3 * passengers);
  const dotApplies = origin?.region === 'US' && input.incidentType === 'embarque_denegado';

  let eligible = false;
  let detail = '';

  if (input.incidentType === 'retraso' || input.incidentType === 'conexion_perdida') {
    eligible = input.delayHours > 5;
    detail = eligible
      ? `Retraso imputable superior a 5 horas (${input.delayHours} h). Bajo el RAC 3.10 de la Aerocivil corresponde el 30% del valor del trayecto en efectivo, además de alimentación y hospedaje si aplica.`
      : `El RAC 3.10 exige un retraso superior a 5 horas para activar la compensación del 30% en efectivo (ingresaste ${input.delayHours} h). Entre 1 y 5 horas corresponden refrigerios, llamadas y alojamiento según horario.`;
  } else if (input.incidentType === 'cancelacion') {
    eligible = true;
    detail = 'En cancelación imputable a la aerolínea bajo RAC 3.10 corresponde reembolso o reubicación más compensación del 30% del trayecto en efectivo.';
  } else if (input.incidentType === 'embarque_denegado') {
    eligible = true;
    detail = dotApplies
      ? 'Vuelo saliendo de EE. UU. con denegación involuntaria: aplica protección DOT 14 CFR Part 250 de hasta el 400% de la tarifa de ida (tope aproximado $1.550 USD) si la reubicación supera 4 horas.'
      : 'Denegación involuntaria de embarque bajo RAC 3.10: corresponde compensación mínima del 30% del valor del trayecto en efectivo, además de reubicación.';
  }

  const headline = !eligible
    ? 'Sin compensación económica del 30% (aplica asistencia)'
    : dotApplies
      ? 'Hasta 400% de la tarifa (~$1.550 USD) bajo DOT'
      : ticketValue > 0
        ? `${formatCop(thirtyPercent)} (30% del tiquete)`
        : '30% del valor del trayecto en efectivo';

  return {
    eligible,
    motor: 'RAC3_DOT',
    motorLabel: dotApplies
      ? 'Motor 2: DOT 14 CFR Part 250 + RAC 3.10'
      : 'Motor 2: RAC 3.10 (Aerocivil) + Ley 1480 (SIC)',
    compensationHeadline: headline,
    compensationDetail: detail,
    feeModel,
    deadlineNote: 'La aerolínea tiene 15 días hábiles para responder la PQR antes de escalar demanda ante la SIC.',
    rejectionReason: eligible ? undefined : detail,
    whatsappUrl: buildWhatsappUrl(dotApplies ? 'DOT + RAC 3' : 'RAC 3.10 / SIC', headline),
  };
}
