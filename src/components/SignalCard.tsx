'use client'

import { memo } from 'react'

import type { Signal } from '@/types'
import { formatCurrency, formatPercentage, getSignalColor, getStatusColor } from '@/lib/utils'
import { TrendingUp, TrendingDown, CheckCircle, XCircle, Clock } from 'lucide-react'

interface SignalCardProps {
  signal: Signal
}

function SignalCardComponent({ signal }: SignalCardProps) {
  const signalColor = getSignalColor(signal)
  const statusColor = getStatusColor(signal.status)

  return (
    <div className="bg-dark-card border border-dark-border rounded-lg p-4 hover:border-neon-cyan/50 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-white">{signal.asset}</h3>
          <p className="text-sm text-gray-400">{signal.timeframe}</p>
        </div>
        <div className={`flex items-center gap-1 ${signalColor}`}>
          {signal.signal_type === 'BUY' ? (
            <TrendingUp size={20} />
          ) : (
            <TrendingDown size={20} />
          )}
          <span className="font-bold">{signal.signal_type}</span>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Entry</span>
          <span className="text-white">{formatCurrency(signal.entry_price)}</span>
        </div>
        {signal.target_price && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Target</span>
            <span className="text-neon-green">{formatCurrency(signal.target_price)}</span>
          </div>
        )}
        {signal.stop_loss && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Stop Loss</span>
            <span className="text-neon-pink">{formatCurrency(signal.stop_loss)}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-dark-border">
        <div className="flex items-center gap-2">
          {signal.status === 'closed' ? (
            signal.result === 'win' ? (
              <CheckCircle size={16} className="text-neon-green" />
            ) : (
              <XCircle size={16} className="text-neon-pink" />
            )
          ) : (
            <Clock size={16} className="text-yellow-500" />
          )}
          <span className={`text-xs ${statusColor}`}>{signal.status}</span>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">Confidence</div>
          <div className="text-sm font-semibold text-neon-cyan">
            {formatPercentage(signal.confidence_score * 100)}
          </div>
        </div>
      </div>

      {signal.kirvano_validated && signal.kirvano_score && (
        <div className="mt-2 pt-2 border-t border-dark-border">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">Kirvano Score</span>
            <span className="text-neon-purple font-semibold">
              {signal.kirvano_score.toFixed(0)}/100
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

// Memoize to prevent unnecessary re-renders
export const SignalCard = memo(SignalCardComponent)

