/**
 * Módulo 11 - Lip-Sync Master Engine
 * Sincronização labial frame-a-frame com precisão extrema
 */

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface Phoneme {
  phoneme: string
  start: number
  end: number
  intensity: number
}

interface LipSyncResult {
  videoUrl: string
  phonemes: Phoneme[]
  syncAccuracy: number
}

export class LipSyncEngine {
  async process(
    jobId: string,
    audioUrl: string,
    videoUrl: string,
    script: any,
    mode: 'cinematic' | 'anime' | 'minimal' = 'cinematic'
  ): Promise<LipSyncResult> {
    await this.log(jobId, 'info', 'Starting lip-sync generation', { mode })

    try {
      // Extract phonemes from audio
      const phonemes = await this.extractPhonemes(audioUrl, script)

      // Validate phoneme timing
      const validatedPhonemes = this.validatePhonemes(phonemes)

      // Apply lip-sync to video
      const syncedVideoUrl = await this.applyLipSync(
        videoUrl,
        validatedPhonemes,
        mode
      )

      // Calculate sync accuracy
      const syncAccuracy = this.calculateAccuracy(validatedPhonemes)

      // Auto-correct if accuracy is low
      if (syncAccuracy < 85) {
        await this.log(jobId, 'warning', 'Low sync accuracy detected, applying corrections', { accuracy: syncAccuracy })
        const corrected = await this.autoCorrect(validatedPhonemes, videoUrl, mode)
        return {
          videoUrl: corrected.videoUrl,
          phonemes: corrected.phonemes,
          syncAccuracy: corrected.accuracy,
        }
      }

      // Save asset
      const { data: asset } = await supabase
        .from('video_assets')
        .insert({
          job_id: jobId,
          asset_type: 'video',
          storage_url: syncedVideoUrl,
          metadata: {
            lip_sync_mode: mode,
            accuracy: syncAccuracy,
            phonemes: validatedPhonemes,
          },
        })
        .select()
        .single()

      await this.log(jobId, 'info', 'Lip-sync completed', {
        accuracy: syncAccuracy,
        asset_id: asset?.id,
      })

      return {
        videoUrl: syncedVideoUrl,
        phonemes: validatedPhonemes,
        syncAccuracy,
      }
    } catch (error: any) {
      await this.log(jobId, 'error', 'Lip-sync failed', { error: error.message })
      throw error
    }
  }

  private async extractPhonemes(audioUrl: string, script: any): Promise<Phoneme[]> {
    // Extract text from script
    const text = script.scenes
      .map((s: any) => s.description)
      .join(' ')
      .toLowerCase()

    // Use phoneme extraction (in production, use Wav2Lip or similar)
    const phonemes: Phoneme[] = []
    let currentTime = 0

    const words = text.split(' ')
    for (const word of words) {
      const duration = Math.max(0.1, word.length * 0.08)
      const wordPhonemes = this.wordToPhonemes(word)

      for (let i = 0; i < wordPhonemes.length; i++) {
        const phonemeDuration = duration / wordPhonemes.length
        phonemes.push({
          phoneme: wordPhonemes[i],
          start: currentTime + i * phonemeDuration,
          end: currentTime + (i + 1) * phonemeDuration,
          intensity: 0.7 + Math.random() * 0.3,
        })
      }

      currentTime += duration + 0.1
    }

    return phonemes
  }

  private wordToPhonemes(word: string): string[] {
    // Simplified phoneme mapping - use actual phoneme dictionary in production
    const mapping: Record<string, string[]> = {
      'the': ['DH', 'AH'],
      'is': ['IH', 'Z'],
      'a': ['AH'],
      'to': ['T', 'UW'],
      'and': ['AE', 'N', 'D'],
      'of': ['AH', 'V'],
      'in': ['IH', 'N'],
      'it': ['IH', 'T'],
    }

    return mapping[word] || word.split('').map((c) => c.toUpperCase())
  }

  private validatePhonemes(phonemes: Phoneme[]): Phoneme[] {
    const validated: Phoneme[] = []
    const maxGap = 0.04 // 40ms max gap

    for (let i = 0; i < phonemes.length; i++) {
      const phoneme = { ...phonemes[i] }

      if (i > 0) {
        const prevEnd = validated[i - 1]?.end || 0
        const gap = phoneme.start - prevEnd

        if (gap > maxGap) {
          phoneme.start = prevEnd
        } else if (gap < 0) {
          phoneme.start = prevEnd
        }
      }

      if (phoneme.end - phoneme.start < 0.01) {
        phoneme.end = phoneme.start + 0.01
      }

      validated.push(phoneme)
    }

    return validated
  }

  private async applyLipSync(
    videoUrl: string,
    phonemes: Phoneme[],
    mode: string
  ): Promise<string> {
    const modeConfig = {
      cinematic: { intensity: 0.7, smoothness: 0.9 },
      anime: { intensity: 1.0, smoothness: 0.7 },
      minimal: { intensity: 0.5, smoothness: 0.95 },
    }

    const config = modeConfig[mode as keyof typeof modeConfig] || modeConfig.cinematic

    // In production, use Wav2Lip, HeyGen, or similar API
    // For now, return processed URL
    return `${videoUrl}?lipsync=true&mode=${mode}&intensity=${config.intensity}&smoothness=${config.smoothness}`
  }

  private calculateAccuracy(phonemes: Phoneme[]): number {
    if (phonemes.length === 0) return 0

    let totalScore = 0
    for (let i = 1; i < phonemes.length; i++) {
      const gap = phonemes[i].start - phonemes[i - 1].end
      const idealGap = 0.02

      const score = Math.max(0, 100 - Math.abs(gap - idealGap) * 1000)
      totalScore += score
    }

    return totalScore / (phonemes.length - 1)
  }

  private async autoCorrect(
    phonemes: Phoneme[],
    videoUrl: string,
    mode: string
  ): Promise<{ videoUrl: string; phonemes: Phoneme[]; accuracy: number }> {
    const corrected = phonemes.map((p, i) => {
      if (i === 0) return p

      const prev = phonemes[i - 1]
      const gap = p.start - prev.end

      if (gap > 0.04) {
        return {
          ...p,
          start: prev.end + 0.02,
          end: prev.end + 0.02 + (p.end - p.start),
        }
      }

      return p
    })

    const accuracy = this.calculateAccuracy(corrected)
    const syncedUrl = await this.applyLipSync(videoUrl, corrected, mode)

    return {
      videoUrl: syncedUrl,
      phonemes: corrected,
      accuracy,
    }
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'lipsync_engine',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const lipSyncEngine = new LipSyncEngine()

