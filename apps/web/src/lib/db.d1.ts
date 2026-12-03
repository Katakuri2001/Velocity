/**
 * Cloudflare D1 database adapter.
 *
 * Implements the same `DatabaseAdapter` interface as `InMemoryDatabase` so
 * the rest of the application can swap storage backends without code changes.
 *
 * All queries use D1's prepared statement API with bound parameters — no
 * string interpolation of user input, so SQL injection is not possible.
 *
 * Runtime requirement: a D1 database binding named `DB` must be available
 * (via `process.env.DB` on Cloudflare Pages, or injected at construction).
 */

// Minimal D1 runtime surface used by this adapter. Kept local so the file
// compiles without requiring @cloudflare/workers-types in every environment.
interface D1PreparedStatement {
  bind(...params: unknown[]): D1PreparedStatement
  run(): Promise<{
    meta?: { last_row_id?: string | number; changes?: number }
    changes?: number
  }>
  all(): Promise<{
    results: unknown[]
    meta?: { changes?: number }
  }>
  first(): Promise<unknown | null>
  raw(): D1PreparedStatement
}

export interface D1Database {
  prepare(sql: string): D1PreparedStatement
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>
}

import type { DatabaseAdapter, QueryResult, RunResult } from './db'

export class D1DatabaseAdapter implements DatabaseAdapter {
  private readonly d1: D1Database

  constructor(d1: D1Database) {
    this.d1 = d1
  }

  async query<T = unknown>(
    sql: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T>> {
    const stmt = this.d1.prepare(sql).bind(...params)
    const result = await stmt.all()
    return {
      rows: (result.results || []) as T[],
      rowCount: result.results ? result.results.length : 0,
    }
  }

  async run(sql: string, params: unknown[] = []): Promise<RunResult> {
    const stmt = this.d1.prepare(sql).bind(...params)
    const result = await stmt.run()
    return {
      lastInsertRowid: result.meta?.last_row_id
        ? String(result.meta.last_row_id)
        : undefined,
      changes: result.meta?.changes ?? result.changes ?? 0,
    }
  }

  async get<T = unknown>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T | null> {
    const stmt = this.d1.prepare(sql).bind(...params)
    const result = await stmt.first()
    return result ? (result as T) : null
  }

  /**
   * Execute multiple statements in a single D1 batch (transaction).
   * Each entry is executed in order; if any fails the batch is rolled back.
   */
  async batch(
    statements: Array<{ sql: string; params?: unknown[] }>,
  ): Promise<void> {
    const prepared = statements.map(({ sql, params = [] }) =>
      this.d1.prepare(sql).bind(...params),
    )
    await this.d1.batch(prepared)
  }
}

/**
 * Split a migration SQL file into individual statements, trimming whitespace
 * and dropping empty fragments. D1's `prepare().run()` executes a single
 * statement at a time, so multi-statement migration files must be split.
 */
export function splitMigrationSql(sql: string): string[] {
  return sql
    .split(';')
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0)
}
