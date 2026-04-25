import { ReactNode, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useIsMobile } from '../utils/useIsMobile'

interface Props {
  children: ReactNode
}

const IconDashboard = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
  </svg>
)

const IconCloud = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
  </svg>
)

const IconBot = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2"/>
    <circle cx="12" cy="5" r="2"/>
    <path d="M12 7v4"/>
    <line x1="8" y1="16" x2="8" y2="16"/>
    <line x1="16" y1="16" x2="16" y2="16"/>
  </svg>
)

const IconDroplets = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/>
    <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>
  </svg>
)

const IconSun = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
  </svg>
)

const IconLogOut = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

const IconMenu = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
)

const NAV = [
  { path: '/', label: 'Dashboard', icon: <IconDashboard /> },
  { path: '/devices/weather', label: 'Weather', icon: <IconCloud /> },
  { path: '/devices/lawnmower', label: 'Lawnmower', icon: <IconBot /> },
  { path: '/devices/watering', label: 'Watering', icon: <IconDroplets />, disabled: true },
  { path: '/devices/solar', label: 'Solar Panels', icon: <IconSun />, disabled: true },
]

export default function Layout({ children }: Props) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const isMobile = useIsMobile()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Close sidebar on navigation
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  const sidebarStyle: React.CSSProperties = isMobile
    ? {
        ...s.sidebar,
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        zIndex: 50,
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        boxShadow: sidebarOpen ? '4px 0 24px rgba(0,0,0,0.12)' : 'none',
      }
    : s.sidebar

  return (
    <div style={s.shell}>
      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside style={sidebarStyle}>
        <div style={s.logoWrap}>
          <span style={s.logoText}>Westland</span>
          {isMobile && (
            <button className="wl-btn-icon" style={s.closeBtn} onClick={() => setSidebarOpen(false)} aria-label="Close menu">✕</button>
          )}
        </div>

        <nav style={s.nav}>
          {NAV.map(item => {
            const active = location.pathname === item.path
            if (item.disabled) {
              return (
                <div key={item.path} style={{ ...s.navItem, ...s.navDisabled }}>
                  <span style={s.navIcon}>{item.icon}</span>
                  {item.label}
                </div>
              )
            }
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`wl-nav-item${active ? ' wl-nav-active' : ''}`}
                style={{ ...s.navItem, ...(active ? s.navActive : {}) }}
              >
                <span style={{ ...s.navIcon, ...(active ? s.navIconActive : {}) }}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div style={s.userRow}>
          {user?.picture && (
            <img src={user.picture} alt={user.name ?? ''} style={s.avatar} />
          )}
          <div style={s.userInfo}>
            <span style={s.userName}>{user?.name}</span>
            <span style={s.userRole}>Home Owner</span>
          </div>
          <button onClick={logout} className="wl-btn-icon" style={s.logoutBtn} title="Log out">
            <IconLogOut />
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile top bar */}
        {isMobile && (
          <div style={s.mobileBar}>
            <button className="wl-btn-icon" style={s.menuBtn} onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <IconMenu />
            </button>
            <span style={s.mobileTitle}>Westland</span>
          </div>
        )}
        <main style={s.main}>{children}</main>
      </div>
    </div>
  )
}

const ACCENT = '#16a34a'
const ACCENT_LIGHT = '#f0fdf4'

const s: Record<string, React.CSSProperties> = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f3f4f6',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  sidebar: {
    width: 220,
    flexShrink: 0,
    background: '#fff',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    top: 0,
    height: '100vh',
    overflowY: 'auto',
    position: 'sticky',
  },
  logoWrap: {
    padding: '22px 20px 16px',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoText: { fontSize: 17, fontWeight: 700, color: '#111827', letterSpacing: '-0.3px' },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#9ca3af',
    fontSize: 16,
    padding: 4,
    lineHeight: 1,
  },
  nav: {
    flex: 1,
    padding: '10px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 12px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    color: '#6b7280',
    textDecoration: 'none',
    cursor: 'pointer',
    userSelect: 'none',
  } as React.CSSProperties,
  navActive: { background: ACCENT_LIGHT, color: ACCENT },
  navDisabled: { opacity: 0.35, cursor: 'default', pointerEvents: 'none' } as React.CSSProperties,
  navIcon: { color: '#9ca3af', display: 'flex', alignItems: 'center', flexShrink: 0 },
  navIconActive: { color: ACCENT },
  userRow: {
    padding: '14px 14px',
    borderTop: '1px solid #f3f4f6',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  avatar: { width: 32, height: 32, borderRadius: '50%', flexShrink: 0 },
  userInfo: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 },
  userName: { fontSize: 13, fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: 11, color: '#9ca3af' },
  logoutBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4, flexShrink: 0 },
  mobileBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
  },
  menuBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#374151', display: 'flex', alignItems: 'center', padding: 4 },
  mobileTitle: { fontSize: 16, fontWeight: 700, color: '#111827' },
  main: { flex: 1, padding: '32px', minWidth: 0 },
}
