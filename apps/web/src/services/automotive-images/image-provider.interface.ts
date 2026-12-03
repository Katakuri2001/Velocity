/**
 * Vehicle image provider interface.
 *
 * All automotive image providers (CarsXE, Wikimedia Commons, MarketCheck,
 * Auto.dev, Car Image API) implement this interface. The interface is
 * designed so that one provider failing never crashes the entire search.
 *
 * Requirements for every adapter:
 * - Request timeout: 8 seconds maximum per provider call
 * - Retry policy: 2 retries with exponential backoff on transient errors
 * - Rate-limit handling: HTTP 429 triggers backoff and retry
 * - Response validation: shape-check every result before returning
 * - Type safety: no `any` in provider output
 */

import type { VehicleImageQuery, VehicleImageResult } from './types/vehicle-image.types'

export interface VehicleImageProvider {
  /** Human-readable provider name (e.g. 'Wikimedia Commons', 'CarsXE') */
  name: string

  /** Returns true if this provider can be used (API key present, etc.) */
  isAvailable(): boolean

  /**
   * Search for vehicle photographs matching the query.
   *
   * @throws ProviderError if the provider cannot complete the request.
   *   The caller (registry) catches this and continues with other providers.
   */
  searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]>
}
