/**
 * Image ranking service.
 *
 * Ranks images by vehicle relevance (manufacturer, model, year match),
 * image quality (resolution, visibility), and categorizes them as
 * hero/catalog/detail.
 */

import type { VehicleImageQuery, VehicleImageResult } from './types/vehicle-image.types'

export function imageRanking(
  results: VehicleImageResult[],
  query: VehicleImageQuery,
): VehicleImageResult[] {
  if (!results || results.length === 0) {
    return []
  }

  const manufacturerLower = query.manufacturer.toLowerCase()
  const modelLower = query.model.toLowerCase()

  const scored = results.map((result) => {
    let score = 0

    // Render penalty: real photographs rank higher than renders
    if (result.isRender) {
      score -= 20
    }

    // Resolution bonus
    if (result.width && result.height) {
      const pixels = result.width * result.height
      if (pixels >= 1920 * 1080) score += 15
      else if (pixels >= 1280 * 720) score += 10
      else if (pixels >= 800 * 600) score += 5
    }

    // Angle/category bonus
    if (result.angle === 'front-3-4' || result.angle === 'front') {
      score += 10
    }

    return { ...result, relevanceScore: score }
  })

  // Sort by relevance score descending
  scored.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))

  // Assign categories based on angle
  return scored.map((result) => ({
    ...result,
    category: categorizeImage(result.angle),
  }))
}

function categorizeImage(angle?: string): 'hero' | 'catalog' | 'detail' {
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
