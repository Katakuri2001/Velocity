/**
 * Migration runner for the Velocity showroom database.
 *
 * Reads schema migration SQL files from `packages/db/migrations/`, applies
 * pending migrations in filename order, and records each applied migration
 * in a `migration_status` table so migrations are never re-run.
 *
 * Usage:
 *   import { runMigrations } from './migrate'
 *   await runMigrations(db)
 *
 * Or via CLI:
 *   npx tsx apps/web/src/lib/migrate.ts
 */

import { db } from './db'
import { splitMigrationSql } from './db.d1'
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'

const MIGRATIONS_DIR = join(
  process.cwd(),
  'packages',
  'db',
  'migrations',
)

/**
 * List migration SQL files in the migrations directory, sorted by filename.
 */
function listMigrationFiles(): string[] {
  try {
    return readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort()
  } catch {
    return []
  }
}

/**
 * Run all pending migrations against the database.
 *
 * Returns an array of migration names that were applied.
 */
export async function runMigrations(
  adapter: typeof db,
): Promise<string[]> {
  // Ensure the migration_status tracking table exists.
  await adapter.run(
    `CREATE TABLE IF NOT EXISTS migration_status (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      migration_name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  )

  // Fetch already-applied migration names.
  const applied = await adapter.query<{ migration_name: string }>(
    'SELECT migration_name FROM migration_status',
  )
  const appliedNames = new Set(applied.rows.map((r) => r.migration_name))

  const files = listMigrationFiles()
  const newlyApplied: string[] = []

  for (const file of files) {
    if (appliedNames.has(file)) continue

    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf-8')
    const statements = splitMigrationSql(sql)

    for (const statement of statements) {
      await adapter.run(statement)
    }

    // Record this migration as applied.
    await adapter.run(
      'INSERT INTO migration_status (migration_name, applied_at) VALUES (?, datetime("now"))',
      [file],
    )

    newlyApplied.push(file)
  }

  return newlyApplied
}

/**
 * Check migration state.
 * Returns { pending: string[], applied: string[] }.
 */
export async function migrationStatus(
  adapter: typeof db,
): Promise<{ pending: string[]; applied: string[] }> {
  // Ensure tracking table exists.
  await adapter.run(
    `CREATE TABLE IF NOT EXISTS migration_status (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      migration_name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  )

  const applied = await adapter.query<{ migration_name: string }>(
    'SELECT migration_name FROM migration_status',
  )
  const appliedNames = new Set(applied.rows.map((r) => r.migration_name))

  const all = listMigrationFiles()
  const pending = all.filter((f) => !appliedNames.has(f))
  const appliedList = all.filter((f) => appliedNames.has(f))

  return { pending, applied: appliedList }
}

// --- CLI entry point ---
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations(db)
    .then((applied) => {
      if (applied.length === 0) {
        console.log('No pending migrations.')
      } else {
        console.log(`Applied ${applied.length} migration(s):`)
        for (const m of applied) {
          console.log(`  - ${m}`)
        }
      }
    })
    .catch((err) => {
      console.error('Migration failed:', err)
      process.exit(1)
    })
}
