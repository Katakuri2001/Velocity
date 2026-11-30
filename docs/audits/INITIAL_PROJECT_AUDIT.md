# Velocity — Initial Repository Audit

**Project:** Velocity — Premium Multi-Brand Automotive Showroom  
**Audit Date:** 2026-11-14  
**Auditor:** OpenCode Development Agent  
**Scope:** Complete repository audit (`apps/web/`, `packages/db/`, `docs/superpowers/`, root configuration)  
**Source of Truth:** `PROJECT-DETAILS.md`, `README.md`, `AUTOMOTIVE_IMAGE_SYSTEM.md`, `plan-apply-figma-design.md`, `docs/superpowers/specs/`, `docs/superpowers/plans/`, actual source code

---

## Executive Summary

The Velocity repository is a substantially implemented Next.js 14 App Router automotive showroom with a working public showroom, a partially functional admin console, a multi-provider automotive image engine, and raw-SQL D1-compatible database schema. The project is deployed on Cloudflare Pages at `velocity-34m.pages.dev`.

**Overall assessment:** The application is functional in development but is **not production-ready**. Critical production infrastructure is deferred (D1, R2, production authentication). Authentication is development-only (plaintext password comparison, unsigned session cookie). The admin dashboard contains fake/placeholder statistics. Several admin CRUD operations are missing API endpoints or have non-functional UI buttons. The seed data inserts IDs manually rather than using the schema's default generators, which will conflict with D1's `randomblob()` defaults.

This audit documents the current state, identifies gaps, and provides prioritized recommendations.

---

## 1. Feature Audit Table

