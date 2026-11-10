/**
 * Tests for the image deduplication service.
 *
 * Collapses duplicate image URLs from multiple providers into single
 * results, preserving the highest-ranked result per URL.
 */

import { describe, it, expect } from 'vitest'
import { imageDeduplication } from './image-deduplication.service'
import type { VehicleImageResult } from '../types/vehicle-image.types'

describe('imageDeduplication', () => {
  it('returns empty array for empty input', () => {
    expect(imageDeduplication([])).toEqual([])
  })

  it('preserves unique URLs', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'ProviderA',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        relevanceScore: 50,
      },
      {
        url: 'https://example.com/img2.jpg',
        provider: 'ProviderB',
        sourceUrl: 'https://example.com/img2.jpg',
        isRender: false,
        relevanceScore: 80,
      },
    ]

    const deduped = imageDeduplication(results)
    expect(deduped.length).toBe(2)
  })

  it('collapses duplicate URLs to one result', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'ProviderA',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        relevanceScore: 50,
      },
      {
        url: 'https://example.com/img1.jpg',
        provider: 'ProviderB',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        relevanceScore: 80,
      },
    ]

    const deduped = imageDeduplication(results)
    expect(deduped.length).toBe(1)
    expect(deduped[0].provider).toBe('ProviderB') // higher relevance preserved
    expect(deduped[0].relevanceScore).toBe(80)
  })

  it('preserves first occurrence when relevance scores are equal', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'ProviderA',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        relevanceScore: 50,
      },
      {
        url: 'https://example.com/img1.jpg',
        provider: 'ProviderB',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        relevanceScore: 50,
      },
    ]

    const deduped = imageDeduplication(results)
    expect(deduped.length).toBe(1)
    expect(deduped[0].provider).toBe('ProviderA')
  })
})
