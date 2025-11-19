/**
 * Módulo 25 - Learning Engine
 * Auto-aprendizado e otimização contínua
 */

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class LearningEngine {
  async analyzeJob(jobId: string): Promise<void> {
    const { data: job } = await supabase
      .from('video_jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (!job) return

    const analysis = {
      prompt_pattern: this.extractPromptPattern(job.prompt),
      successful: job.status === 'completed',
      performance_metrics: await this.calculateMetrics(jobId),
      optimization_suggestions: await this.generateSuggestions(job),
    }

    await supabase.from('learning_data').insert({
      job_id: jobId,
      prompt_pattern: analysis.prompt_pattern,
      successful_patterns: analysis.successful
        ? { pattern: analysis.prompt_pattern, metrics: analysis.performance_metrics }
        : {},
      failed_patterns: !analysis.successful
        ? { pattern: analysis.prompt_pattern, error: job.error_message }
        : {},
      optimization_suggestions: analysis.optimization_suggestions,
    })
  }

  private extractPromptPattern(prompt: string): string {
    const keywords = prompt
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .slice(0, 10)
      .join('_')

    return keywords
  }

  private async calculateMetrics(jobId: string): Promise<any> {
    const { data: assets } = await supabase
      .from('video_assets')
      .select('*')
      .eq('job_id', jobId)

    const { data: clips } = await supabase
      .from('smart_clips')
      .select('viral_score')
      .eq('job_id', jobId)

    return {
      asset_count: assets?.length || 0,
      avg_viral_score: clips?.length
        ? clips.reduce((sum, c) => sum + (c.viral_score || 0), 0) / clips.length
        : 0,
      top_clip_score: clips?.length
        ? Math.max(...clips.map((c) => c.viral_score || 0))
        : 0,
    }
  }

  private async generateSuggestions(job: any): Promise<any[]> {
    const suggestions: any[] = []

    const { data: similar } = await supabase
      .from('video_jobs')
      .select('*, learning_data(*)')
      .eq('status', 'completed')
      .neq('id', job.id)
      .limit(10)

    if (similar && similar.length > 0) {
      const commonPatterns = this.findCommonPatterns(similar)
      suggestions.push({
        type: 'prompt_optimization',
        suggestion: `Consider using patterns from successful videos: ${commonPatterns.join(', ')}`,
        confidence: 0.7,
      })
    }

    return suggestions
  }

  private findCommonPatterns(jobs: any[]): string[] {
    const patterns: Record<string, number> = {}

    for (const job of jobs) {
      const pattern = this.extractPromptPattern(job.prompt)
      patterns[pattern] = (patterns[pattern] || 0) + 1
    }

    return Object.entries(patterns)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([pattern]) => pattern)
  }

  async optimizePrompt(originalPrompt: string): Promise<string> {
    const { data: insights } = await supabase
      .from('learning_data')
      .select('successful_patterns, optimization_suggestions')
      .not('successful_patterns', 'is', null)
      .limit(10)

    if (!insights || insights.length === 0) {
      return originalPrompt
    }

    let optimized = originalPrompt

    for (const insight of insights) {
      const suggestions = insight.optimization_suggestions || []
      for (const suggestion of suggestions) {
        if (suggestion.type === 'prompt_optimization') {
          optimized = `${optimized}. ${suggestion.suggestion}`
        }
      }
    }

    return optimized
  }
}

export const learningEngine = new LearningEngine()

