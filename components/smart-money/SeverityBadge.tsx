import { Severity } from '@/lib/types/market'

const styles: Record<Severity, { bg: string; color: string; dot: string; glow: string }> = {
  HIGH: { bg: 'rgba(255,59,48,0.1)',  color: '#d70015',  dot: '#ff3b30', glow: 'rgba(255,59,48,0.6)' },
  MED:  { bg: 'rgba(255,149,0,0.1)',  color: '#c93400',  dot: '#ff9500', glow: 'none' },
  LOW:  { bg: 'rgba(120,120,128,0.1)', color: '#6e6e73', dot: '#aeaeb2', glow: 'none' },
}

const labels: Record<Severity, string> = { HIGH: '위험', MED: '주의', LOW: '정상' }

export function SeverityBadge({ severity }: { severity: Severity }) {
  const s = styles[severity]
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{
          backgroundColor: s.dot,
          boxShadow: severity === 'HIGH' ? `0 0 4px ${s.glow}` : 'none',
        }}
      />
      {labels[severity]}
    </span>
  )
}
