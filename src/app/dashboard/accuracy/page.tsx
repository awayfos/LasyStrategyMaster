'use client'

import { useEffect, useState } from 'react'
import { Target, TrendingUp, BarChart3 } from 'lucide-react'
import { formatPercentage } from '@/lib/utils'

interface AccuracyData {
  id: string
  strategy_id: string
  asset: string | null
  timeframe: string | null
  total_signals: number
  successful_signals: number
  accuracy_percentage: number
  avg_pnl: number
  total_pnl: number
  period_start: string
  period_end: string | null
  strategies: {
    name: string
  } | null
}

export default function AccuracyPage() {
  const [accuracy, setAccuracy] = useState<AccuracyData[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ strategy_id: '', asset: '', timeframe: '' })

  useEffect(() => {
    const fetchAccuracy = async () => {
      try {
        const params = new URLSearchParams()
        if (filter.strategy_id) params.append('strategy_id', filter.strategy_id)
        if (filter.asset) params.append('asset', filter.asset)
        if (filter.timeframe) params.append('timeframe', filter.timeframe)

        const response = await fetch(`/api/accuracy?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          setAccuracy(data.accuracy || [])
        }
      } catch (error) {
        console.error('Error fetching accuracy:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAccuracy()
  }, [filter])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Accuracy Analytics</h1>
        <p className="text-gray-400">Detailed accuracy metrics for all strategies</p>
      </div>

      {/* Filters */}
      <div className="bg-dark-card border border-dark-border rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Filter by asset..."
            value={filter.asset}
            onChange={(e) => setFilter({ ...filter, asset: e.target.value })}
            className="bg-dark-surface border border-dark-border rounded px-4 py-2 text-white"
          />
          <input
            type="text"
            placeholder="Filter by timeframe..."
            value={filter.timeframe}
            onChange={(e) => setFilter({ ...filter, timeframe: e.target.value })}
            className="bg-dark-surface border border-dark-border rounded px-4 py-2 text-white"
          />
        </div>
      </div>

      {/* Accuracy Cards */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading accuracy data...</div>
      ) : accuracy.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No accuracy data available</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accuracy.map((item) => (
            <div
              key={item.id}
              className="bg-dark-card border border-dark-border rounded-lg p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">
                  {item.strategies?.name || 'Unknown Strategy'}
                </h3>
                <Target className="text-neon-purple" size={20} />
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-sm text-gray-400">Accuracy</div>
                  <div className="text-2xl font-bold text-neon-cyan">
                    {formatPercentage(item.accuracy_percentage)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-dark-border">
                  <div>
                    <div className="text-xs text-gray-400">Total Signals</div>
                    <div className="text-lg font-semibold text-white">
                      {item.total_signals}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Successful</div>
                    <div className="text-lg font-semibold text-neon-green">
                      {item.successful_signals}
                    </div>
                  </div>
                </div>

                {item.asset && (
                  <div className="text-xs text-gray-400">
                    Asset: {item.asset} • {item.timeframe}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

