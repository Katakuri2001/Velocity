/**
 * Tests for the Car Image API provider adapter.
 *
 * All API calls are mocked — no live Car Image API calls are made during tests.
 * Car Image API is an optional render fallback provider.
 * IMPORTANT: All results from this provider must have isRender: true.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { CarImageProvider } from './carimage.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CarImageProvider', () => {
  let provider: CarImageProvider

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    provider = new CarImageProvider()
  })

  it('has name "Car Image API"', () => {
    expect(provider.name).toBe('Car Image API')
  })

  it('isAvailable returns false without API key', () => {
    const originalKey = process.env.CARIMAGE_API_KEY
    delete process.env.CARIMAGE_API_KEY
    expect(provider.isAvailable()).toBe(false)
    if (originalKey) process.env.CARIMAGE_API_KEY = originalKey
  })

  it('isAvailable returns true with API key', () => {
    const originalKey = process.env.CARIMAGE_API_KEY
    process.env.CARIMAGE_API_KEY = 'cimg_test_key'
    expect(provider.isAvailable()).toBe(true)
    if (!originalKey) delete process.env.CARIMAGE_API_KEY
    else process.env.CARIMAGE_API_KEY = originalKey
  })

  it('searchImages returns VehicleImageResult[] with isRender=true', async () => {
    process.env.CARIMAGE_API_KEY = 'cimg_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(100),
      headers: new Headers({ 'content-type': 'image/png' }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Porsche',
      model: '911',
      year: 2024,
      view: 'front-3-4',
    })

    // Should return at least one result (render URL)
    expect(results.length).toBeGreaterThan(0)
    expect(results[0].provider).toBe('Car Image API')
    expect(results[0].isRender).toBe(true)
    expect(results[0].url.startsWith('data:')).toBe(true)
    expect(results[0].url).toContain('base64,')

    delete process.env.CARIMAGE_API_KEY
  })

  it('passes make, model, year, view to API request', async () => {
    process.env.CARIMAGE_API_KEY = 'cimg_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(100),
      headers: new Headers({ 'content-type': 'image/png' }),
    })

    await provider.searchImages({
      manufacturer: 'Tesla',
      model: 'Model 3',
      year: 2023,
      angle: 'front',
      exteriorColor: 'red',
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    expect(fetchUrl).toContain('make=Tesla')
    expect(fetchUrl).toContain('model=')
    expect(fetchUrl).toContain('year=2023')
    expect(fetchUrl).toContain('view=front')

    delete process.env.CARIMAGE_API_KEY
  })

  it('returns empty array when API errors', async () => {
    process.env.CARIMAGE_API_KEY = 'cimg_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
      year: 2024,
    })

    expect(results).toEqual([])

    delete process.env.CARIMAGE_API_KEY
  })

  it('flags all results as renders', async () => {
    process.env.CARIMAGE_API_KEY = 'cimg_test_key'

    mockFetch.mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(100),
      headers: new Headers({ 'content-type': 'image/png' }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Ford',
      model: 'Mustang',
      year: 2024,
    })

    for (const result of results) {
      expect(result.isRender).toBe(true)
    }

    delete process.env.CARIMAGE_API_KEY
  })
})
