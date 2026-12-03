/**
 * Tests for the image search API route (POST /api/images/search).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { VehicleImageQuery, VehicleImageResult } from '@/services/automotive-images/types/vehicle-image.types'

// Mock the search service before importing the route
const mockSearchService = vi.fn()
vi.mock('../../../../services/automotive-images/image-search.service', () => ({
  imageSearchService: mockSearchService,
}))

describe('POST /api/images/search', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns 200 + results for valid query', async () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img.jpg',
        provider: 'Wikimedia Commons',
        sourceUrl: 'https://example.com/img.jpg',
        isRender: false,
      },
    ]
    mockSearchService.mockResolvedValueOnce(results)

    // Import the route handler after mocking
    const { POST } = await import('./route')

    const request = new Request('http://localhost/api/images/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        manufacturer: 'Lamborghini',
        model: 'Aventador',
        year: 2022,
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body).toEqual(results)
    expect(mockSearchService).toHaveBeenCalledWith({
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      year: 2022,
    })
  })

  it('returns 400 for missing required fields', async () => {
    const { POST } = await import('./route')

    const request = new Request('http://localhost/api/images/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // missing manufacturer and model
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })

  it('returns 500 on server error', async () => {
    mockSearchService.mockRejectedValueOnce(new Error('Service error'))

    const { POST } = await import('./route')

    const request = new Request('http://localhost/api/images/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        manufacturer: 'Lamborghini',
        model: 'Aventador',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(500)
  })
})
