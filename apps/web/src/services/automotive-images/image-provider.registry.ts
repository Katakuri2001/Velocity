/**
 * Provider registry for the automotive image engine.
 *
 * Registers provider adapters and aggregates search results across all
 * available providers. Uses Promise.allSettled so that one provider
 * failing never crashes the entire search.
 */

import type { VehicleImageProvider } from './image-provider.interface'
import type { VehicleImageQuery, VehicleImageResult } from './types/vehicle-image.types'

export class ProviderRegistry {
  private providers: VehicleImageProvider[] = []

  /** Register a provider adapter */
  register(provider: VehicleImageProvider): void {
    this.providers.push(provider)
  }

  /** Returns only providers that are available (e.g. have API keys) */
  getAvailableProviders(): VehicleImageProvider[] {
    return this.providers.filter((p) => p.isAvailable())
  }

  /**
   * Search all available providers and aggregate results.
   * Uses Promise.allSettled so individual provider failures don't crash
   * the entire search.
   */
  async searchAll(query: VehicleImageQuery): Promise<VehicleImageResult[]> {
    const available = this.getAvailableProviders()

    if (available.length === 0) {
      return []
    }

    const settled = await Promise.allSettled(
      available.map((provider) => provider.searchImages(query)),
    )

    const results: VehicleImageResult[] = []

    for (const result of settled) {
      if (result.status === 'fulfilled') {
        results.push(...result.value)
      }
      // Rejected results are silently ignored — one provider failing
      // never crashes the entire search
    }

    return results
  }
}
