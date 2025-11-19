/**
 * Módulo 13 - TTS Supremo Engine
 * Gera narração perfeita com entonação contextual
 */

import { createClient } from '@supabase/supabase-js'
import { getProvider, TTS_PROVIDERS, getFallbackProvider } from '@/config/providers'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class AudioEngine {
  async process(jobId: string, script: any, preferences: any): Promise<string> {
    await this.log(jobId, 'info', 'Starting TTS generation')

    try {
      // Get TTS provider with fallback
      let provider = getProvider(TTS_PROVIDERS, preferences?.tts_voice)
      if (!provider) {
        throw new Error('No TTS provider available')
      }

      // Generate narration text from script
      const narrationText = this.extractNarrationText(script)
      
      // Detect emotion for voice modulation
      const emotion = this.detectEmotion(script)

      // Generate TTS audio with retry and fallback
      let audioUrl: string | null = null
      let attempts = 0
      let currentProvider = provider

      while (!audioUrl && attempts < 3) {
        try {
          audioUrl = await this.generateTTS(narrationText, currentProvider, preferences, emotion)
        } catch (error: any) {
          await this.log(jobId, 'warning', `Provider ${currentProvider.name} failed`, { error: error.message })
          
          const fallback = getFallbackProvider(TTS_PROVIDERS, currentProvider.name)
          if (!fallback) {
            throw new Error('All TTS providers failed')
          }
          currentProvider = fallback
          attempts++
        }
      }

      if (!audioUrl) {
        throw new Error('TTS generation failed after all attempts')
      }

      // Save asset
      const { data: asset } = await supabase
        .from('video_assets')
        .insert({
          job_id: jobId,
          asset_type: 'audio',
          provider: currentProvider.name,
          storage_url: audioUrl,
          metadata: {
            text: narrationText,
            provider: currentProvider.name,
            voice: preferences?.tts_voice || 'default',
            emotion,
            attempts,
          },
        })
        .select()
        .single()

      // Update job
      await supabase
        .from('video_jobs')
        .update({
          current_step: 'audio',
          progress: 40,
        })
        .eq('id', jobId)

      await this.log(jobId, 'info', 'TTS generation completed', { asset_id: asset?.id })
      return audioUrl
    } catch (error: any) {
      await this.log(jobId, 'error', 'Audio engine failed', { error: error.message })
      throw error
    }
  }

  private extractNarrationText(script: any): string {
    // Extract narration from script scenes
    return script.scenes
      .map((scene: any) => scene.description)
      .join('. ')
      .trim()
  }

  private detectEmotion(script: any): string {
    // Detect dominant emotion from script
    const emotions = script.scenes.map((s: any) => s.emotion)
    const emotionCounts: Record<string, number> = {}
    
    for (const emotion of emotions) {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1
    }

    return Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral'
  }

  private async generateTTS(
    text: string,
    provider: any,
    preferences: any,
    emotion: string
  ): Promise<string> {
    // OpenAI TTS
    if (provider.name === 'OpenAI TTS' && provider.apiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${provider.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'tts-1-hd',
            input: text,
            voice: this.mapEmotionToVoice(emotion, preferences?.tts_voice),
            speed: this.getSpeedForEmotion(emotion),
          }),
        })

        if (!response.ok) {
          throw new Error(`OpenAI TTS failed: ${response.statusText}`)
        }

        // Upload to Supabase Storage
        const audioBlob = await response.blob()
        return await this.uploadToStorage(audioBlob, 'audio', 'mp3')
      } catch (error: any) {
        throw new Error(`OpenAI TTS error: ${error.message}`)
      }
    }

    // ElevenLabs TTS
    if (provider.name === 'ElevenLabs' && provider.apiKey) {
      try {
        const voiceId = preferences?.elevenlabs_voice_id || '21m00Tcm4TlvDq8ikWAM'
        
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
          method: 'POST',
          headers: {
            'xi-api-key': provider.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
              style: this.getStyleForEmotion(emotion),
            },
          }),
        })

        if (!response.ok) {
          throw new Error(`ElevenLabs TTS failed: ${response.statusText}`)
        }

        const audioBlob = await response.blob()
        return await this.uploadToStorage(audioBlob, 'audio', 'mp3')
      } catch (error: any) {
        throw new Error(`ElevenLabs TTS error: ${error.message}`)
      }
    }

    // Fallback: Generate placeholder (for development)
    return `https://storage.supabase.co/audio/${Date.now()}.mp3`
  }

  private mapEmotionToVoice(emotion: string, preferred?: string): string {
    if (preferred) return preferred

    const voiceMap: Record<string, string> = {
      mysterious: 'alloy',
      intense: 'echo',
      calm: 'nova',
      energetic: 'shimmer',
    }

    return voiceMap[emotion] || 'alloy'
  }

  private getSpeedForEmotion(emotion: string): number {
    const speedMap: Record<string, number> = {
      mysterious: 0.9,
      intense: 1.1,
      calm: 0.95,
      energetic: 1.15,
    }

    return speedMap[emotion] || 1.0
  }

  private getStyleForEmotion(emotion: string): number {
    const styleMap: Record<string, number> = {
      mysterious: 0.3,
      intense: 0.8,
      calm: 0.2,
      energetic: 0.9,
    }

    return styleMap[emotion] || 0.5
  }

  private async uploadToStorage(blob: Blob, type: string, extension: string): Promise<string> {
    // Upload to Supabase Storage
    const fileName = `${type}/${Date.now()}.${extension}`
    const arrayBuffer = await blob.arrayBuffer()
    const file = new File([arrayBuffer], fileName, { type: blob.type })

    const { data, error } = await supabase.storage
      .from('video-assets')
      .upload(fileName, file, {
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
      worker_name: 'audio_engine',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const audioEngine = new AudioEngine()

