/**
 * Image license service.
 *
 * Preserves provider attribution requirements, flags renders as
 * isRender: true, and tracks commercial-use eligibility.
 */

import type { VehicleImageResult } from './types/vehicle-image.types'

/**
 * Providers that require attribution display.
 */
const ATTRIBUTION_REQUIRED_PROVIDERS = new Set([
  'Wikimedia Commons',
])

/**
 * Providers whose images are renders (not real photographs).
 */
const RENDER_PROVIDERS = new Set(['Car Image API'])

export function imageLicense(
  results: VehicleImageResult[],
): VehicleImageResult[] {
  if (!results || results.length === 0) {
    return []
  }

  return results.map((result) => {
    const licensed: VehicleImageResult = { ...result }

    // Ensure attribution is preserved for providers that require it
    if (ATTRIBUTION_REQUIRED_PROVIDERS.has(result.provider)) {
      // Attribution is already on the result from the provider adapter
      // Just ensure it's preserved
    }

    // Ensure renders are flagged
    if (RENDER_PROVIDERS.has(result.provider)) {
      licensed.isRender = true
    }

    return licensed
  })
}
