/**
 * Cloudflare R2 storage helper.
 *
 * Provides access to the configured R2 bucket (bound as `IMAGES` in
 * wrangler.toml, bucket name `velocity-images`). In local development (or
 * tests) where no R2 binding is configured, `getR2Bucket()` returns null and
 * callers should fall back to local filesystem storage.
 */

import { ImageCacheService } from '../services/automotive-images/image-cache.service'

export interface R2Bucket {
  get(key: string): Promise<{ json(): Promise<any> } | null>
  put(key: string, value: any, options?: any): Promise<void>
  delete(key: string): Promise<void>
  list(options?: any): Promise<{ keys: Array<{ key: string }> }>
}

/**
 * Get the configured R2 bucket from the Cloudflare Workers environment.
 *
 * Returns null when no R2 binding is available (local dev / tests) so
 * callers can fall back to local storage.
 */
export function getR2Bucket(): R2Bucket | null {
  const binding = (process.env as { IMAGES?: unknown }).IMAGES
  if (!binding || typeof binding !== 'object') {
    // Fall back to the default (no-op) cache bucket in dev.
    return null
  }

  // The bucket object from the Cloudflare Workers runtime provides
  // get/put/delete/list. We type it as R2Bucket for consistency with the
  // ImageCacheService dependency-injection pattern.
  return binding as unknown as R2Bucket
}

/**
 * Convenience accessor for the image cache service bucket.
 * Returns an ImageCacheService wired to the R2 bucket when available.
 */
export function getImageCacheService(): ImageCacheService | null {
  const bucket = getR2Bucket()
  if (!bucket) return null
  const service = new ImageCacheService(bucket)
  return service
}
