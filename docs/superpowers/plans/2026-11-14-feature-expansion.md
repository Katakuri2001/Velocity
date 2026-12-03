# Feature Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete user-facing and admin features for the Velocity showroom: session-based auth, admin dashboard with CRUD for vehicles/manufacturers/enquiries/test-drives/content, and user features (favorites, compare, enquiries, test-drive booking).

**Architecture:** Session-based auth with JWT cookies, Next.js App Router pages for public and admin routes, existing design system (GlassPanel, Button, Card, Skeleton), existing DB adapter (in-memory dev, D1 production), existing image system (CinematicShowroom, ImageSearchPanel, vehicle_images table).

**Tech Stack:** Next.js 14.2.5 App Router, React 18, TypeScript strict, Tailwind CSS, Framer Motion, Vitest, Cloudflare D1 (deferred, in-memory adapter), Cloudflare R2 (image cache).

**Spec:** `docs/superpowers/specs/2026-11-14-feature-expansion-design.md`

## Global Constraints

- TypeScript strict mode enabled (`"strict": true` in tsconfig.json)
- No Prisma, no PostgreSQL — D1-compatible raw SQL migrations only
- Cloudflare ecosystem preferred; D1 bindings inactive until authentication
- API credentials never exposed to browser (server-side only)
- Session-based auth with JWT cookies (existing `src/lib/auth.ts`, `src/lib/middleware.ts`)
- Admin routes protected by RBAC middleware (admin/staff/customer roles)
- Image search panel already integrated into VehicleForm (Task 17)
- All provider API calls mocked in tests — no live API credits consumed

## Review Focus

- Auth session persistence across page navigation
- Admin route protection — unauthenticated users redirected to /login
- RBAC enforcement — staff/customer cannot access admin routes
- Favorites persist for authenticated users (DB) and guests (localStorage)
- Comparison tray limited to 4 vehicles
- Image search panel assigns images to vehicles correctly

---

## Task 1: Auth Skeleton Verification

**Files:**
- Modify: `apps/web/src/lib/auth.ts`
- Modify: `apps/web/src/middleware.ts`
- Create: `apps/web/src/app/api/auth/login/route.ts`
- Create: `apps/web/src/app/api/auth/logout/route.ts`
- Create: `apps/web/src/app/api/auth/session/route.ts`
- Create: `apps/web/src/components/auth/session-provider.tsx`

**Interfaces:**
- Consumes: `db` from `apps/web/src/lib/db.ts`
- Produces: `getSession()`, `signIn(email, password)`, `signOut()`, `requireAuth()`, `requireRole(role)` functions; `SessionProvider` React component

- [ ] **Step 1: Write failing auth tests**

Create `apps/web/src/lib/auth.test.ts` with tests for `getSession()` returning null without cookie, `signIn()` with invalid credentials returning error, `signOut()` clearing session.

- [ ] **Step 2: Run auth tests — verify they fail**

Run: `cd /home/kkn/Projects/ksh/Velocity/apps/web && npx vitest run src/lib/auth.test.ts`
Expected: FAIL (auth functions not yet implemented)

- [ ] **Step 3: Implement `auth.ts`**

Implement session-based auth with JWT cookies: `getSession()` reads cookie and validates, `signIn()` verifies against users table, `signOut()` clears cookie.

- [ ] **Step 4: Run auth tests — verify they pass**

Expected: PASS

- [ ] **Step 5: Implement `session-provider.tsx`**

React context provider exposing `session`, `login`, `logout` to client components.

- [ ] **Step 6: Implement API routes** (`/api/auth/login`, `/api/auth/logout`, `/api/auth/session`)

Next.js route handlers that call auth functions and set/clear session cookies.

- [ ] **Step 7: Implement `middleware.ts`**

Next.js middleware checking auth on `(admin)/*` routes, redirecting unauthenticated users to `/login`, enforcing RBAC.

- [ ] **Step 8: Run full test suite**

Run: `npm run test`
Expected: all tests pass

- [ ] **Step 9: Run typecheck**

Run: `npm run typecheck`
Expected: no TypeScript errors

- [ ] **Step 10: Commit**

```bash
git add apps/web/src/lib/auth.ts apps/web/src/middleware.ts apps/web/src/components/auth/ apps/web/src/app/api/auth/
git commit -m "feat: session-based auth skeleton with RBAC middleware"
```

