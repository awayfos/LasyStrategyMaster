import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value)
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getSignalColor(signal: { signal_type: 'BUY' | 'SELL'; status: string }): string {
  if (signal.status === 'closed') {
    return 'text-gray-400'
  }
  return signal.signal_type === 'BUY' ? 'text-neon-green' : 'text-neon-pink'
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'text-neon-cyan'
    case 'closed':
      return 'text-gray-400'
    case 'cancelled':
      return 'text-red-500'
    default:
      return 'text-yellow-500'
  }
}

