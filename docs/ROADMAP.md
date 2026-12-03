# Velocity — Implementation Roadmap

**Project:** Velocity — Premium Multi-Brand Automotive Showroom  
**Roadmap Date:** 2026-11-14  
**Source:** `docs/audits/INITIAL_PROJECT_AUDIT.md`, `docs/audits/SECURITY_AUDIT.md`, `docs/audits/PERFORMANCE_AUDIT.md`, `PROJECT-DETAILS.md`, `docs/superpowers/specs/`, `docs/superpowers/plans/`

---

## 1. Roadmap Philosophy

This roadmap follows the master prompt's development principles:

- **Reliability before complexity** — A stable backend is more important than animated dashboards.
- **Security before convenience** — Every sensitive action authorized server-side.
- **Real functionality before visual appearance** — Working features over beautiful mockups.
- **Preserve before replacing** — Improve existing architecture wherever practical.
- **Performance before unnecessary effects** — Cinematic experience must remain smooth.
- **Data accuracy before analytics complexity** — Every dashboard number traceable to genuine data.
- **Verified progress before claiming completion** — Every phase has evidence of implementation and testing.

**Phase 0 (Audit) is complete.** The roadmap begins with Phase 1.

---

## 2. Phase Overview

| Phase | Description | Priority | Dependency | Est. Effort |
|-------|-------------|----------|------------|-------------|
| 0 | Repository audit (complete) | Mandatory | — | Done |
| 1 | Production infrastructure: D1, R2, auth, health check | Critical | Phase 0 | High |
| 2 | Advanced automotive showroom (filters, recently viewed, favorites, comparison, calculator, availability) | High | Phase 1 | High |
| 3 | Customer dashboard and communication (profile, enquiries, test drives, notifications) | High | Phase 1 | High |
| 4 | Admin CRM and business management (analytics, CRM, leads, staff, inventory, content, notifications) | Very High | Phase 1 | Very High |
| 5 | Automotive image intelligence (quality, categorization, admin dashboard, provider reliability) | High | Phase 1 | Medium |
| 6 | UI/UX and responsive improvements (design tokens, liquid glass, motion, accessibility) | High | Phase 1 | Medium |
| 7 | SEO and analytics (structured data, events, Web Vitals reporting) | High | Phase 1 | Medium |
| 8 | Optional intelligent features (AI assistant, configurator, virtual showroom, market intelligence) | Medium | Phases 1-4 | Low-Medium |
| 9 | Security hardening (dedicated review before production approval) | Critical | Phases 1-4 | High |
| 10 | Performance and reliability (CI/CD, monitoring, optimization) | High | Phases 1-4 | High |
| 11 | Final testing and production verification | Mandatory | All phases | High |

---

## 3. Phase 1 — Production Infrastructure (Critical)

**Goal:** Make the application production-capable with persistent storage, secure authentication, and deployment validation.

### 3.1 Tasks

| # | Task | Description | Verification |
|---|------|-------------|--------------|
| 1.1 | Implement D1 database adapter | Production `DatabaseAdapter` using Cloudflare D1 binding; same interface as `InMemoryDatabase`; parameterized queries; batch/transaction support | `typecheck` passes; D1 queries return correct data |
| 1.2 | Implement migration runner | Version-controlled migration execution; migration status table; repeatable and ordered migrations; rollback procedure | Migrations apply cleanly on fresh D1 database |
| 1.3 | Fix seed data | Remove explicit IDs that conflict with `randomblob()` defaults; configure production D1 seeding | Seed runs without ID conflicts |
| 1.4 | Integrate R2 storage | Replace local filesystem uploads with R2 bucket `velocity-images`; secure upload authorization; MIME/size validation; safe filenames; CDN delivery | Uploads persist across deployments; files served from R2 |
| 1.5 | Production authentication | bcrypt/argon2id password hashing; signed JWT or opaque session tokens; HttpOnly+Secure+SameSite cookies; session expiration; login rate limiting; generic error messages | `signIn`/`signOut`/`getSession` work with hashed passwords; forged cookies rejected |
| 1.6 | Granular RBAC | Admin/staff/customer permissions; configurable permission matrix; server-side authorization helpers | `requireRole('staff')` and `requireRole('customer')` work correctly |
| 1.7 | Fix admin dashboard statistics | Replace hardcoded placeholders with real database queries | Dashboard displays real counts from D1 |
| 1.8 | Wire up admin UI buttons | Edit, Delete, View Details buttons have working handlers | CRUD operations complete end-to-end |
| 1.9 | Add `/api/health` endpoint | Returns `{ status: "ok", timestamp }`; database and R2 health checks | Endpoint returns 200 |
| 1.10 | Add CI/CD pipeline | GitHub Actions: install, typecheck, lint, test, build, deploy | Pipeline passes on push to main |
| 1.11 | Fix design token discrepancy | Resolve `tailwind.config.ts` (`#3B82F6`) vs `design-tokens.ts` (`#D6FF00`) color mismatch | Single source of truth for accent color |
| 1.12 | Remove exposed credentials | Remove real Auto.dev key from `.env.example` and docs; rotate exposed key | No credentials in documentation |
| 1.13 | Fix hardcoded dealer data | Move aggregate rating, address, phone to `showroom_settings` or env vars | No fake business data in code |