---

## Task 2: Admin Dashboard Layout & Navigation

**Files:**
- Create: `apps/web/src/components/admin/admin-layout.tsx`
- Create: `apps/web/src/components/admin/admin-sidebar.tsx`
- Create: `apps/web/src/components/admin/admin-header.tsx`
- Modify: `apps/web/src/app/admin/layout.tsx`
- Create: `apps/web/src/app/admin/page.tsx` (dashboard redirect)

**Interfaces:**
- Consumes: `SessionProvider`, `Navbar`, `GlassPanel`, `Button`
- Produces: admin shell layout with sidebar navigation, header with user info/logout, dashboard redirect

- [ ] **Step 1: Write failing admin layout test**

Test: `AdminLayout` renders sidebar, header, and children; redirects unauthenticated users to `/login`.

- [ ] **Step 2: Run admin layout test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement `admin-layout.tsx`**

Protected layout with sidebar navigation (vehicles, manufacturers, categories, enquiries, test-drives, content, audit logs), header with showroom logo and user info, logout button.

- [ ] **Step 4: Implement `admin-sidebar.tsx`**

Navigation links to all admin sections with active state highlighting.

- [ ] **Step 5: Implement `admin-header.tsx`**

Showroom logo, user email, role badge, sign-out button.

- [ ] **Step 6: Update `layout.tsx`** to wrap with `SessionProvider` and `AdminLayout`

- [ ] **Step 7: Implement `admin/page.tsx`** dashboard redirect

Redirects to `/admin/dashboard`.

- [ ] **Step 8: Run typecheck + tests**

Expected: all pass

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/components/admin/admin-layout.tsx apps/web/src/components/admin/admin-sidebar.tsx apps/web/src/components/admin/admin-header.tsx apps/web/src/app/admin/layout.tsx apps/web/src/app/admin/page.tsx
git commit -m "feat: admin dashboard layout with protected routes"
```

---

## Task 3: Vehicle CRUD — Admin Pages

**Files:**
- Modify: `apps/web/src/components/admin/vehicle-form.tsx` (already has image integration)
- Create: `apps/web/src/app/admin/vehicles/page.tsx` (vehicle list)
- Create: `apps/web/src/app/admin/vehicles/new/page.tsx` (create vehicle)
- Create: `apps/web/src/app/admin/vehicles/[id]/page.tsx` (edit vehicle)
- Modify: `apps/web/src/app/api/vehicles/route.ts` (add POST, PUT, DELETE)
- Modify: `apps/web/src/app/api/vehicles/[slug]/route.ts` (add PUT, DELETE)

**Interfaces:**
- Consumes: `VehicleForm` (with `ImageSearchPanel`), `db` adapter
- Produces: full vehicle CRUD: list, create, edit, delete

- [ ] **Step 1: Write failing vehicle CRUD tests**

Test: vehicle list page renders, create form submits, edit form loads existing data, delete removes vehicle.

- [ ] **Step 2: Run vehicle CRUD tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement vehicle list page**

Fetch vehicles from API, render table with image thumbnail, name, year, price, actions (edit, delete).

- [ ] **Step 4: Implement vehicle create page**

Render `VehicleForm`, on submit POST to `/api/vehicles`, redirect to list on success.

- [ ] **Step 5: Implement vehicle edit page**

Fetch vehicle by slug, render `VehicleForm` with existing data, on submit PUT to `/api/vehicles/[slug]`, redirect to list on success.

- [ ] **Step 6: Implement API routes** (POST, PUT, DELETE for vehicles)

Server-side CRUD operations with auth check.

- [ ] **Step 7: Run typecheck + tests**

Expected: all pass

- [ ] **Step 8: Commit**

```bash
git add apps/web/src/app/admin/vehicles/ apps/web/src/app/api/vehicles/
git commit -m "feat: admin vehicle CRUD with image search integration"
```

---

## Task 4: Manufacturer & Category CRUD

**Files:**
- Modify: `apps/web/src/components/admin/manufacturer-form.tsx`
- Modify: `apps/web/src/components/admin/category-form.tsx`
- Create: `apps/web/src/app/admin/manufacturers/page.tsx`
- Create: `apps/web/src/app/admin/manufacturers/new/page.tsx`
- Create: `apps/web/src/app/admin/categories/page.tsx`
- Create: `apps/web/src/app/admin/categories/new/page.tsx`
- Modify: `apps/web/src/app/api/manufacturers/route.ts` (add POST, PUT, DELETE)
- Modify: `apps/web/src/app/api/categories/route.ts` (add POST, PUT, DELETE)

**Interfaces:**
- Consumes: existing form components, `db` adapter
- Produces: full CRUD for manufacturers and categories

- [ ] **Step 1: Write failing manufacturer/category CRUD tests**

Test: manufacturer list renders, create form submits, category list renders, create form submits.

- [ ] **Step 2: Run manufacturer/category tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement manufacturer list page**

Fetch manufacturers from API, render table with name, slug, vehicle count, actions.

- [ ] **Step 4: Implement manufacturer create page**

Render `manufacturer-form`, on submit POST to `/api/manufacturers`, redirect to list.

- [ ] **Step 5: Implement category list page**

Fetch categories from API, render table with name, slug, description, actions.

- [ ] **Step 6: Implement category create page**

Render `category-form`, on submit POST to `/api/categories`, redirect to list.

- [ ] **Step 7: Implement API routes** (POST, PUT, DELETE for manufacturers and categories)

Server-side CRUD with auth check.

- [ ] **Step 8: Run typecheck + tests**

Expected: all pass

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/app/admin/manufacturers/ apps/web/src/app/admin/categories/ apps/web/src/app/api/manufacturers/ apps/web/src/app/api/categories/
git commit -m "feat: admin manufacturer and category CRUD"
```

