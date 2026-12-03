/**
 * Session-based authentication.
 * Local implementation for development.
 * Production: swap to Cloudflare-compatible auth — same exported functions.
 *
 * Security:
 * - Passwords are hashed with pbkdf2 (random salt, 100k iterations).
 * - Session cookies are HMAC-signed tokens (userId:signature), not bare IDs.
 * - Login attempts are rate-limited per IP/email.
 */

import { cookies } from 'next/headers'
import { db } from './db'
import type { User, Role } from '@/types/database'
import crypto from 'crypto'

const SESSION_COOKIE = 'velocity_session'
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-in-production'
const PBKDF2_ITERATIONS = 100_000
const PBKDF2_KEYLEN = 64
const PBKDF2_DIGEST = 'sha512'

// --- Rate limiting for login attempts ---

const LOGIN_RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const LOGIN_RATE_LIMIT_MAX = 10 // max attempts per window
const loginRateLimitStore = new Map<
  string,
  { count: number; resetTime: number }
>()

function checkLoginRateLimit(key: string): boolean {
  const now = Date.now()
  const record = loginRateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    loginRateLimitStore.set(key, { count: 1, resetTime: now + LOGIN_RATE_LIMIT_WINDOW })
    return true
  }

  if (record.count >= LOGIN_RATE_LIMIT_MAX) {
    return false
  }

  record.count++
  return true
}

function getLoginRateLimitKey(email: string): string {
  return `login:${email.toLowerCase().trim()}`
}

// --- Password hashing (pbkdf2) ---

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16)
    crypto.pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST,
      (err: Error | null, derivedKey: Buffer) => {
        if (err) {
          reject(err)
          return
        }
        resolve(`${salt.toString('hex')}:${derivedKey.toString('hex')}`)
      },
    )
  })
}

function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [saltHex, keyHex] = storedHash.split(':')
    if (!saltHex || !keyHex) {
      resolve(false)
      return
    }
    const salt = Buffer.from(saltHex, 'hex')
    const key = Buffer.from(keyHex, 'hex')
    crypto.pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST,
      (err: Error | null, derivedKey: Buffer) => {
        if (err) {
          reject(err)
          return
        }
        // Constant-time comparison to prevent timing attacks
        resolve(timingSafeEqual(key, derivedKey))
      },
    )
  })
}

function timingSafeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i]
  }
  return diff === 0
}

// --- Session signing (HMAC-SHA256) ---

function signSession(userId: string): string {
  const hmac = crypto.createHmac('sha256', SESSION_SECRET)
  hmac.update(userId)
  const signature = hmac.digest('hex')
  return `${userId}:${signature}`
}

function verifySessionToken(token: string): string | null {
  const parts = token.split(':')
  if (parts.length !== 2) return null

  const [userId, signature] = parts
  if (!userId || !signature) return null

  const hmac = crypto.createHmac('sha256', SESSION_SECRET)
  hmac.update(userId)
  const expectedSignature = hmac.digest('hex')

  // Constant-time comparison
  if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'))) {
    return null
  }

  return userId
}

function parseSessionCookie(cookie: string | undefined): { userId: string } | null {
  if (!cookie) return null
  const userId = verifySessionToken(cookie)
  if (!userId) return null
  return { userId }
}

// --- Exported functions ---

export type Session = {
  user: User
  role: Role
} | null

export async function getSession(): Promise<Session> {
  const cookieStore = cookies()
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value
  const parsed = parseSessionCookie(sessionCookie)
  if (!parsed) return null

  try {
    const user = await db.get<User>(
      'SELECT * FROM users WHERE id = ? AND is_active = 1',
      [parsed.userId],
    )
    if (!user) return null

    const role = await db.get<Role>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    if (!role) return null

    return { user, role }
  } catch {
    return null
  }
}

export async function signIn(
  email: string,
  password: string,
): Promise<{ success: boolean; error?: string }> {
  // Rate limiting
  const rateLimitKey = getLoginRateLimitKey(email)
  if (!checkLoginRateLimit(rateLimitKey)) {
    return {
      success: false,
      error: 'Too many login attempts. Please try again later.',
    }
  }

  try {
    const user = await db.get<User>('SELECT * FROM users WHERE email = ? AND is_active = 1', [email])
    if (!user) {
      // Still consume a rate-limit attempt to prevent email enumeration via rate limit differences
      return { success: false, error: 'Invalid credentials' }
    }

    const passwordMatches = await verifyPassword(password, user.password_hash)
    if (!passwordMatches) {
      return { success: false, error: 'Invalid credentials' }
    }

    const role = await db.get<Role>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    if (!role) {
      return { success: false, error: 'Account error' }
    }

    // Set signed session cookie
    const cookieStore = cookies()
    const sessionToken = signSession(user.id)
    cookieStore.set(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return { success: true }
  } catch {
    return { success: false, error: 'Authentication error' }
  }
}

/**
 * Hash a plaintext password for storage.
 * Use this when creating or updating user passwords (e.g. registration, password change).
 */
export async function hashUserPassword(password: string): Promise<string> {
  return hashPassword(password)
}

export async function signOut(): Promise<void> {
  const cookieStore = cookies()
  cookieStore.delete(SESSION_COOKIE)
}

export async function requireAuth(): Promise<Session> {
  const session = await getSession()
  if (!session) {
    throw new Error('Authentication required')
  }
  return session
}

export async function requireRole(allowedRole: string): Promise<Session> {
  const session = await requireAuth()
  if (!session || session.role.name !== allowedRole) {
    throw new Error('Insufficient permissions')
  }
  return session
}

// --- Granular RBAC permission matrix ---

export const PERMISSIONS: Record<string, string[]> = {
  'vehicles:read': ['admin', 'staff'],
  'vehicles:write': ['admin', 'staff'],
  'manufacturers:read': ['admin', 'staff'],
  'manufacturers:write': ['admin', 'staff'],
  'categories:read': ['admin', 'staff'],
  'categories:write': ['admin', 'staff'],
  'enquiries:read': ['admin', 'staff'],
  'enquiries:write': ['admin', 'staff'],
  'test-drives:read': ['admin', 'staff'],
  'test-drives:write': ['admin', 'staff'],
  'content:write': ['admin'],
  'users:manage': ['admin'],
  'audit-logs:read': ['admin'],
  'uploads:write': ['admin', 'staff'],
}

export type Permission = keyof typeof PERMISSIONS

export const ADMIN_ALL_PERMISSIONS: Permission[] = Object.keys(
  PERMISSIONS,
) as Permission[]

export async function requirePermission(
  permission: string,
): Promise<Session> {
  const session = await requireAuth()
  if (!session) {
    throw new Error('Authentication required')
  }
  const allowed = PERMISSIONS[permission]
  if (!allowed) {
    throw new Error('Unknown permission')
  }
  const hasPermission = allowed.includes(session.role.name)
  if (!hasPermission) {
    throw new Error('Insufficient permissions')
  }
  return session
}