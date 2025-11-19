/**
 * Módulo 22 - Recovery Engine
 * Auto-recovery e rollback inteligente
 */

import { createClient } from '@supabase/supabase-js'
import { pipelineManager } from './pipeline-manager'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class RecoveryEngine {
  async scanAndRecover(): Promise<void> {
    const { data: stuckJobs } = await supabase
      .from('video_jobs')
      .select('*')
      .in('status', ['processing', 'pending'])
      .lt('updated_at', new Date(Date.now() - 30 * 60 * 1000).toISOString())
      .lt('retry_count', 3)

    if (!stuckJobs) return

    for (const job of stuckJobs) {
      await this.recoverJob(job.id)
    }
  }

  async recoverJob(jobId: string): Promise<void> {
    await this.log(jobId, 'info', 'Starting job recovery')

    try {
      const { data: job } = await supabase
        .from('video_jobs')
        .select('*')
        .eq('id', jobId)
        .single()

      if (!job) return

      const recoveryStep = this.determineRecoveryStep(job)
      await this.rollbackToStep(jobId, recoveryStep)

      await supabase
        .from('video_jobs')
        .update({
          status: 'processing',
          retry_count: (job.retry_count || 0) + 1,
          error_message: null,
        })
        .eq('id', jobId)

      await pipelineManager.processJob(jobId)
    } catch (error: any) {
      await this.log(jobId, 'error', 'Recovery failed', { error: error.message })
      
      await supabase
        .from('video_jobs')
        .update({
          status: 'failed',
          error_message: `Recovery failed: ${error.message}`,
        })
        .eq('id', jobId)
    }
  }

  private determineRecoveryStep(job: any): string {
    const stepOrder = ['prompt', 'script', 'audio', 'lipsync', 'render', 'smartclip']
    const currentIndex = stepOrder.indexOf(job.current_step || 'prompt')
    
    if (currentIndex > 0) {
      return stepOrder[currentIndex - 1]
    }

    return 'prompt'
  }

  private async rollbackToStep(jobId: string, step: string): Promise<void> {
    const stepAssets: Record<string, string[]> = {
      prompt: [],
      script: ['script'],
      audio: ['script', 'audio'],
      lipsync: ['script', 'audio', 'video'],
      render: ['script', 'audio', 'video'],
      smartclip: ['script', 'audio', 'video', 'thumbnail'],
    }

    const assetsToDelete = stepAssets[step] || []

    if (assetsToDelete.length > 0) {
      await supabase
        .from('video_assets')
        .delete()
        .eq('job_id', jobId)
        .in('asset_type', assetsToDelete)
    }

    await supabase
      .from('video_jobs')
      .update({
        current_step: step,
        progress: this.getStepProgress(step),
      })
      .eq('id', jobId)
  }

  private getStepProgress(step: string): number {
    const progressMap: Record<string, number> = {
      prompt: 0,
      script: 20,
      audio: 40,
      lipsync: 50,
      render: 70,
      smartclip: 90,
    }

    return progressMap[step] || 0
  }

  async validateJob(jobId: string): Promise<boolean> {
    const { data: job } = await supabase
      .from('video_jobs')
      .select('*, video_assets(*)')
      .eq('id', jobId)
      .single()

    if (!job) return false

    const requiredAssets = this.getRequiredAssets(job.current_step)
    const existingAssets = (job.video_assets || []).map((a: any) => a.asset_type)

    for (const required of requiredAssets) {
      if (!existingAssets.includes(required)) {
        await this.log(jobId, 'warning', 'Missing required asset', { asset: required })
        return false
      }
    }

    return true
  }

  private getRequiredAssets(step: string | null): string[] {
    const requirements: Record<string, string[]> = {
      script: ['script'],
      audio: ['script', 'audio'],
      lipsync: ['script', 'audio'],
      render: ['script', 'audio', 'video'],
      smartclip: ['script', 'audio', 'video'],
    }

    return requirements[step || ''] || []
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'recovery_engine',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const recoveryEngine = new RecoveryEngine()

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    recoveryEngine.scanAndRecover().catch(console.error)
  }, 5 * 60 * 1000)
}

