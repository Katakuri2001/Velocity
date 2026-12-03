/**
 * Tests for the public vehicle listing API (GET /api/vehicles).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    query: vi.fn(),
  },
}))

import { db } from '@/lib/db'

const mockQuery = vi.mocked(db.query)

const makeRequest = (queryString: string) =>
  new Request(`http://localhost:3000/api/vehicles${queryString}`)

describe('GET /api/vehicles', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockQuery.mockResolvedValue({ rows: [], rowCount: 0 })
  })

  it('returns 200 with vehicles and years for an empty filter set', async () => {
    const { GET } = await import('./route')
    const response = await GET(makeRequest(''))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    expect(body.years).toEqual([])
    expect(body.total).toBe(0)
  })

  it('filters by year', async () => {
    const { GET } = await import('./route')
    const response = await GET(makeRequest('?year=2024'))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    expect(mockQuery).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('year = ?'),
      [2024],
    )
  })

  it('filters by price range', async () => {
    const { GET } = await import('./route')
    const response = await GET(makeRequest('?minPrice=30000&maxPrice=60000'))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    // Single count query with combined WHERE conditions + params
    expect(mockQuery).toHaveBeenNthCalledWith(1, expect.stringContaining('price >= ?'), [
      30000,
      60000,
    ])
    expect(mockQuery).toHaveBeenNthCalledWith(1, expect.stringContaining('price <= ?'), [
      30000,
      60000,
    ])
  })

  it('filters by horsepower range', async () => {
    const { GET } = await import('./route')
    const response = await GET(makeRequest('?minHorsepower=250&maxHorsepower=450'))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    expect(mockQuery).toHaveBeenNthCalledWith(1, expect.stringContaining('horsepower >= ?'), [
      250,
      450,
    ])
    expect(mockQuery).toHaveBeenNthCalledWith(1, expect.stringContaining('horsepower <= ?'), [
      250,
      450,
    ])
  })

  it('filters by max mileage', async () => {
    const { GET } = await import('./route')
    const response = await GET(makeRequest('?maxMileage=15000'))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    expect(mockQuery).toHaveBeenNthCalledWith(1, expect.stringContaining('mileage <= ?'), [
      15000,
    ])
  })

  it('filters by transmission, fuel and drivetrain', async () => {
    const { GET } = await import('./route')
    const response = await GET(
      makeRequest('?transmission=Automatic&fuel=Hybrid&drivetrain=AWD'),
    )
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.vehicles).toEqual([])
    expect(mockQuery).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('transmission = ?'),
      ['Automatic', 'Hybrid', 'AWD'],
    )
  })

  it('returns years sorted descending and unique', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 'veh_1' }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 0 })
      .mockResolvedValueOnce({
        rows: [
          { year: 2024 },
          { year: 2022 },
          { year: 2024 },
        ],
        rowCount: 3,
      })

    const { GET } = await import('./route')
    const response = await GET(makeRequest(''))
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.years).toEqual([2024, 2022])
  })
})
