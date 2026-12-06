import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Scale, MessageCircle } from 'lucide-react';
import { PILLAR_PAGES } from '../data/pillars';
import { Calculator } from '../components/Calculator';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000';

interface PillarPageProps {
  slugOverride?: string;
}

export function PillarPage({ slugOverride }: PillarPageProps) {
  const params = useParams();
  const slug = slugOverride || params.slug || 'como-reclamar';
  const page = PILLAR_PAGES[slug] || PILLAR_PAGES['como-reclamar'];

  return (
    <div className="bg-[#fafaf8]">
      {/* Cabecera de página pilar */}
      <section className="pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center gap-2 text-[14px] font-medium text-[#4823ff] hover:underline underline-offset-4 mb-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver al inicio
          </Link>

          <div className="max-w-3xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#ede9ff] text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-4">
              {page.badge}
            </span>
            <h1 className="font-display text-[2.2rem] sm:text-[3rem] lg:text-[3.5rem] leading-[1.05] tracking-[-0.035em] text-[#18161a] mb-4">
              {page.title}
            </h1>
            <p className="font-light text-[1.0625rem] sm:text-[1.2rem] text-[#5c5e66] leading-relaxed mb-6">
              {page.subtitle}
            </p>
            <div className="inline-flex items-center gap-2 text-[13px] sm:text-[14px] font-medium text-[#18161a] bg-white border border-[#d9d2ff] rounded-full px-4 py-1.5">
              <Scale className="w-4 h-4 text-[#4823ff] shrink-0" aria-hidden="true" />
              <span>Base legal: {page.legalBasis}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Datos clave */}
      <section className="bg-[#ede9ff]/45 border-b border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {page.keyFacts.map((fact) => (
            <div key={fact.label} className="rounded-[20px] bg-white border border-[#d9d2ff] p-5">
              <div className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#4823ff]">
                {fact.label}
              </div>
              <div className="font-display text-[1.35rem] text-[#18161a] mt-1.5">{fact.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Contenido jurídico */}
      <section className="py-14 bg-[#fafaf8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          {page.sections.map((sec) => (
            <article
              key={sec.heading}
              className="bg-white rounded-[20px] border border-[#d9d2ff] p-6 sm:p-8"
            >
              <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] tracking-[-0.025em] text-[#18161a] mb-3">
                {sec.heading}
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#5c5e66] leading-relaxed">{sec.body}</p>
              {sec.bullets && (
                <ul className="mt-4 space-y-2 text-[15px] text-[#18161a] list-disc pl-5">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}

          <div className="rounded-[20px] bg-[#1e1b22] text-white border border-[#333333] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#e7ff6e] text-[#18161a] text-[11px] font-bold uppercase tracking-[0.05em] mb-2">
                Revisión sin costo
              </span>
              <h2 className="font-display text-[1.5rem] text-white">¿Quieres que revisemos tu tiquete?</h2>
              <p className="text-[14px] text-[#d9d2ff] mt-1">
                Envía tu pase de abordar o reporte PIR por WhatsApp y validamos tu caso.
              </p>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hola, leí la guía de ${page.title} y quiero evaluar mi caso.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-[100px] bg-[#4823ff] text-white font-semibold text-[15px] hover:bg-[#7e78ff] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Evaluar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Calculadora preconfigurada */}
      <section className="pb-16 bg-[#fafaf8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <Calculator
            defaultIncident={page.defaultIncident}
            compactTitle="Calcula tu caso ahora"
          />
        </div>
      </section>
    </div>
  );
}
