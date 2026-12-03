# Velocity — Project Workflow Documentation

**Project:** Velocity — Premium Multi-Brand Automotive Showroom  
**Doc location:** `docs/WORKFLOW.md`  
**Status:** Reflects implemented state + deferred production items  
**Source of truth:** `PROJECT-DETAILS.md`, `README.md`, `AUTOMOTIVE_IMAGE_SYSTEM.md`, `docs/audits/INITIAL_PROJECT_AUDIT.md`, `docs/ROADMAP.md`, `docs/superpowers/` (specs + plans), actual source code

---

## 0. Phase 1 Progress Tracker (as of this writing)

| Task | Subject | Status |
|------|---------|--------|
| 1.1 | Implement D1 database adapter | ✅ Done — `lib/db.d1.ts`, `lib/db.ts` resolves D1/InMemory, `wrangler.toml` `[[d1_databases]]` |
| 1.2 | Implement migration runner | ✅ Done — `lib/migrate.ts`, migration `0003_migration_status.sql` |
| 1.3 | Fix seed data | ✅ Done — idempotent seed, real pbkdf2 customer hashes, seed-demo idempotent |
| 1.4 | Integrate R2 storage | ✅ Done — `lib/r2.ts`, upload route R2 branch w/ local fallback |
| 1.5 | Production authentication | ✅ Core done; 🔜 password reset flow remains |
| 1.6 | Granular RBAC | ✅ Done — `PERMISSIONS` + `requirePermission`; admin routes now use permissions |
| 1.7 | Fix admin dashboard statistics | ✅ Done (dashboard already fetches real data) |
| 1.8 | Wire up admin UI buttons | ✅ Done — added missing `/admin/{manufacturers,categories,enquiries,test-drives}/[id]` pages + missing GET endpoints; vehicles edit/delete already wired |
| 1.9 | Add `/api/health` endpoint | ✅ Exists (`app/api/health/route.ts`) |
| 1.10 | Add CI/CD pipeline | ✅ Exists (`.github/workflows/deploy.yml`) |
| 1.11 | Fix design token discrepancy | ✅ Resolved (`#D6FF00` consistent) |
| 1.12 | Remove exposed credentials | ✅ Done (Auto.dev key redacted from docs) |
| 1.13 | Fix hardcoded dealer data | ✅ Done (dealer data env-driven; aggregateRating intentionally omitted) |

---

## 1. Project Overview

Velocity is a **cinematic, premium multi-brand automotive showroom website** backed by a **protected admin console**. Visitors discover, explore, compare, and enquire about vehicles from multiple manufacturers. Administrators manage inventory, brands, categories, enquiries, test drives, content, and images entirely through the admin console — no source-code changes required.

**Stack:** Next.js 14 App Router, React 18.3.1, TypeScript strict mode, Tailwind CSS, Framer Motion, lucide-react, Cloudflare D1 (deferred; in-memory dev adapter), Cloudflare R2 (deferred; local filesystem dev), Cloudflare Pages hosting, Vitest testing.

**Live deployment:** `https://velocity-34m.pages.dev/` (Cloudflare Pages, Danielmarcos account)

---

## 2. Repository Structure (Monorepo)

