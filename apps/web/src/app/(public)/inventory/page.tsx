import type { Metadata } from 'next'
import { FilterSidebar } from '@/components/inventory/filter-sidebar'
import { SortControls } from '@/components/inventory/sort-controls'
import { ViewModeToggle } from '@/components/inventory/view-mode-toggle'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { VehicleCardSkeleton } from '@/components/showroom/vehicle-card-skeleton'
import { ImageOptimizer } from '@/components/showroom/image-optimizer'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Vehicle Inventory — Browse Our Collection',
  description:
    'Browse our curated collection of luxury vehicles. Filter by manufacturer, category, price, and more. Find your next automobile at Velocity Showroom.',
  openGraph: {
    title: 'Vehicle Inventory — Browse Our Collection',
    description:
      'Browse our curated collection of luxury vehicles. Filter by manufacturer, category, price, and more.',
    type: 'website',
    images: [
      {
        url: 'https://velocity.showroom/images/backgrounds/showroom.jpg',
        width: 1920,
        height: 1080,
        alt: 'Luxury automotive showroom',
      },
    ],
  },
}

type FilterParams = {
  manufacturer?: string
  category?: string
  availability?: string
  year?: string
  minPrice?: string
  maxPrice?: string
  minHorsepower?: string
  maxHorsepower?: string
  maxMileage?: string
  transmission?: string
  fuel?: string
  drivetrain?: string
  sort?: string
  page?: string
  limit?: string
}

interface InventoryPageProps {
  searchParams: FilterParams
}

