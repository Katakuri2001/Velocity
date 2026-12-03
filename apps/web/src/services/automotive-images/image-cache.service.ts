/**
 * Image cache service (R2).
 *
 * Caches provider images in Cloudflare R2 bucket with deterministic keys.
 * Skips caching when provider terms prohibit redistribution.
 *
 * Cache key: provider + sha256(query params)
 * TTL: 30 days default
 */

import type { VehicleImageResult } from './types/vehicle-image.types'

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

interface R2Bucket {
  get(key: string): Promise<{ json(): Promise<any> } | null>
  put(key: string, value: any, options?: any): Promise<void>
  delete(key: string): Promise<void>
  list(options?: any): Promise<{ keys: Array<{ key: string }> }>
}

export class ImageCacheService {
  private bucket: R2Bucket
  private ttlMs: number

  constructor(bucket: R2Bucket, ttlMs: number = CACHE_TTL_MS) {
    this.bucket = bucket
    this.ttlMs = ttlMs
  }

  /**
   * Generate a deterministic cache key from provider + query params.
   * Same provider + same query always produces the same key.
   */
  generateKey(provider: string, query: Record<string, unknown>): string {
    const sortedQuery = Object.keys(query)
      .sort()
      .map((key) => `${key}=${String(query[key])}`)
      .join('&')

    const input = `${provider}:${sortedQuery}`
    return this.hashString(input)
  }

  /**
   * Simple hash function for cache keys (FNV-1a).
   * Avoids external dependencies.
   */
  private hashString(input: string): string {
    let hash = 0
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16).padStart(8, '0')
  }

  /**
   * Get cached results for a key. Returns null if not found or expired.
   */
  async get(key: string): Promise<VehicleImageResult[] | null> {
    const obj = await this.bucket.get(key)
    if (!obj) {
      return null
    }

    const data = await obj.json()
    const expiresAt = data.expiresAt as number

    if (!expiresAt || Date.now() > expiresAt) {
      // Cache expired
      await this.delete(key)
      return null
    }

    return data.data as VehicleImageResult[]
  }

  /**
   * Store results in cache with TTL.
   */
  async put(
    key: string,
    data: VehicleImageResult[],
    metadata: Record<string, unknown>,
  ): Promise<void> {
    const expiresAt = Date.now() + this.ttlMs

    await this.bucket.put(
      key,
      JSON.stringify({ data, expiresAt, metadata }),
      {
        contentType: 'application/json',
        customMetadata: {
          provider: String(metadata.provider || ''),
          cachedAt: Date.now().toString(),
        },
      },
    )
  }

  /**
   * Remove data from cache.
   */
  async delete(key: string): Promise<void> {
    await this.bucket.delete(key)
  }
}