```
Velocity/
├── apps/
│   └── web/                          # Next.js App Router (the only app workspace)
│       ├── src/
│       │   ├── app/                  # App Router routes (public + admin + API)
│       │   │   ├── layout.tsx        # Root layout (fonts, metadata, GTM, providers)
│       │   │   ├── (public)/         # Customer-facing routes
│       │   │   │   ├── page.tsx      # Homepage (CinematicShowroom)
│       │   │   │   ├── inventory/    # Browse + vehicle detail
│       │   │   │   ├── category/[slug]/
│       │   │   │   ├── compare/      # Vehicle comparison (max 4)
│       │   │   │   ├── favorites/    # Saved vehicles
│       │   │   │   ├── login/        # Customer/admin login
│       │   │   │   ├── error.tsx / not-found.tsx / loading.tsx
│       │   │   │   └── ...
│       │   │   ├── (admin)/          # Protected admin routes
│       │   │   │   ├── layout.tsx    # Admin shell (SessionProvider + AdminLayout)
│       │   │   │   ├── dashboard/    # Admin dashboard
│       │   │   │   ├── vehicles/     # Vehicle CRUD
│       │   │   │   ├── manufacturers/# Brand management
│       │   │   │   ├── categories/   # Category management
│       │   │   │   ├── enquiries/    # Enquiry management
│       │   │   │   ├── test-drives/  # Test-drive management
│       │   │   │   ├── content/      # Homepage content management
│       │   │   │   └── audit-logs/   # Activity history
│       │   │   └── api/              # API routes (public + admin + auth + images)
│       │   ├── components/           # UI components (showroom, admin, ui primitives)
│       │   ├── lib/                  # Data access + business logic (db, auth, vehicles, ...)
│       │   ├── services/             # Multi-provider automotive image engine
│       │   └── types/                # Database TypeScript types
│       ├── middleware.ts             # Protects /admin/:path* via session cookie
│       ├── package.json, tsconfig.json, tailwind.config.ts, next.config.js
│       └── vitest.config.ts
├── packages/
│   └── db/                           # D1-compatible raw SQL schema + migrations
│       ├── schema.sql                # 14 tables, raw SQL (no ORM)
│       └── migrations/
│           ├── 0001_initial.sql
│           └── 0002_vin_and_image_providers.sql
├── docs/
│   ├── WORKFLOW.md                   # this file
│   ├── ROADMAP.md                    # Phase 0–11 implementation roadmap
│   ├── audits/                       # security, performance, initial audit
│   └── superpowers/                  # specs + plans (Phase A–F + feature expansion)
├── public/
│   ├── images/                       # Optimized automotive assets (manifest.json + folders)
│   └── showroom/                     # Hero/showroom photography (JPG + WebP pairs)
├── wrangler.toml                     # Cloudflare config (R2 bucket binding, inactive until auth)
├── .env.example                      # Environment variable template
├── next.config.js, postcss.config.js, tailwind.config.ts, tsconfig.json
└── package.json                      # Root workspace (concurrently, tsx, typescript)
```

---

## 3. Frontend Website — Public Showroom

The public site is the **customer-facing showroom**. It lives under `app/(public)/` and is reachable without authentication.

### 3.1 Public routes

| Route | File | Purpose |
|-------|------|---------|
| `/` | `(public)/page.tsx` | Homepage — renders `CinematicShowroom` (hero with parallax, performance counters, collection gallery, about, contact/enquiry form) |
| `/inventory` | `(public)/inventory/page.tsx` | Browse inventory with filters (manufacturer, category, availability, price), sort, pagination, grid view |
| `/inventory/[slug]` | `(public)/inventory/[slug]/page.tsx` | Vehicle detail page — gallery, identity, specifications, features, enquiry panel, related vehicles, JSON-LD |
| `/category/[slug]` | `(public)/category/[slug]/page.tsx` | Category listing (vehicles filtered by category) |
| `/compare` | `(public)/compare/page.tsx`, `compare-content.tsx` | Side-by-side comparison of up to 4 vehicles |
| `/favorites` | `(public)/favorites/page.tsx`, `favorites-content.tsx` | Saved vehicles (guest localStorage) |
| `/login` | `(public)/login/page.tsx`, `login-form.tsx` | Customer/admin login (posts to `/api/auth/login`) |
| `/error.tsx` | — | Error page |
| `/not-found.tsx` | — | 404 page |
| `/loading.tsx` | — | Loading UI |

### 3.2 Key public user journeys

1. **Browse inventory** → Land on `/` → navigate "Our collection" → `/inventory` → filter by manufacturer/category/availability/price → sort → paginate → view vehicle cards.
2. **View a vehicle** → click a card → `/inventory/[slug]` → image gallery (`VehicleGallery`), specifications (`VehicleSpecifications`), features (`VehicleFeatures`), enquiry panel (`VehicleEnquiryPanel` → POST `/api/enquiries`), related vehicles.
3. **Compare vehicles** → click "Compare" on up to 4 cards → `/compare` → side-by-side spec table (`ComparisonTable`, `ComparisonTray`). Backed by localStorage (`comparison.ts`, max 4).
4. **Save favorites** → click heart on a vehicle card → `/favorites` → saved list. Backed by localStorage (`favorites.ts`).
5. **Enquire / test drive** → submit `EnquiryForm` (POST `/api/enquiries`) or `TestDriveForm` (POST `/api/test-drives`).
6. **Search category** → `/category/[slug]` → vehicles in that category.

