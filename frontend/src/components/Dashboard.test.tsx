import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Dashboard from './Dashboard'

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Test User', email: 'test@example.com', picture: null },
    logout: vi.fn(),
  }),
}))

describe('Dashboard', () => {
  it('renders all placeholder widgets', () => {
    render(<Dashboard />)
    expect(screen.getByText('Lawnmower')).toBeInTheDocument()
    expect(screen.getByText('Watering System')).toBeInTheDocument()
    expect(screen.getByText('Solar Panels')).toBeInTheDocument()
    expect(screen.getByText('Weather')).toBeInTheDocument()
  })

  it('shows the logged-in user name', () => {
    render(<Dashboard />)
    expect(screen.getByText('Test User')).toBeInTheDocument()
  })
})
