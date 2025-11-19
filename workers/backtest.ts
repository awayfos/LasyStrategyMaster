/**
 * Backtest Worker
 * Executes automated backtests on strategies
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

type Strategy = Database['public']['Tables']['strategies']['Row']
type Signal = Database['public']['Tables']['signals']['Row']

interface BacktestResult {
  strategyId: string
  period: {
    start: Date
    end: Date
  }
  totalSignals: number
  successfulSignals: number
  failedSignals: number
  accuracy: number
  totalPnl: number
  avgPnl: number
  winRate: number
  maxDrawdown: number
  sharpeRatio: number
}

export class BacktestWorker {
  private backtestInterval: NodeJS.Timeout | null = null
  private isRunning = false

  async start() {
    if (this.isRunning) {
      console.warn('Backtest worker is already running')
      return
    }

    this.isRunning = true
    console.log('Backtest worker started')

    // Run backtests daily
    await this.runBacktests()

    // Schedule daily backtests (every 24 hours)
    this.backtestInterval = setInterval(() => {
      this.runBacktests().catch(console.error)
    }, 24 * 60 * 60 * 1000)
  }

  stop() {
    if (this.backtestInterval) {
      clearInterval(this.backtestInterval)
      this.backtestInterval = null
    }
    this.isRunning = false
    console.log('Backtest worker stopped')
  }

  private async runBacktests() {
    try {
      // Get all active strategies
      const supabase = getSupabaseAdmin()
      if (!supabase) return

      const { data: strategies, error } = await supabase
        .from('strategies')
        .select('*')
        .eq('is_active', true)

      if (error) {
        console.error('Error fetching strategies:', error)
        return
      }

      if (!strategies || strategies.length === 0) {
        console.log('No active strategies to backtest')
        return
      }

      // Run backtest for each strategy
      for (const strategy of strategies) {
        await this.backtestStrategy(strategy)
      }

      console.log(`Completed backtests for ${strategies.length} strategies`)
    } catch (error) {
      console.error('Backtest error:', error)
    }
  }

  private async backtestStrategy(strategy: Strategy) {
    try {
      console.log(`Running backtest for strategy: ${strategy.name}`)

        // Get closed signals for this strategy from last 30 days
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const { data: signals, error } = await supabase
        .from('signals')
        .select('*')
        .eq('strategy_id', strategy.id)
        .eq('status', 'closed')
        .gte('closed_at', thirtyDaysAgo.toISOString())
        .order('closed_at', { ascending: true })

      if (error) {
        console.error(`Error fetching signals for strategy ${strategy.id}:`, error)
        return
      }

      if (!signals || signals.length === 0) {
        console.log(`No closed signals found for strategy ${strategy.id}`)
        return
      }

      // Calculate backtest results
      const result = this.calculateBacktestResults(strategy.id, signals)

      // Save results to accuracy table
      await this.saveBacktestResults(result, supabase)

      // Update strategy with latest accuracy
      await supabaseAdmin
        .from('strategies')
        .update({
          accuracy_score: result.accuracy,
          total_signals: result.totalSignals,
          successful_signals: result.successfulSignals,
        })
        .eq('id', strategy.id)

      console.log(`Backtest completed for ${strategy.name}: ${result.accuracy.toFixed(2)}% accuracy`)
    } catch (error) {
      console.error(`Error backtesting strategy ${strategy.id}:`, error)
    }
  }

  private calculateBacktestResults(strategyId: string, signals: Signal[]): BacktestResult {
    const totalSignals = signals.length
    const successfulSignals = signals.filter(s => s.result === 'win').length
    const failedSignals = signals.filter(s => s.result === 'loss').length
    const accuracy = totalSignals > 0 ? (successfulSignals / totalSignals) * 100 : 0

    const pnlValues = signals
      .map(s => s.pnl || 0)
      .filter(pnl => pnl !== null)

    const totalPnl = pnlValues.reduce((sum, pnl) => sum + pnl, 0)
    const avgPnl = pnlValues.length > 0 ? totalPnl / pnlValues.length : 0

    const wins = signals.filter(s => s.result === 'win' && s.pnl && s.pnl > 0)
    const winRate = totalSignals > 0 ? (wins.length / totalSignals) * 100 : 0

    // Calculate max drawdown
    let maxDrawdown = 0
    let peak = 0
    let runningTotal = 0

    for (const signal of signals) {
      runningTotal += signal.pnl || 0
      if (runningTotal > peak) {
        peak = runningTotal
      }
      const drawdown = peak - runningTotal
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown
      }
    }

    // Calculate Sharpe ratio (simplified)
    const returns = pnlValues
    const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0
    const variance = returns.length > 0
      ? returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length
      : 0
    const stdDev = Math.sqrt(variance)
    const sharpeRatio = stdDev > 0 ? avgReturn / stdDev : 0

    const period = {
      start: new Date(signals[0].created_at),
      end: new Date(signals[signals.length - 1].closed_at || signals[signals.length - 1].created_at),
    }

    return {
      strategyId,
      period,
      totalSignals,
      successfulSignals,
      failedSignals,
      accuracy,
      totalPnl,
      avgPnl,
      winRate,
      maxDrawdown,
      sharpeRatio,
    }
  }

  private async saveBacktestResults(result: BacktestResult, supabase: any) {
    try {
      if (!supabase) return

      await supabase.from('accuracy').insert({
        strategy_id: result.strategyId,
        total_signals: result.totalSignals,
        successful_signals: result.successfulSignals,
        accuracy_percentage: result.accuracy,
        avg_pnl: result.avgPnl,
        total_pnl: result.totalPnl,
        period_start: result.period.start.toISOString(),
        period_end: result.period.end.toISOString(),
      })
    } catch (error) {
      console.error('Error saving backtest results:', error)
    }
  }

  async runBacktestForStrategy(strategyId: string) {
    const supabase = getSupabaseAdmin()
    if (!supabase) return

    const { data: strategy } = await supabase
      .from('strategies')
      .select('*')
      .eq('id', strategyId)
      .single()

    if (strategy) {
      await this.backtestStrategy(strategy)
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
    }
  }
}

// Default backtest instance
export const defaultBacktest = new BacktestWorker()

