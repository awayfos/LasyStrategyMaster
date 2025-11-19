'use client'

import { useEffect, useState } from 'react'
import { Target, TrendingUp, Activity } from 'lucide-react'
import { formatPercentage } from '@/lib/utils'
import type { Strategy } from '@/types'

export default function StrategiesPage() {
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null)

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
      } finally {
        setLoading(false)
      }
    }

    fetchStrategies()
  }, [])

  const handleStrategyClick = async (strategyId: string) => {
    try {
      const response = await fetch(`/api/strategies/${strategyId}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedStrategy(data.strategy)
      }
    } catch (error) {
      console.error('Error fetching strategy details:', error)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Strategies</h1>
        <p className="text-gray-400">Manage and monitor trading strategies</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading strategies...</div>
      ) : strategies.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No strategies available</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {strategies.map((strategy) => (
            <div
              key={strategy.id}
              className="bg-dark-card border border-dark-border rounded-lg p-6 hover:border-neon-cyan/50 transition-all cursor-pointer"
              onClick={() => handleStrategyClick(strategy.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">{strategy.name}</h3>
                <Activity className="text-neon-cyan" size={24} />
              </div>

              <p className="text-sm text-gray-400 mb-4">{strategy.description}</p>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Type</span>
                  <span className="text-sm text-white capitalize">{strategy.type}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Accuracy</span>
                  <span className="text-lg font-bold text-neon-cyan">
                    {formatPercentage(strategy.accuracy_score)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-dark-border">
                  <div>
                    <div className="text-xs text-gray-400">Total Signals</div>
                    <div className="text-lg font-semibold text-white">
                      {strategy.total_signals}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Successful</div>
                    <div className="text-lg font-semibold text-neon-green">
                      {strategy.successful_signals}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-dark-border">
                  <div className="text-xs text-gray-400 mb-1">QSC Engine Config</div>
                  <div className="text-xs text-gray-500 font-mono">
                    Risk: {strategy.qsc_engine_config?.risk || 'N/A'} | 
                    Max Positions: {strategy.qsc_engine_config?.max_positions || 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Strategy Details Modal */}
      {selectedStrategy && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-dark-card border border-dark-border rounded-lg p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">{selectedStrategy.name}</h2>
              <button
                onClick={() => setSelectedStrategy(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-gray-300">{selectedStrategy.description}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-400">Accuracy</div>
                  <div className="text-2xl font-bold text-neon-cyan">
                    {formatPercentage(selectedStrategy.accuracy_score)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Total Signals</div>
                  <div className="text-2xl font-bold text-white">
                    {selectedStrategy.total_signals}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

