'use client'

/**
 * Admin image search panel component.
 *
 * Allows administrators to search for vehicle photographs across all
 * providers, preview results, compare image quality, view attribution
 * and licensing, and select approved photographs for assignment to
 * vehicles.
 */

import * as React from 'react'
import { imageSearchService } from '../../services/automotive-images/image-search.service'
import type { VehicleImageResult } from '../../services/automotive-images/types/vehicle-image.types'
import { Button } from '../ui/button'
import { GlassPanel } from '../ui/glass-panel'

export function ImageSearchPanel({
  onImageSelected,
}: {
  onImageSelected?: (image: VehicleImageResult) => void
}) {
  const [query, setQuery] = React.useState({
    manufacturer: '',
    model: '',
    year: '',
    category: '',
  })
  const [results, setResults] = React.useState<VehicleImageResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [selectedImage, setSelectedImage] = React.useState<VehicleImageResult | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const results = await imageSearchService({
        manufacturer: query.manufacturer,
        model: query.model,
        ...(query.year ? { year: parseInt(query.year, 10) } : {}),
        ...(query.category ? { category: query.category } : {}),
      })
      setResults(results)
    } catch (err) {
      setError('Failed to search for images. Please try again.')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (image: VehicleImageResult) => {
    setSelectedImage(image)
    onImageSelected?.(image)
  }

  return (
    <GlassPanel className="p-6 rounded-xl border glass-border">
      <h2 className="text-xl font-manrope font-bold text-primaryText mb-6">
        Search Vehicle Photos
      </h2>

      <form onSubmit={handleSearch} className="mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="manufacturer"
              className="block text-xs font-manrope font-semibold text-secondaryText mb-1"
            >
              Manufacturer
            </label>
            <input
              id="manufacturer"
              type="text"
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              value={query.manufacturer}
              onChange={(e) =>
                setQuery({ ...query, manufacturer: e.target.value })
              }
              placeholder="e.g. Lamborghini"
            />
          </div>
          <div>
            <label
              htmlFor="model"
              className="block text-xs font-manrope font-semibold text-secondaryText mb-1"
            >
              Model
            </label>
            <input
              id="model"
              type="text"
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              value={query.model}
              onChange={(e) => setQuery({ ...query, model: e.target.value })}
              placeholder="e.g. Aventador"
            />
          </div>
          <div>
            <label
              htmlFor="year"
              className="block text-xs font-manrope font-semibold text-secondaryText mb-1"
            >
              Year
            </label>
            <input
              id="year"
              type="number"
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              value={query.year}
              onChange={(e) => setQuery({ ...query, year: e.target.value })}
              placeholder="e.g. 2022"
            />
          </div>
          <div>
            <label
              htmlFor="category"
              className="block text-xs font-manrope font-semibold text-secondaryText mb-1"
            >
              Category
            </label>
            <input
              id="category"
              type="text"
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              value={query.category}
              onChange={(e) => setQuery({ ...query, category: e.target.value })}
              placeholder="e.g. Supercars"
            />
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full bg-accent-electric-blue text-primaryBlue hover:bg-accent-champagne disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search Photos'}
        </Button>
      </form>

      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="mb-4 flex items-center gap-2">
          <div className="h-4 w-4 rounded-full animate-pulse bg-accent-electric-blue" />
          <span className="text-sm font-manrope text-secondaryText">
            Searching providers...
          </span>
        </div>
      )}

      {results.length > 0 && (
        <div>
          <h3 className="text-lg font-manrope font-semibold text-primaryText mb-4">
            Results ({results.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((image, idx) => (
              <div
                key={`${image.url}-${idx}`}
                className={`
                  rounded-xl overflow-hidden border glass-border p-3
                  ${selectedImage?.url === image.url
                    ? 'ring-2 ring-accent-electric-blue bg-white/5'
                    : 'hover:bg-white/5 transition-colors'}
                `}
                onClick={() => handleSelect(image)}
              >
                <div className="relative h-32 mb-3 rounded-lg overflow-hidden bg-secondaryBg">
                  {image.url.startsWith('data:') ? (
                    <img
                      src={image.url}
                      alt={image.provider}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full animate-pulse bg-white/5" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-manrope font-medium text-primaryText">
                    {image.provider}
                  </p>
                  <p className="text-xs text-secondaryText">
                    {image.category || 'catalog'}
                  </p>
                  {image.license && (
                    <p className="text-[10px] text-accent-champagne">
                      {image.license}
                    </p>
                  )}
                  {image.attribution && (
                    <p className="text-[10px] text-secondaryText">
                      {image.attribution}
                    </p>
                  )}
                  {image.isRender && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-yellow-400 bg-yellow-400/10">
                      RENDER
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  className="w-full mt-2 text-[11px]"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleSelect(image)
                  }}
                >
                  {selectedImage?.url === image.url
                    ? 'Selected'
                    : 'Select'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedImage && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <h3 className="text-lg font-manrope font-semibold text-primaryText mb-4">
            Selected Image
          </h3>
          <GlassPanel className="p-4 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-lg overflow-hidden bg-secondaryBg">
                {selectedImage.url.startsWith('data:') ? (
                  <img
                    src={selectedImage.url}
                    alt={selectedImage.provider}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full animate-pulse bg-white/5" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-manrope font-medium text-primaryText">
                  {selectedImage.provider}
                </p>
                <p className="text-xs text-secondaryText">
                  {selectedImage.category || 'catalog'}
                </p>
                {selectedImage.license && (
                  <p className="text-xs text-accent-champagne">
                    {selectedImage.license}
                  </p>
                )}
                {selectedImage.attribution && (
                  <p className="text-xs text-secondaryText">
                    {selectedImage.attribution}
                  </p>
                )}
                {selectedImage.isRender && (
                  <p className="text-xs font-bold text-yellow-400">
                    ⚠ Standardized render (not a real photograph)
                  </p>
                )}
              </div>
            </div>
            <Button
              onClick={() => setSelectedImage(null)}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Clear selection
            </Button>
          </GlassPanel>
        </div>
      )}
    </GlassPanel>
  )
}
