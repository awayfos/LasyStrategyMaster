import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const updateSignalSchema = z.object({
  status: z.enum(['pending', 'active', 'closed', 'cancelled']).optional(),
  result: z.enum(['win', 'loss', 'breakeven']).optional(),
  pnl: z.number().optional(),
  closed_at: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})

// GET /api/signals/[id] - Get single signal
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { data, error } = await supabase
      .from('signals')
      .select('*, strategies(*), users(id, username, email)')
      .eq('id', params.id)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 })
    }

    // Check if user owns the signal or is VIP
    const { data: user } = await supabase
      .from('users')
      .select('vip_tier_id, vip_expires_at')
      .eq('id', session.user.id)
      .single()

    const isVip = user?.vip_tier_id && 
                  user?.vip_expires_at && 
                  new Date(user.vip_expires_at) > new Date()

    if (!isVip && data.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ signal: data })
  } catch (error) {
    console.error('GET /api/signals/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/signals/[id] - Update signal
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check ownership
    const { data: existingSignal } = await supabase
      .from('signals')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!existingSignal) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 })
    }

    if (existingSignal.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const validated = updateSignalSchema.parse(body)

    const { data, error } = await supabase
      .from('signals')
      .update(validated)
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating signal:', error)
      return NextResponse.json({ error: 'Failed to update signal' }, { status: 500 })
    }

    return NextResponse.json({ signal: data })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('PATCH /api/signals/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/signals/[id] - Delete signal
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = rateLimit(session.user.id, { maxRequests: 10, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    // Check ownership
    const { data: existingSignal } = await supabase
      .from('signals')
      .select('user_id, status')
      .eq('id', params.id)
      .single()

    if (!existingSignal) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 })
    }

    if (existingSignal.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Only allow deletion of pending or cancelled signals
    if (existingSignal.status !== 'pending' && existingSignal.status !== 'cancelled') {
      return NextResponse.json(
        { error: 'Cannot delete active or closed signals' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('signals')
      .delete()
      .eq('id', params.id)

    if (error) {
      console.error('Error deleting signal:', error)
      return NextResponse.json({ error: 'Failed to delete signal' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Signal deleted successfully' })
  } catch (error) {
    console.error('DELETE /api/signals/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