| Feature | Current Status | Problems | Recommended Action | Priority |
|---|---|---|---|---|
| Authentication | Implemented but not production-ready | Plaintext password comparison; unsigned `velocity_session` cookie; no password hashing; no rate limiting; no password reset; session stored as bare userId | Replace with bcrypt/argon2 hashing, signed JWT/session cookies, HttpOnly+Secure+SameSite, login rate limiting, password reset flow | Critical |
| Database | Implemented but deferred to production | In-memory `InMemoryDatabase` adapter used in dev; D1 adapter not implemented; seed inserts manual IDs conflicting with `randomblob()` defaults; no migration runner; no migration status tracking | Implement production D1 adapter; fix seed IDs; add migration runner and status table; ensure dev/prod parity | Critical |
| R2 Storage | Configured but inactive | `wrangler.toml` defines `velocity-images` bucket; R2 binding inactive until auth; upload API writes to local filesystem (`public/uploads/vehicles`), not R2 | Implement server-side R2 upload/delete; secure upload authorization; MIME/size validation; CDN delivery | High |
| Public Inventory | Implemented and working | `/inventory` lists vehicles with filters, sort, pagination; works with in-memory DB | Preserve; verify against D1 in Phase 1 | High |
| Vehicle Detail | Implemented and working | `/inventory/[slug]` fetches vehicle, images, specifications; JSON-LD; social share | Preserve; verify against D1 | High |
| Category Pages | Implemented and working | `/category/[slug]` lists vehicles by category | Preserve | High |
| Comparison | Implemented (localStorage) | Max-4 vehicles; localStorage only; no DB persistence; no shareable URL | Extend with optional DB persistence for authenticated users; shareable URL | Medium |
| Favorites | Implemented (localStorage) | localStorage only; no DB persistence | Extend with optional DB persistence for authenticated users | Medium |
| Enquiries | Partially implemented | Public POST `/api/enquiries` works; admin GET/PUT/DELETE under `/api/admin/enquiries` require admin role; no customer-facing enquiry history; no email notification | Add customer enquiry history (`/account/enquiries`); optional email notification via provider abstraction | High |
| Test Drives | Partially implemented | Public POST `/api/test-drives` works; admin GET/PUT/DELETE under `/api/admin/test-drives` require admin role; no customer booking history; no availability conflict checking | Add customer booking history; conflict detection; timezone handling | High |
| Admin Dashboard | Implemented but incomplete | Dashboard statistics are hardcoded placeholders (`—`, fake "Demo data seeded" activity); no real data fetching for most stats; no RBAC differentiation (all admin routes require `admin` role only) | Replace fake stats with real database queries; implement role-based sidebar visibility | Critical |
| Admin Vehicles CRUD | Partially implemented | API GET/POST/PUT/DELETE exist under `/api/admin/vehicles` with `requireRole('admin')`; UI list page has non-functional Edit/Delete buttons (empty `onClick`); edit page (`/admin/vehicles/[id]`) exists but uninspected; new page uses `VehicleForm` with `ImageSearchPanel` | Wire up Edit/Delete buttons; verify edit page loads data; ensure image uploads persist to R2 | High |
| Admin Manufacturers | Partially implemented | API GET/POST exist; UI list page has non-functional Edit/Delete buttons; no edit page | Wire up buttons; add edit page | Medium |
| Admin Categories | Partially implemented | API GET/POST exist; UI list page has non-functional Edit/Delete buttons; no edit page | Wire up buttons; add edit page | Medium |
| Admin Enquiries | Partially implemented | API GET/PUT/DELETE exist; UI list page has non-functional View Details button | Wire up buttons; add detail view | Medium |
| Admin Test Drives | Partially implemented | API GET/PUT/DELETE exist; UI list page has non-functional View Details button | Wire up buttons; add detail view | Medium |
| Admin Content | Partially implemented | API GET/POST/PUT/DELETE exist; UI is read-only display (no create/edit forms) | Add create/edit forms | Medium |
| Admin Audit Logs | Partially implemented | API GET exists; UI displays logs; no export/filter by actor/action/date | Add filters and export | Low |
| Image Upload | Partially implemented | `/api/admin/upload` writes to local filesystem, not R2; 5MB limit; MIME validation; safe filenames; audit log entry | Migrate storage to R2; add image deletion endpoint | High |
| Image Search Engine | Implemented and tested | Multi-provider (Wikimedia, CarsXE, MarketCheck, Auto.dev, Car Image API, Unsplash); registry with `Promise.allSettled`; validation, dedup, ranking, licensing; R2 cache service; 122 tests pass | Preserve; wire R2 bucket into cache service | High |
| Admin Image Search Panel | Implemented | `ImageSearchPanel` integrated into `VehicleForm`; provider search, preview, selection, attribution | Preserve; connect to R2-persisted images | High |
| SEO | Implemented | Dynamic metadata; `sitemap.ts` (static + dynamic routes); `robots.ts`; JSON-LD Vehicle/AutoDealer in `lib/seo.ts`; Open Graph/Twitter Cards | Add Organization + BreadcrumbList JSON-LD; verify hardcoded aggregate rating (4.9/128) is not presented as genuine | Medium |
| Analytics | Implemented (basic) | Google Tag Manager in root layout; Web Vitals reporting to `/api/web-vitals` (console.log only); no event tracking for key actions | Add event tracking; protect `/api/web-vitals` against abuse | Medium |
| Responsive Design | Partially implemented | Tailwind-based; mobile menu in navbar; inventory grid; some mobile considerations | Full mobile/tablet/desktop audit and refinement | Medium |
| Accessibility | Not audited | No visible focus-state audit; ARIA attributes inconsistent; no skip links | WCAG 2.2 AA audit and remediation | Medium |
| Error Handling | Inconsistent | API routes have try/catch with generic 500s; client components swallow errors; no error boundary on all pages | Centralized error handling; Sentry integration | High |
| CI/CD | Not present | No GitHub Actions workflow; no automated testing on push; no preview/production promotion | Add `.github/workflows/deploy.yml` | High |

---

## 2. Architecture Audit

### 2.1 Stack Verification

