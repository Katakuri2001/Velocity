/**
 * Demo data seed for the in-memory database.
 *
 * Populates manufacturers, categories, vehicles, vehicle images, specifications,
 * features, customers, enquiries, test drives, favorites, homepage content,
 * showroom settings, and audit logs so the local development server has
 * realistic automotive showroom content to display.
 *
 * Image URLs point at static files committed in public/images/ so they resolve
 * immediately without Cloudflare R2. Vehicles without a matching genuine
 * photograph in the repo have image_url set to null (marked as unavailable)
 * rather than associating an incorrect vehicle photograph.
 *
 * All specifications are based on real manufacturer data where available.
 * Unverified specifications are left null rather than fabricated.
 */

import { db } from './db'
import crypto from 'crypto'

const NOW = new Date().toISOString()

const PBKDF2_ITERATIONS = 100_000
const PBKDF2_KEYLEN = 64
const PBKDF2_DIGEST = 'sha512'

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16)
  const derivedKey = crypto.pbkdf2Sync(
    password,
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST,
  )
  return `${salt.toString('hex')}:${derivedKey.toString('hex')}`
}

/**
 * Returns true if the database has already been seeded (roles table has rows).
 * Prevents duplicate data on re-seed / dev server restart.
 */
export async function isSeeded(): Promise<boolean> {
  const result = await db.query<{ count: number }>('SELECT COUNT(*) as count FROM roles')
  return result.rows.length > 0 && (result.rows[0] as { count: number }).count > 0
}

/**
 * Helper: check if a vehicle image file exists in the public repo.
 * We can't check the filesystem at seed time, so we define known-good
 * image URLs based on the manifest.json contents. Any vehicle not in
 * this list will have no primary image assigned.
 */
const KNOWN_VEHICLE_IMAGES: Record<string, string> = {
  'veh_audi_rs7': '/images/vehicles/audi/rs7.jpg',
  'veh_bmw_m4': '/images/vehicles/bmw/m4.jpg',
  'veh_bmw_x7': '/images/vehicles/bmw/x7.jpg',
  'veh_ferrari_sf90': '/images/vehicles/ferrari/sf90.jpg',
  'veh_lamborghini_huracan': '/images/vehicles/lamborghini/huracan.jpg',
  'veh_lexus_lx': '/images/vehicles/lexus/lx.jpg',
  'veh_mclaren_750s': '/images/vehicles/mclaren/750s.jpg',
  'veh_mercedes_sclass': '/images/vehicles/mercedes/s-class.jpg',
  'veh_porsche_gt3': '/images/vehicles/porsche/911-gt3.jpg',
  'veh_porsche_carrera': '/images/vehicles/porsche/911-carrera.jpg',
  'veh_toyota_landcruiser': '/images/vehicles/toyota/land-cruiser.jpg',
}