async function getInventoryData(filters: FilterParams) {
  const manufacturer = filters.manufacturer || ''
  const category = filters.category || ''
  const availability = filters.availability || ''
  const year = filters.year || ''
  const minPrice = filters.minPrice || ''
  const maxPrice = filters.maxPrice || ''
  const minHorsepower = filters.minHorsepower || ''
  const maxHorsepower = filters.maxHorsepower || ''
  const maxMileage = filters.maxMileage || ''
  const transmission = filters.transmission || ''
  const fuel = filters.fuel || ''
  const drivetrain = filters.drivetrain || ''
  const sort = filters.sort || 'latest'
  const page = parseInt(filters.page || '1', 10)
  const limit = parseInt(filters.limit || '12', 10)

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const [manuRes, catRes, vehiclesRes] = await Promise.all([
    fetch(`${baseUrl}/api/manufacturers`, { cache: 'no-store' }),
    fetch(`${baseUrl}/api/categories`, { cache: 'no-store' }),
    fetch(
      `${baseUrl}/api/vehicles?manufacturer=${encodeURIComponent(manufacturer)}&category=${encodeURIComponent(category)}&availability=${encodeURIComponent(availability)}&year=${encodeURIComponent(year)}&minPrice=${encodeURIComponent(minPrice)}&maxPrice=${encodeURIComponent(maxPrice)}&minHorsepower=${encodeURIComponent(minHorsepower)}&maxHorsepower=${encodeURIComponent(maxHorsepower)}&maxMileage=${encodeURIComponent(maxMileage)}&transmission=${encodeURIComponent(transmission)}&fuel=${encodeURIComponent(fuel)}&drivetrain=${encodeURIComponent(drivetrain)}&sort=${encodeURIComponent(sort)}&page=${page}&limit=${limit}`,
      { cache: 'no-store' },
    ),
  ])

  const manuData = await manuRes.json()
  const catData = await catRes.json()
  const vehData = await vehiclesRes.json()

  return {
    manufacturers: manuData.manufacturers || [],
    categories: catData.categories || [],
    vehicles: vehData.vehicles || [],
    years: vehData.years || [],
    total: vehData.total || 0,
  }
}

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const { manufacturers, categories, vehicles, years, total } = await getInventoryData(searchParams)

  const manufacturer = searchParams.manufacturer || ''
  const category = searchParams.category || ''
  const availability = searchParams.availability || ''
  const year = searchParams.year || ''
  const minPrice = searchParams.minPrice || ''
  const maxPrice = searchParams.maxPrice || ''
  const minHorsepower = searchParams.minHorsepower || ''
  const maxHorsepower = searchParams.maxHorsepower || ''
  const maxMileage = searchParams.maxMileage || ''
  const transmission = searchParams.transmission || ''
  const fuel = searchParams.fuel || ''
  const drivetrain = searchParams.drivetrain || ''
  const sort = searchParams.sort || 'latest'

  const currentFilters: Record<string, string> = {}
  const filterEntries: Array<[string, string]> = [
    ['manufacturer', manufacturer],
    ['category', category],
    ['availability', availability],
    ['year', year],
    ['minPrice', minPrice],
    ['maxPrice', maxPrice],
    ['minHorsepower', minHorsepower],
    ['maxHorsepower', maxHorsepower],
    ['maxMileage', maxMileage],
    ['transmission', transmission],
    ['fuel', fuel],
    ['drivetrain', drivetrain],
  ]
  for (const [key, value] of filterEntries) {
    if (value) currentFilters[key] = value
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-72 flex-shrink-0">
          <FilterSidebar
            manufacturers={manufacturers}
            categories={categories}
            years={years}
            selectedManufacturer={manufacturer}
            selectedCategory={category}
            selectedAvailability={availability}
            selectedYear={year}
            minPrice={minPrice}
            maxPrice={maxPrice}
            minHorsepower={minHorsepower}
            maxHorsepower={maxHorsepower}
            maxMileage={maxMileage}
            selectedTransmission={transmission}
            selectedFuel={fuel}
            selectedDrivetrain={drivetrain}
          />
        </aside>

        <main className="flex-grow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <p className="section-kicker">Available inventory</p>
              <h1 className="section-title mt-6">Inventory</h1>
              <p className="mt-4 text-secondaryText font-manrope">
                {total} vehicle{total !== 1 ? 's' : ''} available
              </p>
            </div>

            <div className="flex gap-3">
              <ViewModeToggle />
              <SortControls currentSort={sort} currentFilters={currentFilters} />
            </div>
          </div>

          <div className="glass-panel rounded-xl p-6 border glass-border">
            {vehicles.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-secondaryText font-manrope text-lg">
                  No vehicles found matching your criteria.
                </p>
                <Link
                  href="/inventory"
                  className="inline-flex items-center justify-center rounded-lg font-medium transition-all bg-accent-electric-blue text-primaryBg hover:bg-accent-champagne hover:text-primaryBg px-4 py-2 text-base"
                >
                  Clear all filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vehicles.map((v: any) => (
                  <div key={v.id}>
                    <div className="glass-panel rounded-xl overflow-hidden h-[420px] flex flex-col border glass-border">
                      <div className="relative w-full h-[280px] bg-secondaryBg">
                        {v.image_url ? (
                          <ImageOptimizer
                            src={v.image_url}
                            alt={`${v.manufacturer_id} ${v.model} ${v.year}`}
                            fill
                            className="object-cover object-center"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        ) : (
                          <Skeleton className="absolute inset-0 h-full w-full" />
                        )}
                      </div>
                      <div className="p-4 flex flex-col h-[140px]">
                        <h3 className="font-display font-bold text-primaryText">
                          {v.model} {v.variant ? `- ${v.variant}` : ''}
                        </h3>
                        <p className="text-sm text-secondaryText font-manrope mt-1">
                          {v.year} • {v.price.toLocaleString()}
                        </p>
                        <div className="mt-auto flex gap-2 text-xs text-secondaryText font-manrope">
                          <span>{v.transmission || '—'}</span>
                          <span>•</span>
                          <span>{v.fuel_type || '—'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {total > 12 && (
            <div className="mt-6 flex justify-center">
              <Button onClick={() => {}}>Load more</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
