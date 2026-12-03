/**
 * Unsplash image provider adapter (optional).
 *
 * Searches Unsplash for high-quality vehicle photographs by make, model,
 * and year. Unsplash provides real photographs (not renders) with
 * photographer attribution required.
 *
 * API: https://api.unsplash.com/search/photos
 * Auth: Authorization: Client-ID <access_key>
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const UNSPLASH_API_URL = 'https://api.unsplash.com/search/photos'
const REQUEST_TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class UnsplashProvider implements VehicleImageProvider {
  readonly name = 'Unsplash'

  isAvailable(): boolean {
    return Boolean(process.env.UNSPLASH_ACCESS_KEY)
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
          headers: {
            Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
            Accept: 'application/json',
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 429 && attempt < MAX_RETRIES) {
            await this.sleep(1000 * (attempt + 1))
            continue
          }
          throw new Error(`Unsplash API error: ${response.status}`)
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
    const searchQuery = [query.manufacturer, query.model]
      .concat(query.year ? [String(query.year)] : [])
      .concat(query.trim ? [query.trim] : [])
      .concat(query.exteriorColor ? [query.exteriorColor] : [])
      .filter(Boolean)
      .join(' ')

    const params = new URLSearchParams({
      query: searchQuery,
      per_page: String(query.limit ?? 10),
      orientation: 'landscape',
      content_filter: 'low',
    })

    return `${UNSPLASH_API_URL}?${params.toString()}`
  }

  private parseResponse(
    data: unknown,
    query: VehicleImageQuery,
  ): VehicleImageResult[] {
    const response = data as {
      total?: number
      results?: Array<{
        id: string
        urls: {
          regular: string
          small: string
        }
        alt_description?: string
        user: {
          name: string
        }
        width?: number
        height?: number
      }>
    }

    if (!response.results) {
      return []
    }

    const results: VehicleImageResult[] = []

    for (const photo of response.results) {
      if (!photo.urls?.regular) continue

      results.push({
        url: photo.urls.regular,
        thumbnailUrl: photo.urls.small,
        provider: 'Unsplash',
        sourceUrl: `https://unsplash.com/photos/${photo.id}`,
        width: photo.width,
        height: photo.height,
        isRender: false,
        angle: query.angle,
        relevanceScore: this.calculateRelevance(query),
        category: this.categorizeImage(query.angle),
        attribution: photo.user?.name,
      })
    }

    results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))

    return results.slice(0, query.limit ?? 10)
  }

  private calculateRelevance(query: VehicleImageQuery): number {
    let score = 45 // Base score for Unsplash (high-quality real photos)

    if (query.year) score += 15
    if (query.trim) score += 10
    if (query.exteriorColor) score += 5

    return score
  }

  private categorizeImage(angle?: string): 'hero' | 'catalog' | 'detail' {
    if (angle === 'front-3-4' || angle === 'front') {
      return 'catalog'
    }
    if (
      angle === 'interior' ||
      angle === 'engine' ||
      angle === 'wheel' ||
      angle === 'detail'
    ) {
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
