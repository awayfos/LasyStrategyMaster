import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServiceClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().min(3).max(50).optional(),
  full_name: z.string().max(100).optional(),
})

// POST /api/auth/register - Register new user
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServiceClient()
    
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
    const validated = registerSchema.parse(body)

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: validated.email,
      password: validated.password,
      email_confirm: true, // Auto-confirm for development
      user_metadata: {
        username: validated.username || validated.email.split('@')[0],
        full_name: validated.full_name,
      },
    })

    if (authError) {
      console.error('Auth error:', authError)
      return NextResponse.json(
        { error: authError.message || 'Failed to create user' },
        { status: 400 }
      )
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    // Create user record in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: validated.email,
        username: validated.username || validated.email.split('@')[0],
        full_name: validated.full_name,
        xp_points: 0,
        level: 1,
        is_active: true,
        is_premium: false,
      })
      .select()
      .single()

    if (userError) {
      console.error('User creation error:', userError)
      // Try to delete auth user if user table insert fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: 'Failed to create user profile' },
        { status: 500 }
      )
    }

    // Create wallet for user
    await supabase.from('wallet').insert({
      user_id: authData.user.id,
      balance: 0,
      currency: 'USD',
    })

    return NextResponse.json(
      {
        user: userData,
        message: 'User created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/auth/register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

