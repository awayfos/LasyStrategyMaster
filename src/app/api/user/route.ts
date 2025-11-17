import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const updateUserSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  full_name: z.string().max(100).optional(),
  avatar_url: z.string().url().optional(),
})

// GET /api/user - Get user profile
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

    const { data: user, error } = await supabase
      .from('users')
      .select('*, vip_tiers(*), wallet(*)')
      .eq('id', session.user.id)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
    }

    // Get XP level
    const { data: xpLevel } = await supabase
      .from('xp_levels')
      .select('*')
      .lte('xp_required', user.xp_points)
      .order('level', { ascending: false })
      .limit(1)
      .single()

    return NextResponse.json({
      user: {
        ...user,
        email: session.user.email,
        current_level: xpLevel,
      },
    })
  } catch (error) {
    console.error('GET /api/user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/user - Update user profile
export async function PATCH(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id, { maxRequests: 20, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const validated = updateUserSchema.parse(body)

    const { data, error } = await supabase
      .from('users')
      .update(validated)
      .eq('id', session.user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
    }

    return NextResponse.json({ user: data })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('PATCH /api/user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

