/**
 * Tests for the Auto.dev image provider adapter.
 *
 * All API calls are mocked — no live Auto.dev calls are made during tests.
 * Auto.dev is an optional provider requiring VIN-based lookup.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { AutoDevProvider } from './autodev.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AutoDevProvider', () => {
  let provider: AutoDevProvider

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    provider = new AutoDevProvider()
  })

  it('has name "Auto.dev"', () => {
    expect(provider.name).toBe('Auto.dev')
  })

  it('isAvailable returns false without API key', () => {
    const originalKey = process.env.AUTODEV_API_KEY
    delete process.env.AUTODEV_API_KEY
    expect(provider.isAvailable()).toBe(false)
    if (originalKey) process.env.AUTODEV_API_KEY = originalKey
  })

  it('isAvailable returns true with API key', () => {
    const originalKey = process.env.AUTODEV_API_KEY
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'
    expect(provider.isAvailable()).toBe(true)
    if (!originalKey) delete process.env.AUTODEV_API_KEY
    else process.env.AUTODEV_API_KEY = originalKey
  })

  it('searchImages returns VehicleImageResult[] from mocked API', async () => {
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          retail: [
            'https://api.auto.dev/photos/retail/ZHWUC1ZD7DLA01536-1.jpg',
            'https://api.auto.dev/photos/retail/ZHWUC1ZD7DLA01536-2.jpg',
          ],
        },
      }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      year: 2022,
      vin: 'ZHWUC1ZD7DLA01536',
    })

    expect(results.length).toBe(2)
    expect(results[0].provider).toBe('Auto.dev')
    expect(results[0].isRender).toBe(false)
    expect(results[0].url).toBe('https://api.auto.dev/photos/retail/ZHWUC1ZD7DLA01536-1.jpg')
    expect(results[0].angle).toBeUndefined()

    delete process.env.AUTODEV_API_KEY
  })

  it('returns empty array when no VIN provided', async () => {
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(results).toEqual([])

    delete process.env.AUTODEV_API_KEY
  })

  it('passes VIN to API request with Bearer auth', async () => {
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { retail: [] } }),
    })

    await provider.searchImages({
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
      vin: '1FTFW3LDXRFB40317',
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    const fetchOptions = mockFetch.mock.calls[0][1] as RequestInit

    expect(fetchUrl).toContain('/photos/1FTFW3LDXRFB40317')
    expect(fetchOptions.headers).toMatchObject({
      Authorization: 'Bearer sk_ad_test_key',
    })

    delete process.env.AUTODEV_API_KEY
  })

  it('returns empty array when no photos available', async () => {
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { retail: [] } }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
      vin: '12345678901234567',
    })

    expect(results).toEqual([])

    delete process.env.AUTODEV_API_KEY
  })

  it('handles API errors gracefully', async () => {
    process.env.AUTODEV_API_KEY = 'sk_ad_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      vin: 'ZHWUC1ZD7DLA01536',
    })

    expect(results).toEqual([])

    delete process.env.AUTODEV_API_KEY
  })
})
