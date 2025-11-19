'use client'

import { useEffect, useMemo, useCallback } from 'react'
import { useStore } from '@/store/useStore'
import { useSignals } from '@/hooks/useSignals'
import { useStats } from '@/hooks/useStats'
import { SignalCard } from '@/components/SignalCard'
import { StatsCard } from '@/components/StatsCard'
import { Activity, Target, Award, DollarSign } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'

export default function DashboardPage() {
  const { signals, loading } = useSignals()
  const { stats, loading: statsLoading } = useStats()
  const { strategies, setStrategies } = useStore()

  const fetchStrategies = useCallback(async () => {
    try {
      const response = await fetch('/api/strategies?active=true', {
        next: { revalidate: 60 }, // Cache for 1 minute
      })
      if (response.ok) {
        const data = await response.json()
        setStrategies(data.strategies || [])
      }
    } catch (error) {
      console.error('Error fetching strategies:', error)
    }
  }, [setStrategies])

  useEffect(() => {
    fetchStrategies()
  }, [fetchStrategies])

  // Memoize computed values for performance
  const activeSignals = useMemo(
    () => signals.filter((s) => s.status === 'active'),
    [signals]
  )
  
  const recentSignals = useMemo(
    () => signals.slice(0, 6),
    [signals]
  )
  
  // Use stats if available, otherwise calculate from signals (memoized)
  const totalPnl = useMemo(
    () => stats?.user.total_pnl ?? signals
      .filter((s) => s.pnl !== null)
      .reduce((sum, s) => sum + (s.pnl || 0), 0),
    [stats?.user.total_pnl, signals]
  )
  
  const winRate = useMemo(() => {
    if (stats?.user.win_rate !== undefined) return stats.user.win_rate
    
    const closedSignals = signals.filter((s) => s.status === 'closed')
    if (closedSignals.length === 0) return 0
    
    const winSignals = closedSignals.filter((s) => s.result === 'win').length
    return (winSignals / closedSignals.length) * 100
  }, [stats?.user.win_rate, signals])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's your trading overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Signals"
          value={stats?.user.active_signals ?? activeSignals.length}
          icon={<Activity size={20} />}
          color="cyan"
        />
        <StatsCard
          title="Total P&L"
          value={formatCurrency(totalPnl)}
          icon={<DollarSign size={20} />}
          color={totalPnl >= 0 ? 'green' : 'pink'}
        />
        <StatsCard
          title="Win Rate"
          value={formatPercentage(winRate)}
          icon={<Target size={20} />}
          color="purple"
        />
        <StatsCard
          title="Level & XP"
          value={`Lv.${stats?.user.level ?? 1}`}
          icon={<Award size={20} />}
          color="cyan"
        />
      </div>

      {/* Recent Signals */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Recent Signals</h2>
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading signals...</div>
        ) : recentSignals.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No signals yet</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentSignals.map((signal) => (
              <SignalCard key={signal.id} signal={signal} />
            ))}
          </div>
        )}
      </div>

      {/* Strategies Overview */}
      {strategies.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Active Strategies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {strategies.map((strategy) => (
              <div
                key={strategy.id}
                className="bg-dark-card border border-dark-border rounded-lg p-6"
              >
                <h3 className="font-semibold text-white mb-2">{strategy.name}</h3>
                <p className="text-sm text-gray-400 mb-4">{strategy.description}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-400">Accuracy</div>
                    <div className="text-lg font-bold text-neon-cyan">
                      {formatPercentage(strategy.accuracy_score)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Signals</div>
                    <div className="text-lg font-bold text-white">
                      {strategy.total_signals}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