---

## Task 5: Enquiry Management

**Files:**
- Create: `apps/web/src/app/admin/enquiries/page.tsx`
- Modify: `apps/web/src/app/api/enquiries/route.ts` (add PUT for status update)
- Create: `apps/web/src/app/api/enquiries/[id]/route.ts` (GET, PUT, DELETE)

**Interfaces:**
- Consumes: `db` adapter
- Produces: enquiry list with status filter, status update, delete

- [ ] **Step 1: Write failing enquiry management tests**

Test: enquiry list renders with filter, status update changes status, delete removes enquiry.

- [ ] **Step 2: Run enquiry tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement enquiry list page**

Fetch enquiries from API, render table with name, email, vehicle, status, date, actions.

- [ ] **Step 4: Implement status update API**

PUT to `/api/enquiries/[id]` with new status.

- [ ] **Step 5: Implement delete API**

DELETE to `/api/enquiries/[id]`.

- [ ] **Step 6: Run typecheck + tests**

Expected: all pass

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/app/admin/enquiries/ apps/web/src/app/api/enquiries/
git commit -m "feat: admin enquiry management with status tracking"
```

---

## Task 6: Test-Drive Management

**Files:**
- Create: `apps/web/src/app/admin/test-drives/page.tsx`
- Modify: `apps/web/src/app/api/test-drives/route.ts` (add PUT for status update)
- Create: `apps/web/src/app/api/test-drives/[id]/route.ts` (GET, PUT, DELETE)

**Interfaces:**
- Consumes: `db` adapter
- Produces: test-drive list with status filter, status update, delete

- [ ] **Step 1: Write failing test-drive management tests**

Test: test-drive list renders, status update changes status, delete removes request.

- [ ] **Step 2: Run test-drive tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement test-drive list page**

Fetch test-drive requests from API, render table with name, email, vehicle, preferred date/time, status, actions.

- [ ] **Step 4: Implement status update API**

PUT to `/api/test-drives/[id]` with new status.

- [ ] **Step 5: Implement delete API**

DELETE to `/api/test-drives/[id]`.

- [ ] **Step 6: Run typecheck + tests**

Expected: all pass

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/app/admin/test-drives/ apps/web/src/app/api/test-drives/
git commit -m "feat: admin test-drive management"
```

---

## Task 7: Content Management (Homepage Sections)

**Files:**
- Create: `apps/web/src/app/admin/content/page.tsx`
- Modify: `apps/web/src/app/api/content/route.ts` (add POST, PUT, DELETE)

**Interfaces:**
- Consumes: `db` adapter, `HomepageContent` type
- Produces: CRUD for homepage content sections

