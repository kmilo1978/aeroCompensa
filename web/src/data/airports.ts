export type AirportRegion = 'CO' | 'EU' | 'UK' | 'US' | 'AMERICAS';

export interface Airport {
  code: string;
  city: string;
  country: string;
  region: AirportRegion;
}

export const AIRPORTS: Airport[] = [
  // Colombia
  { code: 'BOG', city: 'Bogotá', country: 'Colombia', region: 'CO' },
  { code: 'MDE', city: 'Medellín (Rionegro)', country: 'Colombia', region: 'CO' },
  { code: 'CLO', city: 'Cali', country: 'Colombia', region: 'CO' },
  { code: 'CTG', city: 'Cartagena', country: 'Colombia', region: 'CO' },
  { code: 'BAQ', city: 'Barranquilla', country: 'Colombia', region: 'CO' },
  { code: 'BGA', city: 'Bucaramanga', country: 'Colombia', region: 'CO' },
  { code: 'PEI', city: 'Pereira', country: 'Colombia', region: 'CO' },
  { code: 'ADZ', city: 'San Andrés', country: 'Colombia', region: 'CO' },

  // Europa (UE / EEE)
  { code: 'MAD', city: 'Madrid', country: 'España', region: 'EU' },
  { code: 'BCN', city: 'Barcelona', country: 'España', region: 'EU' },
  { code: 'CDG', city: 'París (Charles de Gaulle)', country: 'Francia', region: 'EU' },
  { code: 'AMS', city: 'Ámsterdam', country: 'Países Bajos', region: 'EU' },
  { code: 'FRA', city: 'Fráncfort', country: 'Alemania', region: 'EU' },
  { code: 'MUC', city: 'Múnich', country: 'Alemania', region: 'EU' },
  { code: 'FCO', city: 'Roma (Fiumicino)', country: 'Italia', region: 'EU' },
  { code: 'LIS', city: 'Lisboa', country: 'Portugal', region: 'EU' },

  // Reino Unido (UK261)
  { code: 'LHR', city: 'Londres (Heathrow)', country: 'Reino Unido', region: 'UK' },
  { code: 'LGW', city: 'Londres (Gatwick)', country: 'Reino Unido', region: 'UK' },

  // Estados Unidos (DOT + RAC 3)
  { code: 'MIA', city: 'Miami', country: 'Estados Unidos', region: 'US' },
  { code: 'JFK', city: 'Nueva York (JFK)', country: 'Estados Unidos', region: 'US' },
  { code: 'FLL', city: 'Fort Lauderdale', country: 'Estados Unidos', region: 'US' },
  { code: 'MCO', city: 'Orlando', country: 'Estados Unidos', region: 'US' },
  { code: 'IAH', city: 'Houston', country: 'Estados Unidos', region: 'US' },
  { code: 'ATL', city: 'Atlanta', country: 'Estados Unidos', region: 'US' },

  // América Latina y Caribe
  { code: 'MEX', city: 'Ciudad de México', country: 'México', region: 'AMERICAS' },
  { code: 'CUN', city: 'Cancún', country: 'México', region: 'AMERICAS' },
  { code: 'PTY', city: 'Ciudad de Panamá', country: 'Panamá', region: 'AMERICAS' },
  { code: 'LIM', city: 'Lima', country: 'Perú', region: 'AMERICAS' },
  { code: 'SCL', city: 'Santiago', country: 'Chile', region: 'AMERICAS' },
  { code: 'GRU', city: 'São Paulo', country: 'Brasil', region: 'AMERICAS' },
  { code: 'EZE', city: 'Buenos Aires', country: 'Argentina', region: 'AMERICAS' },
  { code: 'YYZ', city: 'Toronto', country: 'Canadá', region: 'AMERICAS' },
];

export function getAirportByCode(code: string): Airport | undefined {
  return AIRPORTS.find((a) => a.code === code);
}
