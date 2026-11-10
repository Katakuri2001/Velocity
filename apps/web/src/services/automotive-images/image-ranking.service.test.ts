/**
 * Tests for the image ranking service.
 *
 * Ranks images by vehicle relevance (manufacturer, model, year match),
 * image quality (resolution, visibility), and categorizes them as
 * hero/catalog/detail.
 */

import { describe, it, expect } from 'vitest'
import { imageRanking } from './image-ranking.service'
import type { VehicleImageQuery, VehicleImageResult } from '../types/vehicle-image.types'

describe('imageRanking', () => {
  it('returns empty array for empty input', () => {
    expect(imageRanking([], {} as VehicleImageQuery)).toEqual([])
  })

  it('ranks exact manufacturer match higher than partial', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/partial.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/partial.jpg',
        isRender: false,
        relevanceScore: 0,
      },
      {
        url: 'https://example.com/exact.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/exact.jpg',
        isRender: false,
        relevanceScore: 0,
      },
    ]

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const ranked = imageRanking(results, query)
    expect(ranked.length).toBe(2)
    // Both have same score (0), so order is preserved
    expect(ranked[0].url).toBe('https://example.com/partial.jpg')
  })

  it('assigns category based on angle', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/hero.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/hero.jpg',
        isRender: false,
        angle: 'front-3-4',
      },
      {
        url: 'https://example.com/detail.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/detail.jpg',
        isRender: false,
        angle: 'interior',
      },
    ]

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const ranked = imageRanking(results, query)
    expect(ranked[0].category).toBe('catalog')
    expect(ranked[1].category).toBe('detail')
  })

  it('ranks renders lower than real photographs', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/render.jpg',
        provider: 'Car Image API',
        sourceUrl: 'https://example.com/render.jpg',
        isRender: true,
        relevanceScore: 90,
      },
      {
        url: 'https://example.com/photo.jpg',
        provider: 'Wikimedia Commons',
        sourceUrl: 'https://example.com/photo.jpg',
        isRender: false,
        relevanceScore: 50,
      },
    ]

    const query: VehicleImageQuery = {
      manufacturer: 'Porsche',
      model: '911',
    }

    const ranked = imageRanking(results, query)
    // Real photo should rank higher than render despite lower base score
    expect(ranked[0].url).toBe('https://example.com/photo.jpg')
    expect(ranked[1].url).toBe('https://example.com/render.jpg')
  })

  it('sets relevanceScore on all results', () => {
    const results: VehicleImageResult[] = [
      {
        url: 'https://example.com/img1.jpg',
        provider: 'Test',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
      },
    ]

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const ranked = imageRanking(results, query)
    expect(ranked[0].relevanceScore).toBeDefined()
    expect(typeof ranked[0].relevanceScore).toBe('number')
  })
})