### 3.2 Exit Criteria

- [ ] D1 persistence verified (data survives redeploy)
- [ ] R2 uploads verified (files persist across deployments)
- [ ] Authentication verified in production-like conditions
- [ ] Server-side RBAC verified
- [ ] Migrations execute correctly
- [ ] Environment variables configured
- [ ] No exposed credentials
- [ ] Cloudflare deployment succeeds
- [ ] Typecheck, lint, tests, build all pass

---

## 4. Phase 2 — Advanced Automotive Showroom (High)

**Goal:** Enhance customer-facing inventory discovery and vehicle experience.

### 4.1 Tasks

| # | Task | Description | Status |
|---|------|-------------|--------|
| 2.1 | Advanced inventory filters | Manufacturer, category, model, year, price, horsepower, mileage, engine, transmission, fuel, drivetrain, colors, condition, availability; URL-shareable; server-side sorting; mobile drawer | ✅ Implemented (2026-11-23): server-side filters for year, price, horsepower, mileage, transmission, fuel, drivetrain + URL-shareable state; model/engine/color filters + mobile drawer remain |
| 2.2 | Recently viewed vehicles | Track views; dedup; chronological; limit; guest + authenticated; sync on sign-in |
| 2.3 | Advanced favorites | Guest + authenticated; DB persistence; guest-to-account sync; duplicate prevention; counts |
| 2.4 | Advanced comparison | Max-4; side-by-side specs; highlight differences/best values; responsive; shareable URL |
| 2.5 | Vehicle cost calculator | Price, down payment, rate, duration, insurance, maintenance, fuel; monthly/annual estimates; clearly marked as estimates |
| 2.6 | Vehicle availability intelligence | Statuses: available/reserved/sold/incoming; transitions; expiry; history; admin-controlled |
| 2.7 | Advanced vehicle details | Gallery, full-screen viewer, zoom, exterior/interior grouping, specs, features, enquiry, test drive, related, recently viewed, share |
| 2.8 | Vehicle recommendations | Rule-based (budget, manufacturer, category, horsepower, favorites, recently viewed); from actual inventory only |

### 4.2 Exit Criteria

- [x] Filter combinations work and are URL-shareable (implemented filters: manufacturer, category, condition, year, price, horsepower, mileage, transmission, fuel, drivetrain; server-side AND-combined filtering + shareable `/inventory?...` URLs)
- [ ] Favorites persist for guests and authenticated users
- [ ] Comparison supports up to 4 vehicles
- [ ] Calculator produces accurate estimates
- [ ] Availability status transitions work correctly

---

## 5. Phase 3 — Customer Dashboard and Communication (High)

**Goal:** Build a proper customer account experience.

### 5.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 3.1 | Customer dashboard (`/account`) | Overview, profile, favorites, recently viewed, saved searches, comparisons, enquiries, test drives, notifications, security |
| 3.2 | Customer profile | Name, email (with verification), phone, contact preference, notification preferences, password |
| 3.3 | Enquiry tracking | Statuses: new/assigned/contacted/negotiating/converted/closed/lost; customer-facing status; staff CRM |
| 3.4 | Test-drive booking | Date/time selection; conflict detection; confirmation; rescheduling; cancellation; admin approval; timezone handling |
| 3.5 | Notification center | In-app notifications; read/unread; preferences; email via provider abstraction (only when configured) |

### 5.2 Exit Criteria

- [ ] Customers can only access their own data
- [ ] Enquiry status visible to customers
- [ ] Test-drive conflicts prevented
- [ ] Notifications have read/unread state

---

## 6. Phase 4 — Admin CRM and Business Management (Very High)

**Goal:** Professional showroom operations platform.

