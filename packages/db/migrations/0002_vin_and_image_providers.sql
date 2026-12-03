-- Velocity Showroom Database Migration 0002
-- Add VIN column to vehicles table
-- Create image_providers table for provider-sourced image metadata

-- Add VIN column to vehicles table
ALTER TABLE vehicles ADD COLUMN vin TEXT;

-- Index on VIN for fast lookups
CREATE INDEX IF NOT EXISTS idx_vehicles_vin ON vehicles(vin);

-- Table for tracking provider-sourced image metadata per vehicle
CREATE TABLE IF NOT EXISTS image_providers (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  provider_image_id TEXT,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  license TEXT,
  attribution TEXT,
  is_render INTEGER NOT NULL DEFAULT 0,
  is_hero INTEGER NOT NULL DEFAULT 0,
  is_primary INTEGER NOT NULL DEFAULT 0,
  source_url TEXT,
  width INTEGER,
  height INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for image_providers
CREATE INDEX IF NOT EXISTS idx_image_providers_vehicle ON image_providers(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_image_providers_hero ON image_providers(is_hero);
CREATE INDEX IF NOT EXISTS idx_image_providers_primary ON image_providers(is_primary);