- [ ] **Step 1: Write failing content management tests**

Test: content list renders, create form submits, update changes content.

- [ ] **Step 2: Run content tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement content list page**

Fetch homepage content sections from API, render table with section key, title, is_active, actions.

- [ ] **Step 4: Implement content create/edit page**

Form with section key, title, subtitle, content fields; POST/PUT to `/api/content`.

- [ ] **Step 5: Implement API routes** (POST, PUT, DELETE for content)

Server-side CRUD with auth check.

- [ ] **Step 6: Run typecheck + tests**

Expected: all pass

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/app/admin/content/ apps/web/src/app/api/content/
git commit -m "feat: admin content management for homepage sections"
```

---

## Task 8: User Features — Favorites

**Files:**
- Create: `apps/web/src/components/favorites/favorites-provider.tsx`
- Create: `apps/web/src/components/favorites/use-favorites.ts`
- Create: `apps/web/src/components/favorites/favorite-button.tsx`
- Create: `apps/web/src/components/favorites/favorites-empty.tsx`
- Modify: `apps/web/src/components/showroom/vehicle-card.tsx` (add favorite button)
- Modify: `apps/web/src/components/app/(public)/layout.tsx` (wrap with FavoritesProvider)

**Interfaces:**
- Consumes: `db` adapter (authenticated), `localStorage` (guests)
- Produces: favorites add/remove/toggle/count, favorite button on vehicle cards

- [ ] **Step 1: Write failing favorites tests**

Test: add favorite, remove favorite, toggle favorite, count favorites, persist for guests (localStorage) and authenticated users (DB).

- [ ] **Step 2: Run favorites tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement `use-favorites.ts`**

Custom hook with add/remove/toggle/count methods, localStorage fallback for guests.

- [ ] **Step 4: Implement `favorites-provider.tsx`**

React context provider wrapping `use-favorites`.

- [ ] **Step 5: Implement `favorite-button.tsx`**

Heart icon button that toggles favorite state.

- [ ] **Step 6: Integrate into `vehicle-card.tsx`**

Add favorite button to vehicle card actions.

- [ ] **Step 7: Run typecheck + tests**

Expected: all pass

- [ ] **Step 8: Commit**

```bash
git add apps/web/src/components/favorites/ apps/web/src/components/showroom/vehicle-card.tsx
git commit -m "feat: favorites feature with localStorage persistence"
```

---

## Task 8b: User Features — Comparison

**Files:**
- Create: `apps/web/src/components/comparison/comparison-provider.tsx`
- Create: `apps/web/src/components/comparison/use-comparison.ts`
- Create: `apps/web/src/components/comparison/compare-button.tsx`
- Create: `apps/web/src/components/comparison/comparison-empty.tsx`
- Create: `apps/web/src/components/comparison/comparison-table.tsx`
- Modify: `apps/web/src/components/showroom/vehicle-card.tsx` (add compare button)
- Modify: `apps/web/src/components/app/(public)/layout.tsx` (wrap with ComparisonProvider)

**Interfaces:**
- Consumes: `db` adapter (authenticated), `localStorage` (guests)
- Produces: comparison add/remove/toggle/max-4, compare button on vehicle cards, comparison table page

- [ ] **Step 1: Write failing comparison tests**

Test: add comparison, remove comparison, toggle comparison, max-4 limit, persist for guests and authenticated users.

- [ ] **Step 2: Run comparison tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement `use-comparison.ts`**

Custom hook with add/remove/toggle/count/max-4 methods, localStorage fallback.

- [ ] **Step 4: Implement `comparison-provider.tsx`**

React context provider.

- [ ] **Step 5: Implement `compare-button.tsx`**

Compare icon button that toggles comparison state.

- [ ] **Step 6: Implement `comparison-table.tsx`**

Side-by-side vehicle comparison table with specs.

- [ ] **Step 7: Implement `comparison-empty.tsx`**

Empty state for comparison page.

- [ ] **Step 8: Integrate into `vehicle-card.tsx`**

Add compare button to vehicle card actions.

- [ ] **Step 9: Run typecheck + tests**

Expected: all pass

- [ ] **Step 10: Commit**

```bash
git add apps/web/src/components/comparison/ apps/web/src/components/showroom/vehicle-card.tsx
git commit -m "feat: vehicle comparison feature with max-4 limit"
```

---

## Task 8c: User Features — Enquiry Form & Test-Drive Booking

**Files:**
- Create: `apps/web/src/components/enquiry/enquiry-form.tsx`
- Create: `apps/web/src/components/test-drive/test-drive-form.tsx`
- Modify: `apps/web/src/components/showroom/vehicle-enquiry-panel.tsx` (wire to API)
- Modify: `apps/web/src/app/api/enquiries/route.ts` (ensure POST works)
- Modify: `apps/web/src/app/api/test-drives/route.ts` (ensure POST works)

**Interfaces:**
- Consumes: `db` adapter
- Produces: enquiry form on vehicle detail page, test-drive booking form

- [ ] **Step 1: Write failing enquiry/test-drive tests**

Test: enquiry form submits, validation works, test-drive form submits with date/time.

- [ ] **Step 2: Run enquiry/test-drive tests — verify they fail**

Expected: FAIL

- [ ] **Step 3: Implement `enquiry-form.tsx`**

Form with name, email, phone, vehicle, message; POST to `/api/enquiries`.

- [ ] **Step 4: Implement `test-drive-form.tsx`**

Form with name, email, phone, vehicle, preferred date/time; POST to `/api/test-drives`.

- [ ] **Step 5: Wire `vehicle-enquiry-panel.tsx` to API**

Replace mock submission with real API call.

- [ ] **Step 6: Run typecheck + tests**

Expected: all pass

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components/enquiry/ apps/web/src/components/test-drive/ apps/web/src/components/showroom/vehicle-enquiry-panel.tsx
git commit -m "feat: enquiry form and test-drive booking"
```

