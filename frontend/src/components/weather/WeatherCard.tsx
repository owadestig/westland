import { Link } from 'react-router-dom'
import { useWeatherCurrent, WEATHER_SYMBOLS, windDirection } from '../../api/weather'
import { Skeleton } from '../ui/Skeleton'
import { timeAgo } from '../../utils/time'

export default function WeatherCard() {
  const { data, isLoading, error } = useWeatherCurrent()

  if (isLoading) return <Card><WeatherSkeleton /></Card>
  if (error || !data) return <Card><p style={s.muted}>Weather unavailable</p></Card>

  const symbol = WEATHER_SYMBOLS[data.weather_symbol ?? 1] ?? WEATHER_SYMBOLS[1]

  return (
    <Card>
      <div style={s.cardTop}>
        <span style={s.title}>Weather</span>
        <div style={s.topRight}>
          <div style={s.updatedPill}>
            <span style={s.updatedDot} />
            Updated {timeAgo(data.fetched_at)}
          </div>
          <Link to="/devices/weather" className="wl-link" style={s.detailLink}>Details →</Link>
        </div>
      </div>

      <div style={s.body}>
        <div style={s.mainCol}>
          <span style={s.emoji}>{symbol.emoji}</span>
          <div>
            <div style={s.tempRow}>
              <span style={s.temp}>{data.temperature?.toFixed(0)}°</span>
              <span style={s.tempUnit}>C</span>
            </div>
            <p style={s.condition}>{symbol.label}</p>
          </div>
        </div>

        <div style={s.statsGrid}>
          <StatBox label="Humidity"  value={`${data.humidity}%`} />
          <StatBox label="Wind"      value={`${data.wind_speed?.toFixed(1)} m/s`} sub={windDirection(data.wind_direction ?? 0)} />
          <StatBox label="Rain"      value={`${data.precipitation?.toFixed(1)} mm/h`} />
          <StatBox label="Gusts"     value={`${data.wind_gust?.toFixed(1)} m/s`} />
        </div>
      </div>
    </Card>
  )
}

function WeatherSkeleton() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <Skeleton width={80} height={16} />
        <Skeleton width={60} height={16} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
        <Skeleton width={52} height={52} borderRadius={8} />
        <div>
          <Skeleton width={100} height={42} borderRadius={6} style={{ marginBottom: 6 }} />
          <Skeleton width={70} height={14} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 32px', marginTop: 16 }}>
        {[...Array(4)].map((_, i) => (
          <div key={i}>
            <Skeleton width={60} height={10} style={{ marginBottom: 5 }} />
            <Skeleton width={90} height={16} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <div style={s.card}>{children}</div>
}

function StatBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={s.statBox}>
      <span style={s.statLabel}>{label}</span>
      <span style={s.statValue}>{value}{sub && <span style={s.statSub}> {sub}</span>}</span>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)',
    height: '100%',
    boxSizing: 'border-box',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 15, fontWeight: 600, color: '#111827' },
  topRight: { display: 'flex', alignItems: 'center', gap: 16 },
  updatedPill: {
    display: 'flex', alignItems: 'center', gap: 5,
    fontSize: 12, color: '#6b7280',
    background: '#fff', border: '1px solid #e5e7eb',
    borderRadius: 20, padding: '4px 10px',
  },
  updatedDot: { width: 6, height: 6, borderRadius: '50%', background: '#16a34a', flexShrink: 0 },
  detailLink: { fontSize: 13, color: '#16a34a', fontWeight: 500, textDecoration: 'none' },
  body: { display: 'flex', alignItems: 'center', gap: 40 },
  mainCol: { display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 },
  emoji: { fontSize: 52, lineHeight: 1 },
  tempRow: { display: 'flex', alignItems: 'flex-start', gap: 3 },
  temp: { fontSize: 54, fontWeight: 700, color: '#111827', lineHeight: 1, letterSpacing: '-2px' },
  tempUnit: { fontSize: 20, fontWeight: 500, color: '#6b7280', marginTop: 8 },
  condition: { margin: '4px 0 0', fontSize: 14, color: '#6b7280' },
  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 32px', flex: 1 },
  statBox: { display: 'flex', flexDirection: 'column', gap: 2 },
  statLabel: { fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' },
  statValue: { fontSize: 15, fontWeight: 600, color: '#111827' },
  statSub: { fontSize: 13, fontWeight: 400, color: '#6b7280' },
  muted: { color: '#9ca3af', fontSize: 14, margin: 0 },
}
