/**
 * Image validation service.
 *
 * Filters out invalid image results: missing required fields (url, provider),
 * invalid URLs, etc. Defaults isRender to false when undefined.
 */

import type { VehicleImageResult } from './types/vehicle-image.types'

const URL_PATTERN = /^https?:\/\/.+/i

export function imageValidation(
  results: VehicleImageResult[],
): VehicleImageResult[] {
  if (!results || results.length === 0) {
    return []
  }

  return results
    .filter((result) => {
      // url is required and must be a valid HTTP(S) URL
      if (!result.url || !URL_PATTERN.test(result.url)) {
        return false
      }

      // provider is required
      if (!result.provider || result.provider.trim() === '') {
        return false
      }

      return true
    })
    .map((result) => ({
      ...result,
      isRender: result.isRender ?? false,
    }))
}
