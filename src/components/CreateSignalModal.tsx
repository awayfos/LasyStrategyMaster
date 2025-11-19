'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useCreateSignal } from '@/hooks/useSignals'

interface CreateSignalModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateSignalModal({ isOpen, onClose }: CreateSignalModalProps) {
  const [formData, setFormData] = useState({
    asset: '',
    timeframe: '1h' as const,
    signal_type: 'BUY' as const,
    entry_price: '',
    target_price: '',
    stop_loss: '',
    leverage: '1',
    confidence_score: '0.7',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const createSignal = useCreateSignal()

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await createSignal({
        ...formData,
        entry_price: parseFloat(formData.entry_price),
        target_price: formData.target_price ? parseFloat(formData.target_price) : undefined,
        stop_loss: formData.stop_loss ? parseFloat(formData.stop_loss) : undefined,
        leverage: parseInt(formData.leverage),
        confidence_score: parseFloat(formData.confidence_score),
      })
      onClose()
      setFormData({
        asset: '',
        timeframe: '1h',
        signal_type: 'BUY',
        entry_price: '',
        target_price: '',
        stop_loss: '',
        leverage: '1',
        confidence_score: '0.7',
      })
    } catch (err: any) {
      setError(err.message || 'Failed to create signal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-dark-card border border-dark-border rounded-lg p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Create Signal</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 mb-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Asset
            </label>
            <input
              type="text"
              value={formData.asset}
              onChange={(e) => setFormData({ ...formData, asset: e.target.value.toUpperCase() })}
              required
              className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              placeholder="BTCUSDT"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Timeframe
              </label>
              <select
                value={formData.timeframe}
                onChange={(e) => setFormData({ ...formData, timeframe: e.target.value as any })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              >
                <option value="1m">1m</option>
                <option value="5m">5m</option>
                <option value="15m">15m</option>
                <option value="1h">1h</option>
                <option value="4h">4h</option>
                <option value="1d">1d</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Type
              </label>
              <select
                value={formData.signal_type}
                onChange={(e) => setFormData({ ...formData, signal_type: e.target.value as any })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Entry Price
            </label>
            <input
              type="number"
              step="0.00000001"
              value={formData.entry_price}
              onChange={(e) => setFormData({ ...formData, entry_price: e.target.value })}
              required
              className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              placeholder="0.00"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Target Price (optional)
              </label>
              <input
                type="number"
                step="0.00000001"
                value={formData.target_price}
                onChange={(e) => setFormData({ ...formData, target_price: e.target.value })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Stop Loss (optional)
              </label>
              <input
                type="number"
                step="0.00000001"
                value={formData.stop_loss}
                onChange={(e) => setFormData({ ...formData, stop_loss: e.target.value })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Leverage
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.leverage}
                onChange={(e) => setFormData({ ...formData, leverage: e.target.value })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Confidence (0-1)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={formData.confidence_score}
                onChange={(e) => setFormData({ ...formData, confidence_score: e.target.value })}
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-white"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-dark-surface border border-dark-border text-white py-2 rounded-lg hover:bg-dark-border transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-neon-cyan hover:bg-neon-cyan/80 text-dark-bg font-semibold py-2 rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Signal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

