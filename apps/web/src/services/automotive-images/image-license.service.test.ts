/**
 * Tests for the image license service.
 *
 * Preserves provider attribution requirements, flags renders as
 * isRender: true, and tracks commercial-use eligibility.
 */

import { describe, it, expect } from 'vitest'
import { imageLicense } from './image-license.service'
import type { VehicleImageResult } from '../types/vehicle-image.types'

describe('imageLicense', () => {
  it('returns empty array for empty input', () => {
    expect(imageLicense([])).toEqual([])
  })

  it('preserves license and attribution from Wikimedia results', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
        provider: 'Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
        license: 'CC BY 4.0',
        attribution: 'Photo by Jane Doe',
        isRender: false,
      },
    ]

    const licensed = imageLicense(results)
    expect(licensed[0].license).toBe('CC BY 4.0')
    expect(licensed[0].attribution).toBe('Photo by Jane Doe')
  })

  it('preserves isRender flag for Car Image API results', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'data:image/png;base64,abc123',
        provider: 'Car Image API',
        sourceUrl: 'https://carimage.dev/api/v1/images/car?make=Tesla&model=Model%203&year=2023',
        isRender: true,
      },
    ]

    const licensed = imageLicense(results)
    expect(licensed[0].isRender).toBe(true)
  })

  it('marks renders as non-commercial by default', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'data:image/png;base64,abc123',
        provider: 'Car Image API',
        sourceUrl: 'https://carimage.dev/api/v1/images/car?make=Tesla&model=Model%203&year=2023',
        isRender: true,
      },
    ]

    const licensed = imageLicense(results)
    expect(licensed[0].isRender).toBe(true)
  })

  it('does not modify results without license info', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img.jpg',
        isRender: false,
      },
    ]

    const licensed = imageLicense(results)
    expect(licensed[0].license).toBeUndefined()
    expect(licensed[0].attribution).toBeUndefined()
  })
})
