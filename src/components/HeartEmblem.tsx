import { useId } from 'react'
import type { TierKey } from '@/engine/love'

export const HEART_PATH =
  'M50 88C20 66 6 48 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 16-14 34-44 56Z'
const CRACK = '50,20 44,36 54,48 45,62 52,74 50,88'

/** Flame tongues around the top of the heart: [x, y, rotation, scale]. */
const FLAMES: [number, number, number, number][] = [
  [8, 42, -62, 0.55],
  [16, 22, -38, 0.78],
  [31, 10, -14, 0.95],
  [50, 22, 0, 0.7],
  [69, 10, 14, 0.95],
  [84, 22, 38, 0.78],
  [92, 42, 62, 0.55],
]
const TONGUE = 'M0 0C-11-8-9-24 0-42 9-24 11-8 0 0Z'

interface Props {
  tier: TierKey
  size?: number
  className?: string
  /** Off for small inline uses (toasts, tab bar). */
  animated?: boolean
  title?: string
}

const FILLS: Record<TierKey, [string, string, string]> = {
  hot: ['#FFA0C8', '#FF5FA2', '#F2457E'],
  love: ['#FF92C2', '#FF5FA2', '#E04A86'],
  cold: ['#D88AAE', '#B66A90', '#8E5378'],
  empty: ['#B48BEA', '#8A5BD0', '#5E3699'],
}

export function HeartEmblem({ tier, size = 96, className, animated = true, title }: Props) {
  const uid = useId().replace(/:/g, '')
  const [c0, c1, c2] = FILLS[tier]
  const fill = `url(#hf-${uid})`

  const heart = (
    <>
      <path d={HEART_PATH} fill={fill} />
      {/* Enamel highlight, like a lacquered pendant. */}
      <path
        d="M22 18c-7 2-10 8-9 15"
        fill="none"
        stroke="#FFF4EC"
        strokeOpacity={tier === 'empty' ? 0.25 : 0.55}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path d={HEART_PATH} fill="none" stroke="#FFE9DC" strokeOpacity={0.35} strokeWidth={1.1} />
    </>
  )

  return (
    <svg
      viewBox="-12 -36 124 128"
      width={size}
      height={(size * 128) / 124}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`hf-${uid}`} x1="0.2" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.5" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <linearGradient id={`fl-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FF5FA2" />
          <stop offset="0.45" stopColor="#FF7A3D" />
          <stop offset="1" stopColor="#FFC56E" />
        </linearGradient>
        <clipPath id={`l-${uid}`}>
          <polygon points={`0,0 50,0 ${CRACK} 50,100 0,100`} />
        </clipPath>
        <clipPath id={`r-${uid}`}>
          <polygon points={`100,0 50,0 ${CRACK} 50,100 100,100`} />
        </clipPath>
      </defs>

      {tier === 'hot' &&
        FLAMES.map(([x, y, r, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
            <path
              d={TONGUE}
              fill={`url(#fl-${uid})`}
              className={animated ? 'origin-bottom animate-flicker' : undefined}
              style={{ transformBox: 'fill-box', animationDelay: `${i * -0.37}s` }}
            />
            <path
              d={TONGUE}
              transform="scale(0.5)"
              fill="#FFE3A3"
              opacity={0.85}
              className={animated ? 'origin-bottom animate-flicker' : undefined}
              style={{ transformBox: 'fill-box', animationDelay: `${i * -0.21}s` }}
            />
          </g>
        ))}

      {tier === 'empty' ? (
        <>
          <g clipPath={`url(#l-${uid})`} transform="translate(-5 3) rotate(-9 50 88)">
            {heart}
          </g>
          <g clipPath={`url(#r-${uid})`} transform="translate(5 3) rotate(9 50 88)">
            {heart}
          </g>
        </>
      ) : (
        heart
      )}

      {tier === 'cold' && (
        <polyline
          points="50,20 44,36 53,46 47,57"
          fill="none"
          stroke="#1E1433"
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
