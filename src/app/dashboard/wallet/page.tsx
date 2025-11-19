'use client'

import { useEffect, useState } from 'react'
import { DollarSign, TrendingUp, TrendingDown, History } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Wallet {
  id: string
  user_id: string
  balance: number
  currency: string
  transactions: Array<{
    type: string
    amount: number
    description?: string
    timestamp: string
  }>
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const response = await fetch('/api/wallet')
        if (response.ok) {
          const data = await response.json()
          setWallet(data.wallet)
        }
      } catch (error) {
        console.error('Error fetching wallet:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchWallet()
  }, [])

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading wallet...</div>
  }

  if (!wallet) {
    return <div className="text-center py-12 text-gray-400">Wallet not found</div>
  }

  const transactions = wallet.transactions || []
  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Wallet</h1>
        <p className="text-gray-400">Manage your account balance and transactions</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-neon-green/20 to-neon-cyan/20 border border-neon-green/50 rounded-lg p-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-neon-green/30 flex items-center justify-center">
            <DollarSign className="text-neon-green" size={32} />
          </div>
          <div>
            <div className="text-sm text-gray-300">Total Balance</div>
            <div className="text-4xl font-bold text-white">
              {formatCurrency(wallet.balance, wallet.currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <History className="text-neon-cyan" size={24} />
          Transaction History
        </h2>

        {sortedTransactions.length === 0 ? (
          <div className="bg-dark-card border border-dark-border rounded-lg p-12 text-center">
            <p className="text-gray-400">No transactions yet</p>
          </div>
        ) : (
          <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden">
            <div className="divide-y divide-dark-border">
              {sortedTransactions.map((transaction, index) => {
                const isPositive = transaction.type === 'deposit' || transaction.type === 'reward'
                return (
                  <div key={index} className="p-4 hover:bg-dark-surface transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isPositive ? (
                          <TrendingUp className="text-neon-green" size={20} />
                        ) : (
                          <TrendingDown className="text-neon-pink" size={20} />
                        )}
                        <div>
                          <div className="font-medium text-white capitalize">
                            {transaction.type}
                          </div>
                          {transaction.description && (
                            <div className="text-sm text-gray-400">
                              {transaction.description}
                            </div>
                          )}
                          <div className="text-xs text-gray-500">
                            {new Date(transaction.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`text-lg font-semibold ${
                          isPositive ? 'text-neon-green' : 'text-neon-pink'
                        }`}
                      >
                        {isPositive ? '+' : '-'}
                        {formatCurrency(transaction.amount, wallet.currency)}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

