import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageCircle } from 'lucide-react';
import { AIRLINES } from '../data/airlines';

type FilterType = 'all' | 'eu_uk' | 'americas';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000';

export function AirlinesPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AIRLINES.filter((a) => {
      const matchesQuery =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.typicalRoutes.toLowerCase().includes(q);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'eu_uk' && a.isEuOrUkCarrier) ||
        (filter === 'americas' && !a.isEuOrUkCarrier);
      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  return (
    <div className="bg-[#fafaf8]">
      <section className="pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#ede9ff] text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-4">
              Directorio por aerolínea
            </span>
            <h1 className="font-display text-[2.2rem] sm:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[#18161a] mb-4">
              Aerolíneas internacionales desde y hacia Colombia
            </h1>
            <p className="font-light text-[1.0625rem] sm:text-[1.15rem] text-[#5c5e66] leading-relaxed">
              Consulta qué motor legal aplica según la nacionalidad de la aerolínea y el origen de tu vuelo (EU261, UK261, RAC 3.10, DOT o Convenio de Montreal).
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          {/* Controles de búsqueda y filtro */}
          <div className="bg-white rounded-[20px] border border-[#d9d2ff] p-4 sm:p-5 mb-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#5c5e66] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="airline-search" className="sr-only">
                Buscar aerolínea, código IATA o ruta
              </label>
              <input
                id="airline-search"
                type="search"
                placeholder="Buscar por nombre, código (IB, AV, CM) o ruta (MAD, MIA, PTY)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-[12px] border border-[#d9d2ff] bg-[#fafaf8] text-[14px] text-[#18161a] focus:border-[#4823ff] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por región">
              {[
                { id: 'all' as const, label: 'Todas' },
                { id: 'eu_uk' as const, label: 'Europeas / UK (600 € / £520)' },
                { id: 'americas' as const, label: 'Américas / Colombia (RAC 3 / DOT)' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-[100px] text-[13px] font-semibold border transition-colors ${
                    filter === btn.id
                      ? 'bg-[#4823ff] text-white border-[#4823ff]'
                      : 'bg-[#fafaf8] text-[#18161a] border-[#d9d2ff] hover:bg-[#ede9ff]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-[20px] border border-[#d9d2ff] p-8 text-center">
              <p className="text-[16px] font-semibold text-[#18161a]">
                No encontramos aerolíneas con ese criterio de búsqueda.
              </p>
              <p className="text-[14px] text-[#5c5e66] mt-1 mb-5">
                Aunque no aparezca en el listado resumido, cubrimos cualquier aerolínea comercial que opere desde o hacia Colombia.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="min-h-[44px] px-6 py-2.5 rounded-[100px] bg-[#4823ff] text-white text-[14px] font-semibold hover:bg-[#7e78ff]"
              >
                Mostrar todas las aerolíneas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((airline) => (
                <article
                  key={airline.code}
                  className="bg-white rounded-[20px] border border-[#d9d2ff] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="font-display text-[1.15rem] text-[#18161a] leading-tight">
                          {airline.name}
                        </h2>
                        <span className="text-[12px] text-[#5c5e66]">
                          {airline.country} · IATA {airline.code}
                        </span>
                      </div>
                      <div className="h-11 min-w-[96px] max-w-[132px] px-2.5 py-1.5 rounded-[12px] bg-[#fafaf8] border border-[#ede9ff] inline-flex items-center justify-center shrink-0">
                        {!failedLogos[airline.code] ? (
                          <img
                            src={`/airlines/${airline.code}.png`}
                            alt={`Logo de ${airline.name}`}
                            onError={() =>
                              setFailedLogos((prev) => ({ ...prev, [airline.code]: true }))
                            }
                            className="max-h-7 max-w-[110px] w-auto object-contain"
                          />
                        ) : (
                          <span className="text-xs font-bold text-[#4823ff]">{airline.code}</span>
                        )}
                      </div>
                    </div>

                    <div className="inline-block px-3 py-1 rounded-full bg-[#ede9ff] text-[#4823ff] text-[12px] font-semibold mb-3">
                      {airline.primaryMotor}
                    </div>

                    <p className="text-[12px] font-semibold text-[#18161a] mb-1">
                      Rutas frecuentes:{' '}
                      <span className="font-normal text-[#5c5e66]">{airline.typicalRoutes}</span>
                    </p>
                    <p className="text-[14px] text-[#5c5e66] leading-relaxed mt-2">
                      {airline.notes}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#ede9ff] flex items-center justify-between gap-2">
                    <Link
                      to="/#calculadora"
                      className="min-h-[44px] inline-flex items-center gap-1 text-[14px] font-medium text-[#4823ff] hover:underline underline-offset-4"
                    >
                      Calcular →
                    </Link>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        `Hola, quiero reclamar un vuelo con ${airline.name} (${airline.code}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[100px] border-[1.5px] border-[#4823ff] text-[13px] font-semibold text-[#4823ff] hover:bg-[#ede9ff] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
