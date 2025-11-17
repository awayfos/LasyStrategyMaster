import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/vip - Get VIP tiers and user VIP status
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

    // Get VIP tiers
    const { data: tiers, error: tiersError } = await supabase
      .from('vip_tiers')
      .select('*')
      .order('level', { ascending: true })

    if (tiersError) {
      return NextResponse.json({ error: 'Failed to fetch VIP tiers' }, { status: 500 })
    }

    // Get user VIP status
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('vip_tier_id, vip_expires_at, vip_tiers(*)')
      .eq('id', session.user.id)
      .single()

    if (userError) {
      return NextResponse.json({ error: 'Failed to fetch user data' }, { status: 500 })
    }

    const isVip = user.vip_tier_id && 
                  user.vip_expires_at && 
                  new Date(user.vip_expires_at) > new Date()

    return NextResponse.json({
      tiers,
      user: {
        vip_tier_id: user.vip_tier_id,
        vip_expires_at: user.vip_expires_at,
        is_vip: isVip,
        current_tier: user.vip_tiers,
      },
    })
  } catch (error) {
    console.error('GET /api/vip error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

