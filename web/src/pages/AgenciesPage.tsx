import { useMemo, useState } from 'react';
import { Briefcase, Copy, Check, MessageCircle, ShieldCheck } from 'lucide-react';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000';

export function AgenciesPage() {
  const [agencyName, setAgencyName] = useState('Viajes Andinos');
  const [agencyCode, setAgencyCode] = useState('RNT-48210');
  const [copied, setCopied] = useState(false);

  const slug = useMemo(() => {
    const raw = (agencyCode || agencyName || 'agencia')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return raw || 'agencia';
  }, [agencyName, agencyCode]);

  const referralUrl = `https://aerocompensa.co/?ref=${slug}`;
  const whatsappReferralUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola, vengo referido por la agencia ${agencyName || slug} (código ${slug}) para evaluar un reclamo de vuelo.`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#fafaf8]">
      <section className="pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ede9ff] text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-4">
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              Portal B2B para Agencias de Viajes y TMC
            </span>
            <h1 className="font-display text-[2.2rem] sm:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[#18161a] mb-4">
              Convierte las incidencias de vuelo de tus pasajeros en respaldo legal y RevShare del 5% al 10%
            </h1>
            <p className="font-light text-[1.0625rem] sm:text-[1.15rem] text-[#5c5e66] leading-relaxed">
              Cuando una aerolínea retrasa o cancela el vuelo de tus clientes, tu agencia no tiene que asumir la carga operativa de redactar PQR ni pelear ante la SIC o AESA. Refiere el caso y recibe participación sobre honorarios recuperados.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Beneficios B2B */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-[20px] border border-[#d9d2ff] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-9 h-9 rounded-full bg-[#ede9ff] text-[#4823ff] inline-flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[1.35rem] text-[#18161a]">
                  Esquema de RevShare B2B
                </h2>
              </div>
              <ul className="space-y-3.5 text-[14px] text-[#5c5e66] leading-relaxed">
                <li>
                  <strong className="text-[#18161a]">5% de RevShare estándar:</strong> Para agencias emisoras con volumen mensual regular en rutas Europa, EE. UU. y Latam.
                </li>
                <li>
                  <strong className="text-[#18161a]">Hasta 10% de RevShare:</strong> Para agencias corporativas (TMC) o consolidadores con integración directa de reportes PNR.
                </li>
                <li>
                  <strong className="text-[#18161a]">Cero fricción operativa:</strong> Tu pasajero completa la validación y firma KYC directamente por WhatsApp; nosotros nos encargamos de toda la gestión legal.
                </li>
                <li>
                  <strong className="text-[#18161a]">Trazabilidad por código de referido:</strong> Cada caso ingresado con tu enlace queda asociado a tu agencia para liquidación mensual.
                </li>
              </ul>
            </div>
          </div>

          {/* Generador de enlace de referido */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[20px] border border-[#d9d2ff] p-6 sm:p-8">
              <h2 className="font-display text-[1.5rem] text-[#18161a] mb-2">
                Generador de enlace de referido para tu agencia
              </h2>
              <p className="text-[14px] text-[#5c5e66] mb-6">
                Ingresa el nombre de tu agencia y tu código RNT o IATA para generar tu enlace personalizado al instante.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label
                    htmlFor="agency-name"
                    className="block text-[11px] font-bold uppercase tracking-[0.05em] text-[#5c5e66] mb-1.5"
                  >
                    Nombre de la agencia
                  </label>
                  <input
                    id="agency-name"
                    type="text"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="Ej. Viajes Colombia"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] px-3.5 py-2 text-[14px] text-[#18161a] focus:border-[#4823ff] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="agency-code"
                    className="block text-[11px] font-bold uppercase tracking-[0.05em] text-[#5c5e66] mb-1.5"
                  >
                    Código RNT / IATA / Identificador
                  </label>
                  <input
                    id="agency-code"
                    type="text"
                    value={agencyCode}
                    onChange={(e) => setAgencyCode(e.target.value)}
                    placeholder="Ej. RNT-48210"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] px-3.5 py-2 text-[14px] text-[#18161a] focus:border-[#4823ff] focus:bg-white"
                  />
                </div>
              </div>

              <div className="rounded-[20px] bg-[#ede9ff]/50 border border-[#d9d2ff] p-5 space-y-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-1.5">
                    Tu enlace web de referido
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      readOnly
                      aria-label="Enlace web de referido"
                      value={referralUrl}
                      className="flex-1 min-h-[44px] rounded-[12px] border border-[#d9d2ff] bg-white px-3.5 py-2 text-[14px] font-mono text-[#18161a]"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[100px] bg-[#4823ff] text-white text-[14px] font-semibold hover:bg-[#7e78ff] transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#e7ff6e]" aria-hidden="true" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          Copiar enlace
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#d9d2ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13px] text-[#5c5e66]">
                    También puedes compartir el enlace directo a WhatsApp con tu código:
                  </span>
                  <a
                    href={whatsappReferralUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[100px] border-[1.5px] border-[#4823ff] text-[#4823ff] text-[14px] font-semibold hover:bg-[#ede9ff] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Probar enlace WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
