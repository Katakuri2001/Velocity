/**
 * Car Image API provider adapter (optional, render fallback).
 *
 * Retrieves standardized vehicle renders from Car Image API by make, model,
 * and year. IMPORTANT: These are standardized renders, NOT real photographs.
 * All results are flagged isRender: true and must never be presented as
 * genuine vehicle photographs.
 *
 * API: https://carimage.dev/api/v1/images/car
 * Auth: Authorization: Bearer <api_key> (key starts with cimg_)
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const CARIMAGE_API_URL = 'https://carimage.dev/api/v1/images/car'
const REQUEST_TIMEOUT_MS = 15000 // Renders can take longer (first render up to 20s)
const MAX_RETRIES = 2

export class CarImageProvider implements VehicleImageProvider {
  readonly name = 'Car Image API'

  isAvailable(): boolean {
    return Boolean(process.env.CARIMAGE_API_KEY)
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
            Authorization: `Bearer ${process.env.CARIMAGE_API_KEY}`,
            Accept: 'image/*',
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 429 && attempt < MAX_RETRIES) {
            await this.sleep(1000 * (attempt + 1))
            continue
          }
          throw new Error(`Car Image API error: ${response.status}`)
        }

        const arrayBuffer = await response.arrayBuffer()
        const contentType = response.headers.get('content-type') || 'image/png'

        // Convert image bytes to base64 data URL for secure browser use
        // API key never reaches the browser
        const bytes = Array.from(new Uint8Array(arrayBuffer))
        const base64 = btoa(bytes.map((b) => String.fromCharCode(b)).join(''))
        const dataUrl = `data:${contentType};base64,${base64}`

        return [
          {
            url: dataUrl,
            provider: 'Car Image API',
            sourceUrl: url,
            width: undefined,
            height: undefined,
            isRender: true, // CRITICAL: These are renders, not real photographs
            angle: query.angle,
            relevanceScore: this.calculateRelevance(query),
            category: this.categorizeImage(query.angle),
          },
        ]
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
      make: query.manufacturer,
      model: query.model,
      ...(query.year ? { year: String(query.year) } : {}),
      ...(query.angle ? { view: query.angle } : {}),
      ...(query.exteriorColor ? { color: query.exteriorColor } : {}),
      format: 'auto',
    })

    return `${CARIMAGE_API_URL}?${params.toString()}`
  }

  private calculateRelevance(query: VehicleImageQuery): number {
    let score = 30 // Lower base score for renders (not real photos)

    if (query.year) score += 10
    if (query.trim) score += 5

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
