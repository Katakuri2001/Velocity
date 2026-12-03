/**
 * GET /api/health
 *
 * Health check endpoint for uptime monitoring and deployment validation.
 * Returns the current status of the application and its dependencies.
 */

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(): Promise<Response> {
  const timestamp = new Date().toISOString()
  const checks: Record<string, { status: 'ok' | 'error'; latency?: number }> = {}

  // Database health check
  const dbStart = Date.now()
  try {
    await db.query('SELECT 1 as health_check')
    checks.database = {
      status: 'ok',
      latency: Date.now() - dbStart,
    }
  } catch {
    checks.database = {
      status: 'error',
      latency: Date.now() - dbStart,
    }
  }

  const allOk = Object.values(checks).every((c) => c.status === 'ok')

  return NextResponse.json(
    {
      status: allOk ? 'ok' : 'degraded',
      timestamp,
      checks,
    },
    { status: allOk ? 200 : 503 },
  )
}