### 3.3 Public frontend components

- **Layout:** `shell.tsx` (`FavoritesProvider` > `ComparisonProvider` > Navbar, main, Footer), `navbar.tsx` (fixed glass navbar, mobile menu), `footer.tsx`.
- **Showroom:** `cinematic-showroom.tsx` (homepage hero, parallax, counters, collection gallery), `hero.tsx`, `hero-background.tsx`, `image-optimizer.tsx` (WebP/AVIF, lazy loading, blur placeholders), `vehicle-card.tsx`, `vehicle-card-skeleton.tsx`, `vehicle-gallery.tsx`, `vehicle-identity.tsx`, `vehicle-specifications.tsx`, `vehicle-features.tsx`, `vehicle-enquiry-panel.tsx`, `related-vehicles.tsx`, `error-boundary.tsx`, `web-vitals-provider.tsx`.
- **UI primitives:** `button.tsx`, `card.tsx`, `dialog.tsx`, `glass-panel.tsx`, `skeleton.tsx`.
- **Auth:** `session-provider.tsx` (session context).
- **Inventory:** `filter-sidebar.tsx`, `sort-controls.tsx`, `view-mode-toggle.tsx`.
- **Comparison:** `comparison-provider.tsx`, `use-comparison.ts`, `compare-button.tsx`, `comparison-table.tsx`, `comparison-tray.tsx`, `comparison-empty.tsx`.
- **Favorites:** `favorites-provider.tsx`, `use-favorites.ts`, `favorite-button.tsx`, `favorites-empty.tsx`.
- **Enquiry/Test Drive:** `enquiry/enquiry-form.tsx`, `test-drive/test-drive-form.tsx`.

### 3.4 Design system (frontend)

Defined in `tailwind.config.ts` + `lib/design-tokens.ts`:

| Token | Value | Usage |
|-------|-------|-------|
| `primaryBg` | `#08090B` | Main page background |
| `secondaryBg` | `#101216` | Elevated sections, cards |
| `elevatedSurface` | `rgba(255,255,255,0.055)` | Glass surfaces |
| `glassBorder` | `rgba(255,255,255,0.12)` | Thin illuminated borders |
| `primaryText` | `#F5F5F5` | Headlines, important text |
| `secondaryText` | `#A3A6AC` | Body text, labels |
| `accentChampagne` | `#C5B39E` | Eyebrow text, secondary highlights |
| `accentElectricBlue` | `#D6FF00` | CTA buttons, interactive highlights |

Typography: Inter / Manrope (interface), Space Grotesk (technical/monospace), Barlow Condensed (editorial headlines). Fonts via `next/font/google`.

Motion: Framer Motion, purposeful animation only, `prefers-reduced-motion` respected.

---

## 4. Admin Dashboard — Protected Console

The admin dashboard is the **operations console** for showroom staff. It lives under `app/(admin)/` and is **protected** — unauthenticated requests to `/admin/:path*` are redirected to `/login` by `middleware.ts` (checks `velocity_session` cookie). API admin routes additionally enforce granular permissions via `requirePermission(...)` (admin/staff/customer matrix in `lib/auth.ts`).

### 4.1 Admin routes

| Route | File | Purpose |
|-------|------|---------|
| `/admin` | `(admin)/dashboard/page.tsx` | Dashboard — real stats (vehicles, available, manufacturers, categories, new enquiries, pending test drives, recently added), availability breakdown, recent activity, recent vehicles/enquiries/test drives, quick actions |
| `/admin/vehicles` | `(admin)/vehicles/page.tsx` | Vehicle list (CRUD entry) |
| `/admin/vehicles/new` | `(admin)/vehicles/new/page.tsx` | Create vehicle (`VehicleForm` + `ImageSearchPanel`) |
| `/admin/vehicles/[id]` | `(admin)/vehicles/[id]/page.tsx` | Edit vehicle |
| `/admin/manufacturers` | `(admin)/manufacturers/page.tsx` | Brand management |
| `/admin/manufacturers/new` | `(admin)/manufacturers/new/page.tsx` | Create manufacturer (`ManufacturerForm`) |
| `/admin/categories` | `(admin)/categories/page.tsx` | Category management |
| `/admin/categories/new` | `(admin)/categories/new/page.tsx` | Create category (`CategoryForm`) |
| `/admin/enquiries` | `(admin)/enquiries/page.tsx` | Enquiry management |
| `/admin/test-drives` | `(admin)/test-drives/page.tsx` | Test-drive management |
| `/admin/content` | `(admin)/content/page.tsx` | Homepage content management |
| `/admin/audit-logs` | `(admin)/audit-logs/page.tsx` | Activity history |

