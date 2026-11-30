'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/ui/glass-panel'

interface FilterSidebarProps {
  manufacturers: any[]
  categories: any[]
  years: number[]
  selectedManufacturer: string
  selectedCategory: string
  selectedAvailability: string
  selectedYear: string
  minPrice: string
  maxPrice: string
  minHorsepower: string
  maxHorsepower: string
  maxMileage: string
  selectedTransmission: string
  selectedFuel: string
  selectedDrivetrain: string
}

const TRANSMISSION_OPTIONS = ['Automatic', 'Manual', 'CVT', 'DCT', 'Electric', 'Hybrid']
const FUEL_OPTIONS = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Diesel Hybrid', 'Hydrogen']
const DRIVETRAIN_OPTIONS = ['FWD', 'RWD', 'AWD', 'eAWD', '4WD']

export function FilterSidebar({
  manufacturers,
  categories,
  years,
  selectedManufacturer,
  selectedCategory,
  selectedAvailability,
  selectedYear,
  minPrice,
  maxPrice,
  minHorsepower,
  maxHorsepower,
  maxMileage,
  selectedTransmission,
  selectedFuel,
  selectedDrivetrain,
}: FilterSidebarProps) {
  const router = useRouter()
  const [expanded, setExpanded] = React.useState(true)

  const buildUrl = (overrides: Record<string, string | undefined>): string => {
    const params = new URLSearchParams()
    const values: Record<string, string | undefined> = {
      manufacturer: selectedManufacturer,
      category: selectedCategory,
      availability: selectedAvailability,
      year: selectedYear,
      minPrice,
      maxPrice,
      minHorsepower,
      maxHorsepower,
      maxMileage,
      transmission: selectedTransmission,
      fuel: selectedFuel,
      drivetrain: selectedDrivetrain,
    }
    Object.entries({ ...values, ...overrides }).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, value)
    })
    const qs = params.toString()
    return qs ? `/inventory?${qs}` : '/inventory'
  }

  const applyParams = (overrides: Record<string, string | undefined>) => {
    router.push(buildUrl(overrides))
  }

  const handleClearAll = () => {
    router.push('/inventory')
  }

  const renderSelect = (
    label: string,
    value: string,
    options: string[],
    key: string,
  ) => (
    <div>
      <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">{label}</h3>
      <select
        value={value}
        onChange={(e) => applyParams({ [key]: e.target.value || undefined })}
        className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
      >
        <option value="">Any</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  )

  const renderNumberInput = (
    label: string,
    value: string,
    key: 'minPrice' | 'maxPrice' | 'minHorsepower' | 'maxHorsepower' | 'maxMileage',
    placeholder: string,
  ) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-secondaryText font-manrope">{label}</label>
      <input
        type="number"
        min={0}
        className="px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
        value={value}
        onChange={(e) => applyParams({ [key]: e.target.value || undefined })}
        placeholder={placeholder}
      />
    </div>
  )

  return (
    <GlassPanel className="rounded-lg p-5 border glass-border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-manrope font-semibold text-primaryText text-sm uppercase tracking-wider">
          Filters
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="text-secondaryText hover:text-primaryText"
        >
          {expanded ? 'Collapse' : 'Expand'}
        </Button>
      </div>

      {!expanded ? null : (
        <div className="space-y-6">
          {/* Manufacturer */}
          <div>
            <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">
              Manufacturer
            </h3>
            <div className="space-y-2">
              {manufacturers.map((m) => (
                <Link
                  key={m.id}
                  href={buildUrl({ manufacturer: selectedManufacturer === m.id ? undefined : m.id })}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-manrope transition-colors ${
                    selectedManufacturer === m.id
                      ? 'bg-white/5 text-accent-electric-blue'
                      : 'text-secondaryText hover:bg-white/5'
                  }`}
                >
                  <span>{m.name}</span>
                  {selectedManufacturer === m.id && <span className="text-xs">✓</span>}
                </Link>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">
              Category
            </h3>
            <div className="space-y-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildUrl({ category: selectedCategory === c.id ? undefined : c.id })}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-manrope transition-colors ${
                    selectedCategory === c.id
                      ? 'bg-white/5 text-accent-electric-blue'
                      : 'text-secondaryText hover:bg-white/5'
                  }`}
                >
                  <span>{c.name}</span>
                  {selectedCategory === c.id && <span className="text-xs">✓</span>}
                </Link>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div>
            <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">
              Condition
            </h3>
            <div className="space-y-2">
              {['new', 'used', 'certified'].map((cond) => (
                <Link
                  key={cond}
                  href={buildUrl({ availability: selectedAvailability === cond ? undefined : cond })}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-manrope transition-colors ${
                    selectedAvailability === cond
                      ? 'bg-white/5 text-accent-electric-blue'
                      : 'text-secondaryText hover:bg-white/5'
                  }`}
                >
                  <span>{cond.charAt(0).toUpperCase() + cond.slice(1)}</span>
                  {selectedAvailability === cond && <span className="text-xs">✓</span>}
                </Link>
              ))}
            </div>
          </div>

          {/* Year */}
          {renderSelect('Year', selectedYear, years.map((y) => String(y)), 'year')}

          {/* Price range */}
          <div>
            <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">
              Price
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {renderNumberInput('Min', minPrice, 'minPrice', '0')}
              {renderNumberInput('Max', maxPrice, 'maxPrice', 'Any max')}
            </div>
          </div>

          {/* Horsepower */}
          <div>
            <h3 className="text-xs font-manrope font-semibold text-secondaryText mb-3 uppercase">
              Horsepower
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {renderNumberInput('Min', minHorsepower, 'minHorsepower', '0')}
              {renderNumberInput('Max', maxHorsepower, 'maxHorsepower', 'Any max')}
            </div>
          </div>

          {/* Mileage */}
          {renderNumberInput('Max mileage', maxMileage, 'maxMileage', 'Any max')}

          {/* Transmission / Fuel / Drivetrain */}
          <div className="grid grid-cols-1 gap-4">
            {renderSelect('Transmission', selectedTransmission, TRANSMISSION_OPTIONS, 'transmission')}
            {renderSelect('Fuel', selectedFuel, FUEL_OPTIONS, 'fuel')}
            {renderSelect('Drivetrain', selectedDrivetrain, DRIVETRAIN_OPTIONS, 'drivetrain')}
          </div>

          {/* Clear all */}
          <Button variant="outline" size="sm" className="w-full" onClick={handleClearAll}>
            Clear all filters
          </Button>
        </div>
      )}
    </GlassPanel>
  )
}
