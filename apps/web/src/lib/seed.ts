/**
 * Demo data seed for the in-memory database.
 *
 * Populates manufacturers, categories, vehicles and vehicle images so the
 * local development server (and the in-memory DB used in place of D1) has
 * demo photos to display. Image URLs point at the static files committed in
 * public/images/ so they resolve immediately without Cloudflare R2.
 */

import { db } from './db'

const NOW = new Date().toISOString()

export function seedDemoData() {
  // --- Manufacturers ---
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_audi', 'Audi', 'audi', '/images/vehicles/audi/rs7.jpg', 'Progress through technology.', 1, 2, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_bmw', 'BMW', 'bmw', '/images/vehicles/bmw/m4.jpg', 'The ultimate driving machine.', 1, 2, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_mercedes', 'Mercedes-Benz', 'mercedes', '/images/vehicles/mercedes/s-class.jpg', 'The best or nothing.', 1, 1, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_porsche', 'Porsche', 'porsche', '/images/vehicles/porsche/911-gt3.jpg', 'There is no substitute.', 1, 2, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_ferrari', 'Ferrari', 'ferrari', '/images/vehicles/ferrari/sf90.jpg', 'Purosangue performance.', 1, 1, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_lamborghini', 'Lamborghini', 'lamborghini', '/images/vehicles/lamborghini/huracan.jpg', 'Italian bull.', 1, 1, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_mclaren', 'McLaren', 'mclaren', '/images/vehicles/mclaren/750s.jpg', 'Speed, sculpted.', 1, 1, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_lexus', 'Lexus', 'lexus', '/images/vehicles/lexus/lx.jpg', "Relentless pursuit of perfection.", 1, 1, NOW, NOW],
  )
  db.run(
    `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['man_toyota', 'Toyota', 'toyota', '/images/vehicles/toyota/land-cruiser.jpg', "Let's go places.", 1, 1, NOW, NOW],
  )

  // --- Categories ---
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_sports', 'Sports Cars', 'sports-cars', '/images/categories/sports-cars.jpg', 'Agile, driver-focused machines.', 1, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_super', 'Supercars', 'supercars', '/images/categories/supercars.jpg', 'Extreme performance, exotic design.', 2, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_luxury_sedan', 'Luxury Sedans', 'luxury-sedans', '/images/categories/luxury-sedans.jpg', 'Refined comfort and presence.', 3, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_luxury_suv', 'Luxury SUVs', 'luxury-suvs', '/images/categories/luxury-suvs.jpg', 'Commanding elevation and capability.', 4, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_electric', 'Electric Vehicles', 'electric-vehicles', '/images/categories/electric-vehicles.jpg', 'Zero-emission performance.', 5, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_hybrid', 'Hybrid Vehicles', 'hybrid-vehicles', '/images/categories/hybrid-vehicles.jpg', 'The best of both worlds.', 6, NOW],
  )
  db.run(
    `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['cat_classic', 'Classic Cars', 'classic-cars', '/images/categories/classic-cars.jpg', 'Timeless icons.', 7, NOW],
  )

  // --- Vehicles ---
  const vehicles: Array<{
    id: string
    manufacturer_id: string
    category_id: string | null
    model: string
    variant: string | null
    slug: string
    year: number
    condition: string
    price: number
    currency: string
    mileage: number | null
    transmission: string | null
    fuel_type: string | null
    engine_capacity: string | null
    horsepower: number | null
    torque: string | null
    acceleration: string | null
    top_speed: string | null
    drivetrain: string | null
    exterior_color: string | null
    interior_color: string | null
    description: string | null
    availability: string
    featured: number
    new_arrival: number
    stock_number: string | null
    vin?: string
    is_demo: number
  }> = [
    {
      id: 'veh_audi_rs7',
      manufacturer_id: 'man_audi',
      category_id: 'cat_sports',
      model: 'RS7',
      variant: 'Performance',
      slug: 'audi-rs7-performance',
      year: 2025,
      condition: 'New',
      price: 134900,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '4.0L V8',
      horsepower: 630,
      torque: '850 Nm',
      acceleration: '3.6s 0-100 km/h',
      top_speed: '305 km/h',
      drivetrain: 'quattro AWD',
      exterior_color: 'Nardo Grey',
      interior_color: 'Black leather',
      description: 'Liftback performance with quattro all-wheel drive.',
      availability: 'available',
      featured: 1,
      new_arrival: 1,
      vin: 'WAU9Z7C56JCA12345',
      stock_number: 'VIN-8821',
      is_demo: 0,
    },
    {
      id: 'veh_audi_rs7_demo',
      manufacturer_id: 'man_audi',
      category_id: 'cat_sports',
      model: 'RS7',
      variant: 'Performance',
      slug: 'audi-rs7-demo',
      year: 2024,
      condition: 'Demo',
      price: 119900,
      currency: 'USD',
      mileage: 8500,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '4.0L V8',
      horsepower: 630,
      torque: '850 Nm',
      acceleration: '3.7s 0-100 km/h',
      top_speed: '305 km/h',
      drivetrain: 'quattro AWD',
      exterior_color: 'Mythos Black',
      interior_color: 'Black leather',
      description: 'Demonstration unit with low delivery mileage.',
      availability: 'available',
      featured: 0,
      new_arrival: 0,
      vin: 'WAUAFAFL2CA123456',
      stock_number: 'VIN-8822',
      is_demo: 1,
    },
    {
      id: 'veh_bmw_m4',
      manufacturer_id: 'man_bmw',
      category_id: 'cat_sports',
      model: 'M4',
      variant: 'Competition',
      slug: 'bmw-m4-competition',
      year: 2025,
      condition: 'New',
      price: 92500,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '3.0L I6',
      horsepower: 503,
      torque: '650 Nm',
      acceleration: '3.8s 0-100 km/h',
      top_speed: '290 km/h',
      drivetrain: 'M xDrive',
      exterior_color: 'Frozen Brands Hatch Grey',
      interior_color: 'Black Merino',
      description: 'Track-capable coupe with M xDrive.',
      availability: 'available',
      featured: 1,
      new_arrival: 1,
      vin: 'WBSM99C56CC123456',
      stock_number: 'VIN-9012',
      is_demo: 0,
    },
    {
      id: 'veh_bmw_x7',
      manufacturer_id: 'man_bmw',
      category_id: 'cat_luxury_suv',
      model: 'X7',
      variant: 'M60i',
      slug: 'bmw-x7-m60i',
      year: 2025,
      condition: 'New',
      price: 108000,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '4.4L V8',
      horsepower: 523,
      torque: '750 Nm',
      acceleration: '4.5s 0-100 km/h',
      top_speed: '250 km/h',
      drivetrain: 'xDrive',
      exterior_color: 'Mineral White',
      interior_color: 'Merino Black',
      description: 'Full-size flagship SUV with seven-seat comfort.',
      availability: 'available',
      featured: 0,
      new_arrival: 1,
      vin: 'WBAJX9C56KC123456',
      stock_number: 'VIN-9013',
      is_demo: 0,
    },
    {
      id: 'veh_mercedes_sclass',
      manufacturer_id: 'man_mercedes',
      category_id: 'cat_luxury_sedan',
      model: 'S-Class',
      variant: 'S580',
      slug: 'mercedes-s580',
      year: 2025,
      condition: 'New',
      price: 118500,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '4.0L V8',
      horsepower: 496,
      torque: '700 Nm',
      acceleration: '4.6s 0-100 km/h',
      top_speed: '250 km/h',
      drivetrain: '4MATIC',
      exterior_color: 'Selenite Grey',
      interior_color: 'Nappa Black',
      description: 'Flagship luxury sedan with rear-seat executive package.',
      availability: 'available',
      featured: 1,
      new_arrival: 0,
      vin: 'WDDZF6KB5JA123456',
      stock_number: 'VIN-8144',
      is_demo: 0,
    },
    {
      id: 'veh_porsche_gt3',
      manufacturer_id: 'man_porsche',
      category_id: 'cat_super',
      model: '911',
      variant: 'GT3',
      slug: 'porsche-911-gt3',
      year: 2025,
      condition: 'New',
      price: 176000,
      currency: 'USD',
      mileage: null,
      transmission: 'Manual',
      fuel_type: 'Petrol',
      engine_capacity: '4.0L Flat-6',
      horsepower: 510,
      torque: '465 Nm',
      acceleration: '3.8s 0-100 km/h',
      top_speed: '318 km/h',
      drivetrain: 'RWD',
      exterior_color: 'Guards Red',
      interior_color: 'Black leather',
      description: 'Naturally aspirated track weapon with manual gearbox.',
      availability: 'available',
      featured: 1,
      new_arrival: 1,
      vin: 'WP0AA2990WS321225',
      stock_number: 'VIN-7711',
      is_demo: 0,
    },
    {
      id: 'veh_porsche_carrera',
      manufacturer_id: 'man_porsche',
      category_id: 'cat_sports',
      model: '911',
      variant: 'Carrera S',
      slug: 'porsche-911-carrera-s',
      year: 2025,
      condition: 'New',
      price: 134000,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '3.0L Flat-6',
      horsepower: 473,
      torque: '570 Nm',
      acceleration: '3.9s 0-100 km/h',
      top_speed: '308 km/h',
      drivetrain: 'RWD',
      exterior_color: 'Carrara White',
      interior_color: 'Race-Tex',
      description: 'Iconic sports coupe with rear-wheel drive purity.',
      availability: 'available',
      featured: 0,
      new_arrival: 0,
      vin: 'WP0CB2A98MS123456',
      stock_number: 'VIN-7712',
      is_demo: 0,
    },
    {
      id: 'veh_ferrari_sf90',
      manufacturer_id: 'man_ferrari',
      category_id: 'cat_super',
      model: 'SF90',
      variant: 'Stradale',
      slug: 'ferrari-sf90-stradale',
      year: 2024,
      condition: 'Pre-owned',
      price: 580000,
      currency: 'USD',
      mileage: 3200,
      transmission: 'Automatic',
      fuel_type: 'Hybrid',
      engine_capacity: '4.0L V8 + 3 electric motors',
      horsepower: 1000,
      torque: '800 Nm',
      acceleration: '2.5s 0-100 km/h',
      top_speed: '340 km/h',
      drivetrain: 'eAWD',
      exterior_color: 'Rosso Corsa',
      interior_color: 'Black Alcantara',
      description: 'Plug-in hybrid hypercar with 1,000 hp.',
      availability: 'available',
      featured: 1,
      new_arrival: 0,
      vin: 'ZFF89YJA4K0123456',
      stock_number: 'VIN-6611',
      is_demo: 0,
    },
    {
      id: 'veh_lamborghini_huracan',
      manufacturer_id: 'man_lamborghini',
      category_id: 'cat_super',
      model: 'Huracán',
      variant: 'EVO Spyder',
      slug: 'lamborghini-huracan-evo-spyder',
      year: 2024,
      condition: 'Pre-owned',
      price: 315000,
      currency: 'USD',
      mileage: 5100,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '5.2L V10',
      horsepower: 640,
      torque: '600 Nm',
      acceleration: '3.1s 0-100 km/h',
      top_speed: '324 km/h',
      drivetrain: 'AWD',
      exterior_color: 'Giallo Orion',
      interior_color: 'Ad Personam black',
      description: 'Open-top V10 with naturally aspirated scream.',
      availability: 'available',
      featured: 0,
      new_arrival: 0,
      vin: 'ZHWUU8ZD1NLA11468',
      stock_number: 'VIN-5511',
      is_demo: 0,
    },
    {
      id: 'veh_mclaren_750s',
      manufacturer_id: 'man_mclaren',
      category_id: 'cat_super',
      model: '750S',
      variant: null,
      slug: 'mclaren-750s',
      year: 2025,
      condition: 'New',
      price: 321000,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '4.0L V8',
      horsepower: 750,
      torque: '770 Nm',
      acceleration: '2.8s 0-100 km/h',
      top_speed: '332 km/h',
      drivetrain: 'RWD',
      exterior_color: 'McLaren Orange',
      interior_color: 'Black leather',
      description: 'Lightweight supercar built around the carbon MonoCage II.',
      availability: 'available',
      featured: 0,
      new_arrival: 1,
      vin: 'SBM11BKA4MW123456',
      stock_number: 'VIN-4411',
      is_demo: 0,
    },
    {
      id: 'veh_lexus_lx',
      manufacturer_id: 'man_lexus',
      category_id: 'cat_luxury_suv',
      model: 'LX',
      variant: '600',
      slug: 'lexus-lx-600',
      year: 2025,
      condition: 'New',
      price: 132000,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '3.5L V6 twin-turbo',
      horsepower: 415,
      torque: '650 Nm',
      acceleration: '6.4s 0-100 km/h',
      top_speed: '210 km/h',
      drivetrain: 'Full-time 4WD',
      exterior_color: 'Sonic Agate',
      interior_color: 'Black semi-aniline',
      description: 'Flagship luxury SUV with off-road capability.',
      availability: 'available',
      featured: 0,
      new_arrival: 1,
      vin: 'JTEBU5JR2JK123456',
      stock_number: 'VIN-3311',
      is_demo: 0,
    },
    {
      id: 'veh_toyota_landcruiser',
      manufacturer_id: 'man_toyota',
      category_id: 'cat_luxury_suv',
      model: 'Land Cruiser',
      variant: '300 Series',
      slug: 'toyota-land-cruiser-300',
      year: 2025,
      condition: 'New',
      price: 87000,
      currency: 'USD',
      mileage: null,
      transmission: 'Automatic',
      fuel_type: 'Petrol',
      engine_capacity: '3.5L V6 twin-turbo',
      horsepower: 409,
      torque: '650 Nm',
      acceleration: '6.9s 0-100 km/h',
      top_speed: '200 km/h',
      drivetrain: '4WD',
      exterior_color: 'White Pearl',
      interior_color: 'Black fabric',
      description: 'Legendary off-road SUV for every expedition.',
      availability: 'available',
      featured: 0,
      new_arrival: 0,
      vin: 'JTEBW5JR2JK123456',
      stock_number: 'VIN-2211',
      is_demo: 0,
    },
  ]

  const insertedVehicleIds: string[] = []
  for (const v of vehicles) {
    db.run(
      `INSERT INTO vehicles (id, manufacturer_id, category_id, model, variant, slug, year, condition, price, currency, mileage, transmission, fuel_type, engine_capacity, horsepower, torque, acceleration, top_speed, drivetrain, exterior_color, interior_color, description, availability, featured, new_arrival, stock_number, is_demo, vin, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        v.id,
        v.manufacturer_id,
        v.category_id,
        v.model,
        v.variant,
        v.slug,
        v.year,
        v.condition,
        v.price,
        v.currency,
        v.mileage,
        v.transmission,
        v.fuel_type,
        v.engine_capacity,
        v.horsepower,
        v.torque,
        v.acceleration,
        v.top_speed,
        v.drivetrain,
        v.exterior_color,
        v.interior_color,
        v.description,
        v.availability,
        v.featured,
        v.new_arrival,
        v.stock_number,
        v.is_demo,
        v.vin,
        NOW,
        NOW,
      ],
    )
    insertedVehicleIds.push(v.id)
  }

  // --- Vehicle images (primary + gallery) ---
  // One primary image per vehicle, plus extra gallery images for some.
  const imageRows: Array<{
    id: string
    vehicle_id: string
    url: string
    alt: string | null
    sort_order: number
    is_primary: number
  }> = [
    { id: 'img_1', vehicle_id: 'veh_audi_rs7', url: '/images/vehicles/audi/rs7.jpg', alt: 'Audi RS7 Performance front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_2', vehicle_id: 'veh_audi_rs7_demo', url: '/images/vehicles/audi/rs7.jpg', alt: 'Audi RS7 demo unit', sort_order: 1, is_primary: 1 },
    { id: 'img_3', vehicle_id: 'veh_bmw_m4', url: '/images/vehicles/bmw/m4.jpg', alt: 'BMW M4 Competition front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_4', vehicle_id: 'veh_bmw_x7', url: '/images/vehicles/bmw/x7.jpg', alt: 'BMW X7 M60i front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_5', vehicle_id: 'veh_mercedes_sclass', url: '/images/vehicles/mercedes/s-class.jpg', alt: 'Mercedes-Benz S580 front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_6', vehicle_id: 'veh_porsche_gt3', url: '/images/vehicles/porsche/911-gt3.jpg', alt: 'Porsche 911 GT3 front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_7', vehicle_id: 'veh_porsche_carrera', url: '/images/vehicles/porsche/911-carrera.jpg', alt: 'Porsche 911 Carrera S front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_8', vehicle_id: 'veh_ferrari_sf90', url: '/images/vehicles/ferrari/sf90.jpg', alt: 'Ferrari SF90 Stradale front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_9', vehicle_id: 'veh_lamborghini_huracan', url: '/images/vehicles/lamborghini/huracan.jpg', alt: 'Lamborghini Huracán EVO Spyder front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_10', vehicle_id: 'veh_mclaren_750s', url: '/images/vehicles/mclaren/750s.jpg', alt: 'McLaren 750S front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_11', vehicle_id: 'veh_lexus_lx', url: '/images/vehicles/lexus/lx.jpg', alt: 'Lexus LX 600 front three-quarter', sort_order: 1, is_primary: 1 },
    { id: 'img_12', vehicle_id: 'veh_toyota_landcruiser', url: '/images/vehicles/toyota/land-cruiser.jpg', alt: 'Toyota Land Cruiser 300 Series front three-quarter', sort_order: 1, is_primary: 1 },
  ]

  for (const img of imageRows) {
    db.run(
      `INSERT INTO vehicle_images (id, vehicle_id, url, alt, sort_order, is_primary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [img.id, img.vehicle_id, img.url, img.alt, img.sort_order, img.is_primary, NOW],
    )
  }

  return {
    manufacturers: 9,
    categories: 7,
    vehicles: vehicles.length,
    images: imageRows.length,
  }
}
