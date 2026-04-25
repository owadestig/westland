import { useQuery } from '@tanstack/react-query'
import api from './client'

export interface ForecastHour {
  valid_time: string
  temperature: number | null
  precipitation: number | null
  wind_speed: number | null
  wind_direction: number | null
  weather_symbol: number | null
}

export interface WeatherCurrent {
  fetched_at: string
  temperature: number | null
  precipitation: number | null
  wind_speed: number | null
  wind_direction: number | null
  humidity: number | null
  weather_symbol: number | null
  wind_gust: number | null
  forecast: ForecastHour[]
}

export interface WeatherHistoryPoint {
  fetched_at: string
  temperature: number | null
  precipitation: number | null
  wind_speed: number | null
}

export function useWeatherCurrent() {
  return useQuery<WeatherCurrent>({
    queryKey: ['weather', 'current'],
    queryFn: () => api.get('/api/weather/current').then(r => r.data),
    refetchInterval: 5 * 60_000,   // SMHI data updates every 30 min; poll every 5
  })
}

export function useWeatherHistory(days = 7) {
  return useQuery<WeatherHistoryPoint[]>({
    queryKey: ['weather', 'history', days],
    queryFn: () => api.get(`/api/weather/history?days=${days}`).then(r => r.data),
    refetchInterval: 10 * 60_000,
  })
}

// SMHI Wsymb2 code → emoji + label
export const WEATHER_SYMBOLS: Record<number, { emoji: string; label: string }> = {
  1:  { emoji: '☀️',  label: 'Clear' },
  2:  { emoji: '🌤️', label: 'Nearly clear' },
  3:  { emoji: '⛅',  label: 'Variable' },
  4:  { emoji: '🌥️', label: 'Half cloudy' },
  5:  { emoji: '☁️',  label: 'Cloudy' },
  6:  { emoji: '☁️',  label: 'Overcast' },
  7:  { emoji: '🌫️', label: 'Fog' },
  8:  { emoji: '🌦️', label: 'Light showers' },
  9:  { emoji: '🌦️', label: 'Showers' },
  10: { emoji: '🌧️', label: 'Heavy showers' },
  11: { emoji: '⛈️', label: 'Thunderstorm' },
  12: { emoji: '🌨️', label: 'Light sleet' },
  13: { emoji: '🌨️', label: 'Sleet' },
  14: { emoji: '🌨️', label: 'Heavy sleet' },
  15: { emoji: '🌨️', label: 'Light snow showers' },
  16: { emoji: '🌨️', label: 'Snow showers' },
  17: { emoji: '❄️',  label: 'Heavy snow showers' },
  18: { emoji: '🌧️', label: 'Light rain' },
  19: { emoji: '🌧️', label: 'Rain' },
  20: { emoji: '🌧️', label: 'Heavy rain' },
  21: { emoji: '⛈️', label: 'Thunder' },
  22: { emoji: '🌨️', label: 'Light sleet' },
  23: { emoji: '🌨️', label: 'Sleet' },
  24: { emoji: '🌨️', label: 'Heavy sleet' },
  25: { emoji: '❄️',  label: 'Light snow' },
  26: { emoji: '❄️',  label: 'Snow' },
  27: { emoji: '❄️',  label: 'Heavy snow' },
}

export function windDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(degrees / 45) % 8]
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })
}
