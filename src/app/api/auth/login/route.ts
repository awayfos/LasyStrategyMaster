import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

// POST /api/auth/login - Login user
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    
    // Rate limiting by IP
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
    const limit = rateLimit(clientIp, { maxRequests: 5, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const validated = loginSchema.parse(body)

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: validated.email,
      password: validated.password,
    })

    if (authError) {
      return NextResponse.json(
        { error: authError.message || 'Invalid credentials' },
        { status: 401 }
      )
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Login failed' }, { status: 500 })
    }

    // Update last login
    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', authData.user.id)

    // Get user data
    const { data: user } = await supabase
      .from('users')
      .select('*, vip_tiers(*)')
      .eq('id', authData.user.id)
      .single()

    return NextResponse.json({
      user: {
        ...user,
        email: authData.user.email,
      },
      session: authData.session,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/auth/login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

