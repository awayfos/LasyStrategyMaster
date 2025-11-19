import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/xp - Get XP levels and user XP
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

    // Get user XP
    const { data: user } = await supabase
      .from('users')
      .select('xp_points, level')
      .eq('id', session.user.id)
      .single()

    // Get all XP levels
    const { data: xpLevels } = await supabase
      .from('xp_levels')
      .select('*')
      .order('level', { ascending: true })

    // Get current level
    const { data: currentLevel } = await supabase
      .from('xp_levels')
      .select('*')
      .lte('xp_required', user?.xp_points || 0)
      .order('level', { ascending: false })
      .limit(1)
      .single()

    // Get next level
    const { data: nextLevel } = await supabase
      .from('xp_levels')
      .select('*')
      .gt('xp_required', user?.xp_points || 0)
      .order('level', { ascending: true })
      .limit(1)
      .single()

    return NextResponse.json({
      user: {
        xp_points: user?.xp_points || 0,
        level: user?.level || 1,
      },
      current_level: currentLevel,
      next_level: nextLevel,
      all_levels: xpLevels,
      progress: nextLevel
        ? ((user?.xp_points || 0) - (currentLevel?.xp_required || 0)) /
          (nextLevel.xp_required - (currentLevel?.xp_required || 0))
        : 1,
    })
  } catch (error) {
    console.error('GET /api/xp error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/xp/add - Add XP to user (internal use)
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServiceClient()
    const body = await request.json()
    const { user_id, xp_amount } = body

    if (!user_id || !xp_amount) {
      return NextResponse.json(
        { error: 'user_id and xp_amount are required' },
        { status: 400 }
      )
    }

    // Get current user
    const { data: user } = await supabase
      .from('users')
      .select('xp_points, level')
      .eq('id', user_id)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const newXp = user.xp_points + xp_amount

    // Calculate new level
    const { data: newLevel } = await supabase
      .from('xp_levels')
      .select('*')
      .lte('xp_required', newXp)
      .order('level', { ascending: false })
      .limit(1)
      .single()

    const levelToSet = newLevel?.level || user.level

    // Update user
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        xp_points: newXp,
        level: levelToSet,
      })
      .eq('id', user_id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update XP' }, { status: 500 })
    }

    return NextResponse.json({
      user: updatedUser,
      xp_added: xp_amount,
      level_up: levelToSet > user.level,
    })
  } catch (error) {
    console.error('POST /api/xp/add error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

