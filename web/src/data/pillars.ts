import { IncidentType } from '../lib/calculator';

export interface PillarContent {
  slug: string;
  title: string;
  subtitle: string;
  badge: string;
  defaultIncident: IncidentType;
  legalBasis: string;
  keyFacts: { label: string; value: string }[];
  sections: { heading: string; body: string; bullets?: string[] }[];
}

export const PILLAR_PAGES: Record<string, PillarContent> = {
  'como-reclamar': {
    slug: 'como-reclamar',
    badge: 'Guía paso a paso',
    title: 'Cómo reclamar una compensación por tu vuelo desde Colombia',
    subtitle:
      'Proceso completo para exigir tu indemnización en efectivo ante aerolíneas europeas, estadounidenses o latinoamericanas sin perder tiempo en formularios confusos.',
    defaultIncident: 'retraso',
    legalBasis: 'EU261 / UK261, RAC 3.10 de la Aerocivil, Ley 1480 y Convenio de Montreal',
    keyFacts: [
      { label: 'Canal de radicación', value: 'WhatsApp + PQR formal' },
      { label: 'Respuesta aerolínea (CO)', value: '15 días hábiles' },
      { label: 'Prescripción Europa', value: 'Hasta 5 años (España)' },
    ],
    sections: [
      {
        heading: '1. Conserva tu código de reserva (PNR) y pase de abordar',
        body: 'El pase de abordar (físico o digital) y el correo de confirmación con el PNR de 6 caracteres son la prueba principal de tu contrato de transporte. En casos de equipaje, solicita el reporte PIR antes de salir de la zona de bandas.',
      },
      {
        heading: '2. Identifica la normativa que más dinero te reconoce',
        body: 'No todos los vuelos se reclaman igual. Si volaste hacia Europa en Iberia, Air France, KLM, Air Europa o Lufthansa, o regresaste desde Europa con cualquier aerolínea (incluidas Avianca y LATAM), aplica el Reglamento (CE) 261/2004 con 600 € por pasajero.',
        bullets: [
          'Europa y Reino Unido: 600 € o £520 en efectivo.',
          'América (EE. UU., Panamá, México, Suramérica): 30% del valor del trayecto bajo RAC 3.10.',
          'Sobreventa saliendo de EE. UU.: hasta 400% de la tarifa bajo norma DOT 14 CFR 250.',
        ],
      },
      {
        heading: '3. Radicación jurídica formal y escalamiento',
        body: 'Si la aerolínea rechaza la PQR inicial o guarda silencio tras 15 días hábiles en Colombia, escalamos el expediente ante la Superintendencia de Industria y Comercio (SIC) o ante la autoridad europea competente (como AESA en España).',
      },
    ],
  },
  'tu-compensacion': {
    slug: 'tu-compensacion',
    badge: 'Montos y tarifas',
    title: 'Tu compensación aérea: montos oficiales y modelo de cobro',
    subtitle:
      'Conoce exactamente cuánto te corresponde en euros, libras esterlinas, pesos colombianos o Derechos Especiales de Giro (DEG) y cómo funcionan nuestras tarifas.',
    defaultIncident: 'retraso',
    legalBasis: 'Art. 7 Reg. (CE) 261/2004, RAC 3.10.2.13 y Art. 22 Convenio de Montreal',
    keyFacts: [
      { label: 'Vuelos Europa (EU261)', value: '600 € por pasajero' },
      { label: 'Reino Unido (UK261)', value: '£520 por pasajero' },
      { label: 'América (RAC 3.10)', value: '30% del trayecto en efectivo' },
    ],
    sections: [
      {
        heading: 'Montos por tipo de ruta internacional',
        body: 'Las distancias entre Colombia y Europa superan los 3.500 kilómetros, por lo que casi la totalidad de vuelos transatlánticos entran en la banda máxima de compensación europea.',
        bullets: [
          'Colombia <-> Unión Europea (bajo EU261): 600 € por pasajero adulto o niño con silla.',
          'Colombia <-> Reino Unido (bajo UK261): £520 por pasajero.',
          'Colombia <-> América (bajo RAC 3.10): 30% del valor del segmento afectado en dinero.',
          'Equipaje internacional (Convenio de Montreal): hasta 1.519 DEG (~$2.000 USD) por pasajero.',
        ],
      },
      {
        heading: 'Estructura transparente de honorarios',
        body: 'Para casos en Europa y Reino Unido no pagas nada por adelantado: nuestra comisión es del 20% al 25% únicamente si recuperamos tu dinero. Para América y equipaje manejamos tarifa fija de $69.000 COP, o comisión del 25% para grupos de 3 o más pasajeros, tiquetes en clase ejecutiva o cuantías mayores a $2.500.000 COP.',
      },
    ],
  },
  'vuelo-retrasado': {
    slug: 'vuelo-retrasado',
    badge: 'Retraso de vuelo',
    title: 'Reclamar por vuelo internacional retrasado',
    subtitle:
      'Si llegaste tarde a tu destino final por demoras operativas, mantenimiento de aeronave o rotación de tripulación, la aerolínea debe compensarte en efectivo.',
    defaultIncident: 'retraso',
    legalBasis: 'Sentencia TJUE Sturgeon (C-402/07), Reg. (CE) 261/2004 y RAC 3.10',
    keyFacts: [
      { label: 'Umbral Europa / UK', value: '3 horas o más en destino' },
      { label: 'Umbral América (RAC 3)', value: 'Más de 5 horas' },
      { label: 'Fallas técnicas', value: 'NO eximen a la aerolínea' },
    ],
    sections: [
      {
        heading: 'El tiempo se mide al abrirse las puertas en el destino final',
        body: 'Aunque el vuelo haya despegado con menos retraso, lo que determina tu derecho en Europa es la hora real de llegada al aeropuerto final (momento en que se abre al menos una puerta del avión). Si supera 3 horas bajo EU261/UK261, aplica 600 € o £520.',
      },
      {
        heading: 'Las fallas técnicas no son circunstancia extraordinaria',
        body: 'Las aerolíneas suelen rechazar reclamos alegando "mantenimiento no programado" o "problemas operacionales". Tanto el Tribunal de Justicia de la Unión Europea como la Aerocivil establecen que el mantenimiento de la flota es responsabilidad ordinaria de la aerolínea.',
      },
    ],
  },
  'vuelo-cancelado': {
    slug: 'vuelo-cancelado',
    badge: 'Cancelación de vuelo',
    title: 'Reclamar por vuelo internacional cancelado',
    subtitle:
      'Además del reembolso o la reubicación en otro vuelo, tienes derecho a indemnización económica si te avisaron con poca anticipación.',
    defaultIncident: 'cancelacion',
    legalBasis: 'Art. 5 Reg. (CE) 261/2004 y RAC 3.10.2.13.3',
    keyFacts: [
      { label: 'Preaviso crítico (UE)', value: 'Menos de 14 días' },
      { label: 'Compensación UE / UK', value: '600 € / £520' },
      { label: 'Compensación RAC 3', value: '30% adicional al reembolso' },
    ],
    sections: [
      {
        heading: 'Cuándo procede la indemnización por cancelación',
        body: 'Si la aerolínea canceló tu vuelo con menos de 14 días de anticipación respecto a la fecha programada y no te ofreció una ruta alternativa con horarios muy cercanos al original, corresponde indemnización económica completa además de tu derecho de asistencia y reubicación.',
      },
      {
        heading: 'Reembolso del tiquete vs. compensación adicional',
        body: 'Recibir la devolución del dinero del tiquete o aceptar un vuelo alternativo en otra fecha no elimina tu derecho a la compensación económica por los perjuicios de la cancelación imputable.',
      },
    ],
  },
  'embarque-denegado': {
    slug: 'embarque-denegado',
    badge: 'Sobreventa (Overbooking)',
    title: 'Embarque denegado por sobreventa de tiquetes',
    subtitle:
      'Si tenías reserva confirmada, llegaste a tiempo al aeropuerto y te dejaron en tierra por falta de sillas, la ley protege tu compensación inmediata.',
    defaultIncident: 'embarque_denegado',
    legalBasis: 'Art. 4 Reg. (CE) 261/2004, RAC 3.10.2.13.4 y DOT 14 CFR Part 250',
    keyFacts: [
      { label: 'Europa / UK', value: '600 € / £520 inmediatos' },
      { label: 'Saliendo de EE. UU.', value: 'Hasta 400% (~$1.550 USD)' },
      { label: 'Condición clave', value: 'NO aceptar bonos voluntarios' },
    ],
    sections: [
      {
        heading: 'Nunca firmes cesión voluntaria si quieres la compensación legal',
        body: 'En puerta de embarque las aerolíneas buscan voluntarios ofreciendo bonos de viaje o millas. Si aceptas voluntariamente, pierdes el derecho a la indemnización obligatoria por sobreventa involuntaria.',
      },
      {
        heading: 'Protección reforzada saliendo desde Estados Unidos',
        body: 'Si tu vuelo partía de Miami, Nueva York, Fort Lauderdale u otro aeropuerto estadounidense y te negaron el embarque contra tu voluntad, la normativa del Departamento de Transporte (DOT) exige pagar hasta el 400% de la tarifa de ida en efectivo (con tope aproximado de $1.550 USD) si el vuelo alternativo llega más de 4 horas tarde.',
      },
    ],
  },
  'conexion-perdida': {
    slug: 'conexion-perdida',
    badge: 'Escalas y conexiones',
    title: 'Conexión perdida por retraso del primer vuelo',
    subtitle:
      'Si compraste tu itinerario bajo un solo código de reserva (PNR) y perdiste el segundo vuelo por culpa del primero, se evalúa el retraso total en tu destino final.',
    defaultIncident: 'conexion_perdida',
    legalBasis: 'Sentencia TJUE Folkerts (C-11/11) y RAC 3.10 sobre itinerarios en conexión',
    keyFacts: [
      { label: 'Requisito esencial', value: 'Mismo código PNR' },
      { label: 'Cálculo de retraso', value: 'Hora real en destino final' },
      { label: 'Hubs frecuentes', value: 'MAD, CDG, AMS, FRA, PTY, MIA' },
    ],
    sections: [
      {
        heading: 'Un solo código de reserva (PNR) protege todo el viaje',
        body: 'Incluso si el primer tramo se retrasó solo 50 minutos pero eso te hizo perder la conexión en Madrid, París, Ámsterdam o Ciudad de Panamá y llegaste 4 horas tarde a tu destino final, el caso es reclamable como un único viaje bajo la sentencia Folkerts.',
      },
      {
        heading: 'Qué ocurre con tiquetes comprados por separado',
        body: 'Si compraste dos tiquetes independientes (dos PNR distintos), las aerolíneas no responden por la pérdida de la segunda reserva, aunque sí puedes reclamar por el primer vuelo si este superó por sí solo los umbrales de retraso.',
      },
    ],
  },
  'maleta-perdida': {
    slug: 'maleta-perdida',
    badge: 'Equipaje internacional',
    title: 'Maleta perdida, retrasada o dañada en vuelo internacional',
    subtitle:
      'El Convenio de Montreal obliga a las aerolíneas a responder por tu equipaje facturado hasta por 1.519 DEG (~$2.000 USD) por pasajero.',
    defaultIncident: 'maleta',
    legalBasis: 'Convenio de Montreal de 1999 (Ley 701 de 2001 en Colombia)',
    keyFacts: [
      { label: 'Plazo por daño', value: 'Máximo 7 días calendario' },
      { label: 'Plazo por retraso', value: 'Máximo 21 días calendario' },
      { label: 'Tope máximo', value: '1.519 DEG por pasajero' },
    ],
    sections: [
      {
        heading: 'Plazos fatales que no puedes dejar vencer',
        body: 'El artículo 31 del Convenio de Montreal fija plazos perentorios contados en días calendario. Si no radicas la protesta escrita dentro del tiempo legal, pierdes la acción contra la aerolínea.',
        bullets: [
          'Equipaje dañado o saqueado: 7 días calendario desde que recibiste la maleta.',
          'Equipaje retrasado: 21 días calendario desde que la maleta fue puesta a tu disposición.',
          'Pérdida definitiva: se declara jurídicamente perdida cuando supera 21 días sin aparecer.',
        ],
      },
      {
        heading: 'Documentos indispensables para reclamar equipaje',
        body: 'Conserva el Parte de Irregularidad de Equipaje (PIR) emitido en el aeropuerto, la colilla del equipaje (bag tag) y todas las facturas de ropa, aseo o artículos de primera necesidad que hayas tenido que comprar mientras aparecía tu maleta.',
      },
    ],
  },
};
