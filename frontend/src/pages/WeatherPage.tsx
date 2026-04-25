import { useState } from 'react'
import { usePageTitle } from '../utils/usePageTitle'
import { timeAgo } from '../utils/time'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import Layout from '../components/Layout'
import {
  useWeatherCurrent,
  useWeatherHistory,
  WEATHER_SYMBOLS,
  windDirection,
  formatTime,
} from '../api/weather'

export default function WeatherPage() {
  const [historyDays, setHistoryDays] = useState(7)
  const { data: current, isLoading } = useWeatherCurrent()
  const { data: history } = useWeatherHistory(historyDays)

  usePageTitle('Weather')
  const updatedAt = current ? timeAgo(current.fetched_at) : null

  return (
    <Layout>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Weather</h1>
          <p style={s.pageSubtitle}>Westland Property</p>
        </div>
        {updatedAt && (
          <div style={s.updatedBadge}>
            <span style={s.updatedDot} />
            Updated {updatedAt}
          </div>
        )}
      </div>

      {isLoading && <p style={s.muted}>Loading...</p>}

      {current && (
        <>
          <div style={s.topGrid}>
            <Card>
              <CurrentConditions data={current} />
            </Card>

            {current.forecast.length > 0 && (
              <Card style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={s.sectionHeader}>
                  <span style={s.sectionTitle}>Next 24 hours</span>
                  <span style={s.sectionMeta}>Temperature °C</span>
                </div>
                <div style={{ flex: 1, minHeight: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={current.forecast} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis dataKey="valid_time" tickFormatter={formatTime} tick={{ fontSize: 11, fill: '#9ca3af' }} interval={3} />
                      <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                      <Tooltip content={<ForecastTooltip />} />
                      <Line type="monotone" dataKey="temperature" stroke="#f97316" dot={{ r: 3, fill: '#f97316' }} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>
        </>
      )}

      <Card style={{ marginTop: 16 }}>
        <div style={s.sectionHeader}>
          <span style={s.sectionTitle}>History</span>
          <div style={s.daySelector}>
            {[1, 7, 30].map(d => (
              <button
                key={d}
                style={{ ...s.dayBtn, ...(historyDays === d ? s.dayBtnActive : {}) }}
                onClick={() => setHistoryDays(d)}
              >
                {d === 1 ? '24h' : `${d}d`}
              </button>
            ))}
          </div>
        </div>

        {!history || history.length === 0 ? (
          <p style={s.muted}>No history yet — data builds up over time.</p>
        ) : (
          <>
            <ChartLabel>Temperature (°C)</ChartLabel>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={history} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="fetched_at" tickFormatter={formatTime} tick={{ fontSize: 11, fill: '#9ca3af' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={v => new Date(v).toLocaleString('sv-SE')}
                  formatter={(v: number) => [`${v.toFixed(1)}°C`, 'Temp']}
                />
                <Line type="monotone" dataKey="temperature" stroke="#f97316" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>

            <ChartLabel>Precipitation (mm/h)</ChartLabel>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={history} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="fetched_at" tickFormatter={formatTime} tick={{ fontSize: 11, fill: '#9ca3af' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={v => new Date(v).toLocaleString('sv-SE')}
                  formatter={(v: number) => [`${v.toFixed(2)} mm/h`, 'Rain']}
                />
                <Bar dataKey="precipitation" fill="#60a5fa" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <ChartLabel>Wind speed (m/s)</ChartLabel>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={history} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="fetched_at" tickFormatter={formatTime} tick={{ fontSize: 11, fill: '#9ca3af' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={v => new Date(v).toLocaleString('sv-SE')}
                  formatter={(v: number) => [`${v.toFixed(1)} m/s`, 'Wind']}
                />
                <Line type="monotone" dataKey="wind_speed" stroke="#34d399" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </Card>
    </Layout>
  )
}

const tooltipStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  fontSize: 12,
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
}

interface TooltipPayload {
  payload?: {
    temperature?: number
    weather_symbol?: number
    wind_speed?: number
    precipitation?: number
    valid_time?: string
  }
}

function ForecastTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const sym = WEATHER_SYMBOLS[d?.weather_symbol ?? 1] ?? WEATHER_SYMBOLS[1]
  return (
    <div style={tooltipStyle}>
      <div style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6', fontSize: 11, color: '#9ca3af' }}>
        {label ? formatTime(label) : ''}
      </div>
      <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 20 }}>{sym.emoji}</span>
          <span style={{ fontSize: 13, color: '#374151' }}>{sym.label}</span>
        </div>
        <div style={{ fontSize: 13, color: '#374151' }}>
          <span style={{ color: '#9ca3af' }}>Temp </span>
          <strong>{d?.temperature?.toFixed(1)}°C</strong>
        </div>
        {d?.wind_speed != null && (
          <div style={{ fontSize: 13, color: '#374151' }}>
            <span style={{ color: '#9ca3af' }}>Wind </span>
            {d.wind_speed.toFixed(1)} m/s
          </div>
        )}
        {d?.precipitation != null && d.precipitation > 0 && (
          <div style={{ fontSize: 13, color: '#60a5fa' }}>
            <span style={{ color: '#9ca3af' }}>Rain </span>
            {d.precipitation.toFixed(1)} mm/h
          </div>
        )}
      </div>
    </div>
  )
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ ...cardBase, ...style }}>{children}</div>
}

const cardBase: React.CSSProperties = {
  background: '#fff',
  borderRadius: 12,
  padding: '20px 24px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)',
}

function CurrentConditions({ data }: { data: ReturnType<typeof useWeatherCurrent>['data'] }) {
  if (!data) return null
  const symbol = WEATHER_SYMBOLS[data.weather_symbol ?? 1] ?? WEATHER_SYMBOLS[1]

  return (
    <>
      <div style={s.sectionHeader}>
        <span style={s.sectionTitle}>Current conditions</span>
      </div>
      <div style={s.currentLayout}>
        <div style={s.currentMain}>
          <span style={s.bigEmoji}>{symbol.emoji}</span>
          <div>
            <div style={s.bigTempRow}>
              <span style={s.bigTemp}>{data.temperature?.toFixed(0)}°</span>
              <span style={s.bigTempUnit}>C</span>
            </div>
            <div style={s.bigLabel}>{symbol.label}</div>
          </div>
        </div>
        <div style={s.statGrid}>
          <StatBox label="Wind" value={`${data.wind_speed?.toFixed(1)} m/s`} sub={windDirection(data.wind_direction ?? 0)} />
          <StatBox label="Gusts" value={`${data.wind_gust?.toFixed(1)} m/s`} />
          <StatBox label="Precipitation" value={`${data.precipitation?.toFixed(1)} mm/h`} />
          <StatBox label="Humidity" value={`${data.humidity}%`} />
        </div>
      </div>
    </>
  )
}

function StatBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={s.statBox}>
      <span style={s.statBoxLabel}>{label}</span>
      <span style={s.statBoxValue}>{value}{sub && <span style={s.statBoxSub}> {sub}</span>}</span>
    </div>
  )
}

function ChartLabel({ children }: { children: React.ReactNode }) {
  return <p style={s.chartLabel}>{children}</p>
}

const s: Record<string, React.CSSProperties> = {
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  pageTitle: { margin: 0, fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.3px' },
  pageSubtitle: { margin: '4px 0 0', fontSize: 13, color: '#9ca3af' },
  updatedBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 12,
    color: '#6b7280',
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: 20,
    padding: '5px 12px',
  },
  updatedDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: '#16a34a',
    flexShrink: 0,
  },
  topGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(260px, 320px) 1fr',
    gap: 16,
    alignItems: 'stretch',
  },
  muted: { color: '#9ca3af', fontSize: 14 },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 14, fontWeight: 600, color: '#111827' },
  sectionMeta: { fontSize: 12, color: '#9ca3af' },
  currentLayout: { display: 'flex', gap: 32, flexWrap: 'wrap' as const },
  currentMain: { display: 'flex', alignItems: 'center', gap: 14 },
  bigEmoji: { fontSize: 60, lineHeight: 1 },
  bigTempRow: { display: 'flex', alignItems: 'flex-start', gap: 3 },
  bigTemp: { fontSize: 56, fontWeight: 700, color: '#111827', lineHeight: 1, letterSpacing: '-2px' },
  bigTempUnit: { fontSize: 22, fontWeight: 500, color: '#6b7280', marginTop: 8 },
  bigLabel: { fontSize: 15, color: '#6b7280', marginTop: 4 },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px 24px',
    alignContent: 'center',
  },
  statBox: { display: 'flex', flexDirection: 'column' as const, gap: 2 },
  statBoxLabel: { fontSize: 11, color: '#9ca3af', textTransform: 'uppercase' as const, letterSpacing: '0.05em' },
  statBoxValue: { fontSize: 15, fontWeight: 600, color: '#111827' },
  statBoxSub: { fontSize: 13, fontWeight: 400, color: '#6b7280' },
  daySelector: { display: 'flex', gap: 2, background: '#f3f4f6', borderRadius: 8, padding: 2 },
  dayBtn: {
    padding: '4px 12px',
    fontSize: 12,
    fontWeight: 500,
    border: 'none',
    borderRadius: 6,
    background: 'transparent',
    cursor: 'pointer',
    color: '#6b7280',
  },
  dayBtnActive: {
    background: '#fff',
    color: '#111827',
    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
  },
  chartLabel: { fontSize: 12, fontWeight: 500, color: '#9ca3af', margin: '20px 0 6px', textTransform: 'uppercase' as const, letterSpacing: '0.05em' },
}
