import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const manufacturer = searchParams.get('manufacturer') || undefined
  const category = searchParams.get('category') || undefined
  const availability = searchParams.get('availability') || undefined
  const year = searchParams.get('year') || undefined
  const minPrice = searchParams.get('minPrice') || undefined
  const maxPrice = searchParams.get('maxPrice') || undefined
  const minHorsepower = searchParams.get('minHorsepower') || undefined
  const maxHorsepower = searchParams.get('maxHorsepower') || undefined
  const maxMileage = searchParams.get('maxMileage') || undefined
  const transmission = searchParams.get('transmission') || undefined
  const fuel = searchParams.get('fuel') || undefined
  const drivetrain = searchParams.get('drivetrain') || undefined
  const sort = searchParams.get('sort') || 'latest'
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '12', 10)

  // Build WHERE clause
  const conditions: string[] = []
  const params: unknown[] = []

  // Only non-demo vehicles by default
  conditions.push('is_demo = 0')

  if (manufacturer) {
    conditions.push(`manufacturer_id = ?`)
    params.push(manufacturer)
  }
  if (category) {
    conditions.push(`category_id = ?`)
    params.push(category)
  }
  if (availability) {
    conditions.push(`availability = ?`)
    params.push(availability)
  }
  if (year) {
    conditions.push(`year = ?`)
    params.push(Number(year))
  }
  if (minPrice) {
    conditions.push(`price >= ?`)
    params.push(parseFloat(minPrice))
  }
  if (maxPrice) {
    conditions.push(`price <= ?`)
    params.push(parseFloat(maxPrice))
  }
  if (minHorsepower) {
    conditions.push(`horsepower >= ?`)
    params.push(parseFloat(minHorsepower))
  }
  if (maxHorsepower) {
    conditions.push(`horsepower <= ?`)
    params.push(parseFloat(maxHorsepower))
  }
  if (maxMileage) {
    conditions.push(`mileage <= ?`)
    params.push(parseFloat(maxMileage))
  }
  if (transmission) {
    conditions.push(`transmission = ?`)
    params.push(transmission)
  }
  if (fuel) {
    conditions.push(`fuel_type = ?`)
    params.push(fuel)
  }
  if (drivetrain) {
    conditions.push(`drivetrain = ?`)
    params.push(drivetrain)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  // Count total (COUNT(*) not supported by in-memory DB adapter;
  // select matching IDs and count rows instead)
  const countResult = await db.query(
    `SELECT id FROM vehicles ${whereClause}`,
    params,
  )
  const total = countResult.rows.length

  // Sort
  let orderBy = 'ORDER BY created_at DESC'
  if (sort === 'price_asc') orderBy = 'ORDER BY price ASC'
  if (sort === 'price_desc') orderBy = 'ORDER BY price DESC'
  if (sort === 'year_desc') orderBy = 'ORDER BY year DESC'
  if (sort === 'mileage_asc') orderBy = 'ORDER BY mileage ASC NULLS FIRST'
  if (sort === 'horsepower_desc') orderBy = 'ORDER BY horsepower DESC NULLS LAST'

  const offset = (page - 1) * limit

  const vehicles = await db.query(
    `SELECT * FROM vehicles ${whereClause} ${orderBy} LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )

  // Fetch primary images for all vehicles
  const vehicleIds = vehicles.rows.map((v: any) => String(v.id))
  let primaryImages: Record<string, string> = Object.create(null)
  if (vehicleIds.length > 0) {
    const placeholders = vehicleIds.map(() => '?').join(',')
    const images = await db.query<{ vehicle_id: string; url: string }>(
      `SELECT vehicle_id, url FROM vehicle_images WHERE vehicle_id IN (${placeholders}) AND is_primary = 1`,
      vehicleIds,
    )
    primaryImages = images.rows.reduce((acc: Record<string, string>, row: { vehicle_id: string; url: string }) => {
      acc[row.vehicle_id] = row.url
      return acc
    }, Object.create(null))
  }

  const vehiclesWithImages = vehicles.rows.map((v: any) => ({
    ...v,
    image_url: primaryImages[String(v.id)] || undefined,
  }))

  const yearsResult = await db.query<{ year: number }>(
    'SELECT year FROM vehicles WHERE is_demo = 0 ORDER BY year DESC',
  )
  const years = Array.from(
    new Set(
      yearsResult.rows
        .map((r) => Number(r.year))
        .filter((y) => Number.isFinite(y)),
    ),
  ).sort((a, b) => b - a)

  return NextResponse.json(
    {
      vehicles: vehiclesWithImages,
      years,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
      },
    },
  )
}
