import { useState, useEffect, useRef } from 'react'
import { MeshGradientBackground } from '@/components/ui/MeshGradientBackground'
import { Container } from '@/components/ui/Container'
import { useI18n } from '@/lib/i18n'

const P = {
  orange: '#3ECF8E',
  orangeAlt: '#00C573',
  silver: '#c0c0c0',
  silverB: 'rgba(192,192,192,0.5)',
  metalDark: '#1a1a1c',
  metalHL: 'rgba(255,255,255,0.12)',
  black: '#000000',
  blackSoft: '#0a0a0a',
  warmWhite: '#F9F9F4',
  cream: '#F5F0E8',
  neutral: '#767069',
  white: '#FFFFFF',
}

/* ══════════════════════════════
   LIQUID METAL BADGE
══════════════════════════════ */
function MetalBadge({ value }: { value: string }) {
  const [hov, setHov] = useState(false)
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => {
        setHov(false)
        setPos({ x: 50, y: 50 })
      }}
      onMouseMove={onMove}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 28px',
        borderRadius: '100px',
        cursor: 'default',
        background: `radial-gradient(ellipse at ${pos.x}% ${pos.y}%, rgba(255,255,255,${hov ? 0.12 : 0.06}) 0%, transparent 60%), linear-gradient(180deg, #222224 0%, #0f0f11 50%, #1a1a1c 100%)`,
        border: `1px solid rgba(192,192,192,${hov ? 0.6 : 0.3})`,
        boxShadow: hov
          ? `0 0 20px rgba(62,207,142,.12), inset 0 1px 0 rgba(255,255,255,.15), 0 6px 24px rgba(0,0,0,.4)`
          : `inset 0 1px 0 rgba(255,255,255,.08), 0 4px 16px rgba(0,0,0,.3)`,
        transform: hov ? 'translateY(-2px) scale(1.04)' : 'scale(1)',
        transition: 'all .4s cubic-bezier(.23,1,.32,1)',
        minWidth: '80px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: '40%',
          background: 'linear-gradient(180deg,rgba(255,255,255,.08) 0%,transparent 100%)',
          borderRadius: '100px 100px 50% 50%',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(62,207,142,${hov ? 0.1 : 0}) 0%, transparent 55%)`,
          transition: hov ? 'none' : 'background .5s',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '100px',
          background: `conic-gradient(from ${hov ? pos.x * 3.6 : 180}deg at 50% 50%, transparent 0deg, rgba(192,192,192,.07) 60deg, transparent 120deg, rgba(255,255,255,.04) 200deg, transparent 280deg, rgba(192,192,192,.05) 340deg, transparent 360deg)`,
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          fontFamily: "'Space Mono',monospace",
          fontSize: '13px',
          fontWeight: 700,
          color: hov ? P.cream : P.silver,
          letterSpacing: '.06em',
          position: 'relative',
          zIndex: 1,
          textShadow: hov ? '0 0 12px rgba(62,207,142,.3)' : 'none',
          transition: 'all .4s ease',
        }}
      >
        {value}
      </span>
    </div>
  )
}

/* ══════════════════════════════
   CARD
══════════════════════════════ */
type CardData = { id: number; shape: 'rocket' | 'lightning' | 'star'; title: string; orange: string; desc: string; badge: string }

function Card({ card }: { card: CardData }) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        flex: '1 1 280px',
        maxWidth: '360px',
        background: hov ? `linear-gradient(145deg,#222224,${P.metalDark})` : P.metalDark,
        border: `1px solid ${hov ? P.orange + '55' : P.silverB}`,
        borderRadius: '20px',
        padding: '32px 28px 28px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0',
        transform: hov ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: hov
          ? `0 32px 72px ${P.black}aa, 0 0 0 1px ${P.orange}22, inset 0 1px 0 ${P.metalHL}`
          : `0 4px 24px ${P.black}55, inset 0 1px 0 ${P.metalHL}`,
        transition: 'all .45s cubic-bezier(.34,1.2,.64,1)',
        animation: 'statsCardIn .6s ease both',
        animationDelay: `${card.id * 100}ms`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '20px',
          pointerEvents: 'none',
          background: `linear-gradient(135deg,${P.metalHL} 0%,transparent 50%,rgba(192,192,192,.1) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '160px',
          height: '160px',
          pointerEvents: 'none',
          background: `radial-gradient(circle,${P.orange}${hov ? '16' : '08'} 0%,transparent 70%)`,
          transition: 'all .4s ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '20%',
          width: hov ? '60%' : '0%',
          height: '1px',
          background: `linear-gradient(90deg,transparent,${P.orange},transparent)`,
          transition: 'width .5s ease',
        }}
      />
      <div
        style={{
          width: hov ? '48px' : '24px',
          height: '1px',
          background: `linear-gradient(90deg,${P.orange},${P.orangeAlt})`,
          marginBottom: '14px',
          transition: 'width .4s ease',
          borderRadius: 1,
          position: 'relative',
          zIndex: 1,
        }}
      />
      <h3
        style={{
          fontFamily: "'Instrument Serif',serif",
          fontSize: 'clamp(22px,2.2vw,28px)',
          fontWeight: 400,
          color: hov ? P.cream : P.warmWhite,
          margin: '0 0 10px',
          textAlign: 'center',
          lineHeight: 1.1,
          transition: 'color .3s ease',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {card.title}
      </h3>
      <p
        style={{
          fontFamily: "'Space Mono',monospace",
          fontSize: 10,
          fontWeight: 400,
          color: P.orange,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          margin: '0 0 14px',
          opacity: hov ? 1 : 0.65,
          transition: 'opacity .3s',
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
        }}
      >
        {card.orange}
      </p>
      <div
        style={{
          width: '100%',
          height: 1,
          background: 'linear-gradient(90deg,transparent,rgba(192,192,192,.18),transparent)',
          margin: '0 0 14px',
          position: 'relative',
          zIndex: 1,
        }}
      />
      <p
        style={{
          fontFamily: "'DM Sans',sans-serif",
          fontSize: 13,
          color: P.neutral,
          lineHeight: 1.7,
          margin: '0 0 28px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
          flex: 1,
        }}
      >
        {card.desc}
      </p>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <MetalBadge value={card.badge} />
      </div>
    </div>
  )
}

export function Stats() {
  const { t } = useI18n()
  const CARDS: CardData[] = [
    { id: 1, shape: 'rocket',    title: t('stats', 'card1title'), orange: t('stats', 'card1orange'), desc: t('stats', 'card1desc'), badge: '1049+' },
    { id: 2, shape: 'lightning', title: t('stats', 'card2title'), orange: t('stats', 'card2orange'), desc: t('stats', 'card2desc'), badge: '10X'   },
    { id: 3, shape: 'star',      title: t('stats', 'card3title'), orange: t('stats', 'card3orange'), desc: t('stats', 'card3desc'), badge: '28+'   },
  ]
  useEffect(() => {
    const s = document.createElement('style')
    s.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
      @keyframes rocketSpin { to{transform:rotateY(360deg) rotateX(8deg);} }
      @keyframes lightningSpin { 0%{transform:rotateY(0deg) rotateX(5deg);} 100%{transform:rotateY(360deg) rotateX(5deg);} }
      @keyframes starSpin { 0%{transform:rotateY(0deg) rotateZ(0deg);} 100%{transform:rotateY(360deg) rotateZ(15deg);} }
      @keyframes statsCardIn { from{opacity:0;transform:translateY(32px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
      @keyframes statsShimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
    `
    document.head.appendChild(s)
    return () => {
      document.head.removeChild(s)
    }
  }, [])

  return (
    <section
      data-dark-section
      id="stats"
      className="relative min-h-[420px] flex flex-col justify-center scroll-mt-20 overflow-hidden bg-hero-dark"
      style={{ paddingTop: 112, paddingBottom: 96 }}
    >
      <MeshGradientBackground speed={1.0} />
      <Container className="relative z-10">
        <div style={{ textAlign: 'center', marginBottom: 72 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 32, height: 1, background: `linear-gradient(90deg,transparent,${P.orange})` }} />
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: P.orange, letterSpacing: '4px', textTransform: 'uppercase' }}>
              {t('stats', 'porQueLabel')}
            </span>
            <div style={{ width: 32, height: 1, background: `linear-gradient(90deg,${P.orange},transparent)` }} />
          </div>
          <h2
            style={{
              fontFamily: "'Instrument Serif',serif",
              fontSize: 'clamp(36px,4.5vw,58px)',
              fontWeight: 400,
              color: P.warmWhite,
              lineHeight: 1.05,
              letterSpacing: '-1px',
              margin: '0 auto',
              maxWidth: 600,
            }}
          >
            <span
              style={{
                fontStyle: 'italic',
                background: `linear-gradient(90deg,${P.orange},${P.orangeAlt},#e8e8e8,${P.orange})`,
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                animation: 'statsShimmer 3.5s linear infinite',
              }}
            >
              {t('stats', 'heading')}
            </span>
          </h2>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 20,
            justifyContent: 'center',
            flexWrap: 'wrap',
            alignItems: 'stretch',
          }}
        >
          {CARDS.map((card) => (
            <Card key={card.id} card={card} />
          ))}
        </div>
      </Container>
    </section>
  )
}
