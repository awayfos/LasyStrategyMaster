import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/kirvano/logs - Get Kirvano validation logs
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
    const signalId = searchParams.get('signal_id')
    const limitParam = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('kirvano_logs')
      .select('*, signals(id, asset, signal_type)')
      .order('created_at', { ascending: false })
      .range(offset, offset + limitParam - 1)

    if (signalId) {
      query = query.eq('signal_id', signalId)
    }

    // Only show logs for user's signals
    const { data: userSignals } = await supabase
      .from('signals')
      .select('id')
      .eq('user_id', session.user.id)

    const userSignalIds = userSignals?.map(s => s.id) || []
    
    if (userSignalIds.length > 0) {
      query = query.in('signal_id', userSignalIds)
    } else {
      // No signals, return empty
      return NextResponse.json({ logs: [], pagination: { limit: limitParam, offset, total: 0 } })
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching Kirvano logs:', error)
      return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 })
    }

    return NextResponse.json({
      logs: data,
      pagination: {
        limit: limitParam,
        offset,
        total: data?.length || 0,
      },
    })
  } catch (error) {
    console.error('GET /api/kirvano/logs error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