### 4.2 Admin shell

`components/admin/admin-layout.tsx` — fixed header + collapsible sidebar + main content area, wrapped in `SessionProvider`. `admin-header.tsx` shows the current user; `admin-sidebar.tsx` provides navigation.

### 4.3 Admin components

- `admin-layout.tsx`, `admin-sidebar.tsx`, `admin-header.tsx` — admin shell
- `vehicle-form.tsx` — Vehicle CRUD form with `ImageSearchPanel` integration
- `manufacturer-form.tsx`, `category-form.tsx` — Brand/category forms
- `image-uploader.tsx` — File upload (local filesystem in dev → R2 in production)
- `image-search-panel.tsx` — Admin image search: search by make/model/year, preview provider results side by side, compare quality, view attribution/licensing, select & assign to vehicle, set hero image, organize galleries, remove/refresh images

### 4.4 RBAC (role-based access control)

Roles defined in the `roles` table: `admin`, `staff`, `customer`. `auth.ts` exports `requireAuth()`, `requireRole(role)`. Currently all admin API routes require the `admin` role. The `users` table links each user to a `role_id`.

> Note per `INITIAL_PROJECT_AUDIT.md`: dashboard statistics were previously hardcoded placeholders; the current dashboard fetches real data from 6 API endpoints in `Promise.all`. Some admin UI Edit/Delete/View Details buttons are still non-functional (audit finding).

---

## 5. Connections Between Frontend & Admin

The public website and admin dashboard are **a single Next.js application** sharing one codebase, one data layer, one auth system, and one image engine. They are not separate apps.

### 5.1 Shared data access layer (`apps/web/src/lib/`)

Both frontend and admin consume the same `DatabaseAdapter` (`db.ts`):

| File | Purpose | Consumed by |
|------|---------|-------------|
| `db.ts` | `DatabaseAdapter` interface + `InMemoryDatabase` (SQLite-compatible, swapable for D1). Seeds demo data. | All data reads/writes (frontend + admin) |
| `vehicles.ts` | `getVehicleBySlug`, `getFilteredVehicles`, `getRelatedVehicles`, `getAllManufacturers`, `getAllCategories` | Public inventory + detail; admin vehicle list |
| `auth.ts` | Session-based auth: `getSession`, `signIn`, `signOut`, `requireAuth`, `requireRole`. Cookie `velocity_session` (httpOnly, HMAC-SHA256 signed, 7 days). | Middleware (admin protection), login page, admin API routes |
| `favorites.ts` | localStorage guest favorites (`velocity_favorites`) | Public favorites |
| `comparison.ts` | localStorage guest comparison, max 4 (`velocity_comparison`) | Public comparison |
| `seo.ts` | `generateTitle`, `generateDescription`, `generateOgImage`, `generateCanonicalUrl`, `generateVehicleJsonLd`, `generateAutoDealerJsonLd` | Public pages (metadata, structured data) |
| `web-vitals.ts` | `reportWebVitals()` → POST `/api/web-vitals` | Public + admin (page load) |
| `cn.ts` | `clsx` + `tailwind-merge` className utility | All components |
| `design-tokens.ts` | Centralized design tokens (colors, fonts, spacing, radius, motion) | All components |
| `admin-types.ts` | `AdminVehicle`, `AdminEnquiry`, `AdminTestDrive`, `AdminAuditLog` | Admin dashboard |

**Database adapter contract:** `query`, `run`, `get`, `batch`. Dev uses `InMemoryDatabase`; production uses `D1DatabaseAdapter` via the Cloudflare D1 binding (`DB` in wrangler.toml). `db.ts` resolves the active adapter via `createDbAdapter()` — D1 when `process.env.DB` is present, otherwise in-memory. Migrations via `lib/migrate.ts` (`runMigrations`, `migrationStatus`).

### 5.2 Authentication flow (shared)

