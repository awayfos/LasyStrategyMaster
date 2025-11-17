/**
 * Workers Index
 * Centralized worker management
 */

import { defaultScanner } from './scanner'
import { defaultPairing } from './pairing'
import { defaultKirvanoValidator } from './validate.kirvano'
import { defaultBacktest } from './backtest'
import { defaultAutoAdjust } from './autoAdjust'
import { defaultReconcile } from './reconcile'

export class WorkerManager {
  private workers: {
    scanner: typeof defaultScanner
    pairing: typeof defaultPairing
    kirvano: typeof defaultKirvanoValidator
    backtest: typeof defaultBacktest
    autoAdjust: typeof defaultAutoAdjust
    reconcile: typeof defaultReconcile
  }

  constructor() {
    this.workers = {
      scanner: defaultScanner,
      pairing: defaultPairing,
      kirvano: defaultKirvanoValidator,
      backtest: defaultBacktest,
      autoAdjust: defaultAutoAdjust,
      reconcile: defaultReconcile,
    }
  }

  async startAll() {
    console.log('Starting all workers...')
    await Promise.all([
      this.workers.scanner.start(),
      this.workers.pairing.start(),
      this.workers.kirvano.start(),
      this.workers.backtest.start(),
      this.workers.autoAdjust.start(),
      this.workers.reconcile.start(),
    ])
    console.log('All workers started')
  }

  async stopAll() {
    console.log('Stopping all workers...')
    this.workers.scanner.stop()
    this.workers.pairing.stop()
    this.workers.kirvano.stop()
    this.workers.backtest.stop()
    this.workers.autoAdjust.stop()
    this.workers.reconcile.stop()
    console.log('All workers stopped')
  }

  getStats() {
    return {
      scanner: this.workers.scanner.getStats(),
      pairing: this.workers.pairing.getStats(),
      kirvano: this.workers.kirvano.getStats(),
      backtest: this.workers.backtest.getStats(),
      autoAdjust: this.workers.autoAdjust.getStats(),
      reconcile: this.workers.reconcile.getStats(),
    }
  }
}

// Export singleton instance
export const workerManager = new WorkerManager()

// Export individual workers
export {
  defaultScanner,
  defaultPairing,
  defaultKirvanoValidator,
  defaultBacktest,
  defaultAutoAdjust,
  defaultReconcile,
}