### 6.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 4.1 | Analytics dashboard | Real database-backed metrics: inventory, customers, enquiries, test drives; date filtering (7/30/90 days, custom) |
| 4.2 | CRM (`/admin/customers`) | Customer listing, search, profiles, contact details, enquiry/appointment history, favorites, internal notes, activity timeline |
| 4.3 | Lead management | Pipeline, status, assignment, priority (low/medium/high/urgent), follow-up dates, notes, source tracking, conversion |
| 4.4 | Staff management (`/admin/staff`) | Create/edit/deactivate staff; roles; granular permissions; assignment; activity review; audit sensitive changes |
| 4.5 | Advanced inventory management | CSV import/export with preview, mapping, validation, duplicate detection; bulk status changes; VIN validation; price history; draft/publish workflow |
| 4.6 | Content management | Homepage sections, featured vehicles, banners, footer, social links; preview before publishing; no unsafe HTML |
| 4.7 | Notification management (`/admin/notifications`) | New enquiries, test drives, appointments, reservations, inventory alerts, registrations, provider failures, system errors |
| 4.8 | Audit log improvements | Actor, action, entity, timestamp, metadata; sensitive action tracking; tamper protection; no PII in logs |

### 6.2 Exit Criteria

- [ ] Analytics use genuine database data
- [ ] Staff cannot elevate their own permissions
- [ ] CSV import validates before writing
- [ ] Content preview works before publishing
- [ ] Audit logs record sensitive actions

---

## 7. Phase 5 — Automotive Image Intelligence (High)

**Goal:** Enhance the existing multi-provider image engine.

### 7.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 5.1 | Image quality intelligence | Dimension validation, minimum resolution, blur detection, perceptual duplicates, orientation, angle classification, relevance scoring |
| 5.2 | Image categorization | Hero, catalog, detail, exterior, interior, front, rear, side, engine, wheels |
| 5.3 | Image administration (`/admin/image-management`) | Provider status, search failures, cache hit/miss rates, licensing, attribution, retry, refresh, reassign, remove |
| 5.4 | Provider reliability | `Promise.allSettled`, timeouts, exponential backoff, rate-limit handling, graceful fallback |
| 5.5 | Image storage and licensing | R2 caching respecting provider terms; preserve source URL, license, attribution, dimensions, render status |

### 7.2 Exit Criteria

- [ ] One provider failure never crashes image search
- [ ] Licensing metadata preserved on all images
- [ ] R2 cache hit/miss rates visible in admin

---

## 8. Phase 6 — UI/UX and Responsive Improvements (High)

**Goal:** Refine the cinematic design identity.

### 8.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 6.1 | Design token consolidation | Single source of truth for colors (resolve Tailwind vs design-tokens discrepancy) |
| 6.2 | Liquid glass refinement | Selective application; fallback for unsupported browsers |
| 6.3 | Cinematic motion | Hero entrance, scroll reveals, card interactions; `prefers-reduced-motion` respected |
| 6.4 | Responsive experience | Mobile/tablet/desktop first-class; drawer filters; compact tables; bottom actions |
| 6.5 | Accessibility (WCAG 2.2 AA) | Semantic HTML, keyboard navigation, focus states, ARIA, form labels, color contrast, alt text |

### 8.2 Exit Criteria

- [ ] Single consistent design token source
- [ ] WCAG 2.2 AA audit completed
- [ ] All pages usable on mobile, tablet, desktop

---

## 9. Phase 7 — SEO and Analytics (High)

**Goal:** Maximize search visibility and measurable insights.

### 9.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 7.1 | Structured data | Organization, BreadcrumbList JSON-LD; enhance Vehicle/AutoDealer; verify aggregate rating is genuine |
| 7.2 | Open Graph and social | Dynamic OG images per vehicle; Twitter Cards; Facebook debugger compatible |
| 7.3 | Analytics events | Vehicle view, search, filter, favorite, comparison, enquiry, test drive, CTA click |
| 7.4 | Web Vitals reporting | Store and report LCP, CLS, INP, FCP, TTFB; protect endpoint from abuse |
| 7.5 | Sitemap and robots | Dynamic sitemap with all routes; robots.txt blocks admin |

### 9.2 Exit Criteria

- [ ] JSON-LD validates in Google Rich Results Test
- [ ] Sitemap includes all vehicle/category pages
- [ ] Analytics tracks key events without PII

---

## 10. Phase 8 — Optional Intelligent Features (Medium)

**Goal:** Differentiating features after core phases verified.

| # | Feature | Description |
|---|---------|-------------|
| 8.1 | AI automotive assistant | Query actual inventory; rate-limited; server-side credentials; works without AI |
| 8.2 | Vehicle configurator | Colors, wheels, interior, packages; manufacturer-approved assets only |
| 8.3 | Virtual showroom | Interactive environments; lightweight; mobile compatible |
| 8.4 | Market intelligence | Price history, inventory age, demand indicators; verified data only |

