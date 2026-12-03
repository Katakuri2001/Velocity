/**
 * Image deduplication service.
 *
 * Collapses duplicate image URLs from multiple providers into single
 * results, preserving the highest-ranked result per URL.
 */

import type { VehicleImageResult } from './types/vehicle-image.types'

export function imageDeduplication(
  results: VehicleImageResult[],
): VehicleImageResult[] {
  if (!results || results.length === 0) {
    return []
  }

  const byUrl = new Map<string, VehicleImageResult>()

  for (const result of results) {
    const existing = byUrl.get(result.url)
    if (!existing) {
      byUrl.set(result.url, result)
    } else if (
      (result.relevanceScore || 0) > (existing.relevanceScore || 0)
    ) {
      // Keep the higher-relevance result for this URL
      byUrl.set(result.url, result)
    }
    // If scores are equal, keep the first occurrence (existing)
  }

  return Array.from(byUrl.values())
}
