/**
 * Kirvano Validation Worker
 * Validates signals using Kirvano AI
 */

import { createSupabaseServiceClient } from '@/config/supabase'

const getSupabaseAdmin = () => {
  try {
    return createSupabaseServiceClient()
  } catch {
    return null as any
  }
}
import { callKirvanoValidation, validateSignalWithKirvano } from '@/config/kirvano'
import type { Database } from '@/config/supabase'

type Signal = Database['public']['Tables']['signals']['Row']
type KirvanoLog = Database['public']['Tables']['kirvano_logs']['Insert']

export class KirvanoValidator {
  private validationInterval: NodeJS.Timeout | null = null
  private isRunning = false
  private validationQueue: Signal[] = []
  private maxConcurrent = 5
  private activeValidations = 0

  async start() {
    if (this.isRunning) {
      console.warn('Kirvano validator is already running')
      return
    }

    this.isRunning = true
    console.log('Kirvano Validation worker started')

    // Process immediately
    await this.processQueue()

    // Process every 10 seconds
    this.validationInterval = setInterval(() => {
      this.processQueue().catch(console.error)
    }, 10000)
  }

  stop() {
    if (this.validationInterval) {
      clearInterval(this.validationInterval)
      this.validationInterval = null
    }
    this.isRunning = false
    console.log('Kirvano Validation worker stopped')
  }

  private async processQueue() {
    if (this.activeValidations >= this.maxConcurrent) {
      return
    }

    try {
      // Get signals that need validation
      const supabase = getSupabaseAdmin()
      if (!supabase) return

      const { data: signals, error } = await supabase
        .from('signals')
        .select('*')
        .eq('kirvano_validated', false)
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(this.maxConcurrent - this.activeValidations)

      if (error) {
        console.error('Error fetching signals for validation:', error)
        return
      }

      if (!signals || signals.length === 0) {
        return
      }

      // Add to queue
      this.validationQueue.push(...signals)

      // Process queue
      while (this.validationQueue.length > 0 && this.activeValidations < this.maxConcurrent) {
        const signal = this.validationQueue.shift()
        if (signal) {
          this.validateSignal(signal).catch(console.error)
        }
      }
    } catch (error) {
      console.error('Queue processing error:', error)
    }
  }

  private async validateSignal(signal: Signal) {
    this.activeValidations++
    const startTime = Date.now()

    // Prepare request (outside try for error handling)
    const request = {
      signal: {
        asset: signal.asset,
        timeframe: signal.timeframe,
        signal_type: signal.signal_type,
        entry_price: signal.entry_price,
        target_price: signal.target_price || undefined,
        stop_loss: signal.stop_loss || undefined,
        confidence_score: signal.confidence_score,
        metadata: signal.metadata || {},
      },
      context: {
        market_conditions: 'normal',
        volume: (signal.metadata as any)?.market_data?.volume || 0,
        volatility: (signal.metadata as any)?.market_data?.volatility || 0,
      },
    }

    try {
      // Call Kirvano API
      const response = await callKirvanoValidation(request)
      const responseTime = Date.now() - startTime

      // Log the validation
      const log: KirvanoLog = {
        signal_id: signal.id,
        request_data: request,
        response_data: response,
        score: response.score,
        status: 'success',
        response_time_ms: responseTime,
      }

      await supabaseAdmin.from('kirvano_logs').insert(log)

      // Update signal
      const updateData: any = {
        kirvano_validated: true,
        kirvano_score: response.score,
        metadata: {
          ...signal.metadata,
          kirvano: {
            score: response.score,
            confidence: response.confidence,
            reasoning: response.reasoning,
            risk_level: response.risk_level,
            recommendations: response.recommendations,
          },
        },
      }

      // Adjust signal strength based on Kirvano score
      if (response.score >= 80) {
        // High score - increase confidence
        updateData.confidence_score = Math.min(signal.confidence_score * 1.1, 1.0)
      } else if (response.score < 60) {
        // Low score - decrease confidence or cancel
        updateData.confidence_score = signal.confidence_score * 0.9
        if (response.score < 50) {
          updateData.status = 'cancelled'
        }
      }

      await supabase
        .from('signals')
        .update(updateData)
        .eq('id', signal.id)

      console.log(`Validated signal ${signal.id} with score ${response.score}`)

      // If score is high, we might want to adjust strategy
      if (response.score >= 85 && signal.strategy_id) {
        await this.adjustStrategyStrength(signal.strategy_id, true, supabase)
      } else if (response.score < 50 && signal.strategy_id) {
        await this.adjustStrategyStrength(signal.strategy_id, false, supabase)
      }

    } catch (error) {
      const responseTime = Date.now() - startTime
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      // Log error
      const supabase = getSupabaseAdmin()
      if (supabase) {
        const log: KirvanoLog = {
          signal_id: signal.id,
          request_data: request as any,
          status: 'error',
          error_message: errorMessage,
          response_time_ms: responseTime,
        }

        await supabase.from('kirvano_logs').insert(log).catch(console.error)
      }

      console.error(`Error validating signal ${signal.id}:`, error)
    } finally {
      this.activeValidations--
    }
  }

  private async adjustStrategyStrength(strategyId: string, increase: boolean, supabase: any) {
    try {
      if (!supabase) return

      const { data: strategy } = await supabase
        .from('strategies')
        .select('qsc_engine_config')
        .eq('id', strategyId)
        .single()

      if (!strategy) return

      const config = strategy.qsc_engine_config || {}
      const currentMinConfidence = config.min_confidence || 0.7

      const newMinConfidence = increase
        ? Math.min(currentMinConfidence + 0.02, 0.95)
        : Math.max(currentMinConfidence - 0.01, 0.5)

      await supabase
        .from('strategies')
        .update({
          qsc_engine_config: {
            ...config,
            min_confidence: newMinConfidence,
          },
        })
        .eq('id', strategyId)

      console.log(`Adjusted strategy ${strategyId} min_confidence to ${newMinConfidence}`)
    } catch (error) {
      console.error('Error adjusting strategy:', error)
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
      queueLength: this.validationQueue.length,
      activeValidations: this.activeValidations,
    }
  }
}

// Default validator instance
export const defaultKirvanoValidator = new KirvanoValidator()

