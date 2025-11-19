import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// Cache for stats (30 seconds)
const statsCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 30000

// GET /api/stats - Get global statistics (optimized with cache and parallel queries)
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id, { maxRequests: 60, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', retryAfter: Math.ceil((limit.resetAt - Date.now()) / 1000) },
        { status: 429, headers: { 'Retry-After': String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
      )
    }

    // Check cache
    const cacheKey = `stats:${session.user.id}`
    const cached = statsCache.get(cacheKey)
    const now = Date.now()
    
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      return NextResponse.json(cached.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=59',
          'X-Cache': 'HIT',
        },
      })
    }

    // Execute queries in parallel for better performance
    const [signalsResult, userResult, strategiesResult] = await Promise.all([
      // Get user signals with optimized query
      supabase
        .from('signals')
        .select('id, status, result, pnl')
        .eq('user_id', session.user.id),
      
      // Get user level and XP
      supabase
        .from('users')
        .select('xp_points, level, vip_tier_id')
        .eq('id', session.user.id)
        .single(),
      
      // Get strategies stats
      supabase
        .from('strategies')
        .select('id, name, accuracy_score, total_signals')
        .eq('is_active', true)
        .order('accuracy_score', { ascending: false })
        .limit(5),
    ])

    const userSignals = signalsResult.data || []
    const user = userResult.data
    const strategies = strategiesResult.data || []

    // Calculate stats efficiently
    const stats = {
      total_signals: userSignals.length,
      active_signals: 0,
      closed_signals: 0,
      win_signals: 0,
      total_pnl: 0,
    }

    for (const signal of userSignals) {
      if (signal.status === 'active') stats.active_signals++
      if (signal.status === 'closed') {
        stats.closed_signals++
        if (signal.result === 'win') stats.win_signals++
      }
      if (signal.pnl !== null) stats.total_pnl += signal.pnl || 0
    }

    const winRate = stats.closed_signals > 0 
      ? (stats.win_signals / stats.closed_signals) * 100 
      : 0

    const responseData = {
      user: {
        total_signals: stats.total_signals,
        active_signals: stats.active_signals,
        closed_signals: stats.closed_signals,
        win_rate: winRate,
        total_pnl: stats.total_pnl,
        xp_points: user?.xp_points || 0,
        level: user?.level || 1,
        is_vip: !!user?.vip_tier_id,
      },
      top_strategies: strategies,
    }

    // Update cache
    statsCache.set(cacheKey, {
      data: responseData,
      timestamp: now,
    })

    return NextResponse.json(responseData, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=59',
        'X-Cache': 'MISS',
      },
    })
  } catch (error) {
    console.error('GET /api/stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