```
Browser (public login page)
    │ POST /api/auth/login  {email, password}
    ▼
API route /api/auth/login
    │ auth.ts: rate-limit → verifyPassword(pbkdf2) → signSession(HMAC-SHA256)
    │ set cookie velocity_session (httpOnly, signed, 7 days)
    ◀──── success
    ▼
Browser: cookie stored
    │ subsequent /admin/:path* requests
    ▼
middleware.ts: reads velocity_session cookie
    ├─ no cookie → redirect /login
    ├─ valid session → NextResponse.next() → admin page
    └─ admin API routes: requirePermission(...) → 403 if lacking permission
```

### 5.3 API route inventory (`app/api/`)

| Route | Method | Auth | Purpose | Consumer |
|-------|--------|------|---------|----------|
| `/api/vehicles` | GET | public | List vehicles w/ filters + primary images | Public inventory |
| `/api/vehicles/[slug]` | GET | public | Vehicle detail by slug | Public detail page |
| `/api/images/search` | POST | public (rate-limited 30/min/IP) | Multi-provider vehicle image search | Admin `ImageSearchPanel` |
| `/api/auth/login` | POST | public | Session login | Login page |
| `/api/auth/logout` | POST | session | Session logout | Logout |
| `/api/auth/session` | GET | session | Session lookup | SessionProvider |
| `/api/categories` | GET | public | Categories list | Public + admin |
| `/api/enquiries` | POST | public | Customer enquiries | Public enquiry form |
| `/api/manufacturers` | GET | public | Manufacturers list | Public + admin |
| `/api/test-drives` | POST | public | Test-drive requests | Public test-drive form |
| `/api/admin/vehicles` | GET/POST/PUT/DELETE | admin | Vehicle CRUD | Admin vehicles |
| `/api/admin/vehicles/[id]` | GET/PUT/DELETE | admin | Single vehicle CRUD | Admin vehicle edit |
| `/api/admin/manufacturers` | GET/POST | admin | Manufacturer CRUD | Admin manufacturers |
| `/api/admin/manufacturers/[id]` | GET/PUT/DELETE | admin | Single manufacturer | — |
| `/api/admin/categories` | GET/POST | admin | Category CRUD | Admin categories |
| `/api/admin/categories/[id]` | GET/PUT/DELETE | admin | Single category | — |
| `/api/admin/enquiries` | GET/PUT/DELETE | admin | Enquiry CRUD | Admin enquiries |
| `/api/admin/enquiries/[id]` | GET/PUT/DELETE | admin | Single enquiry | — |
| `/api/admin/test-drives` | GET/PUT/DELETE | admin | Test-drive CRUD | Admin test drives |
| `/api/admin/test-drives/[id]` | GET/PUT/DELETE | admin | Single test drive | — |
| `/api/admin/content` | GET/POST/PUT/DELETE | admin | Homepage content CRUD | Admin content |
| `/api/admin/audit-logs` | GET | admin | Audit log | Admin audit logs |
| `/api/admin/upload` | POST | admin | File upload (dev: local; prod: R2) | Admin `image-uploader` |
| `/api/web-vitals` | POST | public | Web Vitals ingestion | WebVitalsProvider |
| `/api/health` | GET | public | Health check | Uptime monitoring |

### 5.4 Image engine — shared by frontend and admin

The multi-provider automotive image system (`services/automotive-images/`) is the bridge between vehicle data and imagery:

```
Frontend (Next/ImageOptimizer, VehicleGallery)
      │
      ▼
Next.js API Route  POST /api/images/search   (server-side; API keys never reach browser)
      │
      ▼
Image Search Service  →  Provider Registry
      │                      ├─ Wikimedia Commons (no key, real photos)
      │                      ├─ CarsXE (API key, real dealer photos)
      │                      ├─ MarketCheck (API key, US/CA dealer photos)
      │                      ├─ Auto.dev (API key, VIN-based)
      │                      ├─ Car Image API (API key, renders)
      │                      └─ Unsplash (real photos)
      │   Promise.allSettled — one provider failing never crashes search
      ▼
Validation → Deduplication → Ranking → R2 Cache (30-day TTL) → CDN → Frontend
```

- **Admin integration:** `ImageSearchPanel` (inside `VehicleForm`) — search by make/model/year, preview provider results side by side, compare quality, view attribution/licensing, select & assign to vehicle, set hero image, organize galleries.
- **Public integration:** `ImageOptimizer` + `VehicleGallery` render vehicle images on inventory and detail pages.
- **Licensing:** attribution preserved; Wikimedia attribution mandatory; renders flagged `isRender: true`; if provider terms prohibit R2 caching, serve provider CDN URL directly.
- 122 tests pass; all provider API calls mocked in tests.

