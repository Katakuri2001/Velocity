# Velocity — Security Audit

**Project:** Velocity — Premium Multi-Brand Automotive Showroom  
**Audit Date:** 2026-11-14  
**Auditor:** OpenCode Development Agent  
**Scope:** Authentication, authorization, API security, input validation, file upload, secrets, session management, admin access, logging

---

## 1. Executive Summary

The Velocity application has a foundational security model (middleware route protection, role-based API guards, input validation on public forms) but is **not production-ready**. Critical vulnerabilities exist in authentication (plaintext passwords, unsigned sessions), session management (no tamper protection), authorization (admin-only roles despite multi-role schema), and secret handling (credential referenced in documentation). No CSRF protection, no login rate limiting, and no secure header configuration are present.

**Overall risk level: HIGH** — Multiple critical findings must be remediated before production deployment.

---

## 2. Authentication Security

### 2.1 Password Handling — CRITICAL

**File:** `apps/web/src/lib/auth.ts` (line 59)

```ts
const passwordMatches = password === user.password_hash
```

**Finding:** Passwords are compared in plaintext. The `password_hash` column stores the actual password, not a hash. This means:
- Any database read exposes all user passwords
- Database backups, logs, and admin interfaces reveal credentials
- Credential stuffing from other breaches is directly applicable

**Requirement:** Replace with a modern password hashing algorithm (bcrypt, argon2id, or scrypt). Store only the hash. Verify using `compare()` / `verify()`.

**Remediation:** Hash passwords on registration/password change; compare hashes on login; never store or log plaintext passwords.

### 2.2 Session Management — CRITICAL

**File:** `apps/web/src/lib/auth.ts` (lines 70-77)

```ts
cookieStore.set(SESSION_COOKIE, `${user.id}`, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
})
```

**Findings:**
1. **Unsigned session:** The cookie value is a bare `userId` string (`${user.id}`) with no signature or encryption. Any client can forge a session cookie to impersonate any user by guessing or enumerating IDs.
2. **No session token:** No random session identifier, no JWT, no opaque token. Session fixation and hijacking are trivial.
3. **Cookie parsing:** `parseSessionCookie` splits on `:` and takes `parts[0]` — no validation of format or signature.
4. **`secure` flag:** Only set when `NODE_ENV === 'production'`. In development, cookies are sent over plaintext HTTP, vulnerable to interception.
5. **No `SameSite='strict'` option:** `'lax'` is acceptable for most flows but `'strict'` should be considered for sensitive admin operations.
6. **No session revocation:** No server-side session store, no way to invalidate a session before expiry (e.g., on password change or logout from all devices).
7. **No session rotation:** Session ID is not regenerated on login, enabling session fixation.

**Requirement:** Implement signed JWT sessions or server-side opaque session tokens with a random session ID stored in D1. Rotate session on login. Add server-side session validation and revocation.

### 2.3 Authentication API — MISSING

**Files:** `apps/web/src/app/api/auth/login/route.ts`, `logout/route.ts`, `session/route.ts`

**Finding:** These directories exist (confirmed via directory listing) but were not fully inspected in this audit. The `auth.ts` library exports `signIn`, `signOut`, `getSession`, `requireAuth`, `requireRole` but no API route handlers were read. The middleware redirects unauthenticated `/admin` requests to `/login`, but no login page or login API was found in the public routes directory.

**Requirement:** Implement `/api/auth/login`, `/api/auth/logout`, `/api/auth/session` route handlers with proper input validation, rate limiting, and generic error messages.

### 2.4 Login Rate Limiting — MISSING

**Finding:** The image search API (`/api/images/search`) has rate limiting (30 req/min per IP), but no rate limiting exists on authentication endpoints (when implemented). Brute-force password guessing is possible.

**Requirement:** Add login rate limiting (e.g., 5 failed attempts per 15 minutes per IP, with progressive delays).

---

## 3. Authorization Security

### 3.1 Role-Based Access Control — HIGH

**File:** `apps/web/src/lib/auth.ts` — `requireRole(allowedRole)`

**Finding:** The schema defines three roles (`admin`, `staff`, `customer`), but all admin API routes use `requireRole('admin')` exclusively. There is no granular permission system. Staff and customer roles exist in the schema but cannot access any admin functionality.

**Finding:** The admin sidebar shows all navigation items to all authenticated users regardless of role. No role-based UI filtering.

**Requirement:** Implement a granular permission system:
- Admin: full access
- Staff: assigned enquiries, assigned appointments, limited vehicle management
- Customer: own profile, own enquiries, own test drives, own favorites

**Requirement:** Restrict admin sidebar navigation items based on user role.

### 3.2 Admin Route Protection — MEDIUM

**File:** `apps/web/src/middleware.ts`

```ts
if (pathname.startsWith(ADMIN_ROUTE_PREFIX)) {
  const sessionCookie = request.cookies.get('velocity_session')
  if (!sessionCookie) {
    return NextResponse.redirect(loginUrl)
  }
}
```

