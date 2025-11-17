'use client'

import { useState } from 'react'
import { useSignals } from '@/hooks/useSignals'
import { SignalCard } from '@/components/SignalCard'
import { Filter } from 'lucide-react'

export default function SignalsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [assetFilter, setAssetFilter] = useState<string>('')
  const { signals, loading } = useSignals({
    status: statusFilter || undefined,
    asset: assetFilter || undefined,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Signals</h1>
          <p className="text-gray-400">View and manage all trading signals</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-dark-card border border-dark-border rounded-lg p-4">
        <div className="flex items-center gap-4">
          <Filter size={20} className="text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-dark-surface border border-dark-border rounded px-4 py-2 text-white"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="text"
            placeholder="Filter by asset..."
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
            className="bg-dark-surface border border-dark-border rounded px-4 py-2 text-white flex-1"
          />
        </div>
      </div>

      {/* Signals Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading signals...</div>
      ) : signals.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No signals found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {signals.map((signal) => (
            <SignalCard key={signal.id} signal={signal} />
          ))}
        </div>
      )}
    </div>
  )
}

