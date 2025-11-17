'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/store/useStore'
import { Crown, Check } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface VipTier {
  id: string
  name: string
  level: number
  price_monthly: number
  price_yearly: number
  features: string[]
  max_signals_per_day: number
}

export default function VipPage() {
  const { user } = useStore()
  const [tiers, setTiers] = useState<VipTier[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVip = async () => {
      try {
        const response = await fetch('/api/vip')
        if (response.ok) {
          const data = await response.json()
          setTiers(data.tiers || [])
        }
      } catch (error) {
        console.error('Error fetching VIP data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVip()
  }, [])

  const isVip = user?.vip_tier_id && user?.vip_expires_at && new Date(user.vip_expires_at) > new Date()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">VIP Membership</h1>
        <p className="text-gray-400">Unlock premium features and exclusive signals</p>
      </div>

      {isVip && (
        <div className="bg-gradient-to-r from-neon-purple/20 to-neon-pink/20 border border-neon-purple/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="text-neon-purple" size={24} />
            <h2 className="text-xl font-semibold text-white">You are a VIP Member!</h2>
          </div>
          <p className="text-gray-300">
            Your VIP membership expires on {user.vip_expires_at ? new Date(user.vip_expires_at).toLocaleDateString() : 'N/A'}
          </p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading tiers...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiers.map((tier) => {
            const isCurrentTier = user?.vip_tier_id === tier.id
            return (
              <div
                key={tier.id}
                className={`bg-dark-card border rounded-lg p-6 ${
                  isCurrentTier ? 'border-neon-purple glow-purple' : 'border-dark-border'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                  {isCurrentTier && (
                    <span className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded">
                      Current
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <div className="text-3xl font-bold text-white mb-1">
                    {formatCurrency(tier.price_monthly)}
                  </div>
                  <div className="text-sm text-gray-400">per month</div>
                  <div className="text-sm text-gray-500 mt-1">
                    or {formatCurrency(tier.price_yearly)}/year
                  </div>
                </div>

                <ul className="space-y-2 mb-6">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-300">
                      <Check size={16} className="text-neon-green" />
                      {feature}
                    </li>
                  ))}
                  <li className="flex items-center gap-2 text-sm text-gray-300">
                    <Check size={16} className="text-neon-green" />
                    {tier.max_signals_per_day === -1
                      ? 'Unlimited signals'
                      : `${tier.max_signals_per_day} signals/day`}
                  </li>
                </ul>

                <button
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    isCurrentTier
                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                      : 'bg-neon-purple hover:bg-neon-purple/80 text-white'
                  }`}
                  disabled={isCurrentTier}
                >
                  {isCurrentTier ? 'Current Plan' : 'Upgrade Now'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

