import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/strategies - List strategies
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
    const active = searchParams.get('active')

    let query = supabase
      .from('strategies')
      .select('*')
      .order('accuracy_score', { ascending: false })

    if (active === 'true') {
      query = query.eq('is_active', true)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch strategies' }, { status: 500 })
    }

    return NextResponse.json({ strategies: data })
  } catch (error) {
    console.error('GET /api/strategies error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

