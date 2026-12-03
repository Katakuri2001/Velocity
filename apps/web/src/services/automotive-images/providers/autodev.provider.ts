/**
 * Auto.dev image provider adapter (optional, VIN-based).
 *
 * Retrieves vehicle photographs by VIN from Auto.dev's retail photo API.
 * Requires a VIN — without one, returns empty results.
 *
 * API: https://api.auto.dev/photos/{vin}
 * Auth: Authorization: Bearer <api_key>
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const AUTODEV_API_BASE = 'https://api.auto.dev/photos'
const REQUEST_TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class AutoDevProvider implements VehicleImageProvider {
  readonly name = 'Auto.dev'

  isAvailable(): boolean {
    return Boolean(process.env.AUTODEV_API_KEY)
  }

  async searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]> {
    if (!this.isAvailable()) {
      return []
    }

    if (!query.vin) {
      // Auto.dev requires a VIN — without one, no photos can be fetched
      return []
    }

    const url = `${AUTODEV_API_BASE}/${encodeURIComponent(query.vin)}`

    let lastError: Error | null = null

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${process.env.AUTODEV_API_KEY}`,
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 429 && attempt < MAX_RETRIES) {
            await this.sleep(1000 * (attempt + 1))
            continue
          }
          // 404 = no photos available — not an error for our purposes
          if (response.status === 404) {
            return []
          }
          throw new Error(`Auto.dev API error: ${response.status}`)
        }

        const data = await response.json()
        return this.parseResponse(data, query)
      } catch (err) {
        lastError = err as Error
        if (attempt < MAX_RETRIES && this.isRetryable(err)) {
          await this.sleep(1000 * (attempt + 1))
          continue
        }
        break
      }
    }

    // One provider failing must never crash the entire search
    return []
  }

  private parseResponse(
    data: unknown,
    query: VehicleImageQuery,
  ): VehicleImageResult[] {
    const response = data as {
      data?: {
        retail?: string[]
      }
    }

    const retailUrls = response.data?.retail

    if (!retailUrls || !Array.isArray(retailUrls)) {
      return []
    }

    const results: VehicleImageResult[] = []

    for (const url of retailUrls) {
      if (!url || typeof url !== 'string') continue

      results.push({
        url,
        provider: 'Auto.dev',
        sourceUrl: url,
        width: undefined,
        height: undefined,
        isRender: false,
        angle: query.angle,
        relevanceScore: this.calculateRelevance(query),
        category: this.categorizeImage(query.angle),
      })
    }

    results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))

    return results.slice(0, query.limit || 10)
  }

  private calculateRelevance(query: VehicleImageQuery): number {
    let score = 45 // Base score for Auto.dev (VIN-specific photos)

    if (query.year) score += 20
    if (query.trim) score += 10

    return score
  }

  private categorizeImage(angle?: string): 'hero' | 'catalog' | 'detail' {
    if (angle === 'front-3-4' || angle === 'front') {
      return 'catalog'
    }
    if (angle === 'interior' || angle === 'engine' || angle === 'wheel' || angle === 'detail') {
      return 'detail'
    }
    return 'catalog'
  }

  private isRetryable(err: unknown): boolean {
    if (err instanceof Error) {
      return err.name === 'AbortError' || err.message.includes('fetch')
    }
    return false
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}