**Finding:** Middleware checks for cookie existence only, not session validity. A forged cookie with any value passes middleware. API routes independently call `requireRole('admin')` which provides defense in depth, but the middleware layer alone is insufficient.

**Requirement:** Middleware should validate session signature/existence server-side, not just cookie presence. (Note: Next.js middleware cannot easily call async DB validation; this is a known limitation. The API-layer `requireRole` is the primary enforcement.)

### 3.3 Client-Side Role Checks — NONE FOUND (GOOD)

**Finding:** No client-side role-based rendering that would bypass server authorization. Admin pages are client components but data is fetched from protected API routes. This is correct.

---

## 4. API Security

### 4.1 Input Validation — PARTIAL

**Public API routes with validation:**
- `/api/enquiries` (POST): validates name, email, message; email regex
- `/api/test-drives` (POST): validates name, email, phone, date, time; email regex
- `/api/images/search` (POST): validates manufacturer, model; rate-limited
- `/api/admin/vehicles` (POST): validates required fields; type coercion

**API routes without visible validation:**
- `/api/admin/categories` (POST): validates name, slug
- `/api/admin/manufacturers` (POST): validates name, slug
- `/api/admin/content` (POST): validates section_key; checks duplicate
- `/api/vehicles` (GET): uses query params directly in SQL (parameterized — good)

**Finding:** All database queries use parameterized `?` placeholders via the `db` adapter. SQL injection via query parameters is mitigated. However, the `InMemoryDatabase` SELECT parser is simplistic and may have edge cases with complex SQL.

**Requirement:** Maintain parameterized queries. Add Zod or similar schema validation for all API request bodies.

### 4.2 Error Handling — MEDIUM

**Finding:** API routes use try/catch with generic error messages ("Failed to create vehicle", "Internal server error"). No stack traces leaked to client. This is good practice.

**Finding:** The `imageSearchService` swallows individual provider errors via `Promise.allSettled`. No error details exposed. Good.

**Finding:** Client components in admin pages swallow fetch errors (empty `catch` blocks). Users see loading states that never resolve with no error indication.

**Requirement:** Add user-visible error states in admin pages. Log errors server-side without exposing internals.

### 4.3 CSRF Protection — MISSING

**Finding:** Next.js App Router route handlers do not have automatic CSRF protection. State-changing endpoints (POST/PUT/DELETE on `/api/admin/*`, `/api/enquiries`, `/api/test-drives`) accept JSON bodies from any origin. SameSite='lax' cookies provide some protection against cross-site POST with form encoding, but JSON API calls from malicious sites can still include cookies.

**Requirement:** Implement CSRF protection for state-changing API routes (double-submit cookie, Origin/Referer validation, or CSRF tokens).

### 4.4 CORS Configuration — NOT FOUND

**Finding:** No explicit CORS configuration found. Next.js default behavior applies. API routes are same-origin (Next.js serves both frontend and API), so CORS is less critical but should be reviewed for any cross-origin needs.

---

## 5. File Upload Security

**File:** `apps/web/src/app/api/admin/upload/route.ts`

**Findings:**
1. **Local filesystem storage:** Files written to `public/uploads/vehicles/` via `fs/promises`. On Cloudflare Pages, the filesystem is ephemeral and read-only in production. Uploads will not persist across deployments.
2. **No R2 integration:** Despite R2 bucket being configured in `wrangler.toml`, uploads bypass R2 entirely.
3. **MIME type validation:** Checks `file.type` against `['image/jpeg', 'image/jpg', 'image/png', 'image/webp']`. Client-provided MIME types can be spoofed. No actual file content validation (magic bytes).
4. **Size limit:** 5MB max — reasonable.
5. **Filename sanitization:** `file.name.replace(/[^a-zA-Z0-9.-]/g, '_')` — basic but could still allow dangerous names (e.g., `....//etc/passwd` becomes `..._._etc_passwd` which is safe, but multiple dots could be confusing).
6. **No virus scanning:** No malware scanning on upload.
7. **Path traversal:** `join(UPLOAD_DIR, filename)` with sanitized filename — relatively safe but depends on sanitization thoroughness.
8. **No upload rate limiting:** No limit on number of uploads per user/IP.
9. **Audit log:** Logs filename and size — acceptable, does not store file content.

**Requirement:** Migrate uploads to R2. Validate actual file content (magic bytes). Add upload rate limiting. Store metadata (original filename, MIME, size, uploader, timestamp) in database.

---

## 6. Secrets and Credentials

### 6.1 Environment Variables

**File:** `.env.example`

**Finding:** Contains placeholders for all API keys (`CARSXE_API_KEY`, `MARKETCHECK_API_KEY`, `AUTODEV_API_KEY`, `CARIMAGE_API_KEY`, `UNSPLASH_ACCESS_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_ACCOUNT_ID`).

**Critical Finding:** The `.env.example` file previously contained a comment referencing a real Auto.dev key (now redacted). This was a credential exposure risk even though it was in a comment in an example file. Rotate the exposed key.

**Requirement:** Remove the real key reference from `.env.example` and all documentation. Recommend rotating the exposed Auto.dev key.

### 6.2 Hardcoded Values

