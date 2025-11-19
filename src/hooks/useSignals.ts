import { useEffect, useMemo, useCallback } from 'react'
import { useStore } from '@/store/useStore'
import type { Signal } from '@/types'

// Cache for signals to avoid unnecessary refetches
const signalsCache = new Map<string, { data: Signal[]; timestamp: number }>()
const CACHE_DURATION = 30000 // 30 seconds

export function useSignals(filters?: {
  status?: string
  asset?: string
  timeframe?: string
}) {
  const { signals, setSignals, setLoading } = useStore()

  // Create cache key from filters
  const cacheKey = useMemo(() => {
    return JSON.stringify(filters || {})
  }, [filters?.status, filters?.asset, filters?.timeframe])

  const fetchSignals = useCallback(async () => {
    // Check cache first
    const cached = signalsCache.get(cacheKey)
    const now = Date.now()
    
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      setSignals(cached.data)
      return
    }

    setLoading('signals', true)
    try {
      const params = new URLSearchParams()
      if (filters?.status) params.append('status', filters.status)
      if (filters?.asset) params.append('asset', filters.asset)
      if (filters?.timeframe) params.append('timeframe', filters.timeframe)

      const response = await fetch(`/api/signals?${params.toString()}`, {
        next: { revalidate: 30 }, // Next.js cache
      })
      
      if (!response.ok) throw new Error('Failed to fetch signals')

      const data = await response.json()
      const signalsData = data.signals || []
      
      // Update cache
      signalsCache.set(cacheKey, {
        data: signalsData,
        timestamp: now,
      })
      
      setSignals(signalsData)
    } catch (error) {
      console.error('Error fetching signals:', error)
      // Use cached data if available even if expired
      if (cached) {
        setSignals(cached.data)
      }
    } finally {
      setLoading('signals', false)
    }
  }, [cacheKey, filters, setSignals, setLoading])

  useEffect(() => {
    fetchSignals()
  }, [fetchSignals])

  const loading = useStore((state) => state.loading.signals)

  return { signals, loading }
}

export function useSignal(id: string) {
  const signals = useStore((state) => state.signals)
  return signals.find((s) => s.id === id)
}

export function useCreateSignal() {
  const { addSignal } = useStore()

  return async (signalData: Partial<Signal>) => {
    try {
      const response = await fetch('/api/signals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signalData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create signal')
      }

      const data = await response.json()
      addSignal(data.signal)
      return data.signal
    } catch (error) {
      console.error('Error creating signal:', error)
      throw error
    }
  }
}

