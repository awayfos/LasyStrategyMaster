'use client'

import { useStore } from '@/store/useStore'
import { User, Award, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default function ProfilePage() {
  const { user } = useStore()

  if (!user) {
    return <div className="text-center py-12 text-gray-400">Loading profile...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
        <p className="text-gray-400">Your account information and statistics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 bg-dark-card border border-dark-border rounded-lg p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-neon-purple/20 flex items-center justify-center">
              <User size={32} className="text-neon-purple" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{user.username || user.email}</h2>
              <p className="text-gray-400">{user.email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Full Name</label>
              <div className="text-white">{user.full_name || 'Not set'}</div>
            </div>
            <div>
              <label className="text-sm text-gray-400">Member Since</label>
              <div className="text-white">
                {new Date(user.created_at).toLocaleDateString()}
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400">VIP Status</label>
              <div className="text-white">
                {user.vip_tier_id ? (
                  <span className="text-neon-purple">VIP Member</span>
                ) : (
                  <span className="text-gray-400">Free</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="space-y-6">
          <div className="bg-dark-card border border-dark-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Award className="text-neon-cyan" size={24} />
              <h3 className="text-lg font-semibold text-white">Level & XP</h3>
            </div>
            <div className="space-y-2">
              <div>
                <div className="text-sm text-gray-400">Current Level</div>
                <div className="text-2xl font-bold text-neon-cyan">Level {user.level}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">XP Points</div>
                <div className="text-xl font-bold text-white">{user.xp_points.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {user.wallet && (
            <div className="bg-dark-card border border-dark-border rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="text-neon-green" size={24} />
                <h3 className="text-lg font-semibold text-white">Wallet</h3>
              </div>
              <div>
                <div className="text-sm text-gray-400">Balance</div>
                <div className="text-2xl font-bold text-neon-green">
                  {formatCurrency(user.wallet.balance, user.wallet.currency)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

