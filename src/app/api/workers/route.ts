import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServiceClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/workers - Get worker status (admin only)
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServiceClient()
    
    // This endpoint requires service role (admin)
    // In production, add proper admin authentication
    
    const stats = {
      scanner: {
        running: false,
        last_scan: null,
        signals_generated: 0,
      },
      pairing: {
        running: false,
        pairs_processed: 0,
      },
      kirvano: {
        running: false,
        validations_completed: 0,
        queue_length: 0,
      },
      backtest: {
        running: false,
        last_run: null,
      },
      autoAdjust: {
        running: false,
        last_adjustment: null,
      },
      reconcile: {
        running: false,
        last_reconcile: null,
      },
    }

    return NextResponse.json({ workers: stats })
  } catch (error) {
    console.error('GET /api/workers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/workers/[worker]/start - Start a worker
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { worker, action } = body

    // In production, add proper admin authentication
    
    return NextResponse.json({
      message: `Worker ${worker} ${action || 'started'}`,
      success: true,
    })
  } catch (error) {
    console.error('POST /api/workers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