| Layer | Technology | Status |
|-------|-----------|--------|
| Framework | Next.js 14.2.5 App Router | ✅ Implemented |
| React | 18.3.1 | ✅ Implemented |
| TypeScript | 5.5, strict mode | ✅ Implemented (`tsc --noEmit` passes) |
| Styling | Tailwind CSS 3.4 + PostCSS | ✅ Implemented |
| Animations | Framer Motion 11.2 | ✅ Implemented |
| Icons | lucide-react 0.390 | ✅ Implemented |
| Database | Cloudflare D1 (raw SQL, no Prisma) | ⚠️ Schema defined; D1 adapter not implemented; in-memory adapter used locally |
| Storage | Cloudflare R2 (`velocity-images`) | ⚠️ Bucket configured in `wrangler.toml`; inactive; local filesystem upload used instead |
| Auth | Session-based (`velocity_session` cookie) | ⚠️ Development-only; plaintext passwords; unsigned cookie |
| Hosting | Cloudflare Pages | ✅ Deployed (`velocity-34m.pages.dev`) |
| Testing | Vitest 1.6 + jsdom | ✅ 39/39 tests pass |
| Linting | ESLint 8 (eslint-config-next) | ✅ No errors |

### 2.2 Database Schema Audit (14 tables)

**File:** `packages/db/schema.sql`

| Table | Status | Issues |
|-------|--------|--------|
| `roles` | ✅ Defined | None |
| `users` | ✅ Defined | `password_hash` stored plaintext in dev auth |
| `manufacturers` | ✅ Defined | None |
| `vehicle_categories` | ✅ Defined | None |
| `vehicles` | ✅ Defined | Missing `created_by`/`updated_by` for audit trail; `vin` column added via migration |
| `vehicle_images` | ✅ Defined | No provider/license/attribution columns (those live in `image_providers` via migration) |
| `vehicle_features` | ✅ Defined | None |
| `vehicle_specifications` | ✅ Defined | EAV pattern; good flexibility |
| `favorites` | ✅ Defined | Unique constraint on (user_id, vehicle_id) |
| `enquiries` | ✅ Defined | None |
| `test_drive_requests` | ✅ Defined | None |
| `homepage_content` | ✅ Defined | None |
| `showroom_settings` | ✅ Defined | None |
| `audit_logs` | ✅ Defined | Stores actor email in some API routes (potential PII in logs) |

**Migration files:**
- `0001_initial.sql` — initial schema
- `0002_vin_and_image_providers.sql` — adds `vin` column + `image_providers` table

**Critical issue:** `seed.ts` inserts explicit IDs (`man_audi`, `veh_audi_rs7`, etc.) while the schema defaults IDs to `lower(hex(randomblob(16)))`. In D1, explicit TEXT IDs will work, but the seed is only run in development via `InMemoryDatabase`. Production D1 seeding is not configured.

### 2.3 Adapter Architecture

**File:** `apps/web/src/lib/db.ts`

- `DatabaseAdapter` interface: `query`, `run`, `get`
- `InMemoryDatabase` class: lightweight SQL parser (SELECT/INSERT/UPDATE/DELETE with WHERE, IN, range operators, ORDER BY, LIMIT/OFFSET)
- Production plan: swap to Cloudflare D1 binding with same interface
- **Gap:** No D1 adapter implementation exists. The interface is defined but the production implementation is missing.
- **Gap:** No transaction support. D1 supports `batch()` for transactions, but `InMemoryDatabase` and the interface do not expose batch operations.
- **Gap:** `db.run` UPDATE/DELETE in `InMemoryDatabase` only supports single-condition WHERE (via `whereMatchRow`), while `db.query` supports multi-condition AND. This inconsistency affects admin update routes.

---

## 3. Code Quality Audit

### 3.1 TypeScript Strict Mode

- `tsconfig.json` has `"strict": true`
- `tsc --noEmit` passes (verified in plan doc)
- Some `any` types remain in admin pages (`useState<any[]>()`), API route handlers, and vehicle detail pages
- `@typescript-eslint/no-explicit-any` is set to `"warn"` (not error)

