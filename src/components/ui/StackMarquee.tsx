import { marqueeTools } from '@/data/marquee'

type Variant = 'dark' | 'light'

const STYLES: Record<Variant, { color: string; sep: string; font: number; track: number }> = {
  // Fundo preto: texto #E8E8E8 (contraste ~16:1)
  dark: { color: '#E8E8E8', sep: 'rgba(62,207,142,0.8)', font: 12, track: 0.2 },
  // Fundo claro: texto #57524B sobre #F5F0E8 (contraste >= 4.5:1)
  light: { color: '#57524B', sep: 'rgba(11,122,75,0.7)', font: 12, track: 0.12 },
}

/**
 * Faixa de tecnologias com loop contínuo. Dois grupos idênticos, cada um
 * mais largo que qualquer tela; a trilha anda -50% e volta, sem salto e
 * sem buraco. O espaçamento é padding de cada item (não gap), por isso o
 * -50% é exato.
 */
export function StackMarquee({ variant, duration = 140 }: { variant: Variant; duration?: number }) {
  const s = STYLES[variant]
  return (
    <div style={{ overflow: 'hidden', width: '100%' }} aria-label="Tecnologias que usamos" role="list">
      <div className="stack-marquee-track" style={{ animationDuration: `${duration}s` }}>
        {[0, 1].map(g => (
          <div key={g} className="stack-marquee-group" aria-hidden={g === 1 ? true : undefined}>
            {marqueeTools.map(tool => (
              <span
                key={tool}
                role={g === 0 ? 'listitem' : undefined}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: s.font,
                  letterSpacing: `${s.track}em`,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  color: s.color,
                  padding: '0 22px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 44,
                }}
              >
                {tool}
                <span aria-hidden style={{ color: s.sep }}>·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
