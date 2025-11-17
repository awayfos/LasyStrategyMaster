import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { callKirvanoValidation } from '@/config/kirvano'
import { rateLimit } from '@/lib/rate-limit'

const kirvanoRequestSchema = z.object({
  signal_id: z.string().uuid().optional(),
  signal: z.object({
    asset: z.string(),
    timeframe: z.string(),
    signal_type: z.enum(['BUY', 'SELL']),
    entry_price: z.number(),
    target_price: z.number().optional(),
    stop_loss: z.number().optional(),
    confidence_score: z.number(),
    metadata: z.record(z.any()).optional(),
  }),
  context: z.object({
    market_conditions: z.string().optional(),
    volume: z.number().optional(),
    volatility: z.number().optional(),
  }).optional(),
})

// POST /api/kirvano - Validate signal with Kirvano
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting (stricter for Kirvano)
    const limit = rateLimit(session.user.id, { maxRequests: 20, windowMs: 60000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const validated = kirvanoRequestSchema.parse(body)

    const startTime = Date.now()

    // Call Kirvano API
    const response = await callKirvanoValidation({
      signal: validated.signal,
      context: validated.context,
    })

    const responseTime = Date.now() - startTime

    // Log the validation if signal_id provided
    if (validated.signal_id) {
      await supabase.from('kirvano_logs').insert({
        signal_id: validated.signal_id,
        request_data: validated,
        response_data: response,
        score: response.score,
        status: response.success ? 'success' : 'error',
        response_time_ms: responseTime,
      })
    }

    return NextResponse.json({
      ...response,
      response_time_ms: responseTime,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/kirvano error:', error)
    return NextResponse.json(
      { error: 'Kirvano validation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

