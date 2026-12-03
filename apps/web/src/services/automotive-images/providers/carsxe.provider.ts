/**
 * CarsXE image provider adapter.
 *
 * Searches CarsXE for vehicle photographs by make, model, year, and optional
 * filters (trim, color, angle, photo type, size, license).
 *
 * API: https://api.carsxe.com/images
 * Auth: API key via `key` query parameter
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const CARSXE_API_URL = 'https://api.carsxe.com/images'
const REQUEST_TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class CarsXEProvider implements VehicleImageProvider {
  readonly name = 'CarsXE'

  isAvailable(): boolean {
    return Boolean(process.env.CARSXE_API_KEY)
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
          throw new Error(`CarsXE API error: ${response.status}`)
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
      key: process.env.CARSXE_API_KEY!,
      make: query.manufacturer,
      model: query.model,
      ...(query.year ? { year: String(query.year) } : {}),
      ...(query.trim ? { trim: query.trim } : {}),
      ...(query.exteriorColor ? { color: query.exteriorColor } : {}),
      ...(query.angle ? { angle: query.angle } : {}),
      ...(query.limit ? { size: 'All' } : {}),
    })

    return `${CARSXE_API_URL}?${params.toString()}`
  }

  private parseResponse(
    data: unknown,
    query: VehicleImageQuery,
  ): VehicleImageResult[] {
    const response = data as {
      success?: boolean
      query?: Record<string, unknown>
      images?: Array<{
        mime?: string
        link?: string
        contextLink?: string
        width?: number
        height?: number
        size?: number
      }>
    }

    if (!response.success || !response.images) {
      return []
    }

    const results: VehicleImageResult[] = []

    for (const image of response.images) {
      if (!image.link) continue

      results.push({
        url: image.link,
        provider: 'CarsXE',
        sourceUrl: image.contextLink || image.link,
        width: image.width,
        height: image.height,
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
    let score = 50 // Base score for CarsXE (real dealership photos)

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
