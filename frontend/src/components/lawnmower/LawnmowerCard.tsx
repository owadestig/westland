import { ACTIVITY_DISPLAY, MowerAction, useLawnmowerStatus, useMowerAction } from '../../api/lawnmower'
import { Skeleton } from '../ui/Skeleton'

export default function LawnmowerCard() {
  const { data, isLoading, error } = useLawnmowerStatus()
  const { mutate: sendAction, isPending } = useMowerAction()

  if (isLoading) return <Card><LawnmowerSkeleton /></Card>
  if (error || !data) return <Card><p style={s.muted}>Lawnmower unavailable</p></Card>

  const activity = ACTIVITY_DISPLAY[data.activity] ?? { label: data.activity, color: '#6b7280', bg: '#f3f4f6' }
  const batteryColor = data.battery_percent > 20 ? '#16a34a' : data.battery_percent > 10 ? '#f97316' : '#ef4444'
  const isError = data.state === 'ERROR' || data.state === 'FATAL_ERROR'

  return (
    <Card>
      <div style={s.header}>
        <div>
          <span style={s.title}>Lawnmower</span>
          <span style={s.subtitle}>{data.model}</span>
        </div>
        <span style={{ ...s.badge, background: activity.bg, color: activity.color }}>
          {activity.label}
        </span>
      </div>

      <div style={s.batteryRow}>
        <span style={s.batteryLabel}>Battery</span>
        <span style={{ ...s.batteryPct, color: batteryColor }}>{data.battery_percent}%</span>
      </div>
      <div style={s.batteryTrack}>
        <div style={{ ...s.batteryFill, width: `${data.battery_percent}%`, background: batteryColor }} />
      </div>

      {data.next_start && (
        <p style={s.nextStart}>
          Next run:{' '}
          {new Date(data.next_start).toLocaleString('sv-SE', {
            weekday: 'short', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </p>
      )}

      {isError && data.error_description && (
        <p style={s.errorMsg}>{data.error_description}</p>
      )}

      {!isError && (
        <div style={s.controls}>
          {(['Start', 'Pause', 'Park'] as MowerAction[]).map(action => (
            <button
              key={action}
              className={`wl-btn-${action.toLowerCase()}`}
              style={{ ...s.controlBtn, ...CONTROL_STYLES[action] }}
              onClick={() => sendAction(action)}
              disabled={isPending}
            >
              {action}
            </button>
          ))}
        </div>
      )}
    </Card>
  )
}

function LawnmowerSkeleton() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <Skeleton width={90} height={16} style={{ marginBottom: 6 }} />
          <Skeleton width={120} height={11} />
        </div>
        <Skeleton width={70} height={24} borderRadius={20} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <Skeleton width={50} height={12} />
        <Skeleton width={30} height={14} />
      </div>
      <Skeleton width="100%" height={6} borderRadius={3} style={{ marginBottom: 14 }} />
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {[...Array(3)].map((_, i) => <Skeleton key={i} height={32} borderRadius={8} style={{ flex: 1 }} />)}
      </div>
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <div style={s.card}>{children}</div>
}

const CONTROL_STYLES: Record<MowerAction, React.CSSProperties> = {
  Start: { background: '#f0fdf4', color: '#16a34a', borderColor: '#bbf7d0' },
  Pause: { background: '#fff7ed', color: '#f97316', borderColor: '#fed7aa' },
  Park:  { background: '#f3f4f6', color: '#6b7280', borderColor: '#e5e7eb' },
}

const s: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '20px 22px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  title: { fontSize: 15, fontWeight: 600, color: '#111827', display: 'block' },
  subtitle: { fontSize: 11, color: '#9ca3af', marginTop: 3, display: 'block' },
  badge: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, flexShrink: 0 },
  batteryRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 },
  batteryLabel: { fontSize: 12, color: '#9ca3af' },
  batteryPct: { fontSize: 14, fontWeight: 600 },
  batteryTrack: { height: 6, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden', marginBottom: 14 },
  batteryFill: { height: '100%', borderRadius: 3, transition: 'width 0.4s ease' },
  nextStart: { margin: '0 0 14px', fontSize: 13, color: '#6b7280' },
  errorMsg: { margin: '0 0 14px', fontSize: 13, color: '#ef4444', background: '#fef2f2', padding: '8px 10px', borderRadius: 6 },
  controls: { display: 'flex', gap: 8 },
  controlBtn: { flex: 1, padding: '7px 0', fontSize: 13, fontWeight: 500, border: '1px solid', borderRadius: 8, cursor: 'pointer' },
  muted: { color: '#9ca3af', fontSize: 14, margin: 0 },
}
