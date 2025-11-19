/**
 * Módulo 26 - Pipeline Manager
 * Coordena toda a pipeline de geração de vídeo
 */

import { createClient } from '@supabase/supabase-js'
import { promptEngine } from './prompt-engine'
import { audioEngine } from './audio-engine'
import { lipSyncEngine } from './lipsync-engine'
import { videoRenderEngine } from './video-render'
import { smartClipEngine } from './smartclip-engine'
import { learningEngine } from './learning'
import { recoveryEngine } from './recovery'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class PipelineManager {
  async processJob(jobId: string): Promise<void> {
    const { data: job } = await supabase
      .from('video_jobs')
      .select('*, users!inner(video_preferences)')
      .eq('id', jobId)
      .single()

    if (!job) {
      throw new Error('Job not found')
    }

    try {
      // Update status
      await supabase
        .from('video_jobs')
        .update({ 
          status: 'processing', 
          progress: 10,
          started_at: new Date().toISOString(),
        })
        .eq('id', jobId)

      const preferences = (job.users as any)?.video_preferences || {}

      // Step 1: Prompt Engine
      await this.log(jobId, 'info', 'Step 1: Prompt Engine')
      const { script, prompt_supreme } = await promptEngine.process(jobId, job.prompt, preferences)

      // Step 2: Audio Engine
      await this.log(jobId, 'info', 'Step 2: Audio Engine')
      const audioUrl = await audioEngine.process(jobId, script, preferences)

      // Step 3: Video Render
      await this.log(jobId, 'info', 'Step 3: Video Render')
      const videoUrl = await videoRenderEngine.process(jobId, script, audioUrl, preferences)

      // Step 4: Lip-Sync
      await this.log(jobId, 'info', 'Step 4: Lip-Sync')
      const lipSyncMode = preferences?.lip_sync_mode || 'cinematic'
      await lipSyncEngine.process(jobId, audioUrl, videoUrl, script, lipSyncMode)

      // Step 5: SmartClip AI
      await this.log(jobId, 'info', 'Step 5: SmartClip AI')
      await smartClipEngine.process(jobId, videoUrl, script)

      // Step 6: Learning Analysis
      await this.log(jobId, 'info', 'Step 6: Learning Analysis')
      await learningEngine.analyzeJob(jobId)

      // Complete
      await supabase
        .from('video_jobs')
        .update({
          status: 'completed',
          progress: 100,
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId)

      // Deduct credits
      await this.deductCredits(job.user_id, job.credits_cost || 10)

      await this.log(jobId, 'info', 'Pipeline completed successfully')
    } catch (error: any) {
      await this.log(jobId, 'error', 'Pipeline failed', { error: error.message })
      
      await supabase
        .from('video_jobs')
        .update({
          status: 'failed',
          error_message: error.message,
        })
        .eq('id', jobId)

      // Try recovery
      try {
        await recoveryEngine.recoverJob(jobId)
      } catch (recoveryError: any) {
        await this.log(jobId, 'error', 'Recovery failed', { error: recoveryError.message })
      }

      throw error
    }
  }

  private async deductCredits(userId: string, amount: number): Promise<void> {
    const { data: wallet } = await supabase
      .from('wallet')
      .select('credits')
      .eq('user_id', userId)
      .single()

    if (!wallet || (wallet.credits || 0) < amount) {
      throw new Error('Insufficient credits')
    }

    const newBalance = (wallet.credits || 0) - amount

    await supabase
      .from('wallet')
      .update({ credits: newBalance })
      .eq('user_id', userId)

    await supabase.from('credit_transactions').insert({
      user_id: userId,
      amount: -amount,
      transaction_type: 'consumption',
      balance_before: wallet.credits || 0,
      balance_after: newBalance,
      description: 'Video generation',
    })
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'pipeline_manager',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const pipelineManager = new PipelineManager()

