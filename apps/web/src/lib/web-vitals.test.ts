/**
 * Tests for web-vitals monitoring service.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Metric } from 'web-vitals'

const mockFetch = vi.fn()

vi.mock('web-vitals', () => ({
  onCLS: vi.fn((cb: (m: Metric) => void) =>
    cb({ name: 'CLS', value: 0.05, rating: 'good', id: 't1', delta: 0.05, entries: [], navigationType: 'navigate', navigationId: 1 }),
  ),
  onFCP: vi.fn((cb: (m: Metric) => void) =>
    cb({ name: 'FCP', value: 1200, rating: 'good', id: 't2', delta: 1200, entries: [], navigationType: 'navigate', navigationId: 2 }),
  ),
  onLCP: vi.fn((cb: (m: Metric) => void) =>
    cb({ name: 'LCP', value: 1800, rating: 'needs-improvement', id: 't3', delta: 1800, entries: [], navigationType: 'navigate', navigationId: 3 }),
  ),
  onINP: vi.fn((cb: (m: Metric) => void) =>
    cb({ name: 'INP', value: 150, rating: 'good', id: 't4', delta: 150, entries: [], navigationType: 'navigate', navigationId: 4 }),
  ),
  onTTFB: vi.fn((cb: (m: Metric) => void) =>
    cb({ name: 'TTFB', value: 300, rating: 'good', id: 't5', delta: 300, entries: [], navigationType: 'navigate', navigationId: 5 }),
  ),
}))

vi.stubGlobal('fetch', mockFetch)

import { reportWebVitals } from './web-vitals'

describe('reportWebVitals', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFetch.mockResolvedValue(Promise.resolve({ ok: true }))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends CLS metric via fetch', async () => {
    await reportWebVitals()
    await vi.waitFor(() => {
      expect(mockFetch).toHaveBeenCalled()
    })
    expect(mockFetch).toHaveBeenCalledTimes(5)
    expect(mockFetch.mock.calls[0][0]).toContain('/api/web-vitals')
    expect(mockFetch.mock.calls[0][1]).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string)
    expect(body.name).toBe('CLS')
  })

  it('sends all 5 metrics via fetch', async () => {
    await reportWebVitals()
    await vi.waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(5)
    })
    const names = mockFetch.mock.calls.map((call) => {
      const body = JSON.parse(call[1].body as string)
      return body.name
    })
    expect(names).toContain('CLS')
    expect(names).toContain('FCP')
    expect(names).toContain('LCP')
    expect(names).toContain('INP')
    expect(names).toContain('TTFB')
  })
})
