import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/realtime - Get realtime connection info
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

    // Return realtime configuration
    return NextResponse.json({
      enabled: true,
      ws_url: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001',
      supabase_realtime: {
        enabled: true,
        channels: ['signals', 'charts', 'accuracy'],
      },
    })
  } catch (error) {
    console.error('GET /api/realtime error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