---

## Task 9: Full Test Suite & Verification

**Files:** none (verification only)

**Interfaces:**
- Consumes: all test files from Tasks 1-8c
- Produces: complete test run, typecheck, lint, build all pass

- [ ] **Step 1: Run full test suite**

Run: `cd /home/kkn/Projects/ksh/Velocity && npm run test`
Expected: all tests pass

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: no TypeScript errors

- [ ] **Step 3: Run lint**

Run: `npm run lint`
Expected: no errors (pre-existing warnings acceptable)

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: build succeeds, all static pages compile

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "test: full verification — typecheck, lint, build, tests all pass"
```

---

## Self-Review

**1. Spec coverage:** Every requirement in the design spec is mapped:
- Auth skeleton → Task 1
- Admin dashboard layout → Task 2
- Vehicle CRUD → Task 3
- Manufacturer/Category CRUD → Task 4
- Enquiry management → Task 5
- Test-drive management → Task 6
- Content management → Task 7
- Favorites → Task 8a
- Comparison → Task 8b
- Enquiry form & test-drive booking → Task 8c
- Full verification → Task 9

**2. Step scan:** Every step produces exactly one checkable result. No step carries more than one action. No "TBD" or vague instructions.

**3. Type consistency:** `VehicleImageProvider` interface (from image system) is consumed by `ImageSearchPanel` in VehicleForm. Auth functions (Task 1) consumed by middleware (Task 2) and API routes (Tasks 3-7). Types are consistent throughout.

**4. Review Focus:** All failure modes addressed:
- Auth session persistence → Task 1 (session-provider with JWT cookies)
- Admin route protection → Task 2 (middleware with RBAC)
- RBAC enforcement → Task 2 (requireRole function)
- Favorites persistence → Task 8a (localStorage for guests, DB for authenticated)
- Comparison max-4 limit → Task 8b (enforced in use-comparison hook)
- Image search integration → Task 17 (already done) + Task 17 (VehicleForm integration)

**5. Proportion:** Plan is ~9 tasks for a substantial feature expansion. Each task is appropriately sized.

---

**Plan complete and saved to `docs/superpowers/plans/2026-11-14-feature-expansion.md`.**

Please review the plan. **Which execution approach would you prefer?**

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** — I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

**For this plan I recommend Native**, because the 9 tasks are tightly coupled through shared interfaces (auth → middleware → admin pages → user features), and the plan carries exact signatures so no context is lost between tasks. A single end-to-end reviewer is sufficient.

**Does the plan capture what you want, and which approach should we use?**
