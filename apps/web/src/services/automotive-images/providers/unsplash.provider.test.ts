/**
 * Tests for the Unsplash image provider adapter.
 *
 * All API calls are mocked — no live Unsplash calls are made during tests.
 * Unsplash is an optional provider requiring an access key.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { UnsplashProvider } from './unsplash.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('UnsplashProvider', () => {
  let provider: UnsplashProvider

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    provider = new UnsplashProvider()
  })

  it('has name "Unsplash"', () => {
    expect(provider.name).toBe('Unsplash')
  })

  it('isAvailable returns false without API key', () => {
    const originalKey = process.env.UNSPLASH_ACCESS_KEY
    delete process.env.UNSPLASH_ACCESS_KEY
    expect(provider.isAvailable()).toBe(false)
    if (originalKey) process.env.UNSPLASH_ACCESS_KEY = originalKey
  })

  it('isAvailable returns true with API key', () => {
    const originalKey = process.env.UNSPLASH_ACCESS_KEY
    process.env.UNSPLASH_ACCESS_KEY = 'test-access-key-123'
    expect(provider.isAvailable()).toBe(true)
    if (!originalKey) delete process.env.UNSPLASH_ACCESS_KEY
    else process.env.UNSPLASH_ACCESS_KEY = originalKey
  })

  it('searchImages returns VehicleImageResult[] with photographer attribution', async () => {
    process.env.UNSPLASH_ACCESS_KEY = 'test-access-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        total: 2,
        results: [
          {
            id: 'photo_1',
            urls: {
              regular: 'https://images.unsplash.com/photo-1-lamborghini',
              small: 'https://images.unsplash.com/photo-1-lamborghini-small',
            },
            alt_description: 'Yellow Lamborghini Aventador',
            user: { name: 'John Photographer' },
            width: 1920,
            height: 1080,
          },
          {
            id: 'photo_2',
            urls: {
              regular: 'https://images.unsplash.com/photo-2-lamborghini',
              small: 'https://images.unsplash.com/photo-2-lamborghini-small',
            },
            alt_description: 'White Lamborghini Aventador',
            user: { name: 'Jane Photographer' },
            width: 1200,
            height: 800,
          },
        ],
      }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      year: 2022,
      limit: 10,
    })

    expect(results.length).toBe(2)
    expect(results[0].provider).toBe('Unsplash')
    expect(results[0].isRender).toBe(false)
    expect(results[0].url).toBe('https://images.unsplash.com/photo-1-lamborghini')
    expect(results[0].thumbnailUrl).toBe('https://images.unsplash.com/photo-1-lamborghini-small')
    expect(results[0].attribution).toBe('John Photographer')
    expect(results[0].width).toBe(1920)
    expect(results[0].height).toBe(1080)

    delete process.env.UNSPLASH_ACCESS_KEY
  })

  it('passes query to API request', async () => {
    process.env.UNSPLASH_ACCESS_KEY = 'test-access-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ total: 0, results: [] }),
    })

    await provider.searchImages({
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    const fetchOptions = mockFetch.mock.calls[0][1] as RequestInit
    expect(fetchUrl).toContain('query=Ferrari+SF90+2024')
    expect(fetchOptions.headers).toMatchObject({
      Authorization: 'Client-ID test-access-key',
    })

    delete process.env.UNSPLASH_ACCESS_KEY
  })

  it('returns empty array when no results', async () => {
    process.env.UNSPLASH_ACCESS_KEY = 'test-access-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ total: 0, results: [] }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
    })

    expect(results).toEqual([])

    delete process.env.UNSPLASH_ACCESS_KEY
  })

  it('handles API errors gracefully', async () => {
    process.env.UNSPLASH_ACCESS_KEY = 'test-access-key'

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(results).toEqual([])

    delete process.env.UNSPLASH_ACCESS_KEY
  })
})
