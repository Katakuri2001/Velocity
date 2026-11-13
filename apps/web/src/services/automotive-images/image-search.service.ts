/**
 * Image search orchestration service.
 *
 * Full pipeline: cache check → provider search → validate → dedup →
 * rank → license → cache store → return.
 *
 * Implements query expansion (primary → secondary → tertiary) when
 * initial results are insufficient.
 *
 * Dependencies (registry, cache) can be injected for testing.
 * When not provided, singleton instances are used.
 */

import { ProviderRegistry } from './image-provider.registry'
import { ImageCacheService } from './image-cache.service'
import { imageDeduplication } from './image-deduplication.service'
import { imageValidation } from './image-validation.service'
import { imageRanking } from './image-ranking.service'
import { imageLicense } from './image-license.service'
import type { VehicleImageQuery, VehicleImageResult } from './types/vehicle-image.types'
import { UnsplashProvider } from './providers/unsplash.provider'

// Singleton instances (used when dependencies are not injected)
const defaultRegistry = new ProviderRegistry()
let defaultCache: ImageCacheService | null = null

// Register available providers (key presence checked lazily in isAvailable())
defaultRegistry.register(new UnsplashProvider())

/**
 * Register a provider adapter with the search service.
 * Call this during app initialization to add providers.
 */
export function registerProvider(
  provider: Parameters<typeof defaultRegistry.register>[0],
): void {
  defaultRegistry.register(provider)
}

/**
 * Set the R2 bucket for caching (Cloudflare Workers environment).
 */
export function setCacheBucket(bucket: any): void {
  defaultCache = new ImageCacheService(bucket)
}

/**
 * Internal helper to get the cache instance (creates a default one if needed).
 */
function getCache(): ImageCacheService {
  if (!defaultCache) {
    defaultCache = new ImageCacheService({
      get: async () => null,
      put: async () => undefined,
      delete: async () => undefined,
    } as any)
  }
  return defaultCache
}

/**
 * Search for vehicle images across all providers.
 *
 * Pipeline:
 * 1. Check cache (deterministic key from provider + query)
 * 2. Search all providers (fault-tolerant via Promise.allSettled)
 * 3. Validate results (remove invalid URLs, missing fields)
 * 4. Deduplicate (collapse duplicate URLs)
 * 5. Rank (score by relevance, assign category)
 * 6. License (preserve attribution, flag renders)
 * 7. Cache store (store in R2)
 * 8. Return results
 *
 * Query expansion: if primary query returns insufficient results,
 * retry with broader queries.
 *
 * @param query - Search parameters
 * @param reg - Optional provider registry (for testing)
 * @param c - Optional cache service (for testing)
 */
export async function imageSearchService(
  query: VehicleImageQuery,
  reg?: { searchAll: (q: VehicleImageQuery) => Promise<VehicleImageResult[]> },
  c?: {
    get: (key: string) => Promise<VehicleImageResult[] | null>
    put: (
      key: string,
      data: VehicleImageResult[],
      metadata: Record<string, unknown>,
    ) => Promise<void>
    generateKey: (provider: string, query: Record<string, unknown>) => string
  },
): Promise<VehicleImageResult[]> {
  const registry = reg || defaultRegistry
  const cache = c || getCache()

  // Build cache key from query
  const cacheKey = cache.generateKey(
    'all-providers',
    query as unknown as Record<string, unknown>,
  )

  // Step 1: Check cache
  const cached = await cache.get(cacheKey)
  if (cached) {
    return cached
  }

  // Step 2: Search all providers (fault-tolerant)
  let results = await registry.searchAll(query)

  // Query expansion: if primary query returns insufficient results,
  // try broader queries
  if (results.length < 3) {
    const secondaryResults = await registry.searchAll({
      manufacturer: query.manufacturer,
      model: query.model,
    })
    results = [...results, ...secondaryResults]
  }

  if (results.length < 3) {
    const tertiaryResults = await registry.searchAll({
      manufacturer: query.manufacturer,
      model: query.model,
    })
    results = [...results, ...tertiaryResults]
  }

  // Step 3: Validate results
  results = imageValidation(results)

  // Step 4: Deduplicate
  results = imageDeduplication(results)

  // Step 5: Rank
  results = imageRanking(results, query)

  // Step 6: License
  results = imageLicense(results)

  // Step 7: Cache store
  await cache.put(cacheKey, results, { provider: 'all-providers', query })

  // Step 8: Return
  return results
}
