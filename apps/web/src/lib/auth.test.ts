import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// Mock next/headers cookies() to avoid Next.js request scope errors
const mockCookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}

vi.mock('next/headers', () => ({
  cookies: () => mockCookieStore,
}))

import { getSession, signIn, signOut } from './auth'
import { db } from './db'

describe('Auth', () => {
  beforeEach(() => {
    mockCookieStore.get.mockReturnValue(undefined)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('getSession returns null without a session cookie', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    const session = await getSession()
    expect(session).toBeNull()
  })

  it('getSession returns null when user not found', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'nonexistent' })
    const session = await getSession()
    expect(session).toBeNull()
  })

  it('signIn returns error for invalid credentials', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    // Role must exist before user (foreign key)
    await db.run(
      `INSERT INTO roles (id, name, description, created_at) VALUES (?, ?, ?, ?)`,
      ['role_admin', 'admin', 'Administrator', '2024-01-01T00:00:00Z'],
    )
    // User exists with a different password than what we'll try
    await db.run(
      `INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['user_test_1', 'test@example.com', 'correct_password', 'role_admin', 1, '2024-01-01T00:00:00Z', '2024-01-01T00:00:00Z'],
    )

    const result = await signIn('test@example.com', 'wrong_password')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Invalid credentials')
  })

  it('signIn returns error for unknown email', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    const result = await signIn('nonexistent@example.com', 'password')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Invalid credentials')
  })

  it('signIn succeeds with valid credentials', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    // Role must exist before user (foreign key)
    await db.run(
      `INSERT INTO roles (id, name, description, created_at) VALUES (?, ?, ?, ?)`,
      ['role_admin', 'admin', 'Administrator', '2024-01-01T00:00:00Z'],
    )
    // User exists with matching password
    await db.run(
      `INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['user_test_2', 'valid@example.com', 'correct_password', 'role_admin', 1, '2024-01-01T00:00:00Z', '2024-01-01T00:00:00Z'],
    )

    const result = await signIn('valid@example.com', 'correct_password')
    expect(result.success).toBe(true)
  })

  it('signOut clears the session cookie', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'some_user_id' })
    await signOut()
    expect(mockCookieStore.delete).toHaveBeenCalledWith('velocity_session')
  })
})
