import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const chartSchema = z.object({
  asset: z.string().min(1).max(20),
  timeframe: z.enum(['1m', '5m', '15m', '1h', '4h', '1d']),
  chart_data: z.record(z.any()),
  indicators: z.record(z.any()).optional(),
  annotations: z.array(z.record(z.any())).optional(),
  is_shared: z.boolean().default(false),
})

// GET /api/charts - List charts
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id)
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const { searchParams } = new URL(request.url)
    const asset = searchParams.get('asset')
    const timeframe = searchParams.get('timeframe')
    const shared = searchParams.get('shared') === 'true'

    let query = supabase
      .from('charts')
      .select('*')
      .order('updated_at', { ascending: false })

    if (asset) {
      query = query.eq('asset', asset)
    }
    if (timeframe) {
      query = query.eq('timeframe', timeframe)
    }
    if (shared) {
      query = query.eq('is_shared', true)
    } else {
      query = query.eq('user_id', session.user.id)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch charts' }, { status: 500 })
    }

    return NextResponse.json({ charts: data })
  } catch (error) {
    console.error('GET /api/charts error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/charts - Create chart
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id)
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const validated = chartSchema.parse(body)

    const { data, error } = await supabase
      .from('charts')
      .insert({
        ...validated,
        user_id: session.user.id,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to create chart' }, { status: 500 })
    }

    return NextResponse.json({ chart: data }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/charts error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

