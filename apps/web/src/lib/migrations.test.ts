/**
 * Tests for the automotive image system database migration (0002).
 *
 * Verifies that the migration SQL file contains the expected schema changes:
 * - VIN column added to vehicles table
 * - image_providers table created
 */

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'

const MIGRATION_PATH = join(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  'packages',
  'db',
  'migrations',
  '0002_vin_and_image_providers.sql',
)

describe('VIN migration (0002)', () => {
  it('contains ALTER TABLE to add vin column to vehicles', () => {
    const sql = readFileSync(MIGRATION_PATH, 'utf-8')
    expect(sql).toContain('ALTER TABLE vehicles')
    expect(sql).toContain('ADD COLUMN vin TEXT')
  })

  it('creates image_providers table', () => {
    const sql = readFileSync(MIGRATION_PATH, 'utf-8')
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS image_providers')
    expect(sql).toContain('vehicle_id TEXT NOT NULL REFERENCES vehicles(id)')
    expect(sql).toContain('provider_name TEXT NOT NULL')
    expect(sql).toContain('url TEXT NOT NULL')
    expect(sql).toContain('is_render INTEGER NOT NULL DEFAULT 0')
    expect(sql).toContain('is_hero INTEGER NOT NULL DEFAULT 0')
    expect(sql).toContain('is_primary INTEGER NOT NULL DEFAULT 0')
  })

  it('creates index on vehicles.vin', () => {
    const sql = readFileSync(MIGRATION_PATH, 'utf-8')
    expect(sql).toContain('idx_vehicles_vin')
  })

  it('creates index on image_providers.vehicle_id', () => {
    const sql = readFileSync(MIGRATION_PATH, 'utf-8')
    expect(sql).toContain('idx_image_providers_vehicle')
  })
})
