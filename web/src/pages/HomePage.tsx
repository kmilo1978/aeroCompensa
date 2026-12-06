import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  ShieldCheck,
  FileCheck2,
  ChevronDown,
  MessageCircle,
  ArrowRight,
  PlaneTakeoff,
  Briefcase,
  Check,
} from 'lucide-react';
import { Calculator } from '../components/Calculator';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000';

const FAQ_ITEMS = [
  {
    q: '¿Por qué un vuelo desde Colombia a Europa puede dar 600 € si compré el tiquete en pesos?',
    a: 'El Reglamento (CE) 261/2004 protege a todo pasajero que salga desde la Unión Europea (con cualquier aerolínea, incluidas Avianca o LATAM) o que vuele hacia Europa en una aerolínea comunitaria (Iberia, Air France, KLM, Air Europa, Lufthansa). Para trayectos transatlánticos de más de 3.500 km, la compensación fija es de 600 € por pasajero (o £520 bajo UK261 para Reino Unido).',
  },
  {
    q: '¿Qué pasa si mi vuelo fue dentro de América (EE. UU., Panamá, México o Suramérica)?',
    a: 'Cuando el vuelo parte de Colombia hacia América (o hacia Europa en aerolínea no europea), aplicamos el RAC 3.10 de la Aerocivil y la Ley 1480 ante la SIC. Si el retraso supera 5 horas o hay cancelación o sobreventa imputable, la aerolínea debe compensar el 30% del valor del trayecto en efectivo. Si el vuelo sale de Estados Unidos con sobreventa involuntaria, aplicamos además la norma DOT 14 CFR Part 250.',
  },
  {
    q: '¿Cuánto cuesta el servicio de AeroCompensa Colombia?',
    a: 'Para reclamos bajo EU261 o UK261 (Europa y Reino Unido) cobramos 0 COP por adelantado y una comisión del 20% al 25% únicamente si recuperamos tu dinero. Para reclamos en América (RAC 3) o equipaje (Convenio de Montreal), aplicamos una tarifa fija única de $69.000 COP para la elaboración y radicación de PQR, o comisión del 25% si viajan 3 o más pasajeros, en clase ejecutiva o la cuantía supera $2.500.000 COP.',
  },
  {
    q: 'La aerolínea me dio un bono de comida o millas, ¿pierdo mi derecho a reclamar?',
    a: 'No pierdes el derecho por recibir comida, refrigerios, hotel o transporte: esa asistencia es obligatoria y adicional a la compensación económica. Únicamente pierdes la compensación por sobreventa si firmaste o aceptaste voluntariamente ceder tu asiento a cambio de un bono o millas en puerta de embarque.',
  },
  {
    q: '¿Qué documentos necesito enviar por WhatsApp?',
    a: 'Tu pase de abordar o confirmación de reserva (donde figure el código PNR y número de vuelo), foto de tu documento de identidad (cédula o pasaporte) y, en casos de equipaje, el reporte PIR emitido en el aeropuerto junto con facturas de gastos de primera necesidad.',
  },
];

