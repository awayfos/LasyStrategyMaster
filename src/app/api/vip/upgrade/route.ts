import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const upgradeSchema = z.object({
  tier_id: z.string().uuid(),
  period: z.enum(['monthly', 'yearly']),
})

// POST /api/vip/upgrade - Upgrade to VIP tier
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id, { maxRequests: 5, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const validated = upgradeSchema.parse(body)

    // Get tier info
    const { data: tier } = await supabase
      .from('vip_tiers')
      .select('*')
      .eq('id', validated.tier_id)
      .single()

    if (!tier) {
      return NextResponse.json({ error: 'Tier not found' }, { status: 404 })
    }

    // Calculate expiration date
    const expiresAt = new Date()
    if (validated.period === 'monthly') {
      expiresAt.setMonth(expiresAt.getMonth() + 1)
    } else {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1)
    }

    // Update user VIP status
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        vip_tier_id: validated.tier_id,
        vip_expires_at: expiresAt.toISOString(),
        is_premium: true,
      })
      .eq('id', session.user.id)
      .select('*, vip_tiers(*)')
      .single()

    if (error) {
      console.error('Error upgrading VIP:', error)
      return NextResponse.json({ error: 'Failed to upgrade VIP' }, { status: 500 })
    }

    return NextResponse.json({
      user: updatedUser,
      message: 'VIP upgrade successful',
      expires_at: expiresAt.toISOString(),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/vip/upgrade error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