---

## 11. Phase 9 — Security Hardening (Critical)

**Goal:** Dedicated security review before production approval.

### 11.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 9.1 | Application security review | Auth, sessions, authorization, password hashing, CSRF, XSS, SQL injection, validation, rate limiting, headers, CORS |
| 9.2 | API security audit | Every route documented: methods, auth, authorization, input/output schema, rate limits, error handling, ownership |
| 9.3 | Upload security review | Content type validation, size limits, safe filenames, path traversal prevention, permission restrictions |
| 9.4 | Secret management review | Environment variables, Cloudflare secrets, `.env.local`, `.env.example` placeholders only |
| 9.5 | `npm audit` | Fix high/critical dependency vulnerabilities |

### 11.2 Exit Criteria

- [ ] No critical or high security findings remain
- [ ] All API routes have documented access policies
- [ ] No exposed credentials in repository

---

## 12. Phase 10 — Performance and Reliability (High)

**Goal:** Meet performance targets and ensure reliability.

### 12.1 Tasks

| # | Task | Description |
|---|------|-------------|
| 10.1 | Lighthouse CI | LCP < 2.5s, CLS < 0.1, INP < 200ms; bundle < 500KB gzipped |
| 10.2 | Frontend optimization | Image delivery, lazy loading, hero priority, code splitting, reduce re-renders |
| 10.3 | Backend optimization | SQL query optimization, indexes, pagination, N+1 prevention, caching, timeouts |
| 10.4 | Error tracking | Sentry or equivalent; structured logs; graceful degradation |
| 10.5 | Uptime monitoring | `/api/health` monitored; alert on failures |
| 10.6 | Backup and recovery | D1 backup strategy; R2 backup; recovery procedures tested |

### 12.2 Exit Criteria

- [ ] Lighthouse mobile score ≥ 90
- [ ] All Web Vitals targets met
- [ ] Error tracking configured
- [ ] Backup and recovery tested

---

## 13. Phase 11 — Final Testing and Production Verification (Mandatory)

**Goal:** Production-ready application with full test coverage.

### 13.1 Test Suites

| Type | Scope |
|------|-------|
| Unit tests | Auth, authorization, DB adapters, migrations, vehicle queries, filtering, favorites, comparison, enquiries, test drives, notifications, image providers, validation, ranking, licensing, SEO |
| Integration tests | Customer workflow (register → browse → favorite → compare → enquire → test drive → dashboard); Admin workflow (create manufacturer → category → vehicle → upload → publish → update availability → review enquiry → assign lead → manage appointment → audit logs); Staff workflow (sign in → view leads → update status → add note → attempt unauthorized action → verify rejection) |
| End-to-end tests | Desktop, tablet, mobile; authentication; navigation; inventory; comparison; favorites; admin CRUD; forms; permissions; error states |

### 13.2 Regression Checks (after every phase)

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] `npm run test` passes
- [ ] `npm run build` succeeds

### 13.3 Final Acceptance Criteria

| Category | Criterion |
|----------|-----------|
| Infrastructure | D1 persistence, R2 integration, migrations, env config, backup/recovery verified |
| Security | Production auth, server-side RBAC, API authorization, rate limiting, upload security, no exposed credentials, audit logs |
| Customer | Inventory discovery, vehicle details, comparison, favorites, dashboard, enquiries, test drives, notifications |
| Administration | Inventory management, CRM, staff permissions, genuine analytics, content management, image management, audit logs |
| Quality | Typecheck, lint, unit tests, integration tests, production build, responsive layouts, performance measured, deployment verified |

---

## 14. Execution Rules

1. Complete each phase's exit criteria before beginning the next phase.
2. Never postpone critical security or persistence requirements for visual features.
3. If an external service (Cloudflare binding, credential, API) is unavailable, implement the interface and document the gap — do not fabricate integration.
4. Run regression checks (typecheck, lint, test, build) after every phase.
5. Document all changes in `docs/IMPLEMENTATION_PROGRESS.md`.
6. Update `PROJECT-DETAILS.md` after significant changes.
7. Never mark unfinished work as complete; never report tests as passing when skipped.

---

## 15. Immediate Next Steps (Phase 1, Task 1.1)

1. Read `apps/web/src/lib/db.ts` and `packages/db/schema.sql` in detail.
2. Design the D1 adapter interface to match `DatabaseAdapter`.
3. Implement `src/lib/db.d1.ts` (or equivalent) with D1 binding.
4. Create migration status table and runner.
5. Fix seed data IDs.
6. Run `npm run typecheck` and `npm run test` to verify no regressions.
