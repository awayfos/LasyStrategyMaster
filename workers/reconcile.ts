/**
 * Reconcile Worker
 * Ensures consistency between realtime data and database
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

export class ReconcileWorker {
  private reconcileInterval: NodeJS.Timeout | null = null
  private isRunning = false

  async start() {
    if (this.isRunning) {
      console.warn('Reconcile worker is already running')
      return
    }

    this.isRunning = true
    console.log('Reconcile worker started')

    // Process immediately
    await this.reconcile()

    // Process every 5 minutes
    this.reconcileInterval = setInterval(() => {
      this.reconcile().catch(console.error)
    }, 5 * 60 * 1000)
  }

  stop() {
    if (this.reconcileInterval) {
      clearInterval(this.reconcileInterval)
      this.reconcileInterval = null
    }
    this.isRunning = false
    console.log('Reconcile worker stopped')
  }

  private async reconcile() {
    try {
      console.log('Starting reconciliation...')

      // 1. Check for stale active signals
      await this.reconcileStaleSignals()

      // 2. Check for orphaned signals
      await this.reconcileOrphanedSignals()

      // 3. Update signal statuses based on current prices
      await this.reconcileSignalStatuses()

      // 4. Reconcile accuracy data
      await this.reconcileAccuracy()

      console.log('Reconciliation completed')
    } catch (error) {
      console.error('Reconciliation error:', error)
    }
  }

  private async reconcileStaleSignals() {
    try {
      // Find signals that have been active for more than 24 hours without update
      const oneDayAgo = new Date()
      oneDayAgo.setHours(oneDayAgo.getHours() - 24)

      const supabase = getSupabaseAdmin()
      if (!supabase) return

      const { data: staleSignals, error } = await supabase
        .from('signals')
        .select('*')
        .eq('status', 'active')
        .lt('updated_at', oneDayAgo.toISOString())

      if (error) {
        console.error('Error fetching stale signals:', error)
        return
      }

      if (staleSignals && staleSignals.length > 0) {
        // Close stale signals
        const signalIds = staleSignals.map(s => s.id)
        await supabaseAdmin
          .from('signals')
          .update({
            status: 'closed',
            result: 'breakeven',
            closed_at: new Date().toISOString(),
          })
          .in('id', signalIds)

        console.log(`Closed ${staleSignals.length} stale signals`)
      }
    } catch (error) {
      console.error('Error reconciling stale signals:', error)
    }
  }

  private async reconcileOrphanedSignals() {
    try {
      // Find signals with invalid strategy_id
      const { data: strategies } = await supabaseAdmin
        .from('strategies')
        .select('id')

      if (!strategies) return

      const validStrategyIds = new Set(strategies.map(s => s.id))

      const { data: orphanedSignals } = await supabase
        .from('signals')
        .select('*')
        .not('strategy_id', 'is', null)

      if (!orphanedSignals) return

      const orphaned = orphanedSignals.filter(
        s => s.strategy_id && !validStrategyIds.has(s.strategy_id)
      )

      if (orphaned.length > 0) {
        // Remove invalid strategy_id references
        await supabase
          .from('signals')
          .update({ strategy_id: null })
          .in('id', orphaned.map(s => s.id))

        console.log(`Fixed ${orphaned.length} orphaned signals`)
      }
    } catch (error) {
      console.error('Error reconciling orphaned signals:', error)
    }
  }

  private async reconcileSignalStatuses() {
    try {
      // Get active signals
      const { data: activeSignals, error } = await supabase
        .from('signals')
        .select('*')
        .eq('status', 'active')

      if (error || !activeSignals) return

      // Check each signal against current market price
      for (const signal of activeSignals) {
        const currentPrice = await this.getCurrentPrice(signal.asset)
        
        if (!currentPrice) continue

        let shouldClose = false
        let result: 'win' | 'loss' | 'breakeven' = 'breakeven'
        let pnl = 0

        if (signal.signal_type === 'BUY') {
          // Check if target or stop loss hit
          if (signal.target_price && currentPrice >= signal.target_price) {
            shouldClose = true
            result = 'win'
            pnl = (currentPrice - signal.entry_price) * (signal.leverage || 1)
          } else if (signal.stop_loss && currentPrice <= signal.stop_loss) {
            shouldClose = true
            result = 'loss'
            pnl = (currentPrice - signal.entry_price) * (signal.leverage || 1)
          }
        } else if (signal.signal_type === 'SELL') {
          // Check if target or stop loss hit
          if (signal.target_price && currentPrice <= signal.target_price) {
            shouldClose = true
            result = 'win'
            pnl = (signal.entry_price - currentPrice) * (signal.leverage || 1)
          } else if (signal.stop_loss && currentPrice >= signal.stop_loss) {
            shouldClose = true
            result = 'loss'
            pnl = (signal.entry_price - currentPrice) * (signal.leverage || 1)
          }
        }

        if (shouldClose) {
          await supabase
            .from('signals')
            .update({
              status: 'closed',
              result,
              pnl,
              closed_at: new Date().toISOString(),
            })
            .eq('id', signal.id)
        }
      }
    } catch (error) {
      console.error('Error reconciling signal statuses:', error)
    }
  }

  private async getCurrentPrice(asset: string): Promise<number | null> {
    // In production, this would fetch from exchange API
    // For now, return a mock price
    try {
      // Simulate API call
      return Math.random() * 100000
    } catch (error) {
      console.error(`Error fetching price for ${asset}:`, error)
      return null
    }
  }

  private async reconcileAccuracy() {
    try {
      // Get strategies with accuracy data
      const { data: strategies } = await supabase
        .from('strategies')
        .select('id, name')

      if (!strategies) return

      for (const strategy of strategies) {
        // Get all closed signals for this strategy
        const { data: signals } = await supabase
          .from('signals')
          .select('*')
          .eq('strategy_id', strategy.id)
          .eq('status', 'closed')

        if (!signals || signals.length === 0) continue

        // Calculate actual accuracy
        const totalSignals = signals.length
        const successfulSignals = signals.filter(s => s.result === 'win').length
        const accuracy = (successfulSignals / totalSignals) * 100

        // Update strategy
        await supabase
          .from('strategies')
          .update({
            accuracy_score: accuracy,
            total_signals: totalSignals,
            successful_signals: successfulSignals,
          })
          .eq('id', strategy.id)
      }

      console.log('Reconciled accuracy for all strategies')
    } catch (error) {
      console.error('Error reconciling accuracy:', error)
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
    }
  }
}

// Default reconcile instance
export const defaultReconcile = new ReconcileWorker()

