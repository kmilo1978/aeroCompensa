import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, ChevronDown, ArrowRight } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const CLAIM_PILLARS = [
  { to: '/vuelo-retrasado', label: 'Vuelo retrasado' },
  { to: '/vuelo-cancelado', label: 'Vuelo cancelado' },
  { to: '/embarque-denegado', label: 'Embarque denegado' },
  { to: '/conexion-perdida', label: 'Conexión perdida' },
  { to: '/maleta-perdida', label: 'Maleta perdida o dañada' },
];

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000';

export function Layout({ children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [claimsMenuOpen, setClaimsMenuOpen] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setClaimsMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setClaimsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinkClass = (path: string) =>
    `min-h-[44px] inline-flex items-center whitespace-nowrap px-2.5 py-2 text-[14px] font-medium rounded-[100px] transition-colors ${
      location.pathname === path
        ? 'text-[#4823ff] bg-[#ede9ff]'
        : 'text-[#18161a] hover:text-[#4823ff] hover:bg-[#ede9ff]/60'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf8] text-[#18161a]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#4823ff] focus:text-white focus:px-4 focus:py-3 focus:rounded-[100px]"
      >
        Ir al contenido principal
      </a>

      {/* Banner promocional superior (Chartreuse Receipt) */}
      {bannerOpen && (
        <div className="bg-[#e7ff6e] text-[#18161a] border-b border-[#d9d2ff]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 min-h-[42px] py-1.5 flex items-center justify-between gap-3">
            <p className="text-[13px] sm:text-[14px] font-medium text-center flex-1">
              ¿Volaste desde o hacia Europa en los últimos 3 años?{' '}
              <Link
                to="/#calculadora"
                className="font-semibold underline underline-offset-4 hover:text-[#4823ff] inline-flex items-center gap-1"
              >
                Verifica gratis si aplican 600 €
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </p>
            <button
              type="button"
              onClick={() => setBannerOpen(false)}
              aria-label="Cerrar aviso superior"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-[#18161a] hover:bg-[#18161a]/10 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Navegación principal */}
      <header className="sticky top-0 z-40 bg-[#fafaf8]/95 backdrop-blur border-b border-[#ede9ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 h-16">
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center shrink-0 py-1"
            aria-label="AeroCompensa Colombia, ir al inicio"
          >
            <img
              src="/logo-aerocompensa.png"
              alt="AeroCompensa Colombia, Derechos de pasajeros aéreos"
              className="h-10 sm:h-11 w-auto object-contain"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Navegación principal">
            <Link to="/como-reclamar" className={navLinkClass('/como-reclamar')}>
              Cómo reclamar
            </Link>
            <Link to="/tu-compensacion" className={navLinkClass('/tu-compensacion')}>
              Tu compensación
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setClaimsMenuOpen((prev) => !prev)}
                aria-expanded={claimsMenuOpen}
                aria-haspopup="true"
                className="min-h-[44px] inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-[14px] font-medium text-[#18161a] hover:text-[#4823ff] hover:bg-[#ede9ff]/60 rounded-[100px] transition-colors"
              >
                Tipos de reclamo
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              {claimsMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-64 bg-white border border-[#d9d2ff] rounded-[20px] p-2 z-50"
                >
                  {CLAIM_PILLARS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className="min-h-[44px] flex items-center px-4 py-2 rounded-[12px] text-[14px] font-medium text-[#18161a] hover:bg-[#ede9ff] hover:text-[#4823ff]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/aerolineas" className={navLinkClass('/aerolineas')}>
              Aerolíneas
            </Link>
            <Link to="/agencias" className={navLinkClass('/agencias')}>
              Agencias B2B
            </Link>
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              to="/#calculadora"
              className="min-h-[44px] inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-[100px] border-[1.5px] border-[#4823ff] text-[#4823ff] text-[14px] font-semibold hover:bg-[#ede9ff] transition-colors"
            >
              Calcular vuelo
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20quiero%20evaluar%20mi%20vuelo%20con%20AeroCompensa%20Colombia.`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-[100px] bg-[#4823ff] text-white text-[14px] font-semibold hover:bg-[#7e78ff] transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              WhatsApp
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="lg:hidden min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-[100px] border border-[#d9d2ff] bg-white text-[#18161a] text-sm font-semibold hover:bg-[#ede9ff]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>Menú</span>
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#d9d2ff] bg-white px-4 py-4 space-y-1">
            <Link to="/" className="min-h-[44px] flex items-center px-3 rounded-[12px] text-[15px] font-medium text-[#18161a] hover:bg-[#ede9ff]">
              Inicio y Calculadora
            </Link>
            <Link to="/como-reclamar" className="min-h-[44px] flex items-center px-3 rounded-[12px] text-[15px] font-medium text-[#18161a] hover:bg-[#ede9ff]">
              Cómo reclamar
            </Link>
            <Link to="/tu-compensacion" className="min-h-[44px] flex items-center px-3 rounded-[12px] text-[15px] font-medium text-[#18161a] hover:bg-[#ede9ff]">
              Tu compensación
            </Link>
            <div className="pt-2 pb-1 px-3 text-[11px] font-bold uppercase tracking-[0.05em] text-[#4823ff]">
              Tipos de reclamo
            </div>
            {CLAIM_PILLARS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="min-h-[44px] flex items-center px-5 rounded-[12px] text-[14px] text-[#18161a] hover:bg-[#ede9ff]"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/aerolineas" className="min-h-[44px] flex items-center px-3 rounded-[12px] text-[15px] font-medium text-[#18161a] hover:bg-[#ede9ff]">
              Directorio de aerolíneas
            </Link>
            <Link to="/agencias" className="min-h-[44px] flex items-center px-3 rounded-[12px] text-[15px] font-medium text-[#18161a] hover:bg-[#ede9ff]">
              Portal de agencias (B2B)
            </Link>
            <div className="pt-3 flex flex-col gap-2">
              <Link
                to="/#calculadora"
                className="min-h-[44px] w-full inline-flex items-center justify-center px-5 py-2.5 rounded-[100px] border-[1.5px] border-[#4823ff] text-[#4823ff] text-[15px] font-semibold"
              >
                Calcular vuelo
              </Link>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20quiero%20evaluar%20mi%20vuelo%20con%20AeroCompensa%20Colombia.`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[100px] bg-[#4823ff] text-white text-[15px] font-semibold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Reclamar por WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-white text-[#18161a] border-t border-[#d9d2ff]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="inline-block mb-3" aria-label="AeroCompensa Colombia">
              <img
                src="/logo-aerocompensa.png"
                alt="AeroCompensa Colombia, Derechos de pasajeros aéreos"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-[14px] text-[#5c5e66] leading-relaxed">
              Plataforma LegalTech colombiana especializada en derechos de pasajeros aéreos internacionales bajo EU261, UK261, RAC 3.10 y Convenio de Montreal.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-3">
              Guías legales
            </h3>
            <ul className="space-y-2.5 text-[14px] font-medium text-[#18161a]">
              <li>
                <Link to="/como-reclamar" className="hover:text-[#4823ff] underline-offset-4 hover:underline">
                  Cómo reclamar tu vuelo
                </Link>
              </li>
              <li>
                <Link to="/tu-compensacion" className="hover:text-[#4823ff] underline-offset-4 hover:underline">
                  Tu compensación y tarifas
                </Link>
              </li>
              <li>
                <Link to="/aerolineas" className="hover:text-[#4823ff] underline-offset-4 hover:underline">
                  Directorio de aerolíneas
                </Link>
              </li>
              <li>
                <Link to="/agencias" className="hover:text-[#4823ff] underline-offset-4 hover:underline">
                  Portal para agencias de viajes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-3">
              Tipos de incidente
            </h3>
            <ul className="space-y-2.5 text-[14px] font-medium text-[#18161a]">
              {CLAIM_PILLARS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-[#4823ff] underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#4823ff] mb-3">
              Atención directa
            </h3>
            <p className="text-[14px] text-[#5c5e66] mb-4 leading-relaxed">
              Evaluación jurídica de casos y radicación de PQR desde Colombia por WhatsApp.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20tengo%20una%20consulta%20sobre%20un%20reclamo%20de%20vuelo.`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-[100px] bg-[#4823ff] text-white text-[14px] font-semibold hover:bg-[#7e78ff] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Escribir por WhatsApp
            </a>
          </div>
        </div>

        <div className="border-t border-[#ede9ff] bg-[#fafaf8] py-5 px-4 sm:px-6">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[12px] text-[#5c5e66]">
            <p>
              AeroCompensa Colombia. Servicio independiente de gestión legal de reclamos aeronáuticos; no somos una aerolínea ni entidad estatal.
            </p>
            <p>Normativa aplicable: Reg. (CE) 261/2004, UK261, RAC 3.10, Ley 1480 y Convenio de Montreal.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
