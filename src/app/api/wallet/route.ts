import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/config/supabase'
import { rateLimit } from '@/lib/rate-limit'

const transactionSchema = z.object({
  amount: z.number(),
  type: z.enum(['deposit', 'withdrawal', 'reward', 'purchase']),
  description: z.string().optional(),
})

// GET /api/wallet - Get user wallet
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

    const { data, error } = await supabase
      .from('wallet')
      .select('*')
      .eq('user_id', session.user.id)
      .single()

    if (error) {
      // Create wallet if doesn't exist
      const { data: newWallet, error: createError } = await supabase
        .from('wallet')
        .insert({
          user_id: session.user.id,
          balance: 0,
          currency: 'USD',
        })
        .select()
        .single()

      if (createError) {
        return NextResponse.json({ error: 'Failed to fetch wallet' }, { status: 500 })
      }

      return NextResponse.json({ wallet: newWallet })
    }

    return NextResponse.json({ wallet: data })
  } catch (error) {
    console.error('GET /api/wallet error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/wallet/transaction - Add transaction
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const validated = transactionSchema.parse(body)

    // Get current wallet
    const { data: wallet } = await supabase
      .from('wallet')
      .select('*')
      .eq('user_id', session.user.id)
      .single()

    if (!wallet) {
      return NextResponse.json({ error: 'Wallet not found' }, { status: 404 })
    }

    // Calculate new balance
    let newBalance = wallet.balance
    if (validated.type === 'deposit' || validated.type === 'reward') {
      newBalance += validated.amount
    } else if (validated.type === 'withdrawal' || validated.type === 'purchase') {
      if (wallet.balance < validated.amount) {
        return NextResponse.json(
          { error: 'Insufficient balance' },
          { status: 400 }
        )
      }
      newBalance -= validated.amount
    }

    // Update wallet
    const transaction = {
      type: validated.type,
      amount: validated.amount,
      description: validated.description,
      timestamp: new Date().toISOString(),
    }

    const updatedTransactions = [...(wallet.transactions || []), transaction]

    const { data: updatedWallet, error } = await supabase
      .from('wallet')
      .update({
        balance: newBalance,
        transactions: updatedTransactions,
      })
      .eq('user_id', session.user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update wallet' }, { status: 500 })
    }

    return NextResponse.json({ wallet: updatedWallet })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('POST /api/wallet/transaction error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

