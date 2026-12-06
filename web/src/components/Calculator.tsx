import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Clock,
  Plane,
  Luggage,
  Ban,
  GitBranch,
  XCircle,
} from 'lucide-react';
import { AIRPORTS } from '../data/airports';
import { AIRLINES } from '../data/airlines';
import {
  BaggageIssueType,
  calculateCompensation,
  IncidentType,
} from '../lib/calculator';

interface CalculatorProps {
  defaultIncident?: IncidentType;
  defaultAirline?: string;
  compactTitle?: string;
}

const INCIDENT_OPTIONS: {
  id: IncidentType;
  label: string;
  icon: typeof Clock;
}[] = [
  { id: 'retraso', label: 'Retraso', icon: Clock },
  { id: 'cancelacion', label: 'Cancelación', icon: XCircle },
  { id: 'embarque_denegado', label: 'Embarque denegado', icon: Ban },
  { id: 'conexion_perdida', label: 'Conexión perdida', icon: GitBranch },
  { id: 'maleta', label: 'Maleta', icon: Luggage },
];

export function Calculator({
  defaultIncident = 'retraso',
  defaultAirline = 'IB',
  compactTitle,
}: CalculatorProps) {
  const [incidentType, setIncidentType] = useState<IncidentType>(defaultIncident);
  const [originCode, setOriginCode] = useState('BOG');
  const [destinationCode, setDestinationCode] = useState('MAD');
  const [airlineCode, setAirlineCode] = useState(defaultAirline);
  const [delayHours, setDelayHours] = useState(4);
  const [noticeDays, setNoticeDays] = useState(3);
  const [acceptedVoluntaryVoucher, setAcceptedVoluntaryVoucher] = useState(false);
  const [samePnr, setSamePnr] = useState(true);
  const [extraordinaryCircumstance, setExtraordinaryCircumstance] = useState(false);
  const [baggageIssue, setBaggageIssue] = useState<BaggageIssueType>('retraso');
  const [hasPir, setHasPir] = useState(true);
  const [daysSinceBaggageEvent, setDaysSinceBaggageEvent] = useState(3);
  const [passengers, setPassengers] = useState(1);
  const [ticketValueCop, setTicketValueCop] = useState(3200000);
  const [businessClass, setBusinessClass] = useState(false);

  const result = useMemo(
    () =>
      calculateCompensation({
        incidentType,
        originCode,
        destinationCode,
        airlineCode,
        delayHours,
        noticeDays,
        acceptedVoluntaryVoucher,
        samePnr,
        extraordinaryCircumstance,
        baggageIssue,
        hasPir,
        daysSinceBaggageEvent,
        passengers,
        ticketValueCop,
        businessClass,
      }),
    [
      incidentType,
      originCode,
      destinationCode,
      airlineCode,
      delayHours,
      noticeDays,
      acceptedVoluntaryVoucher,
      samePnr,
      extraordinaryCircumstance,
      baggageIssue,
      hasPir,
      daysSinceBaggageEvent,
      passengers,
      ticketValueCop,
      businessClass,
    ]
  );

  const inputClass =
    'w-full min-h-[44px] rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] px-3.5 py-2 text-[14px] text-[#18161a] focus:border-[#4823ff] focus:bg-white transition-colors';
  const labelClass = 'block text-[11px] font-bold uppercase tracking-[0.05em] text-[#5c5e66] mb-1.5';

  return (
    <section
      id="calculadora"
      aria-labelledby="calc-heading"
      className="bg-white rounded-[20px] border border-[#d9d2ff] p-5 sm:p-8"
    >
      <div className="mb-6">
        <span className="inline-block text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-1.5">
          Evaluación legal inmediata
        </span>
        <h2
          id="calc-heading"
          className="font-display text-[1.75rem] sm:text-[2.15rem] leading-[1.1] tracking-[-0.032em] text-[#18161a]"
        >
          {compactTitle || 'Calculadora de elegibilidad y compensación'}
        </h2>
        <p className="text-[15px] text-[#5c5e66] mt-2">
          Selecciona el tipo de incidente y los datos de tu vuelo para conocer la normativa aplicable y el monto estimado.
        </p>
      </div>

      {/* Selector de tipo de incidente */}
      <div className="mb-6">
        <span className={labelClass}>1. ¿Qué ocurrió con tu vuelo o equipaje?</span>
        <div
          role="radiogroup"
          aria-label="Tipo de incidente"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
        >
          {INCIDENT_OPTIONS.map((item) => {
            const Icon = item.icon;
            const selected = incidentType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setIncidentType(item.id)}
                className={`min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[100px] border text-[14px] font-semibold transition-colors ${
                  selected
                    ? 'bg-[#4823ff] text-white border-[#4823ff]'
                    : 'bg-[#fafaf8] text-[#18161a] border-[#d9d2ff] hover:bg-[#ede9ff]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${selected ? 'text-white' : 'text-[#4823ff]'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulario de parámetros */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-origin" className={labelClass}>
                Aeropuerto de origen
              </label>
              <select
                id="calc-origin"
                value={originCode}
                onChange={(e) => setOriginCode(e.target.value)}
                className={inputClass}
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} - {a.city} ({a.country})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-dest" className={labelClass}>
                Aeropuerto de destino final
              </label>
              <select
                id="calc-dest"
                value={destinationCode}
                onChange={(e) => setDestinationCode(e.target.value)}
                className={inputClass}
              >
                {AIRPORTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} - {a.city} ({a.country})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-airline" className={labelClass}>
                Aerolínea operadora
              </label>
              <select
                id="calc-airline"
                value={airlineCode}
                onChange={(e) => setAirlineCode(e.target.value)}
                className={inputClass}
              >
                {AIRLINES.map((al) => (
                  <option key={al.code} value={al.code}>
                    {al.name} ({al.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-passengers" className={labelClass}>
                Número de pasajeros
              </label>
              <input
                id="calc-passengers"
                type="number"
                min={1}
                max={20}
                value={passengers}
                onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
                className={inputClass}
              />
            </div>
          </div>

          {(incidentType === 'retraso' || incidentType === 'conexion_perdida') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="calc-delay" className={labelClass}>
                  Horas de retraso al llegar al destino final
                </label>
                <input
                  id="calc-delay"
                  type="number"
                  min={0}
                  max={72}
                  step={0.5}
                  value={delayHours}
                  onChange={(e) => setDelayHours(Math.max(0, Number(e.target.value) || 0))}
                  className={inputClass}
                />
              </div>

              {incidentType === 'conexion_perdida' && (
                <div className="flex items-end">
                  <label className="min-h-[44px] w-full flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] cursor-pointer text-[14px] text-[#18161a]">
                    <input
                      type="checkbox"
                      checked={samePnr}
                      onChange={(e) => setSamePnr(e.target.checked)}
                      className="w-4 h-4 accent-[#4823ff]"
                    />
                    <span>Ambos vuelos estaban en el mismo código de reserva (PNR)</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {incidentType === 'cancelacion' && (
            <div>
              <label htmlFor="calc-notice" className={labelClass}>
                Días de preaviso antes del vuelo
              </label>
              <input
                id="calc-notice"
                type="number"
                min={0}
                max={90}
                value={noticeDays}
                onChange={(e) => setNoticeDays(Math.max(0, Number(e.target.value) || 0))}
                className={inputClass}
              />
            </div>
          )}

          {incidentType === 'embarque_denegado' && (
            <div>
              <label className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] cursor-pointer text-[14px] text-[#18161a]">
                <input
                  type="checkbox"
                  checked={acceptedVoluntaryVoucher}
                  onChange={(e) => setAcceptedVoluntaryVoucher(e.target.checked)}
                  className="w-4 h-4 accent-[#4823ff]"
                />
                <span>Acepté voluntariamente bonos o millas para ceder mi asiento</span>
              </label>
            </div>
          )}

          {incidentType === 'maleta' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="calc-baggage-type" className={labelClass}>
                  Tipo de problema de equipaje
                </label>
                <select
                  id="calc-baggage-type"
                  value={baggageIssue}
                  onChange={(e) => setBaggageIssue(e.target.value as BaggageIssueType)}
                  className={inputClass}
                >
                  <option value="retraso">Retraso de entrega (hasta 21 días)</option>
                  <option value="perdida">Pérdida definitiva (más de 21 días)</option>
                  <option value="dano">Daño físico o saqueo</option>
                </select>
              </div>
              <div>
                <label htmlFor="calc-baggage-days" className={labelClass}>
                  Días desde la entrega o incidente
                </label>
                <input
                  id="calc-baggage-days"
                  type="number"
                  min={0}
                  max={730}
                  value={daysSinceBaggageEvent}
                  onChange={(e) =>
                    setDaysSinceBaggageEvent(Math.max(0, Number(e.target.value) || 0))
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] cursor-pointer text-[14px] text-[#18161a]">
                  <input
                    type="checkbox"
                    checked={hasPir}
                    onChange={(e) => setHasPir(e.target.checked)}
                    className="w-4 h-4 accent-[#4823ff]"
                  />
                  <span>Tengo el reporte PIR emitido en el aeropuerto (o radicado de la aerolínea)</span>
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="calc-ticket" className={labelClass}>
                Valor aproximado del tiquete por pasajero (COP)
              </label>
              <input
                id="calc-ticket"
                type="number"
                min={0}
                step={50000}
                value={ticketValueCop}
                onChange={(e) => setTicketValueCop(Math.max(0, Number(e.target.value) || 0))}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col justify-end gap-2">
              <label className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] cursor-pointer text-[14px] text-[#18161a]">
                <input
                  type="checkbox"
                  checked={businessClass}
                  onChange={(e) => setBusinessClass(e.target.checked)}
                  className="w-4 h-4 accent-[#4823ff]"
                />
                <span>Clase Ejecutiva / Business</span>
              </label>
            </div>
          </div>

          {incidentType !== 'maleta' && (
            <div>
              <label className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] cursor-pointer text-[14px] text-[#18161a]">
                <input
                  type="checkbox"
                  checked={extraordinaryCircumstance}
                  onChange={(e) => setExtraordinaryCircumstance(e.target.checked)}
                  className="w-4 h-4 accent-[#4823ff]"
                />
                <span>
                  Hubo cierre de aeropuerto, tormenta extrema o huelga de controladores (las fallas técnicas NO cuentan)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Panel de resultado */}
        <div className="lg:col-span-5">
          <div
            aria-live="polite"
            className={`h-full rounded-[20px] border p-5 sm:p-6 flex flex-col justify-between ${
              result.eligible
                ? 'bg-[#ede9ff]/65 border-[#d9d2ff]'
                : 'bg-[#fafaf8] border-[#d9d2ff]'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                {result.eligible ? (
                  <CheckCircle2 className="w-5 h-5 text-[#4823ff] shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#18161a] shrink-0" aria-hidden="true" />
                )}
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.05em] ${
                    result.eligible
                      ? 'bg-[#4823ff] text-white'
                      : 'bg-[#18161a] text-[#e7ff6e]'
                  }`}
                >
                  {result.motorLabel}
                </span>
              </div>

              <div className="font-display text-[1.65rem] sm:text-[1.95rem] leading-[1.1] tracking-[-0.025em] text-[#18161a] tabular-nums mb-3">
                {result.compensationHeadline}
              </div>

              <p className="text-[14px] text-[#18161a] leading-relaxed mb-4">
                {result.compensationDetail}
              </p>

              <div className="space-y-2.5 border-t border-[#d9d2ff] pt-4 text-[13px] text-[#18161a]">
                <div>
                  <span className="font-semibold text-[#18161a]">Modelo de cobro: </span>
                  <span className="text-[#5c5e66]">{result.feeModel}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#18161a]">Plazo legal: </span>
                  <span className="text-[#5c5e66]">{result.deadlineNote}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#d9d2ff]">
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[100px] bg-[#4823ff] text-white text-[15px] font-semibold hover:bg-[#7e78ff] transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                Iniciar reclamo por WhatsApp
              </a>
              <p className="text-[12px] text-[#5c5e66] mt-2.5 text-center flex items-center justify-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-[#4823ff]" aria-hidden="true" />
                Envía tu pase de abordar o tiquete para validación documental.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
