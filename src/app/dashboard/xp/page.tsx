'use client'

import { useEffect, useState } from 'react'
import { useStats } from '@/hooks/useStats'
import { Award, TrendingUp, Gift } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface XpData {
  user: {
    xp_points: number
    level: number
  }
  current_level: {
    level: number
    xp_required: number
    rewards: string[]
  } | null
  next_level: {
    level: number
    xp_required: number
    rewards: string[]
  } | null
  all_levels: Array<{
    level: number
    xp_required: number
    rewards: string[]
  }>
  progress: number
}

export default function XpPage() {
  const [xpData, setXpData] = useState<XpData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchXp = async () => {
      try {
        const response = await fetch('/api/xp')
        if (response.ok) {
          const data = await response.json()
          setXpData(data)
        }
      } catch (error) {
        console.error('Error fetching XP data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchXp()
  }, [])

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-400">Loading XP data...</div>
    )
  }

  if (!xpData) {
    return (
      <div className="text-center py-12 text-gray-400">Failed to load XP data</div>
    )
  }

  const progressPercent = Math.min(xpData.progress * 100, 100)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">XP & Levels</h1>
        <p className="text-gray-400">Track your progress and unlock rewards</p>
      </div>

      {/* Current Level Card */}
      <div className="bg-gradient-to-r from-neon-purple/20 to-neon-pink/20 border border-neon-purple/50 rounded-lg p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-neon-purple/30 flex items-center justify-center">
            <Award className="text-neon-purple" size={40} />
          </div>
          <div>
            <div className="text-sm text-gray-300">Current Level</div>
            <div className="text-4xl font-bold text-white">
              Level {xpData.user.level}
            </div>
            <div className="text-lg text-neon-cyan">
              {xpData.user.xp_points.toLocaleString()} XP
            </div>
          </div>
        </div>

        {xpData.next_level && (
          <div>
            <div className="flex justify-between text-sm text-gray-300 mb-2">
              <span>Progress to Level {xpData.next_level.level}</span>
              <span>{progressPercent.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-dark-surface rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-neon-cyan to-neon-purple h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-xs text-gray-400 mt-2">
              {xpData.next_level.xp_required - xpData.user.xp_points} XP needed for next level
            </div>
          </div>
        )}
      </div>

      {/* Rewards */}
      {xpData.current_level && xpData.current_level.rewards.length > 0 && (
        <div className="bg-dark-card border border-dark-border rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Gift className="text-neon-green" size={24} />
            Current Level Rewards
          </h2>
          <ul className="space-y-2">
            {xpData.current_level.rewards.map((reward, index) => (
              <li key={index} className="flex items-center gap-2 text-gray-300">
                <div className="w-2 h-2 bg-neon-green rounded-full" />
                {reward}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next Level Preview */}
      {xpData.next_level && (
        <div className="bg-dark-card border border-dark-border rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="text-neon-cyan" size={24} />
            Next Level: {xpData.next_level.level}
          </h2>
          <div className="mb-4">
            <div className="text-sm text-gray-400 mb-2">Rewards:</div>
            <ul className="space-y-2">
              {xpData.next_level.rewards.map((reward, index) => (
                <li key={index} className="flex items-center gap-2 text-gray-300">
                  <div className="w-2 h-2 bg-neon-cyan rounded-full" />
                  {reward}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* All Levels */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">All Levels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {xpData.all_levels.map((level) => {
            const isCurrent = level.level === xpData.user.level
            const isUnlocked = xpData.user.xp_points >= level.xp_required

            return (
              <div
                key={level.level}
                className={`bg-dark-card border rounded-lg p-4 ${
                  isCurrent
                    ? 'border-neon-purple glow-purple'
                    : isUnlocked
                    ? 'border-neon-green'
                    : 'border-dark-border'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white">Level {level.level}</span>
                  {isCurrent && (
                    <span className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-400 mb-2">
                  {level.xp_required.toLocaleString()} XP required
                </div>
                {level.rewards.length > 0 && (
                  <div className="text-xs text-gray-500">
                    {level.rewards.length} reward(s)
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

