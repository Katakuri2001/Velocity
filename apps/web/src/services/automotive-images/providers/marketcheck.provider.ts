/**
 * MarketCheck image provider adapter (optional).
 *
 * Searches MarketCheck's active vehicle inventory for dealership photographs
 * by make, model, and year. Results include dealer listing photo URLs.
 *
 * Geographic coverage: US and Canada primarily — coverage may be restricted
 * outside these regions, which is why this provider is optional.
 *
 * API: https://api.marketcheck.com/v2/search/car/active
 * Auth: API key via `api_key` query parameter
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const MARKETCHECK_API_URL = 'https://api.marketcheck.com/v2/search/car/active'
const REQUEST_TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class MarketCheckProvider implements VehicleImageProvider {
  readonly name = 'MarketCheck'

  isAvailable(): boolean {
    return Boolean(process.env.MARKETCHECK_API_KEY)
  }

  async searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]> {
    if (!this.isAvailable()) {
      return []
    }

    const url = this.buildApiUrl(query)

    let lastError: Error | null = null

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

        const response = await fetch(url, {
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 429 && attempt < MAX_RETRIES) {
            await this.sleep(1000 * (attempt + 1))
            continue
          }
          throw new Error(`MarketCheck API error: ${response.status}`)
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

  private buildApiUrl(query: VehicleImageQuery): string {
    const params = new URLSearchParams({
      api_key: process.env.MARKETCHECK_API_KEY!,
      make: query.manufacturer,
      model: query.model,
      ...(query.year ? { year: String(query.year) } : {}),
      ...(query.trim ? { trim: query.trim } : {}),
      rows: '10',
    })

    return `${MARKETCHECK_API_URL}?${params.toString()}`
  }

  private parseResponse(
    data: unknown,
    query: VehicleImageQuery,
  ): VehicleImageResult[] {
    const response = data as {
      total?: number
      data?: Array<{
        listing_id?: string
        make?: string
        model?: string
        year?: number
        photo_url?: string
        photo_links?: string[]
      }>
    }

    if (!response.data) {
      return []
    }

    const results: VehicleImageResult[] = []

    for (const listing of response.data) {
      // Use photo_links if available, otherwise fall back to photo_url
      const imageUrls = listing.photo_links?.length
        ? listing.photo_links
        : listing.photo_url
          ? [listing.photo_url]
          : []

      for (const url of imageUrls) {
        if (!url) continue

        results.push({
          url,
          provider: 'MarketCheck',
          sourceUrl: `https://marketcheck.com/listing/${listing.listing_id || 'unknown'}`,
          width: undefined,
          height: undefined,
          isRender: false,
          angle: query.angle,
          relevanceScore: this.calculateRelevance(query),
          category: this.categorizeImage(query.angle),
        })
      }
    }

    results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))

    return results.slice(0, query.limit || 10)
  }

  private calculateRelevance(query: VehicleImageQuery): number {
    let score = 40 // Base score for MarketCheck (dealer inventory photos)

    if (query.year) score += 20
    if (query.trim) score += 10
    if (query.exteriorColor) score += 5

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
