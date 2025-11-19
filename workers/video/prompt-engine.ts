/**
 * Módulo 24 - Prompt Supreme Engine
 * Interpreta e expande prompts em roteiros cinematográficos
 */

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface PromptSupremeResult {
  prompt_supreme: string
  script: {
    scenes: Array<{
      id: string
      description: string
      camera_motion: string
      emotion: string
      duration: number
      startTime: number
    }>
    total_duration: number
    style: string
    mood: string
    color_palette: string[]
  }
  metadata: Record<string, any>
}

export class PromptEngine {
  async process(jobId: string, userPrompt: string, preferences: any): Promise<PromptSupremeResult> {
    await this.log(jobId, 'info', 'Starting prompt supreme translation', { userPrompt })

    try {
      // Expand prompt with AI
      const promptSupreme = await this.expandPrompt(userPrompt, preferences)
      
      // Generate cinematic script
      const script = await this.generateScript(promptSupreme, preferences)
      
      const result: PromptSupremeResult = {
        prompt_supreme: promptSupreme,
        script,
        metadata: {
          original_prompt: userPrompt,
          expanded_at: new Date().toISOString(),
          preferences,
        },
      }

      // Update job
      await supabase
        .from('video_jobs')
        .update({
          prompt_supreme: promptSupreme,
          script: script,
          current_step: 'script',
          progress: 20,
        })
        .eq('id', jobId)

      await this.log(jobId, 'info', 'Prompt supreme translation completed', result)
      return result
    } catch (error: any) {
      await this.log(jobId, 'error', 'Prompt engine failed', { error: error.message })
      throw error
    }
  }

  private async expandPrompt(prompt: string, preferences: any): Promise<string> {
    const style = preferences?.style || 'dark_cinematic'
    const aspectRatio = preferences?.aspect_ratio || '16:9'
    const fps = preferences?.fps || 24

    // Detect emotion and mood from prompt
    const emotionKeywords = {
      intense: ['action', 'thriller', 'drama', 'suspense', 'tension'],
      mysterious: ['mystery', 'dark', 'shadow', 'secret', 'hidden'],
      calm: ['peaceful', 'calm', 'serene', 'tranquil', 'quiet'],
      energetic: ['fast', 'dynamic', 'energetic', 'vibrant', 'intense'],
    }

    let detectedMood = 'mysterious'
    const lowerPrompt = prompt.toLowerCase()
    for (const [mood, keywords] of Object.entries(emotionKeywords)) {
      if (keywords.some(kw => lowerPrompt.includes(kw))) {
        detectedMood = mood
        break
      }
    }

    const expanded = `
[CINEMATIC DARK MODE - ${style.toUpperCase()}]

${prompt}

VISUAL STYLE:
- Dark, moody, high contrast cinematography
- Deep shadows and dramatic lighting
- Cool color palette (blues, purples, dark greens)
- Cinematic black levels with crushed shadows
- Desaturated highlights for mood
- Subtle film grain for texture
- Vignette effect for focus

CAMERA WORK:
- Slow, deliberate dolly movements
- Subtle zoom-ins for emphasis
- Tracking shots for dynamic scenes
- Shallow depth of field (f/1.4 - f/2.8)
- 24mm to 85mm lens range
- Smooth, cinematic motion

ATMOSPHERE:
- Minimal, atmospheric approach
- Volumetric lighting (god rays, fog)
- Subtle particle effects
- Depth and dimension
- Tension and mystery

TECHNICAL:
- Frame Rate: ${fps}fps (cinematic standard)
- Aspect Ratio: ${aspectRatio}
- Color Grade: Dark Moody LUT v1
- Black Levels: Crushed for cinematic look
- Contrast: High (1.2:1 ratio)
- Saturation: -15% for mood

SCENE STRUCTURE:
1. Opening (3-5s): Cinematic introduction with slow reveal
2. Main (10-15s): Core narrative with dynamic camera work
3. Closing (2-3s): Fade-out with emotional resonance

MOOD: ${detectedMood.toUpperCase()}
EMOTION: Contextual based on narrative
`.trim()

    return expanded
  }

  private async generateScript(promptSupreme: string, preferences: any): Promise<any> {
    // Parse prompt to extract key elements
    const scenes = []
    let currentTime = 0

    // Scene 1: Opening
    scenes.push({
      id: 'scene_1',
      description: 'Cinematic opening with slow reveal, establishing mood and atmosphere',
      camera_motion: 'dolly_in_slow',
      emotion: 'mysterious',
      duration: 4,
      startTime: currentTime,
    })
    currentTime += 4

    // Scene 2: Main (split into sub-scenes if needed)
    const mainDuration = 12
    scenes.push({
      id: 'scene_2',
      description: 'Main narrative core with dynamic camera work and visual storytelling',
      camera_motion: 'tracking_shot',
      emotion: 'intense',
      duration: mainDuration,
      startTime: currentTime,
    })
    currentTime += mainDuration

    // Scene 3: Closing
    scenes.push({
      id: 'scene_3',
      description: 'Closing with fade-out and emotional resonance',
      camera_motion: 'zoom_out_slow',
      emotion: 'resolved',
      duration: 3,
      startTime: currentTime,
    })
    currentTime += 3

    return {
      scenes,
      total_duration: currentTime,
      style: preferences?.style || 'dark_cinematic',
      mood: 'mysterious',
      color_palette: ['#0a0a0a', '#1a1a1a', '#2a2a2a', '#00f0ff', '#a855f7'],
    }
  }

  private async log(jobId: string, level: string, message: string, metadata: any = {}) {
    await supabase.from('worker_logs').insert({
      worker_name: 'prompt_engine',
      job_id: jobId,
      log_level: level,
      message,
      metadata,
    })
  }
}

export const promptEngine = new PromptEngine()