---

## 6. Data Flow Diagrams

### 6.1 Public visitor browsing a vehicle

```
User browser
    │ GET /                                          Next.js root layout
    ▼                                                (fonts, metadata, GTM,
    (public)/page.tsx ─────────────────────────────► SessionProvider,
    CinematicShowroom                                  WebVitalsProvider, Shell)
    │                                                │
    │ GET /api/vehicles?...                          │
    ├───────────────────────────────────────────────►│
    │                                                │ db.ts → InMemoryDatabase
    │                                                │ (→ D1 in production)
    │◄───────────────────────────────────────────────┤  vehicle list + primary images
    │                                                │
    │ GET /inventory/[slug]                          │
    ├───────────────────────────────────────────────►│
    │                                                │ db.ts → vehicle + images +
    │◄───────────────────────────────────────────────┤  specifications + features
    │                                                │
    │ POST /api/enquiries  {name, email, message}    │
    ├───────────────────────────────────────────────►│  Enquiry stored (enquiries table)
    │◄───────────────────────────────────────────────┤  200 OK
```

### 6.2 Admin managing a vehicle

```
Admin browser
    │ GET /admin/vehicles                            middleware.ts:
    ├───────────────────────────────────────────────►  checks velocity_session cookie
    │◄──────── redirect /login  (if no session)      │
    │                                                │
    │ (after login: POST /api/auth/login → signed    │
    │  session cookie)                               │
    │ GET /admin/vehicles                            │ requireRole('admin')
    ├───────────────────────────────────────────────►│  /api/admin/vehicles
    │◄───────────────────────────────────────────────┤  vehicle list
    │                                                │
    │ GET /admin/vehicles/new                        │
    ├───────────────────────────────────────────────►│  VehicleForm + ImageSearchPanel
    │◄───────────────────────────────────────────────┤  (render form)
    │                                                │
    │ POST /api/images/search  {make, model, year}   │
    ├───────────────────────────────────────────────►│  multi-provider image engine
    │◄───────────────────────────────────────────────┤  ranked image results
    │                                                │
    │ POST /api/admin/vehicles  {vehicle data}       │
    ├───────────────────────────────────────────────►│  db.ts INSERT → vehicles +
    │◄───────────────────────────────────────────────┤  vehicle_images; audit_logs entry
    │                                                │
    │ GET /admin                                     │  dashboard aggregates
    ├───────────────────────────────────────────────►│  6 API calls in Promise.all
    │◄───────────────────────────────────────────────┤  real stats + activity
```

### 6.3 Shared data layer (single source of truth)

```
                    ┌─────────────────────────────────────┐
                    │   packages/db/schema.sql (14 tables) │
                    │  roles, users, manufacturers,        │
                    │  vehicle_categories, vehicles,       │
                    │  vehicle_images, vehicle_features,   │
                    │  vehicle_specifications, favorites,  │
                    │  enquiries, test_drive_requests,     │
                    │  homepage_content, showroom_settings,│
                    │  audit_logs                          │
                    └──────────────┬──────────────────────┘
                                   │ D1-compatible raw SQL
                                   ▼
                    ┌─────────────────────────────────────┐
                    │   apps/web/src/lib/db.ts            │
                    │   DatabaseAdapter (InMemoryDatabase │
                    │   in dev → Cloudflare D1 in prod)   │
                    └──────────────┬──────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
   Public website           Admin dashboard         API routes
   (app/(public)/)          (app/(admin)/)          (app/api/)
          │                        │                        │
          └────────────────────────┴────────────────────────┘
                                   │
                                   ▼
                    Shared auth (velocity_session cookie)
                    Shared image engine (6 providers)
                    Shared SEO (JSON-LD, OG, sitemap)
                    Shared analytics (GTM + Web Vitals)
```

---

## 7. Other Needed / Supporting Systems

### 7.1 Database schema (14 tables, `packages/db/schema.sql`)

