import { useState, useEffect, lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LiquidMetalButton } from '@/components/ui/LiquidMetalButton'
import { useI18n, LANGUAGE_OPTIONS } from '@/lib/i18n'

const carregarMenu = () => import('./NavbarMenuMovel')
const NavbarMenuMovel = lazy(carregarMenu)

const SCROLL_THRESHOLD = 80
const HEADER_HEIGHT = 64

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [overDarkSection, setOverDarkSection] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuJaAbriu, setMenuJaAbriu] = useState(false)
  useEffect(() => { if (mobileOpen) setMenuJaAbriu(true) }, [mobileOpen])
  /* O chunk do menu baixa quando o navegador esta ocioso: o 1o toque ja encontra o painel pronto */
  useEffect(() => {
    const temOcioso = typeof window.requestIdleCallback === 'function'
    const id = temOcioso
      ? window.requestIdleCallback(() => { void carregarMenu() }, { timeout: 4000 })
      : window.setTimeout(() => { void carregarMenu() }, 2500)
    return () => { if (temOcioso) window.cancelIdleCallback(id); else clearTimeout(id) }
  }, [])
  const [langOpen, setLangOpen] = useState(false)
  const { pathname } = useLocation()
  const { lang, setLang, t } = useI18n()
  const languageOptions = LANGUAGE_OPTIONS
  const activeLanguageLabel = languageOptions.find((opt) => opt.value === lang)?.label ?? 'Português'
  const isHome = pathname === '/'
  const onHero = isHome && !scrolled
  const isSolid = scrolled
  const overDark = overDarkSection || onHero

  /* Um unico listener de scroll, no maximo uma leitura de layout por quadro */
  useEffect(() => {
    let raf = 0
    const medir = () => {
      raf = 0
      setScrolled(window.scrollY > SCROLL_THRESHOLD)
      const els = document.querySelectorAll('[data-dark-section]')
      const anyUnderHeader = Array.from(els).some((el) => {
        const rect = el.getBoundingClientRect()
        return rect.top < HEADER_HEIGHT && rect.bottom > 0
      })
      setOverDarkSection(anyUnderHeader)
    }
    const aoRolar = () => { if (!raf) raf = requestAnimationFrame(medir) }
    medir()
    const t = setTimeout(medir, 100)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', aoRolar)
    }
  }, [pathname])

  const headerBg = onHero
    ? 'bg-transparent border-b border-transparent shadow-none backdrop-blur-0'
    : overDark
      ? 'bg-black/85 backdrop-blur-md border-b border-white/10'
      : isSolid
        ? 'bg-pure/95 backdrop-blur-xl border-b border-heavy/5 shadow-sm'
        : 'bg-transparent'
  const languageButtonBg = onHero
    ? 'bg-black/50'
    : overDark
      ? 'bg-black/70'
      : isSolid
        ? 'bg-transparent'
        : 'bg-transparent'

  const textLight = overDark

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow] duration-500 ease-out navbar-safe-top ${headerBg}`}
    >
      <nav className="max-w-[calc(80rem*var(--k))] mx-auto w-full px-4 sm:px-7 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        <Link
          to="/"
          aria-label="NookWeb, página inicial"
          className="flex items-center gap-2 shrink-0"
        >
          <img src="/marca/texugo.svg" alt="" width={36} height={35} className="h-8 w-auto sm:h-9" decoding="async" />
          <span
            className={`text-[19px] sm:text-[21px] leading-none tracking-[-0.02em] transition-colors duration-500 ${textLight ? 'text-[#F4F7F5]' : 'text-heavy'}`}
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            <span style={{ fontWeight: 800 }}>Nook</span>
            <span style={{ fontWeight: 500, color: '#10B981' }}>Web</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-5 lg:gap-7 h-full">
          {([
            { to: '/servicos', key: 'servicos' },
            { to: '/cases',    key: 'cases'    },
            { to: '/sobre',    key: 'sobre'    },
            { to: '/blog',     key: 'blog'     },
            { to: '/contato#formulario',  key: 'contato'  },
          ] as const).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`group relative h-full inline-flex items-center text-[11px] md:text-xs font-mono uppercase tracking-[0.1em] font-medium leading-none ${
                textLight ? 'text-white/60' : 'text-heavy/60'
              }`}
            >
              <span className="nav-link-text inline-block">
                {t('nav', link.key)}
              </span>
              <span
                className="absolute left-0 bottom-0 h-[2px] w-full block origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                style={{
                  background: textLight ? 'var(--hero-orange, #3ECF8E)' : 'var(--accent-primary, currentColor)',
                }}
              />
            </Link>
          ))}
          <div className="relative ml-3">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              className={`h-8 px-3 rounded-md border text-[11px] font-mono uppercase tracking-[0.08em] ${
                textLight ? `text-white/80 border-white/25 ${languageButtonBg}` : `text-heavy/80 border-heavy/25 ${languageButtonBg}`
              }`}
              aria-label="Selecionar idioma"
              aria-expanded={langOpen}
            >
              {activeLanguageLabel}
            </button>
            {langOpen && (
              <div
                className="absolute right-0 mt-2 min-w-[140px] rounded-md border border-white/15 bg-black/95 shadow-2xl overflow-hidden z-[70]"
              >
                {languageOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setLang(opt.value)
                      setLangOpen(false)
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-mono transition-colors ${
                      lang === opt.value ? 'text-white bg-white/10' : 'text-white/75 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ml-8 lg:ml-10 pl-4 border-l border-white/20">
            <LiquidMetalButton label={t('nav', 'cta')} to="/contato#formulario" textStyle="mono" />
          </div>
        </div>

        <button
          className={`lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg font-sans transition-colors duration-300 ${
            textLight ? 'text-white hover:bg-white/10' : 'text-heavy hover:bg-heavy/5'
          }`}
          onPointerDown={() => { void carregarMenu() }}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileOpen}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <>
                <rect x="4" y="4" width="7" height="7" fill="currentColor" stroke="none" />
                <rect x="13" y="4" width="7" height="7" fill="currentColor" stroke="none" />
                <rect x="4" y="13" width="7" height="7" fill="currentColor" stroke="none" />
                <rect x="13" y="13" width="7" height="7" fill="currentColor" stroke="none" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {menuJaAbriu && (
        <Suspense fallback={mobileOpen ? <div className="lg:hidden" style={{ minHeight: 320 }} aria-hidden="true" /> : null}>
          <NavbarMenuMovel
            open={mobileOpen}
            textLight={textLight}
            fechar={() => setMobileOpen(false)}
          />
        </Suspense>
      )}
    </header>
  )
}
