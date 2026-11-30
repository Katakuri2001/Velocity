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

import { getSession, signIn, signOut, hashUserPassword } from './auth'
import { db } from './db'

async function insertTestUser(
  id: string,
  email: string,
  plaintextPassword: string,
  roleId: string,
) {
  await db.run(
    `INSERT INTO roles (id, name, description, created_at) VALUES (?, ?, ?, ?)`,
    [roleId, 'admin', 'Administrator', '2024-01-01T00:00:00Z'],
  )
  const passwordHash = await hashUserPassword(plaintextPassword)
  await db.run(
    `INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, email, passwordHash, roleId, 1, '2024-01-01T00:00:00Z', '2024-01-01T00:00:00Z'],
  )
}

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
    await insertTestUser('user_test_1', 'test@example.com', 'correct_password', 'role_admin')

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
    await insertTestUser('user_test_2', 'valid@example.com', 'correct_password', 'role_admin')

    const result = await signIn('valid@example.com', 'correct_password')
    expect(result.success).toBe(true)
  })

  it('signOut clears the session cookie', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'some_user_id' })
    await signOut()
    expect(mockCookieStore.delete).toHaveBeenCalledWith('velocity_session')
  })

  it('hashUserPassword produces a salted hash different from plaintext', async () => {
    const hash = await hashUserPassword('my_password')
    expect(hash).not.toBe('my_password')
    expect(hash.includes(':')).toBe(true) // salt:key format
  })

  it('same password produces different hashes (random salt)', async () => {
    const hash1 = await hashUserPassword('same_password')
    const hash2 = await hashUserPassword('same_password')
    expect(hash1).not.toBe(hash2)
  })

  it('rate limiting blocks after max attempts', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    // Make 10 failed attempts (the limit)
    for (let i = 0; i < 10; i++) {
      await signIn('ratelimit@example.com', 'wrong_password')
    }
    // 11th attempt should be rate limited
    const result = await signIn('ratelimit@example.com', 'any_password')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Too many login attempts. Please try again later.')
  })

  it('rate limiting is per-email', async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    // Exhaust rate limit for one email
    for (let i = 0; i < 10; i++) {
      await signIn('email_a@example.com', 'wrong_password')
    }
    // A different email should still be allowed
    const result = await signIn('email_b@example.com', 'wrong_password')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Invalid credentials') // not rate limited
  })
})
