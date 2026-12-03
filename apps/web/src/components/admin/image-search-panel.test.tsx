/**
 * Tests for the admin image search panel component.
 *
 * Tests that admins can search for vehicle photos, preview results from
 * different providers, and select images to assign to vehicles.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import React from 'react'
import { ImageSearchPanel } from './image-search-panel'

// Mock the image search service
vi.mock('../../services/automotive-images/image-search.service', () => ({
  imageSearchService: vi.fn(),
}))

import { imageSearchService } from '../../services/automotive-images/image-search.service'

const mockSearchService = vi.mocked(imageSearchService)

describe('ImageSearchPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders search form with manufacturer, model, year fields', () => {
    render(<ImageSearchPanel />)
    expect(screen.getByLabelText(/manufacturer/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/model/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/year/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument()
  })

  it('calls imageSearchService with form values on submit', async () => {
    mockSearchService.mockResolvedValue([])

    render(<ImageSearchPanel />)

    act(() => {
      fireEvent.change(screen.getByLabelText(/manufacturer/i), {
        target: { value: 'Lamborghini' },
      })
      fireEvent.change(screen.getByLabelText(/model/i), {
        target: { value: 'Aventador' },
      })
      fireEvent.change(screen.getByLabelText(/year/i), {
        target: { value: '2022' },
      })
    })

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /search/i }))
    })

    await vi.waitFor(() => {
      expect(mockSearchService).toHaveBeenCalledWith(
        {
          manufacturer: 'Lamborghini',
          model: 'Aventador',
          year: 2022,
        },
      )
    })
  })

  it('displays search results from providers', async () => {
    mockSearchService.mockResolvedValueOnce([
      {
        url: 'https://example.com/img1.jpg',
        provider: 'Wikimedia Commons',
        sourceUrl: 'https://example.com/img1.jpg',
        isRender: false,
        license: 'CC BY 4.0',
        attribution: 'Photo by Test',
        relevanceScore: 80,
        category: 'catalog',
      },
    ])

    render(<ImageSearchPanel />)

    act(() => {
      fireEvent.change(screen.getByLabelText(/manufacturer/i), {
        target: { value: 'Lamborghini' },
      })
      fireEvent.change(screen.getByLabelText(/model/i), {
        target: { value: 'Aventador' },
      })
    })

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /search/i }))
    })

    await vi.waitFor(() => {
      expect(screen.getByText('Wikimedia Commons')).toBeInTheDocument()
      expect(screen.getByText('CC BY 4.0')).toBeInTheDocument()
    })
  })

  it('shows loading state while searching', async () => {
    let resolveSearch: ((value: any) => void) | undefined = undefined
    mockSearchService.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSearch = resolve
        }),
    )

    render(<ImageSearchPanel />)

    act(() => {
      fireEvent.change(screen.getByLabelText(/manufacturer/i), {
        target: { value: 'Lamborghini' },
      })
      fireEvent.change(screen.getByLabelText(/model/i), {
        target: { value: 'Aventador' },
      })
    })

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /search/i }))
    })

    expect(screen.getByRole('button', { name: /searching/i })).toBeInTheDocument()

    resolveSearch!([])
    await vi.waitFor(() => {
      expect(screen.queryByRole('button', { name: /searching/i })).not.toBeInTheDocument()
    })
  })
})
