import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/accuracy - Get accuracy data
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
    const strategyId = searchParams.get('strategy_id')
    const asset = searchParams.get('asset')
    const timeframe = searchParams.get('timeframe')

    let query = supabase
      .from('accuracy')
      .select('*, strategies(*)')
      .order('period_start', { ascending: false })
      .limit(100)

    if (strategyId) {
      query = query.eq('strategy_id', strategyId)
    }
    if (asset) {
      query = query.eq('asset', asset)
    }
    if (timeframe) {
      query = query.eq('timeframe', timeframe)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching accuracy:', error)
      return NextResponse.json({ error: 'Failed to fetch accuracy data' }, { status: 500 })
    }

    return NextResponse.json({ accuracy: data })
  } catch (error) {
    console.error('GET /api/accuracy error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

