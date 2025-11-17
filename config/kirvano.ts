/**
 * Kirvano AI Validation Client
 * Integrates with Kirvano API for signal validation
 */

export interface KirvanoRequest {
  signal: {
    asset: string
    timeframe: string
    signal_type: 'BUY' | 'SELL'
    entry_price: number
    target_price?: number
    stop_loss?: number
    confidence_score: number
    metadata?: Record<string, any>
  }
  context?: {
    market_conditions?: string
    volume?: number
    volatility?: number
  }
}

export interface KirvanoResponse {
  success: boolean
  score: number // 0-100
  confidence: number // 0-1
  reasoning: string
  recommendations?: string[]
  risk_level: 'low' | 'medium' | 'high'
  metadata?: Record<string, any>
}

export interface KirvanoError {
  error: string
  code?: string
  details?: any
}

const KIRVANO_API_URL = process.env.KIRVANO_API_URL || 'https://api.kirvano.com/v1'
const KIRVANO_API_KEY = process.env.KIRVANO_API_KEY

if (!KIRVANO_API_KEY) {
  console.warn('KIRVANO_API_KEY is not set. Kirvano validation will be disabled.')
}

/**
 * Call Kirvano API to validate a signal
 */
export async function callKirvanoValidation(
  request: KirvanoRequest
): Promise<KirvanoResponse> {
  if (!KIRVANO_API_KEY) {
    // Fallback response when API key is not configured
    return {
      success: true,
      score: request.signal.confidence_score * 100,
      confidence: request.signal.confidence_score,
      reasoning: 'Kirvano API not configured. Using default validation.',
      risk_level: 'medium',
    }
  }

  const startTime = Date.now()

  try {
    const response = await fetch(`${KIRVANO_API_URL}/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIRVANO_API_KEY}`,
        'X-API-Version': '1.0',
      },
      body: JSON.stringify(request),
    })

    const responseTime = Date.now() - startTime

    if (!response.ok) {
      const errorData: KirvanoError = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }))

      throw new Error(errorData.error || `Kirvano API error: ${response.status}`)
    }

    const data: KirvanoResponse = await response.json()

    return {
      ...data,
      metadata: {
        ...data.metadata,
        response_time_ms: responseTime,
      },
    }
  } catch (error) {
    const responseTime = Date.now() - startTime
    
    throw {
      error: error instanceof Error ? error.message : 'Unknown error',
      response_time_ms: responseTime,
    } as KirvanoError
  }
}

/**
 * Validate signal with Kirvano and return score
 */
export async function validateSignalWithKirvano(
  signal: KirvanoRequest['signal']
): Promise<{ score: number; validated: boolean; reasoning: string }> {
  try {
    const response = await callKirvanoValidation({ signal })
    
    return {
      score: response.score,
      validated: response.success && response.score >= 70, // Minimum score threshold
      reasoning: response.reasoning,
    }
  } catch (error) {
    console.error('Kirvano validation error:', error)
    return {
      score: 0,
      validated: false,
      reasoning: error instanceof Error ? error.message : 'Validation failed',
    }
  }
}

