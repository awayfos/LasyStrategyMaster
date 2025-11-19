/**
 * Pairing Worker
 * Organizes signals by asset, timeframe, and strategy
 */

import { createSupabaseServiceClient } from '@/config/supabase'

const getSupabaseAdmin = () => {
  try {
    return createSupabaseServiceClient()
  } catch {
    return null as any
  }
}
import type { Database } from '@/config/supabase'

type Signal = Database['public']['Tables']['signals']['Row']

interface SignalPair {
  asset: string
  timeframe: string
  strategyId: string
  signals: Signal[]
  priority: number
}

export class SignalPairing {
  private pairingInterval: NodeJS.Timeout | null = null
  private isRunning = false

  async start() {
    if (this.isRunning) {
      console.warn('Pairing worker is already running')
      return
    }

    this.isRunning = true
    console.log('Signal Pairing worker started')

    // Process immediately
    await this.processPairing()

    // Process every 30 seconds
    this.pairingInterval = setInterval(() => {
      this.processPairing().catch(console.error)
    }, 30000)
  }

  stop() {
    if (this.pairingInterval) {
      clearInterval(this.pairingInterval)
      this.pairingInterval = null
    }
    this.isRunning = false
    console.log('Signal Pairing worker stopped')
  }

  private async processPairing() {
    try {
      // Get pending signals
      const supabase = getSupabaseAdmin()
      if (!supabase) return

      const { data: signals, error } = await supabase
        .from('signals')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching signals:', error)
        return
      }

      if (!signals || signals.length === 0) {
        return
      }

      // Group signals by asset, timeframe, and strategy
      const pairs = this.groupSignals(signals)

      // Process each pair
      for (const pair of pairs) {
        await this.processPair(pair)
      }

      console.log(`Processed ${pairs.length} signal pairs`)
    } catch (error) {
      console.error('Pairing error:', error)
    }
  }

  private groupSignals(signals: Signal[]): SignalPair[] {
    const groups = new Map<string, Signal[]>()
    const pairMap = new Map<string, SignalPair>()

    // Group by key: asset-timeframe-strategy
    for (const signal of signals) {
      const key = `${signal.asset}-${signal.timeframe}-${signal.strategy_id || 'none'}`
      
      if (!groups.has(key)) {
        groups.set(key, [])
      }
      groups.get(key)!.push(signal)
    }

    // Create pairs
    for (const [key, signalList] of groups.entries()) {
      const [asset, timeframe, strategyId] = key.split('-')
      
      // Calculate priority based on confidence and recency
      const avgConfidence = signalList.reduce((sum, s) => sum + s.confidence_score, 0) / signalList.length
      const newestSignal = signalList.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0]
      const recencyScore = Math.max(0, 1 - (Date.now() - new Date(newestSignal.created_at).getTime()) / 3600000)
      const priority = avgConfidence * 0.7 + recencyScore * 0.3

      pairMap.set(key, {
        asset,
        timeframe,
        strategyId: strategyId === 'none' ? '' : strategyId,
        signals: signalList,
        priority,
      })
    }

    // Sort by priority
    return Array.from(pairMap.values()).sort((a, b) => b.priority - a.priority)
  }

  private async processPair(pair: SignalPair) {
    try {
      // Get strategy info if available
      let strategy = null
      if (pair.strategyId) {
        const { data } = await supabaseAdmin
          .from('strategies')
          .select('*')
          .eq('id', pair.strategyId)
          .single()
        strategy = data
      }

      // Deduplicate signals (keep highest confidence)
      const uniqueSignals = this.deduplicateSignals(pair.signals)

      // Update signals with pairing metadata
      const signalIds = uniqueSignals.map(s => s.id)
      
        await supabase
          .from('signals')
          .update({
          metadata: {
            paired: true,
            pair_key: `${pair.asset}-${pair.timeframe}-${pair.strategyId}`,
            priority: pair.priority,
            pair_size: uniqueSignals.length,
          },
        })
        .in('id', signalIds)

      // If we have multiple signals for the same pair, we might want to merge them
      // For now, we'll keep them separate but marked as paired
      
    } catch (error) {
      console.error('Error processing pair:', error)
    }
  }

  private deduplicateSignals(signals: Signal[]): Signal[] {
    // Remove duplicates based on asset, timeframe, signal_type, and similar entry_price
    const seen = new Set<string>()
    const unique: Signal[] = []

    for (const signal of signals) {
      const key = `${signal.asset}-${signal.timeframe}-${signal.signal_type}-${Math.round(signal.entry_price * 100)}`
      
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(signal)
      }
    }

    // Sort by confidence (highest first)
    return unique.sort((a, b) => b.confidence_score - a.confidence_score)
  }

  getStats() {
    return {
      isRunning: this.isRunning,
    }
  }
}

// Default pairing instance
export const defaultPairing = new SignalPairing()

