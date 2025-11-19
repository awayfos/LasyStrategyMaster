/**
 * Auto Adjust Worker
 * Automatically adjusts QSC Engine based on accuracy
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
type Accuracy = Database['public']['Tables']['accuracy']['Row']

export class AutoAdjustWorker {
  private adjustInterval: NodeJS.Timeout | null = null
  private isRunning = false

  async start() {
    if (this.isRunning) {
      console.warn('Auto Adjust worker is already running')
      return
    }

    this.isRunning = true
    console.log('Auto Adjust worker started')

    // Process immediately
    await this.adjustStrategies()

    // Process every hour
    this.adjustInterval = setInterval(() => {
      this.adjustStrategies().catch(console.error)
    }, 60 * 60 * 1000)
  }

  stop() {
    if (this.adjustInterval) {
      clearInterval(this.adjustInterval)
      this.adjustInterval = null
    }
    this.isRunning = false
    console.log('Auto Adjust worker stopped')
  }

  private async adjustStrategies() {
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
        return
      }

      // Get recent accuracy data
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      const { data: accuracyData } = await supabase
        .from('accuracy')
        .select('*')
        .gte('period_start', sevenDaysAgo.toISOString())
        .order('period_start', { ascending: false })

      // Adjust each strategy
      for (const strategy of strategies) {
        await this.adjustStrategy(strategy, accuracyData || [])
      }

      console.log(`Adjusted ${strategies.length} strategies`)
    } catch (error) {
      console.error('Auto adjust error:', error)
    }
  }

  private async adjustStrategy(strategy: Strategy, accuracyData: Accuracy[]) {
    try {
      // Get accuracy for this strategy
      const strategyAccuracy = accuracyData.filter(a => a.strategy_id === strategy.id)

      if (strategyAccuracy.length === 0) {
        // No data yet, use default config
        return
      }

      // Calculate average accuracy
      const avgAccuracy = strategyAccuracy.reduce((sum, a) => sum + a.accuracy_percentage, 0) / strategyAccuracy.length
      const currentConfig = strategy.qsc_engine_config || {}
      const currentMinConfidence = currentConfig.min_confidence || 0.7
      const currentRisk = currentConfig.risk || 0.02

      let newConfig = { ...currentConfig }
      let adjusted = false

      // Adjust based on accuracy
      if (avgAccuracy >= 75) {
        // High accuracy - can be more aggressive
        if (currentMinConfidence > 0.65) {
          newConfig.min_confidence = Math.max(0.65, currentMinConfidence - 0.02)
          adjusted = true
        }
        if (currentRisk < 0.05) {
          newConfig.risk = Math.min(0.05, currentRisk + 0.005)
          adjusted = true
        }
      } else if (avgAccuracy < 60) {
        // Low accuracy - be more conservative
        if (currentMinConfidence < 0.85) {
          newConfig.min_confidence = Math.min(0.85, currentMinConfidence + 0.02)
          adjusted = true
        }
        if (currentRisk > 0.01) {
          newConfig.risk = Math.max(0.01, currentRisk - 0.005)
          adjusted = true
        }
      }

      // Adjust max positions based on win rate
      const avgWinRate = strategyAccuracy.reduce((sum, a) => {
        const winRate = a.total_signals > 0 ? (a.successful_signals / a.total_signals) * 100 : 0
        return sum + winRate
      }, 0) / strategyAccuracy.length

      const currentMaxPositions = currentConfig.max_positions || 3
      if (avgWinRate >= 70 && currentMaxPositions < 5) {
        newConfig.max_positions = Math.min(5, currentMaxPositions + 1)
        adjusted = true
      } else if (avgWinRate < 50 && currentMaxPositions > 1) {
        newConfig.max_positions = Math.max(1, currentMaxPositions - 1)
        adjusted = true
      }

        // Update strategy if adjusted
        if (adjusted) {
          await supabase
            .from('strategies')
            .update({
            qsc_engine_config: newConfig,
          })
          .eq('id', strategy.id)

        console.log(`Adjusted strategy ${strategy.name}:`, {
          old: currentConfig,
          new: newConfig,
          accuracy: avgAccuracy.toFixed(2),
        })
      }
    } catch (error) {
      console.error(`Error adjusting strategy ${strategy.id}:`, error)
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
    }
  }
}

// Default auto adjust instance
export const defaultAutoAdjust = new AutoAdjustWorker()

