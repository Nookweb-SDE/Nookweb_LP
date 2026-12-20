import { HeroCarousel } from '@/components/ui/HeroCarousel'
import { useI18n } from '@/lib/i18n'

export function Hero() {
  const { t, tArr } = useI18n()
  const words = tArr('hero', 'words')
  return (
    <section
      data-dark-section
      className="relative min-h-screen min-h-[100dvh] flex flex-col overflow-hidden pb-20 sm:pb-24 md:pb-32 bg-hero-dark"
      style={{ paddingTop: 'clamp(48px, 12vw, 56px)' }}
    >
      <div
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none hidden md:block"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 flex flex-col items-stretch min-h-[calc(100vh-64px)] min-h-[calc(100dvh-64px)] pb-4">
        <div className="hero-layout flex flex-col min-h-0 items-start">
          <div className="hero-left w-full">
            <div className="mb-4" style={{ animation: 'hero-fade .6s ease both' }}>
              <div className="flex flex-col gap-1">
                <span
                  className="font-mono text-xs font-bold tracking-[0.2em] uppercase"
                  style={{ color: 'var(--hero-orange)' }}
                >
                  {t('hero', 'badge')}
                </span>
                <span className="text-xs text-white/30">{t('hero', 'est')}</span>
              </div>
            </div>

            <div>
              <div className="mb-2">
                {words.map((word, i) => (
                  <span
                    key={word}
                    className="block font-serif text-4xl sm:text-5xl lg:text-[4rem] font-normal leading-[0.9] tracking-tight overflow-hidden"
                    style={
                      i === 2
                        ? {
                            background: 'linear-gradient(90deg, var(--hero-orange), var(--hero-orange2), #c0c0c0, var(--hero-orange))',
                            backgroundSize: '200% auto',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            animation: `hero-rise .7s cubic-bezier(.4,0,.2,1) ${0.1 + i * 0.1}s both, shimmer-gradient 3.5s linear infinite`,
                          }
                        : { color: 'var(--hero-cream)', animation: `hero-rise .7s cubic-bezier(.4,0,.2,1) ${0.1 + i * 0.1}s both` }
                    }
                  >
                    <span className="block">{word}</span>
                  </span>
                ))}
              </div>

              <div
                className="w-full h-px bg-white/10 my-8 relative overflow-hidden"
                style={{ transformOrigin: 'left', animation: 'hero-line .8s cubic-bezier(.4,0,.2,1) .5s both' }}
              >
                <span
                  className="absolute left-0 top-0 h-[3px] w-[60px] -mt-px block"
                  style={{ background: 'var(--hero-orange)' }}
                />
              </div>

              <div
                className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6"
                style={{ animation: 'hero-fade .6s ease .6s both' }}
              >
                <p className="font-sans text-base text-white/50 leading-relaxed max-w-[420px]">
                  {t('hero', 'sub')}
                </p>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <HeroCarousel />
          </div>
        </div>

        <div
          className="mt-auto pt-8 border-t border-white/[0.06] py-3 overflow-hidden shrink-0"
          style={{ animation: 'hero-fade .3s ease 1s both' }}
        >
          <div className="flex gap-0 w-max animate-marquee-hero">
            {[
              'Sites de Alto Impacto',
              'Aplicativos Mobile',
              'Plataformas SaaS',
              'BaaS & Infraestrutura',
              'Automações N8N',
              'Pentest e Vulnerabilidades',
              'UI/UX Design',
              'Segurança Cibernética',
              'Low-code',
            ]
              .concat([
                'Sites de Alto Impacto',
                'Aplicativos Mobile',
                'Plataformas SaaS',
                'BaaS & Infraestrutura',
                'Automações N8N',
                'Pentest e Vulnerabilidades',
                'UI/UX Design',
                'Segurança Cibernética',
                'Low-code',
              ])
              .map((item, i) => (
                <div
                  key={`${item}-${i}`}
                  className="flex items-center gap-6 px-8 font-mono text-xs font-semibold tracking-widest uppercase text-white/55 whitespace-nowrap"
                >
                  {item}
                  <span style={{ color: 'var(--hero-orange)' }} className="text-[0.5rem]">
                    ◆
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