**File:** `apps/web/src/lib/auth.ts`

**Finding:** `SESSION_COOKIE = 'velocity_session'` — cookie name is predictable but not a secret. Acceptable.

**File:** `apps/web/src/lib/seo.ts`

**Finding:** `generateAutoDealerJsonLd` hardcodes telephone `+1 (555) 010-2020`, address, and aggregate rating `4.9` / `128` reviews. These are placeholder/demo values presented as business data.

**Requirement:** Move dealer information to `showroom_settings` table or environment variables. Do not present fake ratings as genuine.

### 6.3 Logging

**File:** `apps/web/src/app/api/enquiries/route.ts` and `test-drives/route.ts`

**Finding:** Audit logs store the customer's email as the `actor` field: `email` is inserted into `audit_logs.actor`. This stores PII in the audit log table.

**Finding:** `console.log('[Web Vitals]', body)` in `/api/web-vitals` — Web Vitals data logged to server output. May contain page performance data but no PII.

**Requirement:** Do not store customer email in `audit_logs.actor`. Use a user ID or "system" identifier. Review all log output for PII.

---

## 7. Data Protection

### 7.1 PII Handling

| Data Type | Collected | Stored | Protected |
|-----------|-----------|--------|-----------|
| Customer name | Yes (enquiries, test drives) | `enquiries.name`, `test_drive_requests.name` | No encryption at rest |
| Customer email | Yes | `users.email`, `enquiries.email`, `test_drive_requests.email` | No encryption; logged in audit logs |
| Phone | Yes | `enquiries.phone`, `test_drive_requests.phone` | No encryption |
| Password | Yes | `users.password_hash` (plaintext) | ❌ Not hashed |
| IP address | Yes (rate limiting) | In-memory only (not persisted) | Ephemeral |

**Requirement:** Encrypt sensitive PII at rest (email, phone) in production D1. Do not store PII in audit logs.

### 7.2 Data Retention

**Finding:** No data retention policy. Enquiries, test drives, audit logs grow indefinitely. No archival or deletion workflow.

**Requirement:** Define retention periods (e.g., audit logs: 1 year; enquiries: 3 years; test drives: 2 years). Implement archival/deletion jobs.

---

## 8. Security Headers

**Finding:** No security headers configured:
- `Content-Security-Policy` — missing
- `X-Frame-Options` — missing
- `X-Content-Type-Options` — missing
- `Referrer-Policy` — missing
- `Permissions-Policy` — missing

**Requirement:** Add security headers via `next.config.js` or middleware.

---

## 9. Dependency Vulnerabilities

**Finding:** No `npm audit` was run as part of this audit. Dependencies include Next.js 14.2.5, React 18.3.1, Framer Motion, Tailwind, Vitest, ESLint — all widely used but should be audited for known vulnerabilities.

**Requirement:** Run `npm audit` and address high/critical vulnerabilities.

---

## 10. Prioritized Security Findings

| # | Finding | Severity | Location | Remediation Effort |
|---|---------|----------|----------|-------------------|
| 1 | Plaintext password comparison | Critical | `lib/auth.ts` | High |
| 2 | Unsigned session cookie (bare userId) | Critical | `lib/auth.ts` | High |
| 3 | Real API key referenced in `.env.example` | Critical | `.env.example`, docs | Low |
| 4 | No login rate limiting | High | `api/auth/*` (missing) | Medium |
| 5 | No CSRF protection | High | All state-changing API routes | Medium |
| 6 | Admin-only RBAC (no staff/customer permissions) | High | `lib/auth.ts`, API routes | High |
| 7 | PII (email) stored in audit_logs.actor | High | API routes (enquiries, test-drives, vehicles) | Low |
| 8 | No security headers | High | `next.config.js` / middleware | Low |
| 9 | Local filesystem uploads (not R2) | High | `api/admin/upload/route.ts` | Medium |
| 10 | Admin UI buttons non-functional (empty onClick) | Medium | Admin page components | Low |
| 11 | No session revocation | Medium | `lib/auth.ts` | Medium |
| 12 | No password reset flow | Medium | Auth system (missing) | Medium |
| 13 | No audit log tamper protection | Low | `audit_logs` table | Medium |

---

## 11. Remediation Roadmap (Security)

**Immediate (before any production deployment):**
1. Replace plaintext password comparison with bcrypt/argon2id hashing
2. Implement signed JWT or opaque session tokens with server-side validation
3. Remove real credential references from `.env.example` and docs; rotate exposed key
4. Add security headers (CSP, X-Frame-Options, etc.)
5. Add CSRF protection to state-changing routes

**Phase 1 (production infrastructure):**
6. Implement login rate limiting and brute-force protection
7. Implement granular RBAC (admin/staff/customer permissions)
8. Migrate uploads to R2 with content validation
9. Stop storing customer email in audit_logs
10. Add password reset and account activation flow

**Phase 2+ (ongoing):**
11. Run `npm audit` and fix vulnerabilities
12. Implement session revocation and rotation
13. Add data retention and archival policies
14. Add security monitoring and alerting
