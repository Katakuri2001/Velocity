/**
 * Tests for the CarsXE image provider adapter.
 *
 * All API calls are mocked — no live CarsXE calls are made during tests.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { CarsXEProvider } from './carsxe.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CarsXEProvider', () => {
  let provider: CarsXEProvider

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    provider = new CarsXEProvider()
  })

  it('has name "CarsXE"', () => {
    expect(provider.name).toBe('CarsXE')
  })

  it('isAvailable returns false without API key', () => {
    // Temporarily remove the key
    const originalKey = process.env.CARSXE_API_KEY
    delete process.env.CARSXE_API_KEY
    expect(provider.isAvailable()).toBe(false)
    if (originalKey) process.env.CARSXE_API_KEY = originalKey
  })

  it('isAvailable returns true with API key', () => {
    const originalKey = process.env.CARSXE_API_KEY
    process.env.CARSXE_API_KEY = 'test-key-123'
    expect(provider.isAvailable()).toBe(true)
    if (!originalKey) delete process.env.CARSXE_API_KEY
    else process.env.CARSXE_API_KEY = originalKey
  })

  it('searchImages returns VehicleImageResult[] from mocked API', async () => {
    process.env.CARSXE_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        query: { make: 'Lamborghini', model: 'Aventador', year: '2022' },
        images: [
          {
            mime: 'image/jpeg',
            link: 'https://images.carsxe.com/lamborghini-aventador-2022-1.jpg',
            contextLink: 'https://carsxe.com/vehicle/lamborghini-aventador',
            width: 1920,
            height: 1080,
            size: 245760,
          },
          {
            mime: 'image/jpeg',
            link: 'https://images.carsxe.com/lamborghini-aventador-2022-2.jpg',
            contextLink: 'https://carsxe.com/vehicle/lamborghini-aventador',
            width: 1200,
            height: 800,
            size: 153600,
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
    expect(results[0].provider).toBe('CarsXE')
    expect(results[0].isRender).toBe(false)
    expect(results[0].url).toBe('https://images.carsxe.com/lamborghini-aventador-2022-1.jpg')
    expect(results[0].width).toBe(1920)
    expect(results[0].height).toBe(1080)
    expect(results[0].sourceUrl).toBe('https://carsxe.com/vehicle/lamborghini-aventador')
    expect(results[0].angle).toBeUndefined()

    delete process.env.CARSXE_API_KEY
  })

  it('passes make, model, year to API request', async () => {
    process.env.CARSXE_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, query: {}, images: [] }),
    })

    await provider.searchImages({
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
      angle: 'front-3-4',
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    expect(fetchUrl).toContain('make=Ferrari')
    expect(fetchUrl).toContain('model=SF90')
    expect(fetchUrl).toContain('year=2024')
    expect(fetchUrl).toContain('key=test-key')

    delete process.env.CARSXE_API_KEY
  })

  it('returns empty array when success is false', async () => {
    process.env.CARSXE_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: false,
        message: 'No vehicle found',
      }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
    })

    expect(results).toEqual([])

    delete process.env.CARSXE_API_KEY
  })

  it('handles API errors gracefully', async () => {
    process.env.CARSXE_API_KEY = 'test-key'

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(results).toEqual([])

    delete process.env.CARSXE_API_KEY
  })

  it('handles rate limit (429) with retry', async () => {
    process.env.CARSXE_API_KEY = 'test-key'

    let callCount = 0
    mockFetch.mockImplementation(async () => {
      callCount++
      if (callCount === 1) {
        return {
          ok: false,
          status: 429,
        }
      }
      return {
        ok: true,
        json: async () => ({ success: true, query: {}, images: [] }),
      }
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(callCount).toBe(2)
    expect(results).toEqual([])

    delete process.env.CARSXE_API_KEY
  })
})
