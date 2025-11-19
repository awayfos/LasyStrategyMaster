/**
 * Módulo 12 - Cinematic Video Generator
 * Renderização dark cinematográfica com multi-provider fallback
 */

import { createClient } from '@supabase/supabase-js'
import { getProvider, VIDEO_PROVIDERS, getFallbackProvider } from '@/config/providers'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class VideoRenderEngine {
  async process(jobId: string, script: any, audioUrl: string, preferences: any): Promise<string> {
    await this.log(jobId, 'info', 'Starting video rendering')

    try {
      const provider = getProvider(VIDEO_PROVIDERS)
      if (!provider) {
        throw new Error('No video provider available')
      }

      let videoUrl: string | null = null
      let attempts = 0
      let currentProvider = provider

      while (!videoUrl && attempts < 3) {
        try {
          videoUrl = await this.renderVideo(script, audioUrl, currentProvider, preferences)
        } catch (error: any) {
          await this.log(jobId, 'warning', `Provider ${currentProvider.name} failed`, { error: error.message })
          
          const fallback = getFallbackProvider(VIDEO_PROVIDERS, currentProvider.name)
          if (!fallback) {
            throw new Error('All video providers failed')
          }
          currentProvider = fallback
          attempts++
        }
      }

      if (!videoUrl) {
        throw new Error('Video rendering failed after all attempts')
      }

      // Save asset
      const { data: asset } = await supabase
        .from('video_assets')
        .insert({
          job_id: jobId,
          asset_type: 'video',
          provider: currentProvider.name,
          storage_url: videoUrl,
          metadata: {
            provider: currentProvider.name,
            attempts,
            preferences,
            duration: script.total_duration,
          },
        })
        .select()
        .single()

      // Update job
      await supabase
        .from('video_jobs')
        .update({
          current_step: 'render',
          progress: 70,
        })
        .eq('id', jobId)

      await this.log(jobId, 'info', 'Video rendering completed', { asset_id: asset?.id })
      return videoUrl
    } catch (error: any) {
      await this.log(jobId, 'error', 'Video render failed', { error: error.message })
      throw error
    }
  }

  private async renderVideo(
    script: any,
    audioUrl: string,
    provider: any,
    preferences: any
  ): Promise<string> {
    // OpenAI Sora
    if (provider.name === 'OpenAI Sora' && provider.apiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/video/generations', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${provider.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'sora',
            prompt: script.prompt_supreme || script.scenes.map((s: any) => s.description).join('. '),
            duration: Math.min(script.total_duration, 60),
            aspect_ratio: preferences.aspect_ratio || '16:9',
            fps: preferences.fps || 24,
          }),
        })

        if (!response.ok) {
          throw new Error(`OpenAI Sora failed: ${response.statusText}`)
        }

        const data = await response.json()
        return await this.uploadToStorage(data.video_url, 'video', 'mp4')
      } catch (error: any) {
        throw new Error(`OpenAI Sora error: ${error.message}`)
      }
    }

    // Runway ML
    if (provider.name === 'Runway ML' && provider.apiKey) {
      try {
        const response = await fetch('https://api.runwayml.com/v1/image-to-video', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${provider.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: script.prompt_supreme,
            duration: script.total_duration,
            aspect_ratio: preferences.aspect_ratio,
          }),
        })

        if (!response.ok) {
          throw new Error(`Runway ML failed: ${response.statusText}`)
        }

        const data = await response.json()
        return data.video_url
      } catch (error: any) {
        throw new Error(`Runway ML error: ${error.message}`)
      }
    }

    // Base44 Internal (fallback)
    return await this.renderWithBase44(script, audioUrl, preferences)
  }

  private async renderWithBase44(script: any, audioUrl: string, preferences: any): Promise<string> {
    // Internal rendering logic
    // This would use your Base44 engine
    const videoId = `video_${Date.now()}`
    return `https://storage.supabase.co/videos/${videoId}.mp4`
  }

  private async uploadToStorage(url: string, type: string, extension: string): Promise<string> {
    // Download and upload to Supabase Storage
    const response = await fetch(url)
    const blob = await response.blob()
    const fileName = `${type}/${Date.now()}.${extension}`

    const { data, error } = await supabase.storage
      .from('video-assets')
      .upload(fileName, blob, {
        contentType: blob.type,
        upsert: true,
      })

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`)
    }

    const { data: { publicUrl } } = supabase.storage
      .from('video-assets')
      .getPublicUrl(fileName)

    return publicUrl
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'video_render',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const videoRenderEngine = new VideoRenderEngine()

