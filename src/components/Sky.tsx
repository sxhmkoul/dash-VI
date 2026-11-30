import type { CSSProperties, ReactNode } from 'react'
import type { TierKey } from '@/engine/love'
import { HeartEmblem } from './HeartEmblem'

interface Palette {
  sky: string[]
  glow?: string
  water: string[]
  /** How far the heart-sun has sunk below the horizon, 0..1 of its height. */
  sink: number
  stars?: boolean
}

export const SKIES: Record<TierKey, Palette> = {
  hot: {
    sky: ['#2A1250', '#5C1A66', '#A82A74', '#F0476F', '#FF7A3D', '#FFC56E'],
    glow: 'rgba(255, 190, 110, 0.75)',
    water: ['#6B2457', '#3A1A4E', '#1E1433'],
    sink: -0.12,
  },
  love: {
    sky: ['#211548', '#3F1B63', '#7B2678', '#C93D88', '#FF6F9C', '#FF9E9A'],
    glow: 'rgba(255, 150, 185, 0.6)',
    water: ['#4F1F5A', '#2B1846', '#1E1433'],
    sink: 0,
  },
  cold: {
    sky: ['#1A1736', '#28234C', '#3E3062', '#5E4475', '#8A6286', '#B08893'],
    glow: 'rgba(200, 150, 170, 0.28)',
    water: ['#30264F', '#241B42', '#1E1433'],
    sink: 0.18,
  },
  empty: {
    sky: ['#0E0C22', '#141333', '#1A1940', '#22204B', '#2C2856', '#36305E'],
    water: ['#1D1A3D', '#1C1638', '#1E1433'],
    sink: 0.22,
    stars: true,
  },
}

const STARS = [
  [8, 12, 1.4], [18, 30, 1], [27, 8, 1.1], [41, 22, 1.6], [56, 6, 1], [63, 31, 1.2],
  [74, 15, 1.5], [86, 26, 1], [92, 9, 1.3], [12, 48, 1], [35, 44, 1.1], [80, 46, 1],
] as const

interface Props {
  tier: TierKey
  height: number | string
  /** Horizontal position of the heart-sun, 0..1. */
  sunX?: number
  sunSize?: number
  horizon?: number
  children?: ReactNode
  className?: string
  label?: string
}

export function Sky({ tier, height, sunX = 0.66, sunSize = 92, horizon = 0.7, children, className, label }: Props) {
  const p = SKIES[tier]
  const skyStops = p.sky.map((c, i) => `${c} ${(i / (p.sky.length - 1)) * 100}%`).join(', ')
  const waterStops = p.water.map((c, i) => `${c} ${(i / (p.water.length - 1)) * 100}%`).join(', ')
  const heartH = (sunSize * 128) / 124
  // The heart's visible bottom tip sits at y≈88/128 of the svg box.
  const tipFromTop = heartH * ((88 + 36) / 128)
  const sinkPx = p.sink * heartH * 0.75
  // Positioned inside the sky box (which ends at the horizon), so 100% is the horizon line.
  const sunTop = `calc(100% - ${tipFromTop}px + ${sinkPx}px)`
  const sunLeft = `calc(${sunX * 100}% - ${sunSize / 2}px)`

  const transitionStyle: CSSProperties = { transition: 'background 900ms ease' }

  return (
    <div
      className={`relative isolate overflow-hidden ${className ?? ''}`}
      style={{ height, background: '#1E1433' }}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {/* Sky */}
      <div className="absolute inset-x-0 top-0" style={{ height: `${horizon * 100}%`, background: `linear-gradient(180deg, ${skyStops})`, ...transitionStyle }} />

      {p.stars && (
        <svg className="absolute inset-x-0 top-0 h-[60%] w-full" aria-hidden>
          {STARS.map(([x, y, r], i) => (
            <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} fill="#F7E9DC" opacity={0.35 + (i % 3) * 0.15} />
          ))}
        </svg>
      )}

      {/* Sun glow */}
      {p.glow && (
        <div
          className="absolute"
          aria-hidden
          style={{
            left: `calc(${sunX * 100}% - ${sunSize * 1.6}px)`,
            top: `calc(${horizon * 100}% - ${sunSize * 1.9}px)`,
            width: sunSize * 3.2,
            height: sunSize * 3.2,
            background: `radial-gradient(closest-side, ${p.glow}, transparent)`,
          }}
        />
      )}

      {/* Heart-sun, clipped at the horizon so it can set */}
      <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: `${horizon * 100}%` }} aria-hidden>
        <div className="absolute" style={{ left: sunLeft, top: sunTop, transition: 'top 1200ms cubic-bezier(.22,1,.36,1)' }}>
          <HeartEmblem tier={tier} size={sunSize} />
        </div>
      </div>

      {/* Water */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ top: `${horizon * 100}%`, background: `linear-gradient(180deg, ${waterStops})`, ...transitionStyle }}
        aria-hidden
      />
      {/* Horizon glint */}
      <div
        className="absolute inset-x-0 h-px"
        style={{ top: `${horizon * 100}%`, background: `linear-gradient(90deg, transparent, ${p.glow ?? 'rgba(247,233,220,.15)'} ${sunX * 100}%, transparent)` }}
        aria-hidden
      />

      {/* Reflection: the heart, flipped and broken up by the water */}
      {tier !== 'empty' && (
        <div
          className="absolute overflow-hidden"
          aria-hidden
          style={{
            left: `calc(${sunX * 100}% - ${sunSize}px)`,
            width: sunSize * 2,
            top: `calc(${horizon * 100}% + 2px)`,
            height: heartH * 0.7,
            maskImage: 'repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 6px), linear-gradient(180deg, #000, transparent)',
            maskComposite: 'intersect',
            WebkitMaskImage: 'repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 6px), linear-gradient(180deg, #000, transparent)',
            WebkitMaskComposite: 'source-in',
            opacity: tier === 'cold' ? 0.3 : 0.55,
            filter: 'blur(1.5px)',
          }}
        >
          <div className="origin-top" style={{ transform: 'scaleY(0.62)' }}>
            <div className="animate-shimmer">
              <div
                className="flex justify-center"
                style={{ transform: 'scaleY(-1)', marginTop: -(heartH * (4 / 128) + sinkPx) }}
              >
                <HeartEmblem tier={tier} size={sunSize} animated={false} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
