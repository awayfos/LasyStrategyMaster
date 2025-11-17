/**
 * Environment Variables Validation and Configuration
 */

import { z } from 'zod'

const envSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),

  // Kirvano
  KIRVANO_API_URL: z.string().url().optional(),
  KIRVANO_API_KEY: z.string().optional(),

  // WebSocket
  NEXT_PUBLIC_WS_URL: z.string().url().optional(),

  // App
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),

  // Rate Limiting
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
})

export type EnvConfig = z.infer<typeof envSchema>

let env: EnvConfig | null = null

export function getEnv(): EnvConfig {
  if (env) return env

  try {
    env = envSchema.parse({
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      KIRVANO_API_URL: process.env.KIRVANO_API_URL,
      KIRVANO_API_KEY: process.env.KIRVANO_API_KEY,
      NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL,
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS,
      RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
    })
    return env
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Environment validation error:', error.errors)
      throw new Error(`Invalid environment variables: ${error.errors.map(e => e.path.join('.')).join(', ')}`)
    }
    throw error
  }
}

// Validate on import in production
if (process.env.NODE_ENV === 'production') {
  getEnv()
}

