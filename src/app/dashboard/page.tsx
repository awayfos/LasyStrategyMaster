'use client'

import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { useSignals } from '@/hooks/useSignals'
import { SignalCard } from '@/components/SignalCard'
import { TrendingUp, TrendingDown, Activity, Target } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'

export default function DashboardPage() {
  const { signals, loading } = useSignals()
  const { strategies, setStrategies } = useStore()

  useEffect(() => {
    const fetchStrategies = async () => {
      try {
        const response = await fetch('/api/strategies?active=true')
        if (response.ok) {
          const data = await response.json()
          setStrategies(data.strategies || [])
        }
      } catch (error) {
        console.error('Error fetching strategies:', error)
      }
    }

    fetchStrategies()
  }, [setStrategies])

  const activeSignals = signals.filter((s) => s.status === 'active')
  const recentSignals = signals.slice(0, 6)
  const totalPnl = signals
    .filter((s) => s.pnl !== null)
    .reduce((sum, s) => sum + (s.pnl || 0), 0)
  const winRate =
    signals.filter((s) => s.status === 'closed').length > 0
      ? (signals.filter((s) => s.result === 'win').length /
          signals.filter((s) => s.status === 'closed').length) *
        100
      : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's your trading overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-dark-card border border-dark-border rounded-lg p-6 neon-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Active Signals</span>
            <Activity className="text-neon-cyan" size={20} />
          </div>
          <div className="text-2xl font-bold text-white">{activeSignals.length}</div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Total P&L</span>
            <TrendingUp className="text-neon-green" size={20} />
          </div>
          <div className={`text-2xl font-bold ${totalPnl >= 0 ? 'text-neon-green' : 'text-neon-pink'}`}>
            {formatCurrency(totalPnl)}
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Win Rate</span>
            <Target className="text-neon-purple" size={20} />
          </div>
          <div className="text-2xl font-bold text-neon-purple">
            {formatPercentage(winRate)}
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Strategies</span>
            <TrendingDown className="text-neon-pink" size={20} />
          </div>
          <div className="text-2xl font-bold text-white">{strategies.length}</div>
        </div>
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