| # | Table | Purpose |
|---|-------|---------|
| 1 | `roles` | RBAC roles (admin, staff, customer) |
| 2 | `users` | Accounts (email, password_hash, role_id, is_active) |
| 3 | `manufacturers` | Brands (name, slug, logo_url, vehicle_count) |
| 4 | `vehicle_categories` | Categories (supercars, SUVs, EVs, etc.; sort_order) |
| 5 | `vehicles` | Core vehicle data (model, variant, slug, year, price, specs, availability, featured, new_arrival, is_demo, vin) |
| 6 | `vehicle_images` | Multiple images per vehicle (url, alt, sort_order, is_primary) |
| 7 | `vehicle_features` | Feature library (name, category) |
| 8 | `vehicle_specifications` | EAV key-value specs per vehicle (spec_group, spec_key, spec_value) |
| 9 | `favorites` | User saved vehicles (unique user_id + vehicle_id) |
| 10 | `enquiries` | Customer enquiries (name, email, phone, message, status) |
| 11 | `test_drive_requests` | Test-drive bookings (preferred_date, preferred_time, status) |
| 12 | `homepage_content` | Editable homepage sections (section_key, title, subtitle, content, is_active) |
| 13 | `showroom_settings` | Global configuration (key, value) |
| 14 | `audit_logs` | Activity history (actor, action, entity_type, entity_id, details) |

Migration `0002` adds `vin` to `vehicles` and the `image_providers` table.

### 7.2 Seed/demo data (`lib/seed.ts`)

9 manufacturers (Audi, BMW, Mercedes-Benz, Porsche, Ferrari, Lamborghini, McLaren, Lexus, Toyota), 7 categories, 12 vehicles with VINs/stock numbers + primary images. Demo data marked `is_demo`.

### 7.3 SEO & discoverability

- Dynamic metadata per page (title template: `%s | Velocity — Premium Automotive Showroom`).
- `sitemap.ts` — static routes + dynamic vehicle/category routes fetched at build time.
- `robots.ts` — allows public routes, disallows `/admin` and `/api/admin`.
- JSON-LD: Vehicle (`generateVehicleJsonLd`), AutoDealer (`generateAutoDealerJsonLd`).
- Open Graph + Twitter Cards with hero image.
- Google Tag Manager in root layout.

### 7.4 Analytics

- Google Tag Manager (`NEXT_PUBLIC_GA_MEASUREMENT_ID`).
- Web Vitals (CLS, FCP, LCP, INP, TTFB) reported to `/api/web-vitals`.

### 7.5 Cloudflare infrastructure (deferred until auth)

- `wrangler.toml`: R2 bucket `velocity-images` binding (`IMAGES`), deploy manifest `apps/web/.next`, observability enabled.
- Cloudflare Pages: `velocity-34m.pages.dev`.
- `@cloudflare/next-on-pages` adapter installed.
- Strategy: local-first dev (in-memory DB, local filesystem uploads, local session auth) → swap to D1/R2/Cloudflare-compatible auth via configuration only, no code changes required.

### 7.6 Environment variables (`.env.example`)

`CARSXE_API_KEY`, `MARKETCHECK_API_KEY`, `AUTODEV_API_KEY`, `CARIMAGE_API_KEY`, `UNSPLASH_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`.

### 7.7 Testing & quality gates

- Vitest 1.6 + jsdom + @testing-library. Tests in `*.test.ts` alongside source (39 core tests + 122 image-system tests per docs).
- ESLint 8 (eslint-config-next).
- TypeScript strict mode (`tsc --noEmit`).
- Scripts (root, proxied to `apps/web`): `dev`, `build`, `typecheck`, `lint`, `test`.

### 7.8 Roadmap phases (from `docs/ROADMAP.md`)

| Phase | Focus | Status |
|-------|-------|--------|
| 0 | Repository audit | ✅ Complete |
| 1 | Production infrastructure: D1, R2, auth, health check, CI/CD | ✅ Mostly complete (D1 adapter + migration runner + idempotent seed + R2 integration + granular RBAC done; production deploy + password reset flow remain) |
| 2 | Advanced showroom: filters, recently viewed, favorites, comparison, calculator, availability | In progress — Task 2.1 (advanced inventory filters) just completed |
| 3 | Customer dashboard: profile, enquiries, test drives, notifications | Planned |
| 4 | Admin CRM: analytics, CRM, leads, staff, inventory, content, notifications | Planned |
| 5 | Image intelligence: quality, categorization, admin image management, provider reliability | Planned |
| 6 | UI/UX & responsive: design tokens, liquid glass, motion, WCAG 2.2 AA | Planned |
| 7 | SEO & analytics: structured data, events, Web Vitals reporting | Planned |
| 8 | Optional intelligent features: AI assistant, configurator, virtual showroom | Planned |
| 9 | Security hardening | Planned |
| 10 | Performance & reliability: Lighthouse CI, monitoring, backups | Planned |
| 11 | Final testing & production verification | Planned |

