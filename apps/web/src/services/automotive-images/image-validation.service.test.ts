/**
 * Tests for the image validation service.
 *
 * Filters out invalid image results: missing required fields, invalid URLs.
 */

import { describe, it, expect } from 'vitest'
import { imageValidation } from './image-validation.service'
import type { VehicleImageResult } from '../types/vehicle-image.types'

describe('imageValidation', () => {
  it('returns empty array for empty input', () => {
    expect(imageValidation([])).toEqual([])
  })

  it('preserves valid results', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
      },
    ]

    const validated = imageValidation(results)
    expect(validated.length).toBe(1)
    expect(validated[0].url).toBe('https://example.com/img1.jpg')
  })

  it('removes results without url', () => {
    const results: VehicleImageResult[] = [
      {
        url: '',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
      },
      {
        url: 'https://example.com/img2.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img2.jpg',
        isRender: false,
      },
    ]

    const validated = imageValidation(results)
    expect(validated.length).toBe(1)
    expect(validated[0].url).toBe('https://example.com/img2.jpg')
  })

  it('removes results without provider', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: '',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
      },
      {
        url: 'https://example.com/img2.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img2.jpg',
        isRender: false,
      },
    ]

    const validated = imageValidation(results)
    expect(validated.length).toBe(1)
  })

  it('removes results with invalid URLs', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'not-a-url',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
      },
      {
        url: 'https://example.com/img2.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img2.jpg',
        isRender: false,
      },
    ]

    const validated = imageValidation(results)
    expect(validated.length).toBe(1)
    expect(validated[0].url).toBe('https://example.com/img2.jpg')
  })

  it('defaults isRender to false when undefined', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'TestProvider',
        sourceUrl: 'https://example.com/img1.jpg',
      } as VehicleImageResult,
    ]

    const validated = imageValidation(results)
    expect(validated[0].isRender).toBe(false)
  })
})
