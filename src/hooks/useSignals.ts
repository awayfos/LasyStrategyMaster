import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import type { Signal } from '@/types'

export function useSignals(filters?: {
  status?: string
  asset?: string
  timeframe?: string
}) {
  const { signals, setSignals, setLoading } = useStore()

  useEffect(() => {
    const fetchSignals = async () => {
      setLoading('signals', true)
      try {
        const params = new URLSearchParams()
        if (filters?.status) params.append('status', filters.status)
        if (filters?.asset) params.append('asset', filters.asset)
        if (filters?.timeframe) params.append('timeframe', filters.timeframe)

        const response = await fetch(`/api/signals?${params.toString()}`)
        if (!response.ok) throw new Error('Failed to fetch signals')

        const data = await response.json()
        setSignals(data.signals || [])
      } catch (error) {
        console.error('Error fetching signals:', error)
      } finally {
        setLoading('signals', false)
      }
    }

    fetchSignals()
  }, [filters?.status, filters?.asset, filters?.timeframe, setSignals, setLoading])

  return { signals, loading: useStore((state) => state.loading.signals) }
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

