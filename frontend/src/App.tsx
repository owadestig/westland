import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import AuthCallback from './auth/AuthCallback'
import LoginPage from './components/LoginPage'
import Dashboard from './components/Dashboard'
import WeatherPage from './pages/WeatherPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return <AppLoader />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function Protected({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}

function AppLoader() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f3f4f6',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      <div style={{
        width: 32, height: 32,
        border: '3px solid #e5e7eb',
        borderTopColor: '#16a34a',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f3f4f6',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      gap: 12,
    }}>
      <span style={{ fontSize: 48 }}>404</span>
      <p style={{ margin: 0, fontSize: 16, color: '#6b7280' }}>Page not found</p>
      <a href="/" style={{ fontSize: 14, color: '#16a34a', textDecoration: 'none', fontWeight: 500 }}>
        ← Back to dashboard
      </a>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/devices/weather" element={<Protected><WeatherPage /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
