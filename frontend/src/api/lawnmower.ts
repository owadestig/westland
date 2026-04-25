import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from './client'

export interface LawnmowerStatus {
  name: string
  model: string
  activity: string
  state: string
  battery_percent: number
  next_start: string | null
  error_code: number | null
  error_description: string | null
}

export type MowerAction = 'Start' | 'Pause' | 'Park'

export function useLawnmowerStatus() {
  return useQuery<LawnmowerStatus>({
    queryKey: ['lawnmower', 'status'],
    queryFn: () => api.get('/api/lawnmower/status').then(r => r.data),
    refetchInterval: 30_000,  // mower state can change; poll every 30s
    retry: 1,
  })
}

export function useMowerAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: MowerAction) =>
      api.post(`/api/lawnmower/action/${action}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lawnmower', 'status'] })
    },
  })
}

export const ACTIVITY_DISPLAY: Record<string, { label: string; color: string; bg: string }> = {
  MOWING:           { label: 'Mowing',      color: '#16a34a', bg: '#f0fdf4' },
  GOING_HOME:       { label: 'Going home',  color: '#3b82f6', bg: '#eff6ff' },
  CHARGING:         { label: 'Charging',    color: '#3b82f6', bg: '#eff6ff' },
  LEAVING:          { label: 'Leaving dock',color: '#16a34a', bg: '#f0fdf4' },
  PARKED_IN_CS:     { label: 'Parked',      color: '#6b7280', bg: '#f3f4f6' },
  STOPPED_IN_GARDEN:{ label: 'Stopped',     color: '#f97316', bg: '#fff7ed' },
  ERROR:            { label: 'Error',       color: '#ef4444', bg: '#fef2f2' },
}
