/**
 * Tests for the MarketCheck image provider adapter.
 *
 * All API calls are mocked — no live MarketCheck calls are made during tests.
 * MarketCheck is an optional provider due to geographic restrictions (US/Canada).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { MarketCheckProvider } from './marketcheck.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('MarketCheckProvider', () => {
  let provider: MarketCheckProvider

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    provider = new MarketCheckProvider()
  })

  it('has name "MarketCheck"', () => {
    expect(provider.name).toBe('MarketCheck')
  })

  it('isAvailable returns false without API key', () => {
    const originalKey = process.env.MARKETCHECK_API_KEY
    delete process.env.MARKETCHECK_API_KEY
    expect(provider.isAvailable()).toBe(false)
    if (originalKey) process.env.MARKETCHECK_API_KEY = originalKey
  })

  it('isAvailable returns true with API key', () => {
    const originalKey = process.env.MARKETCHECK_API_KEY
    process.env.MARKETCHECK_API_KEY = 'test-key-123'
    expect(provider.isAvailable()).toBe(true)
    if (!originalKey) delete process.env.MARKETCHECK_API_KEY
    else process.env.MARKETCHECK_API_KEY = originalKey
  })

  it('searchImages returns VehicleImageResult[] from mocked API', async () => {
    process.env.MARKETCHECK_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        total: 2,
        data: [
          {
            listing_id: 'listing_1',
            make: 'Lamborghini',
            model: 'Aventador',
            year: 2022,
            photo_url: 'https://images.marketcheck.com/lamborghini-aventador-1.jpg',
            photo_links: [
              'https://images.marketcheck.com/lamborghini-aventador-1.jpg',
              'https://images.marketcheck.com/lamborghini-aventador-2.jpg',
            ],
          },
          {
            listing_id: 'listing_2',
            make: 'Lamborghini',
            model: 'Aventador',
            year: 2022,
            photo_url: 'https://images.marketcheck.com/lamborghini-aventador-3.jpg',
            photo_links: ['https://images.marketcheck.com/lamborghini-aventador-3.jpg'],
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

    expect(results.length).toBeGreaterThan(0)
    expect(results[0].provider).toBe('MarketCheck')
    expect(results[0].isRender).toBe(false)
    expect(results[0].url).toBeDefined()
    expect(results[0].sourceUrl).toContain('marketcheck.com')

    delete process.env.MARKETCHECK_API_KEY
  })

  it('passes make, model, year to API request', async () => {
    process.env.MARKETCHECK_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ total: 0, data: [] }),
    })

    await provider.searchImages({
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    expect(fetchUrl).toContain('make=Ferrari')
    expect(fetchUrl).toContain('model=SF90')
    expect(fetchUrl).toContain('year=2024')
    expect(fetchUrl).toContain('api_key=test-key')

    delete process.env.MARKETCHECK_API_KEY
  })

  it('returns empty array when no data', async () => {
    process.env.MARKETCHECK_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ total: 0, data: [] }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
    })

    expect(results).toEqual([])

    delete process.env.MARKETCHECK_API_KEY
  })

  it('handles API errors gracefully', async () => {
    process.env.MARKETCHECK_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(results).toEqual([])

    delete process.env.MARKETCHECK_API_KEY
  })
})
