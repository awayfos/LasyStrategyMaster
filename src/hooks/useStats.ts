import { useEffect, useState, useCallback, useRef } from 'react'

interface Stats {
  user: {
    total_signals: number
    active_signals: number
    closed_signals: number
    win_rate: number
    total_pnl: number
    xp_points: number
    level: number
    is_vip: boolean
  }
  top_strategies: Array<{
    id: string
    name: string
    accuracy_score: number
    total_signals: number
  }>
}

// Cache for stats
const statsCache: { data: Stats | null; timestamp: number } = {
  data: null,
  timestamp: 0,
}
const CACHE_DURATION = 30000 // 30 seconds

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(statsCache.data)
  const [loading, setLoading] = useState(!statsCache.data)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchStats = useCallback(async () => {
    const now = Date.now()
    
    // Use cache if available and fresh
    if (statsCache.data && (now - statsCache.timestamp) < CACHE_DURATION) {
      setStats(statsCache.data)
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/stats', {
        next: { revalidate: 30 }, // Next.js cache
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch stats')
      }
      
      const data = await response.json()
      
      // Update cache
      statsCache.data = data
      statsCache.timestamp = now
      
      setStats(data)
      setError(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      
      // Use cached data if available even if expired
      if (statsCache.data) {
        setStats(statsCache.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
    
    // Refresh every 30 seconds (respects cache)
    intervalRef.current = setInterval(fetchStats, 30000)
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [fetchStats])

  return { stats, loading, error }
}

