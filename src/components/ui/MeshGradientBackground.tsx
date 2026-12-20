'use client'

import { lazy, Suspense, useRef } from 'react'
import { useVisivel } from '@/hooks/useVisivel'
import { usaMovimentoLeve } from '@/hooks/usaMovimentoLeve'

/* O WebGL so entra no desktop: o chunk dos shaders nem baixa no celular */
const MeshGradient = lazy(() =>
  import('@paper-design/shaders-react').then((m) => ({ default: m.MeshGradient })),
)

interface MeshGradientBackgroundProps {
  speed?: number
  staticMode?: boolean
  className?: string
}

const CORES = ['#000000', '#1a1a1a', '#333333', '#ffffff']

export function MeshGradientBackground({
  speed = 1.0,
  staticMode = false,
  className = '',
}: MeshGradientBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null)
  const visivel = useVisivel(ref, '200px')
  /* celular, toque ou "reduzir movimento": imagem fixa com o mesmo visual */
  const leve = usaMovimentoLeve()
  const parado = staticMode || leve

  const pulseClass = parado ? '' : 'animate-pulse'
  const overlayStyle = parado ? undefined : (dur: number, delay = 0) => ({
    animationDuration: `${dur}s`,
    ...(delay ? { animationDelay: `${delay}s` } : {}),
  })

  return (
    <>
      <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/stats-fundo.webp"
          alt=""
          width={1440}
          height={900}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {!leve && (
          <Suspense fallback={null}>
            <MeshGradient
              className={`w-full h-full absolute inset-0 ${className}`.trim()}
              colors={CORES}
              speed={staticMode || !visivel ? 0 : speed}
            />
          </Suspense>
        )}
      </div>
      {/* véu escuro: garante leitura do texto verde/branco sobre as faixas claras do fundo */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(0,0,0,0.5)' }} aria-hidden="true" />
      <div className="absolute inset-0 pointer-events-none">
        <div
          className={`absolute top-1/4 left-1/3 w-32 h-32 bg-gray-800/5 rounded-full blur-3xl ${pulseClass}`}
          style={overlayStyle?.(3)}
        />
        <div
          className={`absolute bottom-1/3 right-1/4 w-24 h-24 bg-white/2 rounded-full blur-2xl ${pulseClass}`}
          style={overlayStyle?.(2, 1)}
        />
        <div
          className={`absolute top-1/2 right-1/3 w-20 h-20 bg-gray-900/3 rounded-full blur-xl ${pulseClass}`}
          style={overlayStyle?.(4, 0.5)}
        />
      </div>
    </>
  )
}