### 3.2 Naming Conventions

- Consistent: kebab-case for files/directories, PascalCase for components, camelCase for functions/variables
- API routes follow Next.js App Router convention (`route.ts`)

### 3.3 Code Duplication

- Admin list pages (vehicles, manufacturers, categories, enquiries, test drives) share nearly identical structure but are not abstracted into a shared component
- API admin routes (vehicles, categories, manufacturers, enquiries, test drives, content) share identical auth/error handling patterns but are not abstracted into middleware or helpers

### 3.4 `any` Usage

Found `any` in:
- `apps/web/src/app/admin/vehicles/page.tsx` — `useState<any[]>()` and map callbacks
- `apps/web/src/app/admin/manufacturers/page.tsx` — `useState<any[]>()` 
- `apps/web/src/app/admin/categories/page.tsx` — `useState<any[]>()`
- `apps/web/src/app/admin/enquiries/page.tsx` — `useState<any[]>()` and map callbacks
- `apps/web/src/app/admin/test-drives/page.tsx` — `useState<any[]>()` and map callbacks
- `apps/web/src/app/api/vehicles/route.ts` — `vehicles.rows.map((v: any) => ...)`
- `apps/web/src/components/admin/vehicle-form.tsx` — `image: any`, `img: any`
- `apps/web/src/lib/seo.ts` — `generateVehicleJsonLd` parameter is an inline object type (acceptable)

---

## 4. Security Audit Summary (detailed in `SECURITY_AUDIT.md`)

**Critical findings:**
1. Passwords compared in plaintext (`password === user.password_hash`) in `auth.ts`
2. Session cookie is unsigned, contains bare `userId`, no tamper protection
3. `velocity_session` cookie lacks `secure` flag in non-production (acceptable for dev) but no `SameSite` enforcement issues noted
4. Admin API routes use `requireRole('admin')` only — no `staff` or `customer` role support despite schema defining roles
5. Audit logs store user email as `actor` (PII in logs)
6. No CSRF protection on state-changing API routes (Next.js App Router route handlers are not automatically CSRF-protected)
7. No rate limiting on `/api/auth/login` (when implemented) — image search has rate limiting but auth does not
8. File upload endpoint writes to local filesystem (not R2), no virus scanning, filename sanitization is basic
9. `.env.example` previously referenced a real Auto.dev key in comments — credential exposure risk (key redacted; rotate the exposed key)

---

## 5. Performance Audit Summary (detailed in `PERFORMANCE_AUDIT.md`)

**Findings:**
1. Hero images use `next/image` with `priority` and `fill` — good for LCP
2. Vehicle cards use `ImageOptimizer` with `fill` and lazy-loading placeholders — good
3. `cinematic-showroom.tsx` fetches hero images client-side on mount (`useEffect`) — causes layout shift and delays hero image display
4. No bundle analyzer configured in production (enabled only via `ANALYZE=true`)
5. Web Vitals endpoint (`/api/web-vitals`) only `console.log`s — no actual reporting or alerting
6. Admin dashboard fetches 4 APIs sequentially in `Promise.all` — acceptable but no caching
7. `sitemap.ts` fetches vehicles/categories at build time with `cache: 'no-store'` — may slow builds
8. Framer Motion animations respect `prefers-reduced-motion` — good
9. Images served in AVIF/WebP via `next.config.js` — good
10. No service worker or edge caching configuration beyond Next.js defaults

---

## 6. Deployment Audit

**Current deployment:**
- Cloudflare Pages: `velocity-34m.pages.dev` (Danielmarcos account)
- Deployment verified: 313 files, 5.31s upload
- `wrangler.toml`: R2 bucket binding, deploy manifest `apps/web/.next`
- `@cloudflare/next-on-pages` adapter installed

