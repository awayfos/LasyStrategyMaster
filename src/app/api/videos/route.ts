import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { pipelineManager } from '@/workers/video/pipeline-manager'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const createVideoSchema = z.object({
  prompt: z.string().min(10).max(2000),
  preferences: z.object({
    style: z.enum(['dark_cinematic', 'anime', 'minimal', 'custom']).optional(),
    aspect_ratio: z.enum(['16:9', '9:16', '1:1']).optional(),
    fps: z.enum(['24', '30', '60']).optional(),
    lip_sync_mode: z.enum(['cinematic', 'anime', 'minimal']).optional(),
    tts_voice: z.string().optional(),
  }).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = createVideoSchema.parse(body)

    // Check credits
    const { data: wallet } = await supabase
      .from('wallet')
      .select('credits')
      .eq('user_id', session.user.id)
      .single()

    const creditsNeeded = 10
    if (!wallet || (wallet.credits || 0) < creditsNeeded) {
      return NextResponse.json(
        { 
          error: 'Insufficient credits', 
          required: creditsNeeded, 
          available: wallet?.credits || 0 
        },
        { status: 402 }
      )
    }

    // Rate limiting
    const limit = rateLimit(session.user.id, { maxRequests: 10, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    // Create job
    const { data: job, error } = await supabase
      .from('video_jobs')
      .insert({
        user_id: session.user.id,
        prompt: validated.prompt,
        status: 'pending',
        credits_cost: creditsNeeded,
        metadata: {
          preferences: validated.preferences || {},
        },
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to create job' }, { status: 500 })
    }

    // Start processing (async)
    pipelineManager.processJob(job.id).catch(console.error)

    return NextResponse.json({ job }, { status: 201 })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '20')

    let query = supabase
      .from('video_jobs')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (status) {
      query = query.eq('status', status)
    }

    const { data: jobs, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 })
    }

    return NextResponse.json({ jobs }, {
      headers: {
        'Cache-Control': 'private, s-maxage=10, stale-while-revalidate=30',
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

