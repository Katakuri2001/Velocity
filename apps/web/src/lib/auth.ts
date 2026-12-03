/**
 * Session-based authentication with bcrypt password hashing and signed,
 * server-stored session tokens. Storage is hashed; plaintext is never kept.
 */

import { cookies } from 'next/headers'
import { compare, hash } from 'bcryptjs'
import { db } from './db'
import type { User, Role } from '@/types/database'
import {
  SESSION_COOKIE,
  hashSessionToken,
  randomNonce,
  signSession,
  verifySessionToken,
} from './session-token'

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000
const INVALID_CREDENTIALS = 'Invalid email or password'

export type Session = {
  user: User
  role: Role
} | null

export type SignInResult =
  | { success: true; email: string; role: string }
  | { success: false; error: string }

/** True only for a real bcrypt hash. Legacy plaintext values are rejected. */
function isBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$/.test(value)
}

/** Hash a password before it is stored. Admin accounts are created by the owner only. */
export async function hashPassword(plain: string): Promise<string> {
  return hash(plain, 10)
}

export async function getSession(): Promise<Session> {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (!token) return null

  const payload = await verifySessionToken(token)
  if (!payload) return null

  try {
    const tokenHash = await hashSessionToken(token)
    const stored = await db.get<{
      id: string
      token_hash: string
      user_id: string
      expires_at: string
    }>('SELECT * FROM sessions WHERE token_hash = ?', [tokenHash])
    if (!stored || Date.parse(stored.expires_at) <= Date.now()) return null

    const user = await db.get<User>('SELECT * FROM users WHERE id = ? AND is_active = 1', [stored.user_id])
    if (!user || user.id !== payload.uid) return null

    const role = await db.get<Role>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    if (!role || role.name !== payload.role) return null

    return { user, role }
  } catch {
    return null
  }
}

export async function signIn(email: string, password: string): Promise<SignInResult> {
  try {
    const user = await db.get<User>('SELECT * FROM users WHERE email = ? AND is_active = 1', [email])
    if (!user || !isBcryptHash(user.password_hash)) {
      // Legacy plaintext hashes force a password reset — never auto-convert.
      return { success: false, error: INVALID_CREDENTIALS }
    }

    if (!(await compare(password, user.password_hash))) {
      return { success: false, error: INVALID_CREDENTIALS }
    }

    const role = await db.get<Role>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    if (!role) return { success: false, error: INVALID_CREDENTIALS }

    const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
    const nonce = randomNonce()
    const token = await signSession({
      uid: user.id,
      role: role.name,
      exp: expiresAt.getTime(),
      nonce,
    })
    const tokenHash = await hashSessionToken(token)

    await db.run(
      'INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)',
      [randomNonce(), tokenHash, user.id, expiresAt.toISOString(), new Date().toISOString()],
    )

    cookies().set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    })

    return { success: true, email: user.email, role: role.name }
  } catch {
    return { success: false, error: INVALID_CREDENTIALS }
  }
}

export async function signOut(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (token) {
    try {
      const tokenHash = await hashSessionToken(token)
      await db.run('DELETE FROM sessions WHERE token_hash = ?', [tokenHash])
    } catch {
      /* ignore storage errors during logout */
    }
  }
  cookies().delete(SESSION_COOKIE)
}

export async function requireAuth(): Promise<Session> {
  const session = await getSession()
  if (!session) throw new Error('Authentication required')
  return session
}

export async function requireRole(allowedRole: string): Promise<Session> {
  const session = await requireAuth()
  if (!session || session.role.name !== allowedRole) {
    throw new Error('Insufficient permissions')
  }
  return session
}
