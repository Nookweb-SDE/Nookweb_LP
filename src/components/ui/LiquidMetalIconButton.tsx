'use client'

import { useState } from 'react'

interface LiquidMetalIconButtonProps {
  label: string
  onClick?: () => void
  disabled?: boolean
  highlighted?: boolean
  ariaLabel?: string
}

export function LiquidMetalIconButton({
  label,
  onClick,
  disabled = false,
  highlighted = false,
  ariaLabel,
}: LiquidMetalIconButtonProps) {
  const SIZE = 36
  const INNER = 32
  const TRANSLATE_Z = 14

  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)

  const [brilho, setBrilho] = useState(false)
  const flash = () => {
    setBrilho(false)
    requestAnimationFrame(() => {
      setBrilho(true)
      setTimeout(() => setBrilho(false), 400)
    })
  }
  const handleMouseEnter = () => {
    if (disabled) return
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setIsPressed(false)
  }

  const handleClick = () => {
    if (disabled) return
    flash()
    onClick?.()
  }

  return (
    <div style={{ perspective: '1000px', perspectiveOrigin: '50% 50%' }}>
      <div
        style={{
          position: 'relative',
          width: `${SIZE}px`,
          height: `${SIZE}px`,
          transformStyle: 'preserve-3d',
          transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
          opacity: disabled ? 0.35 : 1,
        }}
      >
        {/* Label layer */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: `${SIZE}px`,
            height: `${SIZE}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transformStyle: 'preserve-3d',
            transform: `translateZ(${TRANSLATE_Z}px)`,
            zIndex: 30,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px',
              fontWeight: 500,
              color: highlighted ? '#3ECF8E' : '#e8e8e8',
              lineHeight: 1,
              textShadow: '0 1px 2px rgba(0,0,0,0.6), 0 0 1px rgba(0,0,0,0.8)',
              userSelect: 'none',
            }}
          >
            {label}
          </span>
        </div>

        {/* Dark inner pill */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: `${SIZE}px`,
            height: `${SIZE}px`,
            transformStyle: 'preserve-3d',
            transform: `translateZ(10px) ${isPressed ? 'translateY(1px) scale(0.97)' : 'translateY(0) scale(1)'}`,
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: `${INNER}px`,
              height: `${INNER}px`,
              margin: '2px',
              borderRadius: '100px',
              background: 'linear-gradient(180deg, #202020 0%, #000000 100%)',
              boxShadow: isPressed ? 'inset 0px 2px 4px rgba(0,0,0,0.4)' : 'none',
            }}
          />
        </div>

        {/* Shader shell */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: `${SIZE}px`,
            height: `${SIZE}px`,
            transformStyle: 'preserve-3d',
            transform: `translateZ(0px) ${isPressed ? 'translateY(1px) scale(0.97)' : 'translateY(0) scale(1)'}`,
            zIndex: 10,
          }}
        >
          <div
            style={{
              height: `${SIZE}px`,
              width: `${SIZE}px`,
              borderRadius: '100px',
              boxShadow: isPressed
                ? '0px 0px 0px 1px rgba(0,0,0,0.5), 0px 1px 2px rgba(0,0,0,0.3)'
                : isHovered
                  ? '0px 0px 0px 1px rgba(0,0,0,0.4), 0px 8px 5px rgba(0,0,0,0.1), 0px 4px 4px rgba(0,0,0,0.15)'
                  : '0px 0px 0px 1px rgba(0,0,0,0.3), 0px 9px 9px rgba(0,0,0,0.12), 0px 2px 5px rgba(0,0,0,0.15)',
              background: 'transparent',
            }}
          >
            <div
              className={`metal-aro${isHovered ? ' metal-rapido' : ''}${brilho ? ' metal-brilho' : ''}`}
              style={{
                width: `${SIZE}px`,
                height: `${SIZE}px`,
                ['--lado' as string]: `${Math.ceil(Math.hypot(SIZE, SIZE)) + 4}px`,
              }}
            />
          </div>
        </div>

        {/* Clickable overlay */}
        <button
          type="button"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onMouseDown={() => !disabled && setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onClick={handleClick}
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: `${SIZE}px`,
            height: `${SIZE}px`,
            background: 'transparent',
            border: 'none',
            cursor: disabled ? 'default' : 'pointer',
            padding: 0,
            zIndex: 40,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${TRANSLATE_Z + 5}px)`,
            borderRadius: '100px',
          }}
        />
      </div>
    </div>
  )
}
