'use client'

import { TrendingUp, TrendingDown, Activity, Target, Award, DollarSign } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: 'cyan' | 'green' | 'purple' | 'pink'
}

export function StatsCard({ title, value, icon, trend, color = 'cyan' }: StatsCardProps) {
  const colorClasses = {
    cyan: 'text-neon-cyan border-neon-cyan/50',
    green: 'text-neon-green border-neon-green/50',
    purple: 'text-neon-purple border-purple-cyan/50',
    pink: 'text-neon-pink border-neon-pink/50',
  }

  return (
    <div className={`bg-dark-card border ${colorClasses[color]} rounded-lg p-6 neon-border`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm">{title}</span>
        <div className={colorClasses[color]}>{icon}</div>
      </div>
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</div>
      {trend && (
        <div className={`text-xs mt-2 ${trend.isPositive ? 'text-neon-green' : 'text-neon-pink'}`}>
          {trend.isPositive ? <TrendingUp size={12} className="inline" /> : <TrendingDown size={12} className="inline" />}
          {' '}
          {formatPercentage(Math.abs(trend.value))}
        </div>
      )}
    </div>
  )
}

