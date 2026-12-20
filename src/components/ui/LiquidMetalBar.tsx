'use client'

interface LiquidMetalBarProps {
  /** Conteúdo interno (ex: barra gradiente) — o liquid metal fica em volta */
  children?: React.ReactNode
  /** Altura do container em px (mínimo 10 para shader + barra) */
  height?: number
  className?: string
  style?: React.CSSProperties
}

const WRAPPER_HEIGHT = 12

export function LiquidMetalBar({
  children,
  height = WRAPPER_HEIGHT,
  className,
  style,
}: LiquidMetalBarProps) {
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: `${height}px`,
        overflow: 'hidden',
        borderRadius: '100px',
        animation: 'scaleX .6s cubic-bezier(.23,1,.32,1) .12s both',
        transformOrigin: 'left',
        ...style,
      }}
    >
      <div
        className="metal-aro metal-barra"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '100px',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      />
      {children && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
