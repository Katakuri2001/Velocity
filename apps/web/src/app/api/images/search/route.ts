/**
 * POST /api/images/search
 *
 * Server-side endpoint for searching vehicle images across all providers.
 * API keys never reach the browser — all provider calls happen server-side.
 *
 * Request body: VehicleImageQuery
 * Response: VehicleImageResult[] (ranked, deduplicated, licensed)
 */

import { NextResponse } from 'next/server'
import { imageSearchService } from '../../../../services/automotive-images/image-search.service'
import type { VehicleImageQuery } from '../../../../services/automotive-images/types/vehicle-image.types'

// Rate limiting: simple in-memory store (production should use Redis/KV)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX = 30 // 30 requests per minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const record = rateLimitStore.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return true
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false
  }

  record.count++
  return true
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') || 'unknown'
}

export async function POST(request: Request): Promise<Response> {
  // Rate limiting
  const ip = getClientIp(request)
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please try again later.' },
      { status: 429 },
    )
  }

  // Parse request body
  let body: VehicleImageQuery
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 },
    )
  }

  // Validate required fields
  if (!body.manufacturer || !body.model) {
    return NextResponse.json(
      { error: 'manufacturer and model are required' },
      { status: 400 },
    )
  }

  // Call search service (server-side — API keys never reach browser)
  try {
    const results = await imageSearchService(body)
    return NextResponse.json(results, {
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error('Image search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