const SHOWCASE_EXAMPLES = [
  {
    code: 'IB',
    tileBg: 'bg-[#4823ff]',
    route: 'Madrid (MAD) -> Bogotá (BOG)',
    law: 'EU261 · Retraso +3h',
    amount: '600 €',
    barWidth: 'w-[92%]',
    barColor: 'bg-[#e7ff6e]',
  },
  {
    code: 'AV',
    tileBg: 'bg-[#7e78ff]',
    route: 'Bogotá (BOG) -> Miami (MIA)',
    law: 'RAC 3.10 · Demora +5h',
    amount: '30% tiquete',
    barWidth: 'w-[68%]',
    barColor: 'bg-[#7e78ff]',
  },
  {
    code: 'KL',
    tileBg: 'bg-[#6d67fb]',
    route: 'Equipaje internacional (PIR)',
    law: 'Convenio de Montreal',
    amount: 'Hasta 1.519 DEG',
    barWidth: 'w-[80%]',
    barColor: 'bg-[#e7ff6e]',
  },
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#fafaf8]">
      {/* Hero dividido en 2 columnas */}
      <section className="pt-10 pb-14 sm:pt-14 sm:pb-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ede9ff] text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-5">
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
              <span>LegalTech aeronáutica en Colombia</span>
            </div>

            <h1 className="font-display text-[2.35rem] sm:text-[3.25rem] lg:text-[4rem] leading-[1.03] tracking-[-0.04em] text-[#18161a] mb-5">
              ¿Tu vuelo internacional se retrasó o canceló? Recupera hasta 600 € o el 30% de tu tiquete.
            </h1>

            <p className="font-light text-[1.0625rem] sm:text-[1.2rem] leading-[1.45] tracking-[-0.005em] text-[#5c5e66] mb-8 max-w-2xl">
              Validamos tu caso según tu ruta, aerolínea y normativa aplicable (EU261, UK261, RAC 3 y Convenio de Montreal), armamos el expediente y radicamos por WhatsApp sin papeleo.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="#calculadora"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-[100px] bg-[#4823ff] text-white font-semibold text-[15px] hover:bg-[#7e78ff] transition-colors"
              >
                Calcular mi compensación
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20quiero%20reclamar%20mi%20vuelo%20con%20AeroCompensa%20Colombia.`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-[100px] border-[1.5px] border-[#4823ff] text-[#4823ff] font-semibold text-[15px] hover:bg-[#ede9ff] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Enviar pase por WhatsApp
              </a>
            </div>
          </div>

          {/* Tarjeta oscura única de vista previa (Midnight Surface) */}
          <div className="lg:col-span-5">
            <div className="bg-[#1e1b22] rounded-[20px] p-5 sm:p-6 border border-[#333333] text-white">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#333333]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#d9d2ff]">
                    Triple Motor Legal
                  </span>
                  <h2 className="font-sans text-[17px] font-semibold text-white mt-0.5">
                    Cobertura legal por tipo de ruta
                  </h2>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#e7ff6e] text-[#18161a] text-[12px] font-semibold shrink-0">
                  Ejemplos de ley
                </span>
              </div>

              <div className="divide-y divide-[#333333]">
                {SHOWCASE_EXAMPLES.map((item) => (
                  <div key={item.code} className="py-4">
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full ${item.tileBg} text-white text-[12px] font-semibold inline-flex items-center justify-center shrink-0`}
                        >
                          {item.code}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-white truncate">
                            {item.route}
                          </div>
                          <div className="text-[12px] text-[#d9d2ff]">{item.law}</div>
                        </div>
                      </div>
                      <span className="text-[13px] font-semibold text-[#e7ff6e] whitespace-nowrap">
                        {item.amount}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#333333] overflow-hidden">
                      <div className={`h-full rounded-full ${item.barWidth} ${item.barColor}`} />
                    </div>
                  </div>
                ))}
              </div>

              <p className="pt-3 border-t border-[#333333] text-[12px] text-[#d9d2ff] leading-relaxed">
                Valores fijados por Reglamento (CE) 261/2004, RAC 3.10 y Convenio de Montreal. El monto final depende de los tramos y verificación de vuelo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Calculadora embebida */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
        <Calculator />
      </div>

      {/* Triple Motor Legal (sección en Lilac Wash) */}
      <section className="py-20 bg-[#ede9ff]/55 border-y border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff]">
              Arquitectura jurídica
            </span>
            <h2 className="font-display text-[2rem] sm:text-[2.45rem] leading-[1.1] tracking-[-0.032em] text-[#18161a] mt-2 mb-3">
              Tres marcos legales en un mismo motor determinístico
            </h2>
            <p className="text-[16px] text-[#5c5e66] leading-relaxed">
              Aplicamos la norma que mayor protección económica te otorgue según origen, destino y aerolínea operadora.
            </p>
          </div>

          {/* Tarjeta principal horizontal + 2 tarjetas secundarias debajo para variar ritmo */}
          <div className="space-y-5">
            <article className="rounded-[20px] border border-[#d9d2ff] bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ede9ff] text-[#4823ff] text-[12px] font-semibold mb-3">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                  <span>Motor 1 · Mayor compensación en efectivo</span>
                </div>
                <h3 className="font-display text-[1.6rem] tracking-[-0.02em] text-[#18161a] mb-2">
                  Europa y Reino Unido (EU261 / UK261)
                </h3>
                <p className="text-[15px] text-[#5c5e66] leading-relaxed">
                  Aplica en vuelos Colombia hacia Europa en aerolínea europea (Iberia, Air France, KLM, Air Europa, Lufthansa, British Airways) y en cualquier regreso Europa hacia Colombia (incluidas Avianca y LATAM).
                </p>
              </div>
              <div className="lg:col-span-7 flex flex-col justify-between gap-4 lg:border-l lg:border-[#ede9ff] lg:pl-8">
                <ul className="space-y-2.5 text-[15px] text-[#18161a]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>Retraso de 3 horas o más en destino final: 600 € o £520 fijos por pasajero.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>Cancelación con menos de 14 días de aviso o embarque denegado involuntario.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>Prescripción de hasta 5 años en España y 6 años en Reino Unido.</span>
                  </li>
                </ul>
                <div>
                  <Link
                    to="/tu-compensacion"
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#4823ff] hover:underline underline-offset-4"
                  >
                    Ver detalles de EU261 / UK261 →
                  </Link>
                </div>
              </div>
            </article>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <article className="rounded-[20px] border border-[#d9d2ff] bg-white p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#ede9ff] text-[#4823ff] flex items-center justify-center mb-4">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-[1.35rem] tracking-[-0.02em] text-[#18161a] mb-2">
                    Motor 2: RAC 3.10, SIC y DOT
                  </h3>
                  <p className="text-[14px] text-[#5c5e66] leading-relaxed mb-4">
                    Cubre vuelos entre Colombia y EE. UU., Panamá, México y Suramérica (o hacia Europa en aerolíneas no europeas).
                  </p>
                  <ul className="space-y-2 text-[14px] text-[#18161a]">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Retraso mayor a 5 horas: 30% del valor del trayecto en efectivo.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Sobreventa desde EE. UU. (DOT): hasta 400% (tope ~$1.550 USD).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Respuesta PQR en 15 días hábiles o demanda ante la SIC.</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-5 pt-4 border-t border-[#ede9ff]">
                  <Link
                    to="/como-reclamar"
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#4823ff] hover:underline underline-offset-4"
                  >
                    Ver proceso RAC 3 y SIC →
                  </Link>
                </div>
              </article>

              <article className="rounded-[20px] border border-[#d9d2ff] bg-white p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#ede9ff] text-[#4823ff] flex items-center justify-center mb-4">
                    <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-[1.35rem] tracking-[-0.02em] text-[#18161a] mb-2">
                    Motor 3: Convenio de Montreal
                  </h3>
                  <p className="text-[14px] text-[#5c5e66] leading-relaxed mb-4">
                    Aplica en todo vuelo internacional hacia o desde Colombia por daños, retraso o pérdida definitiva de equipaje facturado (Ley 701 de 2001).
                  </p>
                  <ul className="space-y-2 text-[14px] text-[#18161a]">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Tope legal de responsabilidad: hasta 1.519 DEG por pasajero.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Plazos estrictos con PIR: 7 días por daño, 21 días por retraso.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Reembolso de gastos esenciales con factura y contenido perdido.</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-5 pt-4 border-t border-[#ede9ff]">
                  <Link
                    to="/maleta-perdida"
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#4823ff] hover:underline underline-offset-4"
                  >
                    Guía de equipaje y plazos PIR →
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Tarifas transparentes (2 niveles reales) */}
      <section className="py-20 bg-[#fafaf8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff]">
              Tarifas claras
            </span>
            <h2 className="font-display text-[2rem] sm:text-[2.45rem] leading-[1.1] tracking-[-0.032em] text-[#18161a] mt-2 mb-3">
              Precios transparentes según tu ruta
            </h2>
            <p className="text-[16px] text-[#5c5e66]">
              Sin letras pequeñas ni cobros ocultos. Sabes exactamente cuánto pagas antes de firmar cualquier mandato.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[20px] bg-white border border-[#4823ff] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#4823ff] text-white text-[12px] font-semibold mb-4">
                  Europa y Reino Unido (EU261 / UK261)
                </span>
                <div className="font-display text-[2rem] tracking-[-0.03em] text-[#18161a] tabular-nums mb-2">
                  0 COP por adelantado
                </div>
                <p className="text-[15px] font-semibold text-[#4823ff] mb-5">
                  Comisión del 20% al 25% solo si recuperamos tu compensación
                </p>
                <ul className="space-y-3 text-[15px] text-[#18161a]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>20% en reclamación extrajudicial directa ante la aerolínea o AESA.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>25% si el caso requiere escalamiento judicial o grupo familiar.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>Si la aerolínea no paga y el caso no prospera, no pagas honorarios.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-[#ede9ff]">
                <a
                  href="#calculadora"
                  className="min-h-[44px] w-full inline-flex items-center justify-center px-6 py-2.5 rounded-[100px] bg-[#4823ff] text-white text-[15px] font-semibold hover:bg-[#7e78ff] transition-colors"
                >
                  Evaluar vuelo a Europa
                </a>
              </div>
            </div>

            <div className="rounded-[20px] bg-white border border-[#d9d2ff] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#ede9ff] text-[#4823ff] text-[12px] font-semibold mb-4">
                  América y Equipaje (RAC 3 / DOT / Montreal)
                </span>
                <div className="font-display text-[2rem] tracking-[-0.03em] text-[#18161a] tabular-nums mb-2">
                  $69.000 COP tarifa fija
                </div>
                <p className="text-[15px] font-medium text-[#5c5e66] mb-5">
                  O 25% a éxito en grupos (3+), clase ejecutiva o cuantías mayores a $2.5M COP
                </p>
                <ul className="space-y-3 text-[15px] text-[#18161a]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>Incluye redacción jurídica de PQR formal y radicación ante la aerolínea.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>El 100% de la compensación recuperada en efectivo entra directo a tu cuenta.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#4823ff] shrink-0 mt-1" aria-hidden="true" />
                    <span>En grupos de 3+ pasajeros, Business o equipaje &gt; $2.500.000 COP opera a éxito (25%).</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-[#ede9ff]">
                <a
                  href="#calculadora"
                  className="min-h-[44px] w-full inline-flex items-center justify-center px-6 py-2.5 rounded-[100px] border-[1.5px] border-[#4823ff] text-[#4823ff] text-[15px] font-semibold hover:bg-[#ede9ff] transition-colors"
                >
                  Evaluar vuelo en América o equipaje
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos rápidos a aerolíneas y agencias */}
      <section className="py-16 bg-white border-y border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/aerolineas"
            className="group rounded-[20px] border border-[#d9d2ff] bg-[#fafaf8] p-6 hover:border-[#4823ff] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-full bg-[#ede9ff] text-[#4823ff] flex items-center justify-center shrink-0">
              <PlaneTakeoff className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-[1.25rem] text-[#18161a] group-hover:text-[#4823ff] transition-colors">
                Directorio de aerolíneas
              </h3>
              <p className="text-[14px] text-[#5c5e66] mt-1 leading-relaxed">
                Consulta qué normativa aplica a Iberia, Air France, KLM, Avianca, LATAM, Copa, American Airlines y otras rutas desde Colombia.
              </p>
            </div>
          </Link>

          <Link
            to="/agencias"
            className="group rounded-[20px] border border-[#d9d2ff] bg-[#fafaf8] p-6 hover:border-[#4823ff] transition-colors flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-full bg-[#ede9ff] text-[#4823ff] flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-[1.25rem] text-[#18161a] group-hover:text-[#4823ff] transition-colors">
                Portal para agencias de viajes (B2B)
              </h3>
              <p className="text-[14px] text-[#5c5e66] mt-1 leading-relaxed">
                Genera tu enlace de referido con RevShare del 5% al 10% para asistir a tus viajeros cuando sufran retrasos o cancelaciones.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-[#fafaf8]" aria-labelledby="faq-heading">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff]">
            Dudas frecuentes
          </span>
          <h2
            id="faq-heading"
            className="font-display text-[2rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.032em] text-[#18161a] mt-2 mb-8"
          >
            Preguntas frecuentes sobre compensaciones aéreas
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-[20px] border border-[#d9d2ff] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[56px] px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[15px] sm:text-[16px] text-[#18161a] hover:bg-[#ede9ff]/40 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#4823ff] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-[14px] sm:text-[15px] text-[#5c5e66] leading-relaxed border-t border-[#ede9ff] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
