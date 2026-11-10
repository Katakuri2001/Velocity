/**
 * Tests for the image cache service.
 *
 * Tests deterministic cache key generation, cache hit/miss behavior,
 * TTL expiration, and R2 put/get/delete operations (mocked).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ImageCacheService } from './image-cache.service'
import type { VehicleImageResult } from '../types/vehicle-image.types'

// Mock R2 bucket
const mockR2Bucket = {
  get: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  list: vi.fn(),
}

beforeEach(() => {
  mockR2Bucket.get.mockReset()
  mockR2Bucket.put.mockReset()
  mockR2Bucket.delete.mockReset()
  mockR2Bucket.list.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ImageCacheService', () => {
  let cache: ImageCacheService

  beforeEach(() => {
    cache = new ImageCacheService(mockR2Bucket as any)
  })

  it('generates deterministic cache keys from query params', () => {
    const query1 = { manufacturer: 'Lamborghini', model: 'Aventador', year: 2022 }
    const query2 = { manufacturer: 'Lamborghini', model: 'Aventador', year: 2022 }
    const query3 = { manufacturer: 'Ferrari', model: 'SF90', year: 2024 }

    const key1 = cache.generateKey('Wikimedia Commons', query1)
    const key2 = cache.generateKey('Wikimedia Commons', query2)
    const key3 = cache.generateKey('Wikimedia Commons', query3)
    const key4 = cache.generateKey('CarsXE', query1)

    expect(key1).toBe(key2) // Same provider + same query = same key
    expect(key1).not.toBe(key3) // Different query = different key
    expect(key1).not.toBe(key4) // Different provider = different key
  })

  it('cache miss returns null when R2 has no data', async () => {
    mockR2Bucket.get.mockResolvedValueOnce(null)

    const result = await cache.get('test-key')
    expect(result).toBeNull()
  })

  it('cache hit returns stored data', async () => {
    const cachedData: VehicleImageResult[] = [
      {
        url: 'https://example.com/img.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/img.jpg',
        isRender: false,
      },
    ]

    mockR2Bucket.get.mockResolvedValueOnce({
      json: async () => ({ data: cachedData, expiresAt: Date.now() + 86400000 }),
    } as any)

    const result = await cache.get('test-key')
    expect(result).toEqual(cachedData)
  })

  it('cache miss returns null when TTL expired', async () => {
    mockR2Bucket.get.mockResolvedValueOnce({
      json: async () => ({ data: [], expiresAt: Date.now() - 1000 }),
    } as any)

    const result = await cache.get('test-key')
    expect(result).toBeNull()
  })

  it('put stores data in R2', async () => {
    const data: VehicleImageResult[] = [
      {
        url: 'https://example.com/img.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/img.jpg',
        isRender: false,
      },
    ]

    await cache.put('test-key', data, { provider: 'Test' })

    expect(mockR2Bucket.put).toHaveBeenCalledWith(
      'test-key',
      expect.any(String),
      expect.objectContaining({ contentType: 'application/json' }),
    )
  })

  it('delete removes data from R2', async () => {
    await cache.delete('test-key')
    expect(mockR2Bucket.delete).toHaveBeenCalledWith('test-key')
  })
})
