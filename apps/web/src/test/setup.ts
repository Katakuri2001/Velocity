// Test setup — deterministic secret and Web Crypto for session-token tests.
import { webcrypto } from 'node:crypto'

process.env.SESSION_SECRET = 'test-only-session-secret-not-used-in-production'

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true })
}
