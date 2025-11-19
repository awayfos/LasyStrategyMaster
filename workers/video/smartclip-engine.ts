/**
 * Módulo 21 - SmartClip AI
 * Cortes virais com análise semântica e detecção de emoção
 */

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class SmartClipEngine {
  async process(jobId: string, videoUrl: string, script: any): Promise<any[]> {
    await this.log(jobId, 'info', 'Starting SmartClip AI analysis')

    try {
      // Analyze video for viral moments
      const clips = await this.analyzeVideo(videoUrl, script)

      // Save clips
      const savedClips = []
      for (const clip of clips) {
        const { data } = await supabase
          .from('smart_clips')
          .insert({
            job_id: jobId,
            clip_url: clip.url,
            start_time: clip.startTime,
            end_time: clip.endTime,
            viral_score: clip.viralScore,
            emotion_detected: clip.emotion,
            format: clip.format,
            subtitles: clip.subtitles,
            thumbnail_url: clip.thumbnailUrl,
            metadata: clip.metadata,
          })
          .select()
          .single()

        if (data) savedClips.push(data)
      }

      // Update job
      await supabase
        .from('video_jobs')
        .update({
          current_step: 'smartclip',
          progress: 90,
        })
        .eq('id', jobId)

      await this.log(jobId, 'info', 'SmartClip analysis completed', { clips_count: savedClips.length })
      return savedClips
    } catch (error: any) {
      await this.log(jobId, 'error', 'SmartClip engine failed', { error: error.message })
      throw error
    }
  }

  private async analyzeVideo(videoUrl: string, script: any): Promise<any[]> {
    const clips = []

    // Analyze each scene for viral potential
    for (const scene of script.scenes) {
      const viralScore = this.calculateViralScore(scene)
      
      if (viralScore > 60) {
        const clipUrl = await this.generateClip(videoUrl, scene.startTime, scene.startTime + scene.duration)
        
        clips.push({
          url: clipUrl,
          startTime: scene.startTime,
          endTime: scene.startTime + scene.duration,
          viralScore,
          emotion: scene.emotion,
          format: '16:9' as const,
          subtitles: this.generateSubtitles(scene),
          thumbnailUrl: await this.generateThumbnail(videoUrl, scene.startTime),
          metadata: {
            scene_id: scene.id,
            analysis: 'high_impact_moment',
            keywords: this.extractKeywords(scene.description),
          },
        })
      }
    }

    // Sort by viral score
    return clips.sort((a, b) => b.viralScore - a.viralScore)
  }

  private calculateViralScore(scene: any): number {
    let score = 50

    // Emotion boost
    const emotionBoost: Record<string, number> = {
      intense: 25,
      mysterious: 20,
      energetic: 22,
      calm: 10,
    }
    score += emotionBoost[scene.emotion] || 15

    // Camera motion boost
    if (scene.camera_motion?.includes('tracking') || scene.camera_motion?.includes('dolly')) {
      score += 15
    }

    // Duration boost (optimal 5-15 seconds)
    if (scene.duration >= 5 && scene.duration <= 15) {
      score += 15
    } else if (scene.duration > 15) {
      score -= 10
    }

    // Keyword analysis
    const viralKeywords = ['action', 'drama', 'reveal', 'twist', 'climax', 'moment']
    const lowerDesc = scene.description.toLowerCase()
    const keywordMatches = viralKeywords.filter(kw => lowerDesc.includes(kw)).length
    score += keywordMatches * 5

    return Math.min(100, Math.max(0, score))
  }

  private async generateClip(videoUrl: string, start: number, end: number): Promise<string> {
    // Generate clip URL (in production, use FFmpeg or video processing API)
    return `${videoUrl}#t=${start},${end}`
  }

  private generateSubtitles(scene: any): any[] {
    return [
      {
        start: scene.startTime,
        end: scene.startTime + scene.duration,
        text: scene.description,
        style: 'cinematic',
        position: 'bottom',
      },
    ]
  }

  private async generateThumbnail(videoUrl: string, timestamp: number): Promise<string> {
    // Generate thumbnail (in production, extract frame from video)
    return `https://storage.supabase.co/thumbnails/${Date.now()}.jpg`
  }

  private extractKeywords(text: string): string[] {
    const words = text.toLowerCase().split(/\s+/)
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']
    return words.filter(w => w.length > 3 && !stopWords.includes(w)).slice(0, 5)
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'smartclip_engine',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const smartClipEngine = new SmartClipEngine()