**Phase 2 progress (Task 2.1 — Advanced inventory filters, completed 2026-11-23):**

- Implemented server-side filter support in `GET /api/vehicles`: `year`, `minPrice`/`maxPrice`, `minHorsepower`/`maxHorsepower`, `maxMileage`, `transmission`, `fuel`, `drivetrain` (combined with existing manufacturer/category/availability conditions).
- `GET /api/vehicles` now also returns distinct `years` (desc, unique) for the Year filter.
- `FilterSidebar` rewritten: price, horsepower, mileage inputs now actually filter and update the URL; new Year, Transmission, Fuel, Drivetrain selects; Clear-all works; all filters URL-shareable via `/inventory?...`.
- `SortControls` now preserves active filters when switching sort order.
- Empty-state "Clear all filters" now navigates to `/inventory`.
- New tests: `apps/web/src/app/api/vehicles/route.test.ts` (7 tests, all passing).
- Remaining for Task 2.1: model/engine/color filters, mobile filter drawer.

---

## 8. Development Workflow

```bash
# Install dependencies (root workspace)
npm install

# Dev server (Next.js on http://localhost:3000)
npm run dev

# Production build
npm run build

# TypeScript strict check
npm run typecheck

# Lint
npm run lint

# Tests (Vitest)
npm run test

# Workspace-scoped (from apps/web)
cd apps/web && next dev / next build / tsc --noEmit / next lint / vitest run
```

**Cloudflare (deferred):** `wrangler.toml` scaffolded but inactive. Connect D1, R2, and Pages after `wrangler login`.

**Verification status (last recorded run):**
- `npm run typecheck` — ✅ no errors
- `npm run lint` — ✅ no errors
- `npm run build` — ✅ 35/35 static pages compiled
- `npm run test` — ✅ 39/39 tests passed (core) + image-system tests

---

## 9. Known Gaps (for the next phase of work)

Current known gaps (updated after Phase 1 completion + Phase 2 Task 2.1):

1. No production D1 database deployed/verified with migrations (dev uses in-memory adapter; D1 adapter + migration runner implemented).
2. R2 uploads integrated with local-FS fallback (production R2 persistence not yet verified end-to-end).
3. Authentication production-grade core implemented (pbkdf2 + HMAC sessions + rate limit); **password reset flow still pending**; production deploy pending.
4. Admin UI: vehicles edit/delete wired; manufacturers/categories/enquiries/test-drives detail + edit pages now added (this session); content/audit-logs admin pages exist.
5. CI/CD pipeline exists (`.github/workflows/deploy.yml`) but production build currently fails on pre-existing `/not-found` `useSearchParams`/Suspense issue (unrelated to Phase 1 work).
6. Design-token color discrepancy resolved (`#D6FF00` consistent across tailwind + design tokens).
7. No exposed credentials remain in docs (Auto.dev key redacted; rotate if still active).

---

## 10. Summary: How the Pieces Fit Together

- **One app, two faces:** The public showroom (`app/(public)/`) and the admin console (`app/(admin)/`) are routes in the same Next.js App Router application.
- **One data layer:** Both faces read/write through `lib/db.ts` against the same 14-table schema (`packages/db/schema.sql`), swapable from in-memory (dev) to Cloudflare D1 (prod).
- **One auth system:** Session cookie `velocity_session` gates `/admin` via `middleware.ts`; `requireRole('admin')` gates admin API routes.
- **One image engine:** The multi-provider image service feeds both the public vehicle galleries and the admin `ImageSearchPanel`, with server-side API keys, validation, dedup, ranking, licensing, and R2 caching.
- **Shared cross-cutting concerns:** SEO (`lib/seo.ts`), design tokens (`lib/design-tokens.ts`), analytics (GTM + Web Vitals), and UI primitives (`components/ui/`) are used by both public and admin UIs.
