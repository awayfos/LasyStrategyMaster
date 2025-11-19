import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const updateChartSchema = z.object({
  chart_data: z.record(z.any()).optional(),
  indicators: z.record(z.any()).optional(),
  annotations: z.array(z.record(z.any())).optional(),
  is_shared: z.boolean().optional(),
})

// GET /api/charts/[id] - Get single chart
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
      .from('charts')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Chart not found' }, { status: 404 })
    }

    // Check if user owns the chart or it's shared
    if (data.user_id !== session.user.id && !data.is_shared) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ chart: data })
  } catch (error) {
    console.error('GET /api/charts/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/charts/[id] - Update chart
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

    const limit = rateLimit(session.user.id)
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    // Check ownership
    const { data: existingChart } = await supabase
      .from('charts')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!existingChart) {
      return NextResponse.json({ error: 'Chart not found' }, { status: 404 })
    }

    if (existingChart.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const validated = updateChartSchema.parse(body)

    const { data, error } = await supabase
      .from('charts')
      .update(validated)
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update chart' }, { status: 500 })
    }

    return NextResponse.json({ chart: data })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('PATCH /api/charts/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/charts/[id] - Delete chart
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

    const limit = rateLimit(session.user.id)
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    // Check ownership
    const { data: existingChart } = await supabase
      .from('charts')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!existingChart) {
      return NextResponse.json({ error: 'Chart not found' }, { status: 404 })
    }

    if (existingChart.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { error } = await supabase
      .from('charts')
      .delete()
      .eq('id', params.id)

    if (error) {
      return NextResponse.json({ error: 'Failed to delete chart' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Chart deleted successfully' })
  } catch (error) {
    console.error('DELETE /api/charts/[id] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

