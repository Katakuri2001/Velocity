/**
 * Wikimedia Commons image provider adapter.
 *
 * Searches Wikimedia Commons for vehicle photographs using the MediaWiki API.
 * No API key required. Respects Wikimedia API usage policies.
 *
 * API: https://commons.wikimedia.org/w/api.php
 */

import type { VehicleImageProvider } from '../image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

const WIKIMEDIA_API_URL = 'https://commons.wikimedia.org/w/api.php'
const REQUEST_TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class WikimediaProvider implements VehicleImageProvider {
  readonly name = 'Wikimedia Commons'

  isAvailable(): boolean {
    return true
  }

  async searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]> {
    const searchQuery = this.buildSearchQuery(query)
    const url = this.buildApiUrl(searchQuery)

    let lastError: Error | null = null

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'VelocityShowroom/1.0 (https://velocity.showroom)',
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 429 && attempt < MAX_RETRIES) {
            await this.sleep(1000 * (attempt + 1))
            continue
          }
          throw new Error(`Wikimedia API error: ${response.status}`)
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

  private buildSearchQuery(query: VehicleImageQuery): string {
    const parts: string[] = [query.manufacturer, query.model]

    if (query.year) parts.push(String(query.year))
    if (query.trim) parts.push(query.trim)
    if (query.exteriorColor) parts.push(query.exteriorColor)
    if (query.category) parts.push(query.category)

    return parts.filter(Boolean).join(' ')
  }

  private buildApiUrl(searchQuery: string): string {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: searchQuery,
      gsrnamespace: '6', // File namespace
      gsrlimit: '20',
      prop: 'imageinfo',
      iiprop: 'url|size|extmetadata',
      iiurlwidth: '800',
      iiurlheight: '600',
      format: 'json',
    })

    return `${WIKIMEDIA_API_URL}?${params.toString()}`
  }

  private parseResponse(
    data: unknown,
    query: VehicleImageQuery,
  ): VehicleImageResult[] {
    const pages = (data as { query?: { pages?: Record<string, unknown> } })
      .query?.pages

    if (!pages || typeof pages !== 'object') {
      return []
    }

    const results: VehicleImageResult[] = []

    for (const page of Object.values(pages)) {
      const pageObj = page as {
        title?: string
        imageinfo?: Array<{
          url?: string
          thumburl?: string
          width?: number
          height?: number
          extmetadata?: Record<string, { value?: string }>
        }>
      }

      const imageInfo = pageObj.imageinfo?.[0]
      if (!imageInfo?.url) continue

      const license = imageInfo.extmetadata?.License?.value || ''
      const artist = imageInfo.extmetadata?.Artist?.value || ''

      results.push({
        url: imageInfo.url,
        thumbnailUrl: imageInfo.thumburl,
        width: imageInfo.width,
        height: imageInfo.height,
        provider: 'Wikimedia Commons',
        sourceUrl: imageInfo.url,
        license,
        attribution: artist,
        isRender: false,
        angle: query.angle,
        relevanceScore: this.calculateRelevance(pageObj.title || '', query),
        category: this.categorizeImage(pageObj.title || '', query),
      })
    }

    // Sort by relevance score descending
    results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))

    return results.slice(0, query.limit || 20)
  }

  private calculateRelevance(title: string, query: VehicleImageQuery): number {
    let score = 0
    const titleLower = title.toLowerCase()
    const manufacturerLower = query.manufacturer.toLowerCase()
    const modelLower = query.model.toLowerCase()

    if (titleLower.includes(manufacturerLower)) score += 30
    if (titleLower.includes(modelLower)) score += 30
    if (query.year && titleLower.includes(String(query.year))) score += 20
    if (query.trim && titleLower.includes(query.trim.toLowerCase())) score += 10
    if (query.exteriorColor && titleLower.includes(query.exteriorColor.toLowerCase())) score += 5

    return score
  }

  private categorizeImage(title: string, query: VehicleImageQuery): 'hero' | 'catalog' | 'detail' {
    const titleLower = title.toLowerCase()

    // Hero: wide shots, full vehicle, exterior
    if (
      titleLower.includes('front') ||
      titleLower.includes('three-quarter') ||
      titleLower.includes('side') ||
      titleLower.includes('exterior')
    ) {
      return 'catalog'
    }

    // Detail: close-ups, interior, engine, wheels
    if (
      titleLower.includes('interior') ||
      titleLower.includes('dashboard') ||
      titleLower.includes('engine') ||
      titleLower.includes('wheel') ||
      titleLower.includes('detail')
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
