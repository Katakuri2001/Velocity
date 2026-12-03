import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

const TEST_PASSWORD = crypto.randomUUID()
const WRONG_PASSWORD = crypto.randomUUID()

const mockCookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}

vi.mock('next/headers', () => ({ cookies: () => mockCookieStore }))
vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('REDIRECT_LOGIN')
  }),
}))

import { getSession, hashPassword, requireRole, signIn } from './auth'
import { db } from './db'
import { verifySessionToken } from './session-token'
import { GET as adminVehiclesGET } from '../app/api/admin/vehicles/route'
import AdminLayout from '../app/admin/layout'

const ADMIN_ID = 'test_admin'
const STAFF_ID = 'test_staff'
const LEGACY_ID = 'test_legacy'
const ADMIN_EMAIL = 'admin@example.test'
const STAFF_EMAIL = 'staff@example.test'
const LEGACY_EMAIL = 'legacy@example.test'

async function seedUsers(): Promise<void> {
  await db.run('DELETE FROM sessions')
  await db.run('INSERT INTO roles (id, name, description) VALUES (?, ?, ?)', ['role_admin', 'admin', ''])
  await db.run('INSERT INTO roles (id, name, description) VALUES (?, ?, ?)', ['role_staff', 'staff', ''])
  const hash = await hashPassword(TEST_PASSWORD)
  const now = new Date().toISOString()
  await db.run(
    'INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [ADMIN_ID, ADMIN_EMAIL, hash, 'role_admin', 1, now, now],
  )
  await db.run(
    'INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [STAFF_ID, STAFF_EMAIL, hash, 'role_staff', 1, now, now],
  )
  // Legacy row stores the password itself: login must refuse it.
  await db.run(
    'INSERT INTO users (id, email, password_hash, role_id, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [LEGACY_ID, LEGACY_EMAIL, TEST_PASSWORD, 'role_admin', 1, now, now],
  )
}

function signedTokenFromSet(): string {
  return String(mockCookieStore.set.mock.calls[0]?.[1] ?? '')
}

describe('auth security', () => {
  beforeEach(async () => {
    mockCookieStore.get.mockReturnValue(undefined)
    mockCookieStore.set.mockClear()
    mockCookieStore.delete.mockClear()
    await seedUsers()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('rejects a wrong password with a generic error', async () => {
    const result = await signIn(ADMIN_EMAIL, WRONG_PASSWORD)
    expect(result).toEqual({ success: false, error: 'Invalid email or password' })
  })

  it('does not log in a plaintext password_hash', async () => {
    const result = await signIn(LEGACY_EMAIL, TEST_PASSWORD)
    expect(result.success).toBe(false)
    expect(result).toEqual({ success: false, error: 'Invalid email or password' })
  })

  it('returns success with email and role only on valid login', async () => {
    const result = await signIn(ADMIN_EMAIL, TEST_PASSWORD)
    expect(result).toEqual({ success: true, email: ADMIN_EMAIL, role: 'admin' })
    const token = signedTokenFromSet()
    expect(token).toBeTruthy()
    expect(token).not.toContain(ADMIN_ID)
    expect(await verifySessionToken(token)).toMatchObject({ uid: ADMIN_ID, role: 'admin' })
  })

  it('rejects a forged bare user-ID cookie', async () => {
    mockCookieStore.get.mockReturnValue({ value: ADMIN_ID })
    expect(await getSession()).toBeNull()
  })

  it('rejects an unknown session token', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'forged.token' })
    expect(await getSession()).toBeNull()
  })

  it('blocks a non-admin from /api/admin/*', async () => {
    await signIn(STAFF_EMAIL, TEST_PASSWORD)
    const token = signedTokenFromSet()
    mockCookieStore.get.mockReturnValue({ value: token })
    const response = await adminVehiclesGET(new Request('http://localhost/api/admin/vehicles'))
    expect(response.status).toBe(403)
  })

  it('blocks a non-admin from rendering the /admin UI', async () => {
    await signIn(STAFF_EMAIL, TEST_PASSWORD)
    mockCookieStore.get.mockReturnValue({ value: signedTokenFromSet() })
    await expect(AdminLayout({ children: null })).rejects.toThrow('REDIRECT_LOGIN')
  })

  it('requireRole rejects staff and accepts admin', async () => {
    await signIn(STAFF_EMAIL, TEST_PASSWORD)
    mockCookieStore.get.mockReturnValue({ value: signedTokenFromSet() })
    await expect(requireRole('admin')).rejects.toThrow('Insufficient permissions')

    mockCookieStore.set.mockClear()
    await signIn(ADMIN_EMAIL, TEST_PASSWORD)
    mockCookieStore.get.mockReturnValue({ value: signedTokenFromSet() })
    await expect(requireRole('admin')).resolves.toMatchObject({ role: { name: 'admin' } })
  })
})
