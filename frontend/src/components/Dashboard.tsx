import { useAuth } from '../auth/AuthContext'
import { usePageTitle } from '../utils/usePageTitle'
import { useIsMobile } from '../utils/useIsMobile'
import Layout from './Layout'
import WeatherCard from './weather/WeatherCard'
import LawnmowerCard from './lawnmower/LawnmowerCard'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function getDateLabel() {
  return new Date().toLocaleDateString('en-SE', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

interface PlaceholderCardProps {
  title: string
  icon: string
}

function PlaceholderCard({ title, icon }: PlaceholderCardProps) {
  return (
    <div style={s.placeholder}>
      <div style={s.placeholderHeader}>
        <span style={s.placeholderIcon}>{icon}</span>
        <span style={s.placeholderTitle}>{title}</span>
      </div>
      <p style={s.placeholderDesc}>Not connected yet</p>
      <span style={s.placeholderCta}>Set up →</span>
    </div>
  )
}

const PLACEHOLDERS: PlaceholderCardProps[] = [
  { title: 'Watering System', icon: '💧' },
  { title: 'Solar Panels', icon: '☀️' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.name?.split(' ')[0] ?? ''
  const isMobile = useIsMobile()
  usePageTitle('Dashboard')

  const gridStyle: React.CSSProperties = isMobile
    ? { display: 'grid', gridTemplateColumns: '1fr', gap: 16 }
    : { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, alignItems: 'start' }

  const featuredStyle: React.CSSProperties = isMobile ? {} : { gridColumn: 'span 2' }

  return (
    <Layout>
      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>
          {getGreeting()}{firstName ? `, ${firstName}` : ''}
        </h1>
        <p style={s.pageDate}>{getDateLabel()}</p>
      </div>

      <div style={gridStyle}>
        <div style={featuredStyle}>
          <WeatherCard />
        </div>
        <LawnmowerCard />
        {PLACEHOLDERS.map(p => (
          <PlaceholderCard key={p.title} {...p} />
        ))}
      </div>
    </Layout>
  )
}

const s: Record<string, React.CSSProperties> = {
  pageHeader: { marginBottom: 28 },
  pageTitle: {
    margin: 0,
    fontSize: 24,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: '-0.4px',
  },
  pageDate: { margin: '5px 0 0', fontSize: 13, color: '#9ca3af' },


  placeholder: {
    background: '#fafafa',
    borderRadius: 12,
    padding: '20px 22px',
    border: '1.5px dashed #e5e7eb',
  },
  placeholderHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
    opacity: 0.55,
  },
  placeholderIcon: { fontSize: 20 },
  placeholderTitle: { fontSize: 15, fontWeight: 600, color: '#111827' },
  placeholderDesc: { margin: '0 0 12px', fontSize: 13, color: '#b0b7c3', lineHeight: 1.5 },
  placeholderCta: { fontSize: 13, color: '#c4c9d4', fontWeight: 500 },
}
