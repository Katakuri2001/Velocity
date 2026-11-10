/**
 * Tests for the provider registry.
 *
 * The registry aggregates results from all available providers,
 * handles provider failures gracefully (Promise.allSettled),
 * and only returns providers that are available (have API keys).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ProviderRegistry } from './image-provider.registry'
import type { VehicleImageQuery } from '../types/vehicle-image.types'
import type { VehicleImageProvider } from '../image-provider.interface'

// Mock provider for testing
class MockProvider implements VehicleImageProvider {
  constructor(
    public name: string,
    public available: boolean,
    public results: any[] = [],
    public shouldFail: boolean = false,
  ) {}

  isAvailable(): boolean {
    return this.available
  }

  async searchImages(): Promise<any[]> {
    if (this.shouldFail) {
      throw new Error('Provider failure')
    }
    return this.results
  }
}

describe('ProviderRegistry', () => {
  let registry: ProviderRegistry

  beforeEach(() => {
    registry = new ProviderRegistry()
  })

  it('registers providers', () => {
    const provider = new MockProvider('TestProvider', true, [])
    registry.register(provider)
    // Access via internal state for test verification
    // (behavior tested through searchAll)
  })

  it('getAvailableProviders returns only available providers', () => {
    const available = new MockProvider('Available', true, [])
    const unavailable = new MockProvider('Unavailable', false, [])
    registry.register(available)
    registry.register(unavailable)

    const avail = registry.getAvailableProviders()
    expect(avail.length).toBe(1)
    expect(avail[0].name).toBe('Available')
  })

  it('searchAll aggregates results from all available providers', async () => {
    const p1 = new MockProvider('Provider1', true, [
      { provider: 'Provider1', url: 'https://p1.com/img1.jpg', isRender: false },
    ])
    const p2 = new MockProvider('Provider2', true, [
      { provider: 'Provider2', url: 'https://p2.com/img1.jpg', isRender: false },
    ])
    registry.register(p1)
    registry.register(p2)

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
      year: 2022,
    }

    const results = await registry.searchAll(query)
    expect(results.length).toBe(2)
    expect(results.some((r) => r.provider === 'Provider1')).toBe(true)
    expect(results.some((r) => r.provider === 'Provider2')).toBe(true)
  })

  it('searchAll continues when one provider fails', async () => {
    const failing = new MockProvider('Failing', true, [], true)
    const working = new MockProvider('Working', true, [
      { provider: 'Working', url: 'https://working.com/img.jpg', isRender: false },
    ])
    registry.register(failing)
    registry.register(working)

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await registry.searchAll(query)
    expect(results.length).toBe(1)
    expect(results[0].provider).toBe('Working')
  })

  it('searchAll returns empty array when no providers available', async () => {
    const unavailable = new MockProvider('Unavailable', false, [])
    registry.register(unavailable)

    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await registry.searchAll(query)
    expect(results).toEqual([])
  })

  it('searchAll returns empty array when no providers registered', async () => {
    const query: VehicleImageQuery = {
      manufacturer: 'Lamborghini',
      model: 'Aventador',
    }

    const results = await registry.searchAll(query)
    expect(results).toEqual([])
  })
})
