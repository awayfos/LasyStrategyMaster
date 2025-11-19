/**
 * Scanner Worker
 * Monitors assets and generates raw signals
 */

import { createSupabaseServiceClient } from '@/config/supabase'

// Get admin client
const getSupabaseAdmin = () => {
  try {
    return createSupabaseServiceClient()
  } catch {
    // Fallback for development
    return null as any
  }
}
import type { Database } from '@/config/supabase'

type Signal = Database['public']['Tables']['signals']['Insert']

interface AssetData {
  asset: string
  price: number
  volume: number
  change24h: number
  volatility: number
}

interface ScannerConfig {
  assets: string[]
  timeframes: string[]
  scanInterval: number // milliseconds
  minVolume: number
  minVolatility: number
}

export class SignalScanner {
  private config: ScannerConfig
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null
  private signalQueue: Signal[] = []

  constructor(config: ScannerConfig) {
    this.config = config
  }

  async start() {
    if (this.isRunning) {
      console.warn('Scanner is already running')
      return
    }

    this.isRunning = true
    console.log('Signal Scanner started')

    // Initial scan
    await this.scan()

    // Periodic scans
    this.intervalId = setInterval(() => {
      this.scan().catch(console.error)
    }, this.config.scanInterval)
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
    console.log('Signal Scanner stopped')
  }

  private async scan() {
    try {
      for (const asset of this.config.assets) {
        const assetData = await this.fetchAssetData(asset)
        
        if (!this.shouldScanAsset(assetData)) {
          continue
        }

        for (const timeframe of this.config.timeframes) {
          const signals = await this.generateSignals(asset, timeframe, assetData)
          this.signalQueue.push(...signals)
        }
      }

      // Process queue
      await this.processQueue()
    } catch (error) {
      console.error('Scanner error:', error)
    }
  }

  private async fetchAssetData(asset: string): Promise<AssetData> {
    // Simulate fetching market data
    // In production, this would connect to exchange APIs (Binance, Bybit, etc.)
    return {
      asset,
      price: Math.random() * 100000,
      volume: Math.random() * 1000000,
      change24h: (Math.random() - 0.5) * 10,
      volatility: Math.random() * 5,
    }
  }

  private shouldScanAsset(data: AssetData): boolean {
    return data.volume >= this.config.minVolume && 
           data.volatility >= this.config.minVolatility
  }

  private async generateSignals(
    asset: string,
    timeframe: string,
    data: AssetData
  ): Promise<Signal[]> {
    const signals: Signal[] = []

    // Get active strategies
    const supabase = getSupabaseAdmin()
    if (!supabase) {
      console.warn('Supabase admin client not available')
      return
    }

    const { data: strategies } = await supabase
      .from('strategies')
      .select('*')
      .eq('is_active', true)

    if (!strategies) return signals

    for (const strategy of strategies) {
      // Analyze market conditions
      const analysis = this.analyzeMarket(data, timeframe, strategy)

      if (analysis.shouldGenerateSignal) {
        const signal: Signal = {
          strategy_id: strategy.id,
          asset,
          timeframe,
          signal_type: analysis.signalType,
          entry_price: data.price,
          target_price: analysis.targetPrice,
          stop_loss: analysis.stopLoss,
          leverage: analysis.leverage,
          confidence_score: analysis.confidence,
          kirvano_validated: false,
          status: 'pending',
          metadata: {
            scanner_version: '1.0',
            market_data: data,
            analysis,
          },
        }

        signals.push(signal)
      }
    }

    return signals
  }

  private analyzeMarket(
    data: AssetData,
    timeframe: string,
    strategy: any
  ): {
    shouldGenerateSignal: boolean
    signalType: 'BUY' | 'SELL'
    targetPrice: number
    stopLoss: number
    leverage: number
    confidence: number
  } {
    // Simplified analysis logic
    // In production, this would use technical indicators, ML models, etc.

    const isBullish = data.change24h > 0
    const volatilityFactor = Math.min(data.volatility / 5, 1)
    const confidence = 0.5 + (volatilityFactor * 0.3) + (Math.abs(data.change24h) / 10 * 0.2)

    const riskConfig = strategy.qsc_engine_config?.risk || 0.02
    const entryPrice = data.price
    const priceChange = entryPrice * (riskConfig * 2)
    
    return {
      shouldGenerateSignal: confidence >= 0.6,
      signalType: isBullish ? 'BUY' : 'SELL',
      targetPrice: isBullish ? entryPrice + priceChange : entryPrice - priceChange,
      stopLoss: isBullish ? entryPrice - priceChange * 0.5 : entryPrice + priceChange * 0.5,
      leverage: strategy.qsc_engine_config?.max_positions || 1,
      confidence: Math.min(confidence, 1),
    }
  }

  private async processQueue() {
    if (this.signalQueue.length === 0) return

    const batch = this.signalQueue.splice(0, 10) // Process in batches

    try {
      const { error } = await supabase
        .from('signals')
        .insert(batch)

      if (error) {
        console.error('Error inserting signals:', error)
        // Re-queue failed signals
        this.signalQueue.unshift(...batch)
      } else {
        console.log(`Inserted ${batch.length} signals`)
      }
    } catch (error) {
      console.error('Queue processing error:', error)
      this.signalQueue.unshift(...batch)
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
      queueLength: this.signalQueue.length,
      config: this.config,
    }
  }
}

// Default scanner instance
export const defaultScanner = new SignalScanner({
  assets: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT'],
  timeframes: ['1m', '5m', '15m', '1h', '4h'],
  scanInterval: 60000, // 1 minute
  minVolume: 1000000,
  minVolatility: 0.5,
})

