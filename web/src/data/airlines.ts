export interface Airline {
  code: string;
  name: string;
  country: string;
  isEuOrUkCarrier: boolean;
  ukCarrier?: boolean;
  primaryMotor: string;
  typicalRoutes: string;
  notes: string;
}

export const AIRLINES: Airline[] = [
  {
    code: 'IB',
    name: 'Iberia',
    country: 'España',
    isEuOrUkCarrier: true,
    primaryMotor: 'EU261 (600 €)',
    typicalRoutes: 'BOG - MAD, CLO - MAD, MDE - MAD',
    notes: 'Aerolínea comunitaria. Aplica Reglamento (CE) 261/2004 tanto saliendo de Colombia hacia Europa como regresando a Colombia.',
  },
  {
    code: 'AF',
    name: 'Air France',
    country: 'Francia',
    isEuOrUkCarrier: true,
    primaryMotor: 'EU261 (600 €)',
    typicalRoutes: 'BOG - CDG y conexiones europeas',
    notes: 'Aerolínea comunitaria. Cubre vuelos desde y hacia Colombia, incluidas conexiones perdidas bajo un mismo PNR.',
  },
  {
    code: 'KL',
    name: 'KLM',
    country: 'Países Bajos',
    isEuOrUkCarrier: true,
    primaryMotor: 'EU261 (600 €)',
    typicalRoutes: 'BOG - AMS, CTG - AMS',
    notes: 'Aerolínea comunitaria. Aplica 600 € en retrasos de 3 horas o más en destino final y cancelaciones sin preaviso.',
  },
  {
    code: 'UX',
    name: 'Air Europa',
    country: 'España',
    isEuOrUkCarrier: true,
    primaryMotor: 'EU261 (600 €)',
    typicalRoutes: 'BOG - MAD, MDE - MAD',
    notes: 'Aerolínea comunitaria. Susceptible de reclamación ante AESA o vía judicial en España por hasta 5 años.',
  },
  {
    code: 'LH',
    name: 'Lufthansa',
    country: 'Alemania',
    isEuOrUkCarrier: true,
    primaryMotor: 'EU261 (600 €)',
    typicalRoutes: 'BOG - FRA y conexiones',
    notes: 'Aerolínea comunitaria. Las fallas técnicas operativas no eximen del pago de la compensación de 600 €.',
  },
  {
    code: 'BA',
    name: 'British Airways',
    country: 'Reino Unido',
    isEuOrUkCarrier: true,
    ukCarrier: true,
    primaryMotor: 'UK261 (£520)',
    typicalRoutes: 'BOG - LHR / LGW',
    notes: 'Aerolínea británica. Aplica normativa UK261 con compensación estándar de £520 para trayectos transatlánticos.',
  },
  {
    code: 'AV',
    name: 'Avianca',
    country: 'Colombia',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / EU261 (vuelo desde UE)',
    typicalRoutes: 'BOG - MAD, BCN, LHR, MIA, JFK, MEX, PTY',
    notes: 'Si el vuelo despega desde Europa o Reino Unido hacia Colombia, aplica EU261/UK261 (600 € o £520). Desde Colombia aplica RAC 3.10 (30% del trayecto).',
  },
  {
    code: 'LA',
    name: 'LATAM Airlines',
    country: 'Chile / Colombia',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / EU261 (vuelo desde UE)',
    typicalRoutes: 'BOG - MAD, MIA, LIM, SCL, GRU',
    notes: 'Regreso desde Madrid a Colombia está cubierto por EU261. Rutas en América aplican RAC 3.10 y Convenio de Montreal.',
  },
  {
    code: 'CM',
    name: 'Copa Airlines',
    country: 'Panamá',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3.10 / Montreal',
    typicalRoutes: 'BOG, MDE, CLO, CTG - PTY y conexiones a EE. UU. o Caribe',
    notes: 'Muy frecuente en conexiones perdidas en Tocumen (PTY) bajo un mismo tiquete.',
  },
  {
    code: 'AA',
    name: 'American Airlines',
    country: 'Estados Unidos',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / DOT 14 CFR 250',
    typicalRoutes: 'BOG, MDE, CLO, CTG - MIA, JFK',
    notes: 'Saliendo de EE. UU. con sobreventa involuntaria aplica protección DOT de hasta 400% de la tarifa (tope ~$1.550 USD).',
  },
  {
    code: 'UA',
    name: 'United Airlines',
    country: 'Estados Unidos',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / DOT 14 CFR 250',
    typicalRoutes: 'BOG - IAH, EWR',
    notes: 'Aplica RAC 3.10 desde Colombia y reglas DOT en denegación involuntaria de embarque desde EE. UU.',
  },
  {
    code: 'DL',
    name: 'Delta Air Lines',
    country: 'Estados Unidos',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / DOT 14 CFR 250',
    typicalRoutes: 'BOG, CTG - ATL, JFK',
    notes: 'Cubre retrasos imputables mayores a 5 horas y daños de equipaje bajo Convenio de Montreal.',
  },
  {
    code: 'AM',
    name: 'Aeroméxico',
    country: 'México',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3.10 / Montreal',
    typicalRoutes: 'BOG, MDE - MEX',
    notes: 'Aplica RAC 3.10 en salidas desde Colombia y Convenio de Montreal para equipaje internacional.',
  },
  {
    code: 'NK',
    name: 'Spirit Airlines',
    country: 'Estados Unidos',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3 / DOT 14 CFR 250',
    typicalRoutes: 'BOG, MDE, CLO, CTG - FLL, MCO',
    notes: 'Las aerolíneas de bajo costo también están obligadas a compensar bajo RAC 3.10 y DOT.',
  },
  {
    code: 'P5',
    name: 'Wingo',
    country: 'Colombia',
    isEuOrUkCarrier: false,
    primaryMotor: 'RAC 3.10 / Montreal',
    typicalRoutes: 'BOG, MDE - PTY, CUN, SJO, PUJ',
    notes: 'Vuelos internacionales desde Colombia cuentan con protección RAC 3.10 ante retrasos superiores a 5 horas.',
  },
];

export function getAirlineByCode(code: string): Airline | undefined {
  return AIRLINES.find((a) => a.code === code);
}
