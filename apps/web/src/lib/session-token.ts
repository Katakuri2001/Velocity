/**
 * Signed session tokens shared by the server and Edge middleware.
 * Uses Web Crypto only — no Node-only imports, no API keys.
 * Requires SESSION_SECRET in the environment; never falls back to a hardcoded key.
 */
export const SESSION_COOKIE = 'velocity_session'

export type SessionPayload = {
  uid: string
  role: string
  exp: number
  nonce: string
}

const encoder = new TextEncoder()

function secret(): string {
  const value = process.env.SESSION_SECRET
  if (!value) throw new Error('SESSION_SECRET is not configured')
  return value
}

function base64urlEncode(input: string): string {
  const bytes = encoder.encode(input)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

/** Create a signed token carrying identity, role and expiry. */
export async function signSession(payload: SessionPayload): Promise<string> {
  const body = base64urlEncode(JSON.stringify(payload))
  const signature = await crypto.subtle.sign('HMAC', await hmacKey(), encoder.encode(body))
  return `${body}.${toHex(signature)}`
}

/** Verify signature and expiry. Returns the payload or null. */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, signature] = parts
  if (!body || !/^[0-9a-f]{64}$/.test(signature)) return null

  try {
    const key = await hmacKey()
    const signatureBytes = Uint8Array.from(signature.match(/.{2}/g) || [], (pair) => parseInt(pair, 16))
    const valid = await crypto.subtle.verify('HMAC', key, signatureBytes, encoder.encode(body))
    if (!valid) return null

    const payload = JSON.parse(base64urlDecode(body)) as SessionPayload
    if (!payload.uid || !payload.role || typeof payload.exp !== 'number' || payload.exp <= Date.now()) return null
    return payload
  } catch {
    return null
  }
}

/** Hash the raw token for server-side session storage. */
export async function hashSessionToken(token: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', encoder.encode(token)))
}

/** Generate a random nonce suitable for a session token. */
export function randomNonce(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return toHex(bytes.buffer)
}
