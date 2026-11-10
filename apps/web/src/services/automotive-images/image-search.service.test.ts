/**
 * Tests for the image search orchestration service.
 *
 * Tests the full pipeline: cache check → provider search → validate →
 * dedup → rank → license → cache store → return.
 * All provider calls are mocked via dependency injection.
 */

import { describe, it, expect, vi } from 'vitest'
import { imageSearchService } from './image-search.service'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

describe('imageSearchService', () => {
  it('returns results from cache when available', async () => {
    const cached: VehicleImageResult[] = [
      {
        url: 'https://example.com/cached.jpg',
        provider: 'Cache',
        sourceUrl: 'https://example.com/cached.jpg',
        isRender: false,
      },
    ]

    const cache = {
      get: vi.fn().mockResolvedValueOnce(cached),
      put: vi.fn().mockResolvedValue(undefined),
      generateKey: vi.fn().mockReturnValue('cache-key'),
    }
    const registry = {
      searchAll: vi.fn(),
    }

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await imageSearchService(query, registry, cache)
    expect(results).toEqual(cached)
    expect(registry.searchAll).not.toHaveBeenCalled()
  })

  it('falls through to providers when cache misses', async () => {
    const cachedResults: VehicleImageResult[] = [
      {
        url: 'https://example.com/provider.jpg',
        provider: 'Wikimedia Commons',
        sourceUrl: 'https://example.com/provider.jpg',
        isRender: false,
        relevanceScore: 50,
      },
    ]

    const cache = {
      get: vi.fn().mockResolvedValueOnce(null),
      put: vi.fn().mockResolvedValue(undefined),
      generateKey: vi.fn().mockReturnValue('cache-key'),
    }
    const registry = {
      searchAll: vi.fn().mockResolvedValue(cachedResults),
    }

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await imageSearchService(query, registry, cache)
    expect(results.length).toBe(1)
    expect(results[0].provider).toBe('Wikimedia Commons')
    expect(cache.put).toHaveBeenCalled()
  })

  it('returns empty array when all providers fail', async () => {
    const cache = {
      get: vi.fn().mockResolvedValueOnce(null),
      put: vi.fn().mockResolvedValue(undefined),
      generateKey: vi.fn().mockReturnValue('cache-key'),
    }
    const registry = {
      searchAll: vi.fn().mockResolvedValue([]),
    }

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await imageSearchService(query, registry, cache)
    expect(results).toEqual([])
  })

  it('calls registry.searchAll with the correct query', async () => {
    const cache = {
      get: vi.fn().mockResolvedValueOnce(null),
      put: vi.fn().mockResolvedValue(undefined),
      generateKey: vi.fn().mockReturnValue('cache-key'),
    }
    const registry = {
      searchAll: vi.fn().mockResolvedValue([]),
    }

    const query: VehicleImageQuery = {
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
    }

    await imageSearchService(query, registry, cache)
    expect(registry.searchAll).toHaveBeenCalledWith(query)
  })
})
