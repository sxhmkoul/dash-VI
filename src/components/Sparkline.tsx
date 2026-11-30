import { TIERS } from '@/engine/love'

/** Score over the last two weeks, drawn over faint tier bands so the shape reads as tiers. */
export function Sparkline({ samples, height = 72 }: { samples: { at: number; score: number }[]; height?: number }) {
  if (samples.length < 2) return null
  const w = 320
  const x = (i: number) => (i / (samples.length - 1)) * w
  const y = (s: number) => height - (s / 100) * height
  const points = samples.map((s, i) => `${x(i).toFixed(1)},${y(s.score).toFixed(1)}`).join(' ')
  const last = samples[samples.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full overflow-visible" preserveAspectRatio="none" aria-hidden>
      {TIERS.slice(1).map((t) => (
        <line key={t.key} x1={0} x2={w} y1={y(t.min)} y2={y(t.min)} stroke="#F7E9DC" strokeOpacity={0.08} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
      ))}
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FF5FA2" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FF5FA2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points} ${w},${height}`} fill="url(#spark)" />
      <polyline points={points} fill="none" stroke="#FF5FA2" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(samples.length - 1)} cy={y(last.score)} r={3.5} fill="#F7E9DC" />
    </svg>
  )
}