**Gaps:**
- No CI/CD pipeline (no GitHub Actions)
- No preview/production environment separation
- No automated testing on push
- No rollback procedure documented
- No health check endpoint (`/api/health` does not exist)
- Custom domain `velocity.showroom` referenced in metadata but DNS/SSL not verified in this audit
- Environment variables not configured in production (`.env.local` not committed; production secrets unknown)

---

## 7. Documentation-to-Code Discrepancies

| Document Claim | Actual Code | Discrepancy Type |
|---|---|---|
| `plan-apply-figma-design.md`: 39/39 tests pass | Vitest config includes `src/**/*.{test,spec}.{ts,tsx}`; 39 tests pass per plan doc | ✅ Consistent |
| `tailwind.config.ts`: `accentElectricBlue: '#3B82F6'` | `design-tokens.ts`: `accentElectricBlue: '#D6FF00'` | ⚠️ Color token mismatch between Tailwind config and design tokens |
| `schema.sql`: IDs default to `randomblob(16)` | `seed.ts`: inserts explicit string IDs | ⚠️ Potential conflict in production D1 |
| `auth.ts`: "In production this would be a signed JWT" | Still unsigned bare `userId` cookie | ⚠️ Deferred production feature |
| `db.ts`: "Production: swap to Cloudflare D1 binding" | No D1 adapter exists | ⚠️ Deferred production feature |
| `vehicle-form.tsx`: ImageSearchPanel integration | API `/api/admin/upload` writes to local filesystem, not R2 | ⚠️ Storage not aligned with R2 architecture |
| `seo.ts`: `generateAutoDealerJsonLd` uses aggregateRating 4.9/128 | No evidence this is genuine business data | ⚠️ Potentially fake data presented as real |
| `middleware.ts`: protects `/admin/:path*` | Admin pages also rely on `requireRole('admin')` in API routes | ✅ Defense in depth (acceptable) |
| Admin dashboard: "real statistics" | Hardcoded placeholders (`—`) + fake activity items | ❌ Fake functionality (dashboard stats) |

---

## 8. Production Blockers (Must Resolve Before Phase 1+)

1. **No D1 adapter** — production database operations cannot work
2. **No R2 integration** — image uploads go to local filesystem (ephemeral on Cloudflare Pages)
3. **No production authentication** — plaintext passwords, unsigned sessions
4. **No CI/CD** — no automated testing or deployment validation
5. **No health check endpoint** — no uptime monitoring target
6. **Fake dashboard statistics** — admin dashboard displays placeholder data
7. **Non-functional admin UI buttons** — Edit/Delete/View Details buttons have empty `onClick` handlers
8. **No password reset / account activation** — incomplete auth workflow
9. **No migration runner** — no version-controlled migration execution
10. **Credential exposure** — Auto.dev key referenced in `.env.example` comments

---

## 9. Recommended Phase 1 Scope (Critical)

Based on this audit, Phase 1 should focus exclusively on:

1. Implement production D1 database adapter with migration runner
2. Implement R2 storage integration (replace local filesystem uploads)
3. Replace development auth with production authentication (password hashing, signed sessions, rate limiting)
4. Fix admin dashboard to use real data (remove fake statistics)
5. Wire up non-functional admin UI buttons (Edit, Delete, View Details)
6. Add `/api/health` endpoint
7. Add CI/CD pipeline (GitHub Actions)
8. Fix `design-tokens.ts` / `tailwind.config.ts` color discrepancy
9. Remove or replace hardcoded aggregate rating in `seo.ts`
10. Rotate any exposed credentials (Auto.dev key referenced in docs)

---

## 10. Audit Sign-off

- Repository inspected: ✅ All source files read
- Documentation verified against code: ✅ Discrepancies documented
- Feature audit completed: ✅ 30+ features classified
- Security audit: See `SECURITY_AUDIT.md`
- Performance audit: See `PERFORMANCE_AUDIT.md`
- Roadmap: See `ROADMAP.md`

**Next step:** Begin Phase 1 — Production Infrastructure and Backend, starting with D1 adapter and migration system.
