import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const signalSchema = z.object({
  asset: z.string().min(1).max(20),
  timeframe: z.enum(['1m', '5m', '15m', '1h', '4h', '1d']),
  signal_type: z.enum(['BUY', 'SELL']),
  entry_price: z.number().positive(),
  target_price: z.number().positive().optional(),
  stop_loss: z.number().positive().optional(),
  leverage: z.number().int().min(1).max(100).default(1),
  confidence_score: z.number().min(0).max(1).default(0.5),
  strategy_id: z.string().uuid().optional(),
  metadata: z.record(z.any()).optional(),
})

// GET /api/signals - List signals
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const limit = rateLimit(session.user.id, { maxRequests: 100, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const asset = searchParams.get('asset')
    const timeframe = searchParams.get('timeframe')
    const limitParam = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('signals')
      .select('*, strategies(*), users(id, username, email)')
      .order('created_at', { ascending: false })
      .range(offset, offset + limitParam - 1)

    if (status) {
      query = query.eq('status', status)
    }
    if (asset) {
      query = query.eq('asset', asset)
    }
    if (timeframe) {
      query = query.eq('timeframe', timeframe)
    }

    // Users can only see their own signals unless VIP
    const { data: user } = await supabase
      .from('users')
      .select('vip_tier_id, vip_expires_at')
      .eq('id', session.user.id)
      .single()

    const isVip = user?.vip_tier_id && 
                  user?.vip_expires_at && 
                  new Date(user.vip_expires_at) > new Date()

    if (!isVip) {
      query = query.eq('user_id', session.user.id)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching signals:', error)
      return NextResponse.json(
        { error: 'Failed to fetch signals', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        signals: data || [],
        pagination: {
          limit: limitParam,
          offset,
          total: data?.length || 0,
        },
      },
      {
        headers: {
          'Cache-Control': 'private, s-maxage=10, stale-while-revalidate=30',
          'X-RateLimit-Remaining': String(limit.remaining),
          'X-RateLimit-Reset': String(Math.ceil(limit.resetAt / 1000)),
        },
      }
    )
  } catch (error) {
    console.error('GET /api/signals error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/signals - Create signal
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const limit = rateLimit(session.user.id, { maxRequests: 50, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const validated = signalSchema.parse(body)

    // Check user VIP tier for signal limits
    const { data: user } = await supabase
      .from('users')
      .select('vip_tier_id, vip_tiers(max_signals_per_day)')
      .eq('id', session.user.id)
      .single()

    // Count signals today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const { count } = await supabase
      .from('signals')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', session.user.id)
      .gte('created_at', today.toISOString())

    const maxSignals = user?.vip_tiers?.max_signals_per_day || 10
    if (count && count >= maxSignals) {
      return NextResponse.json(
        { error: 'Daily signal limit reached' },
        { status: 429 }
      )
    }

    // Create signal
    const { data, error } = await supabase
      .from('signals')
      .insert({
        ...validated,
        user_id: session.user.id,
        status: 'pending',
        kirvano_validated: false,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating signal:', error)
      return NextResponse.json({ error: 'Failed to create signal' }, { status: 500 })
    }

    return NextResponse.json({ signal: data }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/signals error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