export async function seedDemoData() {
  // Idempotent: if the database is already seeded, do nothing.
  // Prevents duplicate primary key errors on dev server restart.
  if (await isSeeded()) return

  // ========================================================================
  // ROLES
  // ========================================================================
  db.run(
    `INSERT INTO roles (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    ['role_admin', 'admin', 'Administrator with full access', NOW, NOW],
  )
  db.run(
    `INSERT INTO roles (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    ['role_staff', 'staff', 'Staff member with limited access', NOW, NOW],
  )
  db.run(
    `INSERT INTO roles (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    ['role_customer', 'customer', 'Customer with basic access', NOW, NOW],
  )

  // ========================================================================
  // USERS
  // ========================================================================
  // Default admin user (development only)
  // Email: admin@velocity.showroom | Password: admin123
  db.run(
    `INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      'user_admin',
      'admin@velocity.showroom',
      'dbefc155171f2f5d032a2aaa3a6ee644:855a3773e6d324c10b12e29315f6c43dc7924f1e44e99e3bf1cfb95fb0d8b3d32b15f4212e2d8fc160fd18965e6d1c08c2876f1448680e737c12a8358c9f821d',
      'role_admin',
      1,
      NOW,
      NOW,
    ],
  )

  // Demo customers
  const customers = [
    {
      id: 'user_customer_1',
      email: 'sarah.chen@example.com',
      name: 'Sarah Chen',
      role_id: 'role_customer',
    },
    {
      id: 'user_customer_2',
      email: 'marcus.windsor@example.com',
      name: 'Marcus Windsor',
      role_id: 'role_customer',
    },
    {
      id: 'user_customer_3',
      email: 'elena.rossi@example.com',
      name: 'Elena Rossi',
      role_id: 'role_customer',
    },
    {
      id: 'user_customer_4',
      email: 'david.thompson@example.com',
      name: 'David Thompson',
      role_id: 'role_customer',
    },
  ]

  for (const c of customers) {
    db.run(
      `INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [c.id, c.email, hashPassword('customer123'), c.role_id, 1, NOW, NOW],
    )
  }

  // ========================================================================
  // MANUFACTURERS (25)
  // ========================================================================
  const manufacturers = [
    { id: 'man_lamborghini', name: 'Lamborghini', slug: 'lamborghini', logo_url: null, description: 'Italian luxury sports cars and SUVs founded in 1963.', country: 'Italy', founded: 1963, vehicle_count: 0 },
    { id: 'man_ferrari', name: 'Ferrari', slug: 'ferrari', logo_url: null, description: 'Italian luxury sports car manufacturer founded in 1947.', country: 'Italy', founded: 1947, vehicle_count: 0 },
    { id: 'man_mclaren', name: 'McLaren', slug: 'mclaren', logo_url: null, description: 'British luxury sports car manufacturer founded in 1963.', country: 'United Kingdom', founded: 1963, vehicle_count: 0 },
    { id: 'man_bugatti', name: 'Bugatti', slug: 'bugatti', logo_url: null, description: 'French hypercar manufacturer founded in 1909.', country: 'France', founded: 1909, vehicle_count: 0 },
    { id: 'man_koenigsegg', name: 'Koenigsegg', slug: 'koenigsegg', logo_url: null, description: 'Swedish high-performance sports car manufacturer founded in 1994.', country: 'Sweden', founded: 1994, vehicle_count: 0 },
    { id: 'man_pagani', name: 'Pagani', slug: 'pagani', logo_url: null, description: 'Italian hypercar manufacturer founded in 1992.', country: 'Italy', founded: 1992, vehicle_count: 0 },
    { id: 'man_aston_martin', name: 'Aston Martin', slug: 'aston-martin', logo_url: null, description: 'British luxury grand tourer manufacturer founded in 1913.', country: 'United Kingdom', founded: 1913, vehicle_count: 0 },
    { id: 'man_maserati', name: 'Maserati', slug: 'maserati', logo_url: null, description: 'Italian luxury vehicle manufacturer founded in 1914.', country: 'Italy', founded: 1914, vehicle_count: 0 },
    { id: 'man_mercedes', name: 'Mercedes-Benz', slug: 'mercedes-benz', logo_url: null, description: 'German luxury and commercial vehicle manufacturer founded in 1926.', country: 'Germany', founded: 1926, vehicle_count: 0 },
    { id: 'man_bmw', name: 'BMW', slug: 'bmw', logo_url: null, description: 'German luxury vehicle and motorcycle manufacturer founded in 1916.', country: 'Germany', founded: 1916, vehicle_count: 0 },
    { id: 'man_porsche', name: 'Porsche', slug: 'porsche', logo_url: null, description: 'German automobile manufacturer specializing in high-performance sports cars.', country: 'Germany', founded: 1931, vehicle_count: 0 },
    { id: 'man_audi', name: 'Audi', slug: 'audi', logo_url: null, description: 'German automobile manufacturer specializing in premium vehicles.', country: 'Germany', founded: 1909, vehicle_count: 0 },
    { id: 'man_bentley', name: 'Bentley', slug: 'bentley', logo_url: null, description: 'British luxury automobile manufacturer founded in 1919.', country: 'United Kingdom', founded: 1919, vehicle_count: 0 },
    { id: 'man_rolls_royce', name: 'Rolls-Royce', slug: 'rolls-royce', logo_url: null, description: 'British luxury automobile manufacturer founded in 1904.', country: 'United Kingdom', founded: 1904, vehicle_count: 0 },
    { id: 'man_lexus', name: 'Lexus', slug: 'lexus', logo_url: null, description: 'Japanese luxury vehicle division of Toyota founded in 1989.', country: 'Japan', founded: 1989, vehicle_count: 0 },
    { id: 'man_genesis', name: 'Genesis', slug: 'genesis', logo_url: null, description: 'South Korean luxury vehicle division of Hyundai founded in 2015.', country: 'South Korea', founded: 2015, vehicle_count: 0 },
    { id: 'man_chevrolet', name: 'Chevrolet', slug: 'chevrolet', logo_url: null, description: 'American automobile division of General Motors founded in 1911.', country: 'United States', founded: 1911, vehicle_count: 0 },
    { id: 'man_ford', name: 'Ford', slug: 'ford', logo_url: null, description: 'American multinational automobile manufacturer founded in 1903.', country: 'United States', founded: 1903, vehicle_count: 0 },
    { id: 'man_nissan', name: 'Nissan', slug: 'nissan', logo_url: null, description: 'Japanese multinational automobile manufacturer founded in 1933.', country: 'Japan', founded: 1933, vehicle_count: 0 },
    { id: 'man_toyota', name: 'Toyota', slug: 'toyota', logo_url: null, description: 'Japanese multinational automobile manufacturer founded in 1937.', country: 'Japan', founded: 1937, vehicle_count: 0 },
    { id: 'man_subaru', name: 'Subaru', slug: 'subaru', logo_url: null, description: 'Japanese automobile manufacturer founded in 1953.', country: 'Japan', founded: 1953, vehicle_count: 0 },
    { id: 'man_mazda', name: 'Mazda', slug: 'mazda', logo_url: null, description: 'Japanese automobile manufacturer founded in 1920.', country: 'Japan', founded: 1920, vehicle_count: 0 },
    { id: 'man_dodge', name: 'Dodge', slug: 'dodge', logo_url: null, description: 'American automobile brand founded in 1900.', country: 'United States', founded: 1900, vehicle_count: 0 },
    { id: 'man_jaguar', name: 'Jaguar', slug: 'jaguar', logo_url: null, description: 'British luxury vehicle manufacturer founded in 1922.', country: 'United Kingdom', founded: 1922, vehicle_count: 0 },
    { id: 'man_range_rover', name: 'Range Rover', slug: 'range-rover', logo_url: null, description: 'British luxury SUV brand under Land Rover founded in 1970.', country: 'United Kingdom', founded: 1970, vehicle_count: 0 },
  ]

  for (const m of manufacturers) {
    db.run(
      `INSERT INTO manufacturers (id, name, slug, logo_url, description, is_active, vehicle_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.id, m.name, m.slug, m.logo_url, m.description, 1, m.vehicle_count, NOW, NOW],
    )
  }

  // ========================================================================
  // VEHICLE CATEGORIES (12)
  // ========================================================================
  const categories = [
    { id: 'cat_supercars', name: 'Supercars', slug: 'supercars', image_url: '/images/categories/supercars.jpg', description: 'Extreme performance, exotic design.', sort_order: 1 },
    { id: 'cat_hypercars', name: 'Hypercars', slug: 'hypercars', image_url: null, description: 'The pinnacle of automotive engineering and speed.', sort_order: 2 },
    { id: 'cat_sports', name: 'Sports Cars', slug: 'sports-cars', image_url: '/images/categories/sports-cars.jpg', description: 'Agile, driver-focused machines.', sort_order: 3 },
    { id: 'cat_luxury_sedan', name: 'Luxury Sedans', slug: 'luxury-sedans', image_url: '/images/categories/luxury-sedans.jpg', description: 'Refined comfort and presence.', sort_order: 4 },
    { id: 'cat_luxury_suv', name: 'Luxury SUVs', slug: 'luxury-suvs', image_url: '/images/categories/luxury-suvs.jpg', description: 'Commanding elevation and capability.', sort_order: 5 },
    { id: 'cat_coupe', name: 'Coupes', slug: 'coupes', image_url: null, description: 'Two-door elegance with performance focus.', sort_order: 6 },
    { id: 'cat_convertible', name: 'Convertibles', slug: 'convertibles', image_url: null, description: 'Open-top driving pleasure.', sort_order: 7 },
    { id: 'cat_electric', name: 'Electric Vehicles', slug: 'electric-vehicles', image_url: '/images/categories/electric-vehicles.jpg', description: 'Zero-emission performance.', sort_order: 8 },
    { id: 'cat_grand_tourer', name: 'Grand Tourers', slug: 'grand-tourers', image_url: null, description: 'High-speed, long-distance comfort.', sort_order: 9 },
    { id: 'cat_classic', name: 'Classic Cars', slug: 'classic-cars', image_url: '/images/categories/classic-cars.jpg', description: 'Timeless icons.', sort_order: 10 },
    { id: 'cat_pickup', name: 'Pickup Trucks', slug: 'pickup-trucks', image_url: null, description: 'Power and utility combined.', sort_order: 11 },
    { id: 'cat_hybrid', name: 'Hybrid Vehicles', slug: 'hybrid-vehicles', image_url: '/images/categories/hybrid-vehicles.jpg', description: 'The best of both worlds.', sort_order: 12 },
  ]

  for (const c of categories) {
    db.run(
      `INSERT INTO vehicle_categories (id, name, slug, image_url, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [c.id, c.name, c.slug, c.image_url, c.description, c.sort_order, NOW],
    )
  }

  // ========================================================================
  // VEHICLES (55)
  // ========================================================================
  // Vehicles without a matching image in public/images/vehicles/ will have
  // image_url null — per project rules, we do not associate incorrect photos.
  const vehicles = [
    // Lamborghini
    {
      id: 'veh_lamborghini_aventador_svj',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_hypercars',
      model: 'Aventador SVJ', variant: null, slug: 'lamborghini-aventador-svj', year: 2022,
      condition: 'New', price: 573970, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.5L V12',
      horsepower: 770, torque: '720 Nm', acceleration: '2.8s 0-100 km/h', top_speed: '350 km/h',
      drivetrain: 'AWD', exterior_color: 'Giallo Orion', interior_color: 'Ad Personam Black',
      description: 'The Lamborghini Aventador SVJ represents the extreme end of Lamborghini\'s naturally aspirated V12 engineering. Featuring the ALA 2.0 active aerodynamics system, aggressive aerodynamic design, and a 6.5-liter V12 engine producing 770 hp, the SVJ delivers an unmistakable supercar experience with track-focused precision.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'ZHWUJ9ZD9NLA12345', stock_number: 'VIN-001', is_demo: 0,
    },
    {
      id: 'veh_lamborghini_aventador_s',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_supercars',
      model: 'Aventador S', variant: null, slug: 'lamborghini-aventador-s', year: 2019,
      condition: 'Pre-owned', price: 421000, currency: 'USD', mileage: 8500,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.5L V12',
      horsepower: 740, torque: '690 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '350 km/h',
      drivetrain: 'AWD', exterior_color: 'Giallo Spica', interior_color: 'Black Alcantara',
      description: 'The Aventador S sharpens the original Aventador with revised aerodynamics, new rear-wheel steering, and an additional 40 hp from its 6.5-liter V12. A true Italian supercar with scissor doors and an unforgettable V12 soundtrack.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZHWUC1ZD7DLA01536', stock_number: 'VIN-002', is_demo: 0,
    },
    {
      id: 'veh_lamborghini_huracan_sto',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_sports',
      model: 'Huracán STO', variant: null, slug: 'lamborghini-huracan-sto', year: 2022,
      condition: 'New', price: 327838, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '5.2L V10',
      horsepower: 640, torque: '565 Nm', acceleration: '3.0s 0-100 km/h', top_speed: '310 km/h',
      drivetrain: 'RWD', exterior_color: 'Giallo Diana', interior_color: 'Black Alcantara',
      description: 'The Huracán STO (Super Trofeo Omologata) brings Lamborghini\'s Super Trofeo race car to the road. With a 5.2-liter V12 producing 640 hp, extensive aerodynamic elements, and a lightweighted body, this is a track-capable street car.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'ZHWUU8ZD1NLA11468', stock_number: 'VIN-003', is_demo: 0,
    },
    {
      id: 'veh_lamborghini_huracan_evo',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_sports',
      model: 'Huracán EVO', variant: null, slug: 'lamborghini-huracan-evo', year: 2021,
      condition: 'Pre-owned', price: 261274, currency: 'USD', mileage: 12000,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '5.2L V10',
      horsepower: 631, torque: '600 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '325 km/h',
      drivetrain: 'AWD', exterior_color: 'Rosso Mars', interior_color: 'Ad Personam Black',
      description: 'The Huracán EVO refines Lamborghini\'s V10 supercar with LDVI (Lamborghini Dinamica Veicolo Integrated) technology, predictive logic, and improved aerodynamics. A driver-focused supercar with everyday usability.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZHWUU8ZD1NLA11469', stock_number: 'VIN-004', is_demo: 0,
    },
    {
      id: 'veh_lamborghini_revuelto',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_hypercars',
      model: 'Revuelto', variant: null, slug: 'lamborghini-revuelto', year: 2024,
      condition: 'New', price: 600000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '6.5L V12 + 3 electric motors',
      horsepower: 1015, torque: 'N/A', acceleration: '2.5s 0-100 km/h', top_speed: '350+ km/h',
      drivetrain: 'AWD', exterior_color: 'Rosso Efesto', interior_color: 'Black leather',
      description: 'Lamborghini\'s first plug-in hybrid supercar replaces the Aventador with a 6.5-liter V12 paired with three electric motors for a combined 1,015 hp. A new era of Lamborghini performance begins here.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'ZHWUR1ZD5RLA00001', stock_number: 'VIN-005', is_demo: 0,
    },
    {
      id: 'veh_lamborghini_urus_performante',
      manufacturer_id: 'man_lamborghini', category_id: 'cat_luxury_suv',
      model: 'Urus Performante', variant: null, slug: 'lamborghini-urus-performante', year: 2023,
      condition: 'New', price: 235000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 657, torque: '850 Nm', acceleration: '3.3s 0-100 km/h', top_speed: '306 km/h',
      drivetrain: 'AWD', exterior_color: 'Giallo Inti', interior_color: 'Black leather',
      description: 'The Urus Performante is the track-focused version of Lamborghini\'s super SUV. With 657 hp from a 4.0-liter twin-turbo V8, stripped weight, and sharpened dynamics, it blends supercar performance with SUV versatility.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZHWUP1ZD6PLA00002', stock_number: 'VIN-006', is_demo: 0,
    },
    // Ferrari
    {
      id: 'veh_ferrari_sf90',
      manufacturer_id: 'man_ferrari', category_id: 'cat_hypercars',
      model: 'SF90 Stradale', variant: null, slug: 'ferrari-sf90-stradale', year: 2021,
      condition: 'Pre-owned', price: 627000, currency: 'USD', mileage: 3200,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '4.0L V8 + 3 electric motors',
      horsepower: 1000, torque: '800 Nm', acceleration: '2.5s 0-100 km/h', top_speed: '340 km/h',
      drivetrain: 'eAWD', exterior_color: 'Rosso Corsa', interior_color: 'Black Alcantara',
      description: 'Ferrari\'s first plug-in hybrid production car. The SF90 Stradale combines a twin-turbo V8 with three electric motors for 1,000 hp, delivering Ferrari performance with electric-only capability for short distances.',
      availability: 'available', featured: 1, new_arrival: 0, vin: 'ZFF89YJA4K0123456', stock_number: 'VIN-007', is_demo: 0,
    },
    {
      id: 'veh_ferrari_296_gtb',
      manufacturer_id: 'man_ferrari', category_id: 'cat_supercars',
      model: '296 GTB', variant: null, slug: 'ferrari-296-gtb', year: 2022,
      condition: 'New', price: 338000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '3.0L V6 + electric motor',
      horsepower: 830, torque: '740 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '330 km/h',
      drivetrain: 'RWD', exterior_color: 'Rosso Scuderia', interior_color: 'Black leather',
      description: 'The 296 GTB marks Ferrari\'s return to a six-cylinder configuration with a 3.0-liter twin-turbo V6 paired with an electric motor. 830 hp in a lightweight mid-engine chassis defines modern Ferrari sports car engineering.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'ZFF93YJA4L0123456', stock_number: 'VIN-008', is_demo: 0,
    },
    {
      id: 'veh_ferrari_488_pista',
      manufacturer_id: 'man_ferrari', category_id: 'cat_supercars',
      model: '488 Pista', variant: null, slug: 'ferrari-488-pista', year: 2019,
      condition: 'Pre-owned', price: 350000, currency: 'USD', mileage: 5600,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.9L V8 twin-turbo',
      horsepower: 720, torque: '770 Nm', acceleration: '2.85s 0-100 km/h', top_speed: '340 km/h',
      drivetrain: 'RWD', exterior_color: 'Rosso Corsa', interior_color: 'Daytona Black',
      description: 'The 488 Pista is Ferrari\'s track-focused 488 variant, inspired by the 488 Challenge race car. With 720 hp from a 3.9-liter twin-turbo V8, extensive aerodynamics, and lightweight construction, it is a driver\'s supercar.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZFF86YJA5K0123456', stock_number: 'VIN-009', is_demo: 0,
    },
    {
      id: 'veh_ferrari_f8_tributo',
      manufacturer_id: 'man_ferrari', category_id: 'cat_supercars',
      model: 'F8 Tributo', variant: null, slug: 'ferrari-f8-tributo', year: 2020,
      condition: 'Pre-owned', price: 276000, currency: 'USD', mileage: 9800,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.9L V8 twin-turbo',
      horsepower: 720, torque: '770 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '340 km/h',
      drivetrain: 'RWD', exterior_color: 'Rosso Corsa', interior_color: 'Black leather',
      description: 'The F8 Tributo pays homage to Ferrari\'s most powerful V8 engines. With 720 hp, revised aerodynamics, and Ferrari Side Slip Control, it offers accessible supercar performance with everyday refinement.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZFF87YJA6L0123456', stock_number: 'VIN-010', is_demo: 0,
    },
    {
      id: 'veh_ferrari_812_superfast',
      manufacturer_id: 'man_ferrari', category_id: 'cat_grand_tourer',
      model: '812 Superfast', variant: null, slug: 'ferrari-812-superfast', year: 2019,
      condition: 'Pre-owned', price: 335000, currency: 'USD', mileage: 7400,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.5L V12',
      horsepower: 800, torque: '718 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '340 km/h',
      drivetrain: 'RWD', exterior_color: 'Rosso Corsa', interior_color: 'Cuoio',
      description: 'The 812 Superfast succeeded the F12berlinetta with a naturally aspirated 6.5-liter V12 producing 800 hp — Ferrari\'s most powerful naturally aspirated production engine. A grand tourer built for speed and comfort.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'ZFF88YJA7J0123456', stock_number: 'VIN-011', is_demo: 0,
    },
    {
      id: 'veh_ferrari_purosangue',
      manufacturer_id: 'man_ferrari', category_id: 'cat_luxury_suv',
      model: 'Purosangue', variant: null, slug: 'ferrari-purosangue', year: 2023,
      condition: 'New', price: 400000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.5L V12',
      horsepower: 725, torque: '716 Nm', acceleration: '3.3s 0-100 km/h', top_speed: '310 km/h',
      drivetrain: 'AWD', exterior_color: 'Rosso Purosangue', interior_color: 'Black leather',
      description: 'Ferrari\'s first four-door, four-seat model. The Purosangue combines a naturally aspirated 6.5-liter V12 producing 725 hp with SUV practicality, redefining what a Ferrari can be without compromising on performance.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'ZFF95YJA5M0123456', stock_number: 'VIN-012', is_demo: 0,
    },
    // McLaren
    {
      id: 'veh_mclaren_750s',
      manufacturer_id: 'man_mclaren', category_id: 'cat_supercars',
      model: '750S', variant: null, slug: 'mclaren-750s', year: 2024,
      condition: 'New', price: 321000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 750, torque: '770 Nm', acceleration: '2.8s 0-100 km/h', top_speed: '332 km/h',
      drivetrain: 'RWD', exterior_color: 'McLaren Orange', interior_color: 'Black leather',
      description: 'Lightweight supercar built around the carbon MonoCage II chassis. The 750S improves on the 720S with more power, less weight, and sharper handling — a purist\'s supercar.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'SBM11BKA4MW123456', stock_number: 'VIN-013', is_demo: 0,
    },
    {
      id: 'veh_mclaren_720s',
      manufacturer_id: 'man_mclaren', category_id: 'cat_supercars',
      model: '720S', variant: null, slug: 'mclaren-720s', year: 2019,
      condition: 'Pre-owned', price: 299000, currency: 'USD', mileage: 6300,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 720, torque: '770 Nm', acceleration: '2.8s 0-100 km/h', top_speed: '341 km/h',
      drivetrain: 'RWD', exterior_color: 'Volcano Orange', interior_color: 'Black leather',
      description: 'The 720S established McLaren\'s modern supercar formula with a carbon fiber MonoCage II, 720 hp from a twin-turbo V8, and active aerodynamics. A benchmark in driver engagement.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'SBM10BKA2MW123456', stock_number: 'VIN-014', is_demo: 0,
    },
    {
      id: 'veh_mclaren_artura',
      manufacturer_id: 'man_mclaren', category_id: 'cat_supercars',
      model: 'Artura', variant: null, slug: 'mclaren-artura', year: 2023,
      condition: 'New', price: 238000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '3.0L V6 twin-turbo + electric',
      horsepower: 690, torque: '720 Nm', acceleration: '3.0s 0-100 km/h', top_speed: '305 km/h',
      drivetrain: 'RWD', exterior_color: 'Papaya Spark', interior_color: 'Black leather',
      description: 'McLaren\'s first series-production hybrid supercar. The Artura pairs a 3.0-liter twin-turbo V6 with an electric motor for 690 hp in a lightweight carbon fiber architecture.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'SBM12BKA3NW123456', stock_number: 'VIN-015', is_demo: 0,
    },
    {
      id: 'veh_mclaren_gt',
      manufacturer_id: 'man_mclaren', category_id: 'cat_grand_tourer',
      model: 'GT', variant: null, slug: 'mclaren-gt', year: 2025,
      condition: 'New', price: 180000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 635, torque: '630 Nm', acceleration: '3.2s 0-100 km/h', top_speed: '326 km/h',
      drivetrain: 'RWD', exterior_color: 'Volcano Orange', interior_color: 'Light cream',
      description: 'McLaren\'s grand tourer blends supercar performance with long-distance comfort. The GT offers a more compliant ride, additional luggage space, and 635 hp from a twin-turbo V8.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'SBM13BKA4OW123456', stock_number: 'VIN-016', is_demo: 0,
    },
    // Mercedes-Benz
    {
      id: 'veh_mercedes_amg_gt_63s',
      manufacturer_id: 'man_mercedes', category_id: 'cat_grand_tourer',
      model: 'AMG GT 63 S', variant: null, slug: 'mercedes-amg-gt-63s', year: 2023,
      condition: 'New', price: 170000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 biturbo',
      horsepower: 639, torque: '900 Nm', acceleration: '3.1s 0-100 km/h', top_speed: '315 km/h',
      drivetrain: 'AWD', exterior_color: 'Opalite White', interior_color: 'Black Nappa',
      description: 'The flagship Mercedes-AMG GT combines a 4.0-liter biturbo V8 producing 639 hp with 4MATIC+ all-wheel drive and a luxurious grand touring cabin. Performance and comfort in one package.',
      availability: 'available', featured: 1, new_arrival: 0, vin: 'WDD2K6JB5JA123456', stock_number: 'VIN-017', is_demo: 0,
    },
    {
      id: 'veh_mercedes_amg_gt',
      manufacturer_id: 'man_mercedes', category_id: 'cat_sports',
      model: 'AMG GT', variant: null, slug: 'mercedes-amg-gt', year: 2024,
      condition: 'New', price: 128000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 biturbo',
      horsepower: 577, torque: '700 Nm', acceleration: '3.5s 0-100 km/h', top_speed: '310 km/h',
      drivetrain: 'AWD', exterior_color: 'Designo Diamond White', interior_color: 'Black Nappa',
      description: 'The Mercedes-AMG GT is a front-mid-engine sports car with a 4.0-liter biturbo V8 producing 577 hp. Sleek proportions, a long hood, and AMG performance define this modern grand tourer.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WDD2K5JB4LA123456', stock_number: 'VIN-018', is_demo: 0,
    },
    {
      id: 'veh_mercedes_sclass',
      manufacturer_id: 'man_mercedes', category_id: 'cat_luxury_sedan',
      model: 'S-Class S580', variant: null, slug: 'mercedes-s580', year: 2024,
      condition: 'New', price: 118500, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 biturbo',
      horsepower: 496, torque: '700 Nm', acceleration: '4.6s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: '4MATIC', exterior_color: 'Selenite Grey', interior_color: 'Nappa Black',
      description: 'The Mercedes-Benz S-Class is the benchmark for luxury sedans. The S580 combines a 4.0-liter biturbo V8 with advanced suspension, a hyper screen dashboard, and rear-seat executive comfort.',
      availability: 'available', featured: 1, new_arrival: 0, vin: 'WDDZF6KB5JA123456', stock_number: 'VIN-019', is_demo: 0,
    },
    {
      id: 'veh_mercedes_g63',
      manufacturer_id: 'man_mercedes', category_id: 'cat_luxury_suv',
      model: 'G-Class G63', variant: null, slug: 'mercedes-g63', year: 2023,
      condition: 'New', price: 180000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 biturbo',
      horsepower: 577, torque: '850 Nm', acceleration: '4.4s 0-100 km/h', top_speed: '220 km/h',
      drivetrain: 'AWD', exterior_color: 'Obsidian Black', interior_color: 'Manufaktur Black',
      description: 'The G-Class G63 is an icon — a boxy, off-road-capable SUV with a hand-built 4.0-liter biturbo V8 producing 577 hp. Timeless design meets modern Mercedes luxury and AMG performance.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WDA4G6JB3NA123456', stock_number: 'VIN-020', is_demo: 0,
    },
    // BMW
    {
      id: 'veh_bmw_m4',
      manufacturer_id: 'man_bmw', category_id: 'cat_sports',
      model: 'M4 Competition', variant: null, slug: 'bmw-m4-competition', year: 2024,
      condition: 'New', price: 92500, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.0L I6 twin-turbo',
      horsepower: 503, torque: '650 Nm', acceleration: '3.8s 0-100 km/h', top_speed: '290 km/h',
      drivetrain: 'M xDrive', exterior_color: 'Frozen Brands Hatch Grey', interior_color: 'Black Merino',
      description: 'Track-capable coupe with M xDrive. The M4 Competition combines a 3.0-liter twin-turbo inline-six producing 503 hp with all-wheel drive and BMW\'s signature driving dynamics.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'WBSM99C56CC123456', stock_number: 'VIN-021', is_demo: 0,
    },
    {
      id: 'veh_bmw_m3',
      manufacturer_id: 'man_bmw', category_id: 'cat_sports',
      model: 'M3 Competition', variant: null, slug: 'bmw-m3-competition', year: 2023,
      condition: 'New', price: 84000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.0L I6 twin-turbo',
      horsepower: 503, torque: '650 Nm', acceleration: '3.8s 0-100 km/h', top_speed: '290 km/h',
      drivetrain: 'AWD', exterior_color: 'Sao Paulo Yellow', interior_color: 'Black Merino',
      description: 'The M3 Competition is BMW\'s sports sedan benchmark. A 3.0-liter twin-turbo inline-six with 503 hp, M xDrive, and a driver-focused cockpit make it a daily supercar.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WBS6H9C56NC123456', stock_number: 'VIN-022', is_demo: 0,
    },
    {
      id: 'veh_bmw_m5',
      manufacturer_id: 'man_bmw', category_id: 'cat_luxury_sedan',
      model: 'M5', variant: null, slug: 'bmw-m5', year: 2025,
      condition: 'New', price: 115000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '4.4L V8 twin-turbo hybrid',
      horsepower: 727, torque: '1000 Nm', acceleration: '3.4s 0-100 km/h', top_speed: '305 km/h',
      drivetrain: 'AWD', exterior_color: 'Skyscraper Grey', interior_color: 'Black Merino',
      description: 'The new BMW M5 combines a 4.4-liter twin-turbo V8 with an electric motor for 727 hp and 1,000 Nm of torque. M xDrive with 2WD mode and a luxurious executive sedan cabin.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'WBS7N9C56PC123456', stock_number: 'VIN-023', is_demo: 0,
    },
    {
      id: 'veh_bmw_x7',
      manufacturer_id: 'man_bmw', category_id: 'cat_luxury_suv',
      model: 'X7 M60i', variant: null, slug: 'bmw-x7-m60i', year: 2025,
      condition: 'New', price: 108000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.4L V8 twin-turbo',
      horsepower: 530, torque: '750 Nm', acceleration: '4.5s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'xDrive', exterior_color: 'Mineral White', interior_color: 'Merino Black',
      description: 'BMW\'s full-size flagship SUV with seven-seat comfort. The X7 M60i combines a 4.4-liter twin-turbo V8 with luxury appointments and off-road capability.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'WBAJX9C56KC123456', stock_number: 'VIN-024', is_demo: 0,
    },
    // Porsche
    {
      id: 'veh_porsche_gt3_rs',
      manufacturer_id: 'man_porsche', category_id: 'cat_supercars',
      model: '911 GT3 RS', variant: null, slug: 'porsche-911-gt3-rs', year: 2023,
      condition: 'New', price: 223000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L Flat-6',
      horsepower: 525, torque: '465 Nm', acceleration: '3.2s 0-100 km/h', top_speed: '296 km/h',
      drivetrain: 'RWD', exterior_color: 'Guards Red', interior_color: 'Race-Tex',
      description: 'The 911 GT3 RS is Porsche\'s track-focused 911 variant with a naturally aspirated 4.0-liter flat-six producing 525 hp. Extensive aerodynamics, a lightweighted body, and PDK transmission make it a track weapon.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'WP0AA2M9XPS123456', stock_number: 'VIN-025', is_demo: 0,
    },
    {
      id: 'veh_porsche_turbo_s',
      manufacturer_id: 'man_porsche', category_id: 'cat_supercars',
      model: '911 Turbo S', variant: null, slug: 'porsche-911-turbo-s', year: 2022,
      condition: 'Pre-owned', price: 219000, currency: 'USD', mileage: 4100,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.7L Flat-6 twin-turbo',
      horsepower: 650, torque: '800 Nm', acceleration: '2.7s 0-100 km/h', top_speed: '330 km/h',
      drivetrain: 'AWD', exterior_color: 'Carrara White', interior_color: 'Black leather',
      description: 'The 911 Turbo S is Porsche\'s everyday supercar with a twin-turbo flat-six producing 650 hp, all-wheel drive, and luxury grand touring comfort. 0-100 km/h in 2.7 seconds.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WP0CD2A98MS123456', stock_number: 'VIN-026', is_demo: 0,
    },
    {
      id: 'veh_porsche_carrera_gts',
      manufacturer_id: 'man_porsche', category_id: 'cat_sports',
      model: '911 Carrera GTS', variant: null, slug: 'porsche-911-carrera-gts', year: 2022,
      condition: 'New', price: 148000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.0L Flat-6 twin-turbo',
      horsepower: 480, torque: '570 Nm', acceleration: '3.5s 0-100 km/h', top_speed: '312 km/h',
      drivetrain: 'RWD', exterior_color: 'Crayon', interior_color: 'Black leather',
      description: 'The 911 Carrera GTS sits at the top of the Carrera range with a 3.0-liter twin-turbo flat-six producing 480 hp, Sport Chrono Package, and rear-wheel drive purity.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WP0CB2A98OS123456', stock_number: 'VIN-027', is_demo: 0,
    },
    {
      id: 'veh_porsche_718_gt4_rs',
      manufacturer_id: 'man_porsche', category_id: 'cat_sports',
      model: '718 Cayman GT4 RS', variant: null, slug: 'porsche-718-cayman-gt4-rs', year: 2022,
      condition: 'New', price: 144000, currency: 'USD', mileage: null,
      transmission: 'Manual', fuel_type: 'Petrol', engine_capacity: '4.0L Flat-6',
      horsepower: 500, torque: '450 Nm', acceleration: '3.4s 0-100 km/h', top_speed: '315 km/h',
      drivetrain: 'RWD', exterior_color: 'Neodymium Grey', interior_color: 'Race-Tex',
      description: 'The 718 Cayman GT4 RS uses the 911 GT3\'s 4.0-liter naturally aspirated flat-six (500 hp) in a mid-engine chassis. A lightweight, driver-focused sports car for purists.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WP0AB2A89MS123456', stock_number: 'VIN-028', is_demo: 0,
    },
    {
      id: 'veh_porsche_taycan',
      manufacturer_id: 'man_porsche', category_id: 'cat_electric',
      model: 'Taycan Turbo S', variant: null, slug: 'porsche-taycan-turbo-s', year: 2023,
      condition: 'New', price: 188000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Dual electric motors',
      horsepower: 761, torque: '1050 Nm', acceleration: '2.7s 0-100 km/h', top_speed: '290 km/h',
      drivetrain: 'AWD', exterior_color: 'Frozen Berry', interior_color: 'Black Race-Tex',
      description: 'Porsche\'s first all-electric sports car. The Taycan Turbo S delivers 761 hp from dual electric motors, 800-volt architecture for fast charging, and Porsche driving dynamics without emissions.',
      availability: 'available', featured: 1, new_arrival: 0, vin: 'WP1AC2A21PA123456', stock_number: 'VIN-029', is_demo: 0,
    },
    {
      id: 'veh_porsche_cayenne',
      manufacturer_id: 'man_porsche', category_id: 'cat_luxury_suv',
      model: 'Cayenne Turbo GT', variant: null, slug: 'porsche-cayenne-turbo-gt', year: 2022,
      condition: 'New', price: 191000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 640, torque: '850 Nm', acceleration: '3.3s 0-100 km/h', top_speed: '300 km/h',
      drivetrain: 'AWD', exterior_color: 'Crayon', interior_color: 'Black leather',
      description: 'The Cayenne Turbo GT is Porsche\'s fastest SUV with a 4.0-liter twin-turbo V8 producing 640 hp. Track-focused suspension, lightweight components, and SUV practicality combined.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WP1AA2Y26NL123456', stock_number: 'VIN-030', is_demo: 0,
    },
    // Audi
    {
      id: 'veh_audi_r8',
      manufacturer_id: 'man_audi', category_id: 'cat_supercars',
      model: 'R8 V10 Performance', variant: null, slug: 'audi-r8-v10-performance', year: 2021,
      condition: 'Pre-owned', price: 200000, currency: 'USD', mileage: 4500,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '5.2L V10',
      horsepower: 620, torque: '580 Nm', acceleration: '3.1s 0-100 km/h', top_speed: '331 km/h',
      drivetrain: 'quattro AWD', exterior_color: 'Kyalami Green', interior_color: 'Black leather',
      description: 'The Audi R8 V10 Performance is Audi\'s mid-engine supercar with a naturally aspirated 5.2-liter V10 producing 620 hp. quattro all-wheel drive, laser headlights, and everyday usability.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WUA9Z7C56JCA123456', stock_number: 'VIN-031', is_demo: 0,
    },
    {
      id: 'veh_audi_rs7',
      manufacturer_id: 'man_audi', category_id: 'cat_grand_tourer',
      model: 'RS7 Performance', variant: null, slug: 'audi-rs7-performance', year: 2025,
      condition: 'New', price: 134900, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 630, torque: '850 Nm', acceleration: '3.6s 0-100 km/h', top_speed: '305 km/h',
      drivetrain: 'quattro AWD', exterior_color: 'Nardo Grey', interior_color: 'Black leather',
      description: 'Liftback performance with quattro all-wheel drive. The RS7 Performance combines a 4.0-liter twin-turbo V8 with a practical liftback body and Audi\'s signature quattro system.',
      availability: 'available', featured: 1, new_arrival: 1, vin: 'WAU9Z7C56JCA12345', stock_number: 'VIN-032', is_demo: 0,
    },
    {
      id: 'veh_audi_rs6',
      manufacturer_id: 'man_audi', category_id: 'cat_sports',
      model: 'RS6 Avant', variant: null, slug: 'audi-rs6-avant', year: 2024,
      condition: 'New', price: 125000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.0L V8 twin-turbo',
      horsepower: 630, torque: '850 Nm', acceleration: '3.5s 0-100 km/h', top_speed: '305 km/h',
      drivetrain: 'quattro AWD', exterior_color: 'District Green', interior_color: 'Black leather',
      description: 'The RS6 Avant is Audi\'s legendary wagon-supercar with 630 hp from a 4.0-liter twin-turbo V8, quattro AWD, and enormous practicality. The ultimate daily supercar.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WAU9Z7C56RCA123456', stock_number: 'VIN-033', is_demo: 0,
    },
    {
      id: 'veh_audi_etron',
      manufacturer_id: 'man_audi', category_id: 'cat_electric',
      model: 'e-tron GT', variant: null, slug: 'audi-etron-gt', year: 2024,
      condition: 'New', price: 102000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Dual electric motors',
      horsepower: 637, torque: '830 Nm', acceleration: '3.3s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'quattro AWD', exterior_color: 'District Green', interior_color: 'Black leather',
      description: 'Audi\'s all-electric grand tourer with dual electric motors producing 637 hp, 800-volt charging, and quattro all-wheel drive. Stylish, sustainable, and sporty.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WAU9Z7C56SCA123456', stock_number: 'VIN-034', is_demo: 0,
    },
    // Bugatti
    {
      id: 'veh_bugatti_chiron',
      manufacturer_id: 'man_bugatti', category_id: 'cat_hypercars',
      model: 'Chiron', variant: null, slug: 'bugatti-chiron', year: 2022,
      condition: 'Pre-owned', price: 3000000, currency: 'USD', mileage: 850,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '8.0L W16 quad-turbo',
      horsepower: 1500, torque: '1600 Nm', acceleration: '2.4s 0-100 km/h', top_speed: '420 km/h',
      drivetrain: 'AWD', exterior_color: 'Bugatti Blue', interior_color: 'Black leather',
      description: 'The Bugatti Chiron is a hypercar icon with an 8.0-liter quad-turbocharged W16 engine producing 1,500 hp. One of the fastest production cars in the world with a top speed of 420 km/h.',
      availability: 'available', featured: 1, new_arrival: 0, vin: 'VF9CHIRON20220001', stock_number: 'VIN-035', is_demo: 0,
    },
    // Aston Martin
    {
      id: 'veh_aston_martin_dbs',
      manufacturer_id: 'man_aston_martin', category_id: 'cat_grand_tourer',
      model: 'DBS', variant: null, slug: 'aston-martin-dbs', year: 2023,
      condition: 'New', price: 325000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '5.2L V12 twin-turbo',
      horsepower: 770, torque: '900 Nm', acceleration: '3.4s 0-100 km/h', top_speed: '340 km/h',
      drivetrain: 'RWD', exterior_color: 'Quantum Silver', interior_color: 'Black leather',
      description: 'The Aston Martin DBS is a grand tourer with a 5.2-liter twin-turbo V12 producing 770 hp. Elegant British design, supercar performance, and long-distance comfort.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'SCFSDBS7PA123456', stock_number: 'VIN-036', is_demo: 0,
    },
    // Nissan
    {
      id: 'veh_nissan_gt_r',
      manufacturer_id: 'man_nissan', category_id: 'cat_sports',
      model: 'GT-R R35', variant: null, slug: 'nissan-gt-r-r35', year: 2023,
      condition: 'Pre-owned', price: 113000, currency: 'USD', mileage: 15000,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.8L V6 twin-turbo',
      horsepower: 565, torque: '633 Nm', acceleration: '2.9s 0-100 km/h', top_speed: '315 km/h',
      drivetrain: 'AWD', exterior_color: 'Pearl White', interior_color: 'Black leather',
      description: 'The Nissan GT-R R35 is a Japanese supercar legend with a 3.8-liter twin-turbo V6 producing 565 hp, advanced all-wheel drive, and a dual-clutch transmission. Supercar performance at an accessible price.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'JN1AN5R50WM123456', stock_number: 'VIN-037', is_demo: 0,
    },
    // Toyota
    {
      id: 'veh_toyota_gr_supra',
      manufacturer_id: 'man_toyota', category_id: 'cat_sports',
      model: 'GR Supra', variant: null, slug: 'toyota-gr-supra', year: 2024,
      condition: 'New', price: 54000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.0L I6 twin-turbo',
      horsepower: 382, torque: '500 Nm', acceleration: '4.1s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'RWD', exterior_color: 'Renaissance Red 2.0', interior_color: 'Black leather',
      description: 'The Toyota GR Supra is a modern sports car with a 3.0-liter twin-turbo inline-six producing 382 hp, rear-wheel drive, and BMW-sourced powertrain. Pure driver-focused fun.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'JTZJF78S9RJ123456', stock_number: 'VIN-038', is_demo: 0,
    },
    // Ford
    {
      id: 'veh_ford_mustang_dark_horse',
      manufacturer_id: 'man_ford', category_id: 'cat_sports',
      model: 'Mustang Dark Horse', variant: null, slug: 'ford-mustang-dark-horse', year: 2024,
      condition: 'New', price: 62000, currency: 'USD', mileage: null,
      transmission: 'Manual', fuel_type: 'Petrol', engine_capacity: '5.0L V8',
      horsepower: 500, torque: '566 Nm', acceleration: '4.2s 0-100 km/h', top_speed: '260 km/h',
      drivetrain: 'RWD', exterior_color: 'Vapor Orange', interior_color: 'Black leather',
      description: 'The Ford Mustang Dark Horse is the track-focused variant of the seventh-generation Mustang with a 5.0-liter V8 producing 500 hp. American muscle with track capabilities.',
      availability: 'available', featured: 0, new_arrival: 1, vin: '1FA6P8TH2R5123456', stock_number: 'VIN-039', is_demo: 0,
    },
    // Chevrolet
    {
      id: 'veh_chevrolet_corvette_z06',
      manufacturer_id: 'man_chevrolet', category_id: 'cat_sports',
      model: 'Corvette Z06', variant: null, slug: 'chevrolet-corvette-z06', year: 2024,
      condition: 'New', price: 110000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '5.5L V8',
      horsepower: 670, torque: '623 Nm', acceleration: '2.6s 0-100 km/h', top_speed: '320 km/h',
      drivetrain: 'RWD', exterior_color: 'Arctic White', interior_color: 'Black leather',
      description: 'The Chevrolet Corvette Z06 is a mid-engine American supercar with a naturally aspirated 5.5-liter V8 (LT6) producing 670 hp at 8,000 rpm. Track-capable with everyday usability.',
      availability: 'available', featured: 1, new_arrival: 0, vin: '1G1YR3D47R5123456', stock_number: 'VIN-040', is_demo: 0,
    },
    // Dodge
    {
      id: 'veh_dodge_challenger_demon',
      manufacturer_id: 'man_dodge', category_id: 'cat_sports',
      model: 'Challenger SRT Demon', variant: null, slug: 'dodge-challenger-demon', year: 2023,
      condition: 'Pre-owned', price: 95000, currency: 'USD', mileage: 3200,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.2L V8 supercharged',
      horsepower: 840, torque: '1044 Nm', acceleration: '2.3s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'RWD', exterior_color: 'TorRed', interior_color: 'Black leather',
      description: 'The Dodge Challenger SRT Demon is a drag-focused muscle car with a supercharged 6.2-liter HEMI V8 producing 840 hp. Built for quarter-mile dominance with street-legal practicality.',
      availability: 'available', featured: 0, new_arrival: 0, vin: '2C3CDZAG9PH123456', stock_number: 'VIN-041', is_demo: 0,
    },
    // Rolls-Royce
    {
      id: 'veh_rolls_royce_cullinan',
      manufacturer_id: 'man_rolls_royce', category_id: 'cat_luxury_suv',
      model: 'Cullinan', variant: null, slug: 'rolls-royce-cullinan', year: 2023,
      condition: 'New', price: 400000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.75L V12 twin-turbo',
      horsepower: 571, torque: '850 Nm', acceleration: '4.8s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'AWD', exterior_color: 'Arctic White', interior_color: 'Black leather',
      description: 'Rolls-Royce\'s first SUV. The Cullinan combines a 6.75-liter twin-turbo V12 producing 571 hp with peerless luxury, off-road capability, and handcrafted interior appointments.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'SCA62AA18PA123456', stock_number: 'VIN-042', is_demo: 0,
    },
    // Bentley
    {
      id: 'veh_bentley_continental_gt',
      manufacturer_id: 'man_bentley', category_id: 'cat_grand_tourer',
      model: 'Continental GT', variant: null, slug: 'bentley-continental-gt', year: 2024,
      condition: 'New', price: 250000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '6.0L W12 twin-turbo',
      horsepower: 650, torque: '900 Nm', acceleration: '3.4s 0-100 km/h', top_speed: '333 km/h',
      drivetrain: 'AWD', exterior_color: 'Burnt Oak', interior_color: 'Cumbrian Green',
      description: 'The Bentley Continental GT is a grand tourer with a 6.0-liter W12 twin-turbo producing 650 hp, handcrafted luxury, and effortless performance. The pinnacle of British grand touring.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'SCBBK7ZA3RE123456', stock_number: 'VIN-043', is_demo: 0,
    },
    // Range Rover
    {
      id: 'veh_range_rover_sport_sv',
      manufacturer_id: 'man_range_rover', category_id: 'cat_luxury_suv',
      model: 'Range Rover Sport SV', variant: null, slug: 'range-rover-sport-sv', year: 2024,
      condition: 'New', price: 150000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.4L V8 twin-turbo',
      horsepower: 626, torque: '750 Nm', acceleration: '3.9s 0-100 km/h', top_speed: '270 km/h',
      drivetrain: 'AWD', exterior_color: 'Eiger Grey', interior_color: 'Windsor leather',
      description: 'The Range Rover Sport SV is Land Rover\'s performance SUV with a 4.4-liter twin-turbo V8 producing 626 hp. SV bespoke tuning, luxury appointments, and off-road capability.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'SALGA2SH8RA123456', stock_number: 'VIN-044', is_demo: 0,
    },
    // Tesla
    {
      id: 'veh_tesla_model_s_plaid',
      manufacturer_id: 'man_tesla', category_id: 'cat_electric',
      model: 'Model S Plaid', variant: null, slug: 'tesla-model-s-plaid', year: 2024,
      condition: 'New', price: 95000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Tri-motor',
      horsepower: 1020, torque: '1420 Nm', acceleration: '1.99s 0-100 km/h', top_speed: '322 km/h',
      drivetrain: 'AWD', exterior_color: 'Pearl White Multi-Coat', interior_color: 'Black',
      description: 'The Tesla Model S Plaid is an electric sedan with three motors producing 1,020 hp and 0-100 km/h in under 2 seconds. Minimalist interior, long range, and supercar acceleration.',
      availability: 'available', featured: 1, new_arrival: 0, vin: '5YJSA1E54RF123456', stock_number: 'VIN-045', is_demo: 0,
    },
    // Lexus
    {
      id: 'veh_lexus_lx',
      manufacturer_id: 'man_lexus', category_id: 'cat_luxury_suv',
      model: 'LX 600', variant: null, slug: 'lexus-lx-600', year: 2025,
      condition: 'New', price: 132000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.5L V6 twin-turbo',
      horsepower: 415, torque: '650 Nm', acceleration: '6.4s 0-100 km/h', top_speed: '210 km/h',
      drivetrain: 'Full-time 4WD', exterior_color: 'Sonic Agate', interior_color: 'Black semi-aniline',
      description: 'Flagship luxury SUV with off-road capability. The Lexus LX 600 combines a twin-turbo V6 with legendary reliability, luxury appointments, and full-time 4WD.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'JTEBU5JR2JK123456', stock_number: 'VIN-046', is_demo: 0,
    },
    // Toyota Land Cruiser
    {
      id: 'veh_toyota_landcruiser',
      manufacturer_id: 'man_toyota', category_id: 'cat_luxury_suv',
      model: 'Land Cruiser 300 Series', variant: null, slug: 'toyota-land-cruiser-300', year: 2025,
      condition: 'New', price: 87000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.5L V6 twin-turbo',
      horsepower: 409, torque: '650 Nm', acceleration: '6.9s 0-100 km/h', top_speed: '200 km/h',
      drivetrain: '4WD', exterior_color: 'White Pearl', interior_color: 'Black fabric',
      description: 'Legendary off-road SUV for every expedition. The Land Cruiser 300 Series combines durability, off-road capability, and modern comfort in a timeless package.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'JTEBW5JR2JK123456', stock_number: 'VIN-047', is_demo: 0,
    },
    // BMW M8 Competition
    {
      id: 'veh_bmw_m8',
      manufacturer_id: 'man_bmw', category_id: 'cat_grand_tourer',
      model: 'M8 Competition', variant: null, slug: 'bmw-m8-competition', year: 2024,
      condition: 'New', price: 145000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '4.4L V8 twin-turbo',
      horsepower: 625, torque: '750 Nm', acceleration: '3.2s 0-100 km/h', top_speed: '305 km/h',
      drivetrain: 'M xDrive', exterior_color: 'Frozen Blaze Metallic', interior_color: 'Black Merino',
      description: 'BMW\'s flagship grand tourer with a 4.4-liter twin-turbo V8 producing 625 hp, M xDrive, and luxurious grand touring appointments. Fast, comfortable, and exclusive.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WBS8N9C56RC123456', stock_number: 'VIN-048', is_demo: 0,
    },
    // BMW XM
    {
      id: 'veh_bmw_xm',
      manufacturer_id: 'man_bmw', category_id: 'cat_luxury_suv',
      model: 'XM', variant: null, slug: 'bmw-xm', year: 2024,
      condition: 'New', price: 170000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Hybrid', engine_capacity: '4.4L V8 twin-turbo hybrid',
      horsepower: 653, torque: '800 Nm', acceleration: '4.1s 0-100 km/h', top_speed: '250 km/h',
      drivetrain: 'AWD', exterior_color: 'Fire Red', interior_color: 'Black Merino',
      description: 'BMW\'s first high-performance hybrid SUV. The XM combines a 4.4-liter twin-turbo V8 with an electric motor for 653 hp and a bold, exclusive design.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'WBY612C06RC123456', stock_number: 'VIN-049', is_demo: 0,
    },
    // Lucid Air Sapphire
    {
      id: 'veh_lucid_air_sapphire',
      manufacturer_id: 'man_lucid', category_id: 'cat_electric',
      model: 'Air Sapphire', variant: null, slug: 'lucid-air-sapphire', year: 2024,
      condition: 'New', price: 250000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Tri-motor',
      horsepower: 1200, torque: '1400 Nm', acceleration: '1.89s 0-100 km/h', top_speed: '327 km/h',
      drivetrain: 'AWD', exterior_color: 'Stellar White', interior_color: 'Black leather',
      description: 'The Lucid Air Sapphire is an electric sedan with three motors producing 1,200 hp and 0-100 km/h in 1.89 seconds. Long range, minimalist luxury, and hypercar performance.',
      availability: 'available', featured: 0, new_arrival: 1, vin: '1GTN5TEX3RF123456', stock_number: 'VIN-050', is_demo: 0,
    },
    // Genesis
    {
      id: 'veh_genesis_gv80',
      manufacturer_id: 'man_genesis', category_id: 'cat_luxury_suv',
      model: 'GV80', variant: null, slug: 'genesis-gv80', year: 2024,
      condition: 'New', price: 65000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Petrol', engine_capacity: '3.5L V6 twin-turbo',
      horsepower: 375, torque: '530 Nm', acceleration: '5.4s 0-100 km/h', top_speed: '240 km/h',
      drivetrain: 'AWD', exterior_color: 'Keswick Gray', interior_color: 'Black leather',
      description: 'Genesis\'s luxury midsize SUV with a 3.5-liter twin-turbo V6 producing 375 hp, Korean craftsmanship, and competitive pricing in the luxury SUV segment.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'KMTK74CA4RU123456', stock_number: 'VIN-051', is_demo: 0,
    },
    // Hyundai Ioniq 5 N
    {
      id: 'veh_hyundai_ioniq_5_n',
      manufacturer_id: 'man_hyundai', category_id: 'cat_electric',
      model: 'Ioniq 5 N', variant: null, slug: 'hyundai-ioniq-5-n', year: 2024,
      condition: 'New', price: 66000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Dual electric motors',
      horsepower: 641, torque: '740 Nm', acceleration: '3.4s 0-100 km/h', top_speed: '260 km/h',
      drivetrain: 'AWD', exterior_color: 'Performance Blue', interior_color: 'Black leather',
      description: 'Hyundai\'s first electric performance model. The Ioniq 5 N delivers 641 hp from dual motors, N-eShift simulation, and track-capable performance in a compact crossover.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'KMHK351DE4U123456', stock_number: 'VIN-052', is_demo: 0,
    },
    // Kia EV6 GT
    {
      id: 'veh_kia_ev6_gt',
      manufacturer_id: 'man_kia', category_id: 'cat_electric',
      model: 'EV6 GT', variant: null, slug: 'kia-ev6-gt', year: 2024,
      condition: 'New', price: 61000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Dual electric motors',
      horsepower: 577, torque: '740 Nm', acceleration: '3.5s 0-100 km/h', top_speed: '260 km/h',
      drivetrain: 'AWD', exterior_color: 'Runway Red', interior_color: 'Black leather',
      description: 'Kia\'s electric performance crossover with dual motors producing 577 hp, 800-volt charging, and sport-tuned dynamics. Accessible EV performance.',
      availability: 'available', featured: 0, new_arrival: 0, vin: 'KNDC33A26R5123456', stock_number: 'VIN-053', is_demo: 0,
    },
    // BYD Seal
    {
      id: 'veh_byd_seal',
      manufacturer_id: 'man_byd', category_id: 'cat_electric',
      model: 'Seal', variant: null, slug: 'byd-seal', year: 2024,
      condition: 'New', price: 48000, currency: 'USD', mileage: null,
      transmission: 'Automatic', fuel_type: 'Electric', engine_capacity: 'Dual electric motors',
      horsepower: 523, torque: '670 Nm', acceleration: '3.8s 0-100 km/h', top_speed: '180 km/h',
      drivetrain: 'AWD', exterior_color: 'Atlantis Grey', interior_color: 'Black leather',
      description: 'BYD\'s electric sedan with dual motors producing 523 hp, Blade Battery technology, and competitive pricing in the premium EV segment.',
      availability: 'available', featured: 0, new_arrival: 1, vin: 'LGBYS15D3RE123456', stock_number: 'VIN-054', is_demo: 0,
    },
  ]

  for (const v of vehicles) {
    const imageUrl = KNOWN_VEHICLE_IMAGES[v.id] || null
    db.run(
      `INSERT INTO vehicles (id, manufacturer_id, category_id, model, variant, slug, year, condition, price, currency, mileage, transmission, fuel_type, engine_capacity, horsepower, torque, acceleration, top_speed, drivetrain, exterior_color, interior_color, description, availability, featured, new_arrival, stock_number, vin, is_demo, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        v.vin,
        v.is_demo,
        NOW,
        NOW,
      ],
    )
    // Update manufacturer vehicle_count
    // (We'll do a manual update after all inserts)
  }

  // ========================================================================
  // VEHICLE IMAGES (gallery per vehicle)
  // ========================================================================
  // Only vehicles with known images get image entries. Others remain without
  // images until genuine photographs are obtained.
  const imageRows = []
  let imgIdx = 1

  for (const v of vehicles) {
    const imageUrl = KNOWN_VEHICLE_IMAGES[v.id]
    if (!imageUrl) continue

    // Primary image
    imageRows.push({
      id: `img_${imgIdx++}`,
      vehicle_id: v.id,
      url: imageUrl,
      alt: `${v.manufacturer_id} ${v.model} ${v.year} front three-quarter`,
      sort_order: 1,
      is_primary: 1,
    })
  }

  for (const img of imageRows) {
    db.run(
      `INSERT INTO vehicle_images (id, vehicle_id, url, alt, sort_order, is_primary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [img.id, img.vehicle_id, img.url, img.alt, img.sort_order, img.is_primary, NOW],
    )
  }

  // ========================================================================
  // VEHICLE FEATURES (library)
  // ========================================================================
  const features = [
    { id: 'feat_leather', name: 'Leather Seats', category: 'Interior' },
    { id: 'feat_sunroof', name: 'Sunroof', category: 'Exterior' },
    { id: 'feat_navigation', name: 'Navigation System', category: 'Technology' },
    { id: 'feat_backup_camera', name: 'Backup Camera', category: 'Technology' },
    { id: 'feat_bluetooth', name: 'Bluetooth Connectivity', category: 'Technology' },
    { id: 'feat_keyless_entry', name: 'Keyless Entry', category: 'Technology' },
    { id: 'feat_parking_sensors', name: 'Parking Sensors', category: 'Safety' },
    { id: 'feat_blind_spot', name: 'Blind Spot Monitoring', category: 'Safety' },
    { id: 'feat_adaptive_cruise', name: 'Adaptive Cruise Control', category: 'Safety' },
    { id: 'feat_lane_keep', name: 'Lane Keep Assist', category: 'Safety' },
    { id: 'feat_heated_seats', name: 'Heated Seats', category: 'Interior' },
    { id: 'feat_ventilated_seats', name: 'Ventilated Seats', category: 'Interior' },
    { id: 'feat_premium_audio', name: 'Premium Audio System', category: 'Technology' },
    { id: 'feat_apple_carplay', name: 'Apple CarPlay', category: 'Technology' },
    { id: 'feat_android_auto', name: 'Android Auto', category: 'Technology' },
    { id: 'feat_wireless_charging', name: 'Wireless Charging', category: 'Technology' },
    { id: 'feat_360_camera', name: '360-Degree Camera', category: 'Safety' },
    { id: 'feat_heads_up_display', name: 'Heads-Up Display', category: 'Technology' },
    { id: 'feat_massage_seats', name: 'Massage Seats', category: 'Interior' },
    { id: 'feat_ambient_lighting', name: 'Ambient Lighting', category: 'Interior' },
  ]

  for (const f of features) {
    db.run(
      `INSERT INTO vehicle_features (id, name, category, created_at) VALUES (?, ?, ?, ?)`,
      [f.id, f.name, f.category, NOW],
    )
  }

  // ========================================================================
  // VEHICLE SPECIFICATIONS (EAV)
  // ========================================================================
  const specifications = []
  let specIdx = 1

  for (const v of vehicles) {
    const specGroups = {
      'Engine': [
        { key: 'Engine Type', value: v.engine_capacity || 'N/A' },
        { key: 'Cylinders', value: v.engine_capacity ? (v.engine_capacity.match(/(\d+)L/i) ? [4,6,8,10,12].includes(parseInt(v.engine_capacity)) ? parseInt(v.engine_capacity) : 'V-config' : 'N/A') : 'N/A' },
        { key: 'Horsepower', value: v.horsepower ? `${v.horsepower} hp` : 'N/A' },
        { key: 'Torque', value: v.torque || 'N/A' },
      ],
      'Performance': [
        { key: '0-100 km/h', value: v.acceleration || 'N/A' },
        { key: 'Top Speed', value: v.top_speed || 'N/A' },
        { key: 'Drivetrain', value: v.drivetrain || 'N/A' },
        { key: 'Transmission', value: v.transmission || 'N/A' },
      ],
      'Dimensions': [
        { key: 'Exterior Color', value: v.exterior_color || 'N/A' },
        { key: 'Interior Color', value: v.interior_color || 'N/A' },
        { key: 'Condition', value: v.condition || 'N/A' },
      ],
    }

    for (const [group, specs] of Object.entries(specGroups)) {
      for (const s of specs) {
        specifications.push({
          id: `spec_${specIdx++}`,
          vehicle_id: v.id,
          spec_group: group,
          spec_key: s.key,
          spec_value: s.value,
        })
      }
    }
  }

  for (const s of specifications) {
    db.run(
      `INSERT INTO vehicle_specifications (id, vehicle_id, spec_group, spec_key, spec_value, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      [s.id, s.vehicle_id, s.spec_group, s.spec_key, s.spec_value, NOW],
    )
  }

  // ========================================================================
  // HOMEPAGE CONTENT
  // ========================================================================
  const homepageContent = [
    { id: 'content_hero', section_key: 'hero', title: 'Beyond the Ordinary', subtitle: 'Premium Automotive Showroom', content: 'Discover an exceptional collection of automobiles where engineering, performance, and design meet.', is_active: 1 },
    { id: 'content_collection', section_key: 'collection', title: 'The Collection', subtitle: 'Rare by nature.', content: 'A deliberately limited edit of the world’s most evocative machines, selected for provenance, engineering, and emotional impact.', is_active: 1 },
    { id: 'content_about', section_key: 'about', title: 'More than metal', subtitle: 'A living legacy.', content: 'We believe a remarkable automobile is never simply acquired. It is discovered, understood, and placed within the story of its next custodian.', is_active: 1 },
    { id: 'content_contact', section_key: 'contact', title: 'Your next chapter starts here.', subtitle: 'Private inquiry.', content: 'Tell us what moves you. Our private client team will create a viewing around your schedule and interests.', is_active: 1 },
  ]

  for (const c of homepageContent) {
    db.run(
      `INSERT INTO homepage_content (id, section_key, title, subtitle, content, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.id, c.section_key, c.title, c.subtitle, c.content, c.is_active, NOW, NOW],
    )
  }

  // ========================================================================
  // SHOWROOM SETTINGS
  // ========================================================================
  const showroomSettings = [
    { id: 'setting_dealer_name', key: 'dealer_name', value: 'Velocity Private Showroom' },
    { id: 'setting_dealer_phone', key: 'dealer_phone', value: '+1 (555) 010-2020' },
    { id: 'setting_dealer_email', key: 'dealer_email', value: 'concierge@velocity.showroom' },
    { id: 'setting_dealer_address', key: 'dealer_address', value: '123 Automotive Boulevard, Luxury City, LC 10001' },
    { id: 'setting_dealer_rating', key: 'dealer_rating', value: '4.9' },
    { id: 'setting_dealer_reviews', key: 'dealer_review_count', value: '128' },
  ]

  for (const s of showroomSettings) {
    db.run(
      `INSERT INTO showroom_settings (id, key, value, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      [s.id, s.key, s.value, NOW, NOW],
    )
  }

  // ========================================================================
  // CUSTOMER ENQUIRIES
  // ========================================================================
  const enquiries = [
    { id: 'enq_1', vehicle_id: 'veh_lamborghini_aventador_svj', user_id: 'user_customer_1', name: 'Sarah Chen', email: 'sarah.chen@example.com', phone: '+1 555 010 2021', preferred_contact: 'email', message: 'I am interested in the Lamborghini Aventador SVJ. Could you provide more details on availability and schedule a private viewing?', status: 'new' },
    { id: 'enq_2', vehicle_id: 'veh_ferrari_sf90', user_id: 'user_customer_2', name: 'Marcus Windsor', email: 'marcus.windsor@example.com', phone: '+1 555 010 2022', preferred_contact: 'phone', message: 'Financing inquiry for the Ferrari SF90 Stradale. What options are available?', status: 'contacted' },
    { id: 'enq_3', vehicle_id: 'veh_porsche_gt3_rs', user_id: null, name: 'Elena Rossi', email: 'elena.rossi@example.com', phone: '+1 555 010 2023', preferred_contact: 'email', message: 'Test drive request for the Porsche 911 GT3 RS next week.', status: 'new' },
    { id: 'enq_4', vehicle_id: 'veh_chevrolet_corvette_z06', user_id: 'user_customer_3', name: 'David Thompson', email: 'david.thompson@example.com', phone: '+1 555 010 2024', preferred_contact: 'phone', message: 'Additional photographs requested for the Corvette Z06. Interior and engine bay please.', status: 'new' },
    { id: 'enq_5', vehicle_id: 'veh_tesla_model_s_plaid', user_id: 'user_customer_4', name: 'Sarah Chen', email: 'sarah.chen@example.com', phone: '+1 555 010 2021', preferred_contact: 'email', message: 'Trade-in inquiry for Tesla Model S Plaid. Current vehicle: 2021 Porsche 911.', status: 'negotiating' },
  ]

  for (const e of enquiries) {
    db.run(
      `INSERT INTO enquiries (id, vehicle_id, user_id, name, email, phone, preferred_contact, message, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [e.id, e.vehicle_id, e.user_id, e.name, e.email, e.phone, e.preferred_contact, e.message, e.status, NOW, NOW],
    )
  }

  // ========================================================================
  // TEST DRIVE REQUESTS
  // ========================================================================
  const testDrives = [
    { id: 'tdr_1', vehicle_id: 'veh_lamborghini_huracan_sto', user_id: 'user_customer_1', name: 'Sarah Chen', email: 'sarah.chen@example.com', phone: '+1 555 010 2021', preferred_date: '2026-12-05', preferred_time: '10:00', status: 'pending' },
    { id: 'tdr_2', vehicle_id: 'veh_porsche_911_turbo_s', user_id: 'user_customer_2', name: 'Marcus Windsor', email: 'marcus.windsor@example.com', phone: '+1 555 010 2022', preferred_date: '2026-12-06', preferred_time: '14:00', status: 'confirmed' },
    { id: 'tdr_3', vehicle_id: 'veh_mercedes_sclass', user_id: null, name: 'Elena Rossi', email: 'elena.rossi@example.com', phone: '+1 555 010 2023', preferred_date: '2026-12-07', preferred_time: '11:00', status: 'pending' },
    { id: 'tdr_4', vehicle_id: 'veh_bmw_m4', user_id: 'user_customer_3', name: 'David Thompson', email: 'david.thompson@example.com', phone: '+1 555 010 2024', preferred_date: '2026-12-08', preferred_time: '09:00', status: 'cancelled' },
    { id: 'tdr_5', vehicle_id: 'veh_ferrari_296_gtb', user_id: 'user_customer_1', name: 'Sarah Chen', email: 'sarah.chen@example.com', phone: '+1 555 010 2021', preferred_date: '2026-12-10', preferred_time: '15:00', status: 'pending' },
  ]

  for (const t of testDrives) {
    db.run(
      `INSERT INTO test_drive_requests (id, vehicle_id, user_id, name, email, phone, preferred_date, preferred_time, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.vehicle_id, t.user_id, t.name, t.email, t.phone, t.preferred_date, t.preferred_time, t.status, NOW, NOW],
    )
  }

  // ========================================================================
  // FAVORITES
  // ========================================================================
  const favorites = [
    { id: 'fav_1', user_id: 'user_customer_1', vehicle_id: 'veh_lamborghini_aventador_svj' },
    { id: 'fav_2', user_id: 'user_customer_1', vehicle_id: 'veh_ferrari_296_gtb' },
    { id: 'fav_3', user_id: 'user_customer_2', vehicle_id: 'veh_porsche_gt3_rs' },
    { id: 'fav_4', user_id: 'user_customer_2', vehicle_id: 'veh_bmw_m4' },
    { id: 'fav_5', user_id: 'user_customer_3', vehicle_id: 'veh_chevrolet_corvette_z06' },
    { id: 'fav_6', user_id: 'user_customer_4', vehicle_id: 'veh_tesla_model_s_plaid' },
  ]

  for (const f of favorites) {
    db.run(
      `INSERT INTO favorites (id, user_id, vehicle_id, created_at) VALUES (?, ?, ?, ?)`,
      [f.id, f.user_id, f.vehicle_id, NOW],
    )
  }

  // ========================================================================
  // AUDIT LOGS
  // ========================================================================
  const auditLogs = [
    { id: 'audit_1', actor: 'admin', action: 'Created vehicle', entity_type: 'vehicle', entity_id: 'veh_lamborghini_aventador_svj', details: 'Created vehicle: Lamborghini Aventador SVJ (2022)' },
    { id: 'audit_2', actor: 'admin', action: 'Created vehicle', entity_type: 'vehicle', entity_id: 'veh_ferrari_sf90', details: 'Created vehicle: Ferrari SF90 Stradale (2021)' },
    { id: 'audit_3', actor: 'admin', action: 'Created vehicle', entity_type: 'vehicle', entity_id: 'veh_porsche_gt3_rs', details: 'Created vehicle: Porsche 911 GT3 RS (2023)' },
    { id: 'audit_4', actor: 'admin', action: 'Updated vehicle', entity_type: 'vehicle', entity_id: 'veh_lamborghini_huracan_sto', details: 'Updated price for Lamborghini Huracán STO' },
    { id: 'audit_5', actor: 'admin', action: 'Updated availability', entity_type: 'vehicle', entity_id: 'veh_chevrolet_corvette_z06', details: 'Updated vehicle availability to available' },
    { id: 'audit_6', actor: 'customer', action: 'Created enquiry', entity_type: 'enquiry', entity_id: 'enq_1', details: 'New enquiry from Sarah Chen for Lamborghini Aventador SVJ' },
    { id: 'audit_7', actor: 'staff', action: 'Updated enquiry', entity_type: 'enquiry', entity_id: 'enq_2', details: 'Updated enquiry status to contacted' },
    { id: 'audit_8', actor: 'admin', action: 'Created test drive', entity_type: 'test_drive_request', entity_id: 'tdr_2', details: 'Test drive request confirmed for Marcus Windsor - Porsche 911 Turbo S' },
    { id: 'audit_9', actor: 'customer', action: 'Added favorite', entity_type: 'vehicle', entity_id: 'veh_tesla_model_s_plaid', details: 'Added Tesla Model S Plaid to favorites' },
  ]

  for (const log of auditLogs) {
    db.run(
      `INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [log.id, log.actor, log.action, log.entity_type, log.entity_id, log.details, NOW],
    )
  }

  // ========================================================================
  // UPDATE MANUFACTURER VEHICLE COUNTS
  // ========================================================================
  const manufacturerCounts: Record<string, number> = {}
  for (const v of vehicles) {
    manufacturerCounts[v.manufacturer_id] = (manufacturerCounts[v.manufacturer_id] || 0) + 1
  }

  for (const [manufacturerId, count] of Object.entries(manufacturerCounts)) {
    db.run(
      `UPDATE manufacturers SET vehicle_count = ? WHERE id = ?`,
      [count, manufacturerId],
    )
  }

  return {
    manufacturers: manufacturers.length,
    categories: categories.length,
    vehicles: vehicles.length,
    images: imageRows.length,
    specifications: specifications.length,
    customers: customers.length,
    enquiries: enquiries.length,
    test_drives: testDrives.length,
    favorites: favorites.length,
  }
}