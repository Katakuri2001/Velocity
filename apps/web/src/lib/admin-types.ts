/**
 * Shared TypeScript types for admin list pages.
 * Replaces `any` usage with properly typed interfaces.
 */

export type BaseRecord = {
  id: string
  created_at: string
  updated_at: string
}

export type AdminVehicle = BaseRecord & {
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
  is_demo: number
}

export type AdminManufacturer = BaseRecord & {
  name: string
  slug: string
  logo_url: string | null
  description: string | null
  is_active: number
  vehicle_count: number
}

export type AdminCategory = BaseRecord & {
  name: string
  slug: string
  image_url: string | null
  description: string | null
  sort_order: number
}

export type AdminEnquiry = BaseRecord & {
  vehicle_id: string | null
  user_id: string | null
  name: string
  email: string
  phone: string | null
  preferred_contact: string | null
  message: string
  status: string
}

export type AdminTestDrive = BaseRecord & {
  vehicle_id: string | null
  user_id: string | null
  name: string
  email: string
  phone: string | null
  preferred_date: string
  preferred_time: string
  status: string
}

export type AdminAuditLog = BaseRecord & {
  actor: string
  action: string
  entity_type: string
  entity_id: string | null
  details: string | null
}

export type AdminContent = BaseRecord & {
  section_key: string
  title: string | null
  subtitle: string | null
  content: string | null
  is_active: number
}

export type AdminSetting = BaseRecord & {
  key: string
  value: string | null
}
