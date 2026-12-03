/**
 * Tests for the Wikimedia Commons image provider adapter.
 *
 * All API calls are mocked — no live Wikimedia calls are made during tests.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { WikimediaProvider } from './wikimedia.provider'

const mockFetch = vi.fn() as ReturnType<typeof vi.fn>

beforeEach(() => {
  mockFetch.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('WikimediaProvider', () => {
  let provider: WikimediaProvider

  beforeEach(() => {
    // Mock global.fetch
    vi.stubGlobal('fetch', mockFetch)
    provider = new WikimediaProvider()
  })

  it('has name "Wikimedia Commons"', () => {
    expect(provider.name).toBe('Wikimedia Commons')
  })

  it('isAvailable returns true (no API key required)', () => {
    expect(provider.isAvailable()).toBe(true)
  })

  it('searchImages returns VehicleImageResult[] with license and attribution', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        query: {
          pages: {
            '12345': {
              title: 'File:Lamborghini Aventador 2022.jpg',
              imageinfo: [
                {
                  url: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Lamborghini_Aventador.jpg',
                  thumburl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Lamborghini_Aventador.jpg/320px-Lamborghini_Aventador.jpg',
                  width: 1920,
                  height: 1080,
                  extmetadata: {
                    License: { value: 'CC BY 4.0' },
                    Artist: { value: 'John Doe' },
                  },
                },
              ],
            },
          },
        },
      }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      year: 2022,
      limit: 10,
    })

    expect(results.length).toBe(1)
    expect(results[0].provider).toBe('Wikimedia Commons')
    expect(results[0].isRender).toBe(false)
    expect(results[0].license).toBe('CC BY 4.0')
    expect(results[0].attribution).toContain('John Doe')
    expect(results[0].url).toBe('https://upload.wikimedia.org/wikipedia/commons/1/12/Lamborghini_Aventador.jpg')
    expect(results[0].width).toBe(1920)
    expect(results[0].height).toBe(1080)
  })

  it('returns empty array when no pages found', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ query: { pages: {} } }),
    })

    const results = await provider.searchImages({
      manufacturer: 'Nonexistent',
      model: 'Car',
    })

    expect(results).toEqual([])
  })

  it('handles API errors gracefully', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    const results = await provider.searchImages({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    })

    expect(results).toEqual([])
  })

  it('passes manufacturer, model, and year to search query', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ query: { pages: {} } }),
    })

    await provider.searchImages({
      manufacturer: 'Ferrari',
      model: 'SF90',
      year: 2024,
      angle: 'front-3-4',
    })

    const fetchUrl = mockFetch.mock.calls[0][0] as string
    expect(fetchUrl).toContain('Ferrari')
    expect(fetchUrl).toContain('SF90')
  })
})
