/**
 * Provider-specific types used across the automotive image engine.
 */

import type { VehicleImageResult } from './vehicle-image.types'

export interface ProviderResult {
  results: VehicleImageResult[]
  provider: string
  success: boolean
  error?: string
}

export interface ProviderError {
  provider: string
  message: string
  retryable: boolean
}

export interface CacheEntry {
  key: string
  data: VehicleImageResult[]
  metadata: Record<string, unknown>
  expiresAt: number
}

export interface CachedImage {
  key: string
  url: string
  provider: string
  sourceUrl: string
  license?: string
  attribution?: string
  isRender: boolean
  width?: number
  height?: number
  format?: string
  cachedAt: number
  expiresAt: number
}
