/**
 * Vehicle image search query types.
 *
 * Used by the multi-provider image engine to request vehicle photographs
 * from CarsXE, Wikimedia Commons, MarketCheck, Auto.dev, and Car Image API.
 */

export type ImageCategory = 'hero' | 'catalog' | 'detail'

export interface VehicleImageQuery {
  manufacturer: string
  model: string
  year?: number
  generation?: string
  trim?: string
  category?: string
  exteriorColor?: string
  angle?: 'front' | 'rear' | 'side' | 'front-3-4' | 'rear-3-4' | 'interior' | 'detail'
  view?: string
  vin?: string
  limit?: number
}

export interface VehicleImageResult {
  url: string
  thumbnailUrl?: string
  width?: number
  height?: number
  provider: string
  sourceUrl: string
  license?: string
  attribution?: string
  isRender: boolean
  angle?: string
  relevanceScore?: number
  category?: ImageCategory
}
