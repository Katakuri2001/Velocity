# Velocity — Project Details

**Single-source documentation for the Velocity premium multi-brand automotive showroom.**

---

## 1. Project Overview

**Name:** Velocity
**Description:** Premium, futuristic, cinematic multi-brand automotive showroom where visitors discover, explore, compare, and enquire about vehicles from multiple manufacturers. Administrators manage inventory, brands, enquiries, test drives, and content entirely through a protected admin console without modifying source code.
**Status:** Implemented and deployed on Cloudflare Pages
**License:** Private

**High-level purpose:** A cinematic automotive showroom website (homepage hero, inventory browsing, vehicle detail pages, comparison tray, favorites, enquiry and test-drive forms) backed by a multi-provider real vehicle image engine, with an admin console for inventory/content management.

---

## 2. Repository Structure (Monorepo)

```
Velocity/
├── apps/
│   └── web/                          # Next.js App Router (the only app workspace)
├── packages/
│   └── db/                           # D1-compatible raw SQL schema + migrations
├── docs/
│   └── superpowers/
│       ├── plans/                    # 9 implementation plans (Phase A–F + feature expansion + performance + image system)
│       └── specs/                    # 6 design specifications
├── public/
│   ├── images/                       # Optimized automotive assets (backgrounds, categories, hero, showroom, vehicles)
│   │   └── manifest.json             # Asset manifest (filename, manufacturer, model, source, license, dimensions)
│   └── showroom/                     # Hero/showroom photography (yellow-supercar, white-supercar, aventador-night, headlight-detail, monochrome-supercar)
├── .env.example                      # Environment variable template (no real credentials committed)
├── .gitignore
├── next.config.js                    # Root Next.js config
├── package.json                      # Root workspace (concurrently, tsx, typescript)
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── wrangler.toml                     # Cloudflare config (R2 bucket binding, inactive until auth)
├── README.md
├── AUTOMOTIVE_IMAGE_SYSTEM.md        # Dedicated doc for the multi-provider image system
├── plan-apply-figma-design.md        # Record of Figma Make design application + Cloudflare deploy
├── Bootstrap Imported Project/
│   └── Bootstrap Imported Project.zip
├── node_modules/
├── .next/
└── .vercel/
```

**Package:** root `velocity` (private, v0.1.0), workspace `apps/web` (`@velocity/web`, v0.1.0).
**Node engine:** `>=20.0.0`.

---

## 3. Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14.2.5 App Router, React 18.3.1, React DOM 18.3.1 |
| Language | TypeScript 5.5 (strict mode, `jsx: preserve`) |
| Styling | Tailwind CSS 3.4, PostCSS, Autoprefixer |
| Animations | Framer Motion 11.2 |
| Icons | lucide-react 0.390 |
| Utilities | clsx 2.1.1, tailwind-merge 2.4.0 |
| Testing | Vitest 1.6, jsdom 24, @testing-library/* |
| Lint | ESLint 8 (eslint-config-next) |
| Database | Cloudflare D1 (raw SQL, no Prisma, no PostgreSQL) — deferred; in-memory SQLite-compatible adapter in dev |
| Storage | Cloudflare R2 (image cache bucket `velocity-images`) — deferred until auth |
| Auth | Session-based (cookie `velocity_session`), RBAC (admin/staff/customer) — local dev, Cloudflare-compatible in production |
| Hosting | Cloudflare Pages (`velocity-34m.pages.dev`, Danielmarcos account `ff22774a243abe09f315f2806a5f58db`) |
| Deployment | Wrangler / wrangler.toml |
| Analytics | Google Tag Manager (gtag) + Web Vitals reporting |
| Bundle analysis | @next/bundle-analyzer (opt-in via `ANALYZE=true`) |

**Root scripts:** `dev`, `build`, `typecheck`, `lint`, `test` (all proxy to `apps/web` workspace via `concurrently` for dev).
**Web scripts:** `dev` (next dev), `build` (next build), `start` (next start), `typecheck` (tsc --noEmit), `lint` (next lint), `test` (vitest run).

---

## 4. Verification Status (last recorded run)

From `plan-apply-figma-design.md` (COMPLETE ✅):

- `npm run typecheck` — ✅ tsc --noEmit, no errors
- `npm run lint` — ✅ no errors
- `npm run build` — ✅ 35/35 static pages compiled
- `npm run test` — ✅ 39/39 tests passed

**Cloudflare Pages Deployment:**
- Account: Danielmarcos (`ff22774a243abe09f315f2806a5f58db`)
- Project: velocity
- Project URL: https://velocity-34m.pages.dev/
- Deployment URL: https://17bca0f0.velocity-34m.pages.dev
- Status: ✅ Deployed (313 files, 5.31s upload)

**Dev server:** Running locally on http://localhost:3000 (PID 16595, per plan doc).

---

## 5. Design System

### 5.1 Color Tokens (`tailwind.config.ts` + `lib/design-tokens.ts`)

| Token | Value | Usage |
|-------|-------|-------|
| `primaryBg` | `#08090B` | Main page background |
| `secondaryBg` | `#101216` | Elevated sections, cards |
| `elevatedSurface` | `rgba(255,255,255,0.055)` | Glass surfaces |
| `glassBorder` | `rgba(255,255,255,0.12)` | Thin illuminated borders |
| `primaryText` | `#F5F5F5` | Headlines, important text |
| `secondaryText` | `#A3A6AC` | Body text, labels |
| `accentChampagne` | `#C5B39E` | Eyebrow text, secondary highlights |
| `accentElectricBlue` | `#3B82F6` (config) / `#D6FF00` (design-tokens.ts) | CTA buttons, highlights, interactive states |

**Constraint:** No excessive neon colors; accent is restrained and sophisticated. Accent was updated from `#3B82F6` → `#D6FF00` during Figma design application.

### 5.2 Typography

| Use case | Font family |
|----------|-------------|
| Interface elements | Inter / Manrope |
| Technical information | Space Grotesk (monospace) |
| Editorial headlines | Barlow Condensed (oversized, selective, uppercase) |

Fonts loaded via `next/font/google` (Inter variable `--font-inter`, Barlow_Condensed variable `--font-display`).

### 5.3 Liquid Glass

Applied selectively to: floating navigation, search panels, filter interfaces, vehicle information overlays, floating action buttons, comparison tray, dialogs, selected information cards. Never the entire site — automotive photography remains the visual focus.

### 5.4 Motion Principles

- Purposeful animation only (hero entrance, scroll reveals, card hover, counters, page transitions, loading skeletons)
- `prefers-reduced-motion` respected throughout (Framer Motion `useReducedMotion`)
- No excessive bouncing, random floating, constant movement, or unnecessary glowing
- Smooth transitions with careful easing

### 5.5 Tailwind Animations / Keyframes

`fade-in` (0.6s), `fade-in-up` (0.8s), `scale-in` (0.5s), `pulse-slow` (4s), `float` (6s). Backdrop blur `xs: 2px`.

---

## 6. Database Schema (D1, raw SQL, SQLite-compatible)

**File:** `packages/db/schema.sql` — 14 tables, no ORM.

| # | Table | Purpose |
|---|-------|---------|
| 1 | `roles` | RBAC roles (admin, staff, customer) |
| 2 | `users` | Admin/customer accounts (email, password_hash, role_id, is_active) |
| 3 | `manufacturers` | Brands (extensible without code changes; name, slug, logo_url, vehicle_count) |
| 4 | `vehicle_categories` | Categories (supercars, SUVs, EVs, etc.; sort_order) |
| 5 | `vehicles` | Core vehicle data (model, variant, slug, year, price, specs, availability, featured, new_arrival, is_demo, vin) |
| 6 | `vehicle_images` | Multiple images per vehicle (url, alt, sort_order, is_primary) |
| 7 | `vehicle_features` | Feature library (name, category) |
| 8 | `vehicle_specifications` | EAV key-value specs per vehicle (spec_group, spec_key, spec_value) |
| 9 | `favorites` | User saved vehicles (unique user_id + vehicle_id) |
| 10 | `enquiries` | Customer enquiries (name, email, phone, message, status) |
| 11 | `test_drive_requests` | Test drive bookings (preferred_date, preferred_time, status) |
| 12 | `homepage_content` | Editable homepage sections (section_key, title, subtitle, content, is_active) |
| 13 | `showroom_settings` | Global configuration (key, value) |
| 14 | `audit_logs` | Human-readable activity history (actor, action, entity_type, entity_id, details) |

**Key design decisions:**
- `vehicle_specifications` uses EAV pattern (flexible key-value; not every vehicle needs identical fields)
- Foreign keys with `ON DELETE CASCADE` where appropriate
- Indexes on `slug`, `manufacturer_id`, `category_id`, `availability`, `featured`, `new_arrival`, `created_at`, `vin`
- `availability` lifecycle (available/reserved/sold) instead of soft-delete `deleted_at`
- Demo data marked `is_demo = 1`, never presented as real inventory

**Migrations:** `packages/db/migrations/0001_initial.sql`, `0002_vin_and_image_providers.sql` (adds `vin` column to `vehicles`, creates `image_providers` table with provider_name, url, license, attribution, is_render, is_hero, is_primary, source_url, width, height).

**TypeScript types:** `apps/web/src/types/database.ts` (Role, User, Manufacturer, VehicleCategory, Vehicle, VehicleImage, VehicleFeature, VehicleSpecification, Favorite, Enquiry, TestDriveRequest, HomepageContent, ShowroomSetting, AuditLog).

---

## 7. Data Access Layer (`apps/web/src/lib/`)

| File | Purpose |
|------|---------|
| `db.ts` | Database adapter interface + `InMemoryDatabase` (SQLite-compatible, swapable for D1). Seeds demo data in development (`seedDemoData()`). Implements `query`/`run`/`get` with lightweight SELECT parser (WHERE, IN, range operators, ORDER BY, LIMIT/OFFSET, INSERT, UPDATE, DELETE). |
| `seed.ts` | Demo data seed: 9 manufacturers, 7 categories, 12 vehicles (Audi RS7, BMW M4/X7, Mercedes S580, Porsche 911 GT3/Carrera S, Ferrari SF90, Lamborghini Huracán, McLaren 750S, Lexus LX, Toyota Land Cruiser), each with primary image + VINs and stock numbers. Image URLs point at `public/images/`. |
| `vehicles.ts` | Typed vehicle queries: `getVehicleBySlug`, `getFilteredVehicles` (manufacturer/category/availability/price/sort/pagination), `getRelatedVehicles`, `getAllManufacturers`, `getAllCategories`. |
| `auth.ts` | Session-based auth: `getSession()`, `signIn(email, password)`, `signOut()`, `requireAuth()`, `requireRole(role)`. Cookie `velocity_session` (httpOnly, 7 days). Production note: swap to signed JWT / Cloudflare Auth. |
| `favorites.ts` | localStorage utility for guest favorites (add/remove/toggle/count/clear). Key: `velocity_favorites`. |
| `comparison.ts` | localStorage utility for guest comparison (max 4 vehicles). Key: `velocity_comparison`. |
| `seo.ts` | SEO helpers: `generateTitle`, `generateDescription`, `generateOgImage`, `generateCanonicalUrl`, `generateVehicleJsonLd` (schema.org Vehicle), `generateAutoDealerJsonLd` (schema.org AutoDealer with address + aggregateRating 4.9/128). |
| `web-vitals.ts` | Web Vitals monitoring: `reportWebVitals()` (CLS, FCP, LCP, INP, TTFB → `/api/web-vitals`). |
| `cn.ts` | `clsx` + `tailwind-merge` className utility. |
| `design-tokens.ts` | Centralized design tokens (colors, fonts, spacing, borderRadius, motion). |

**Test files in lib:** `auth.test.ts`, `comparison.test.ts`, `db.test.ts`, `favorites.test.ts`, `migrations.test.ts`, `seo.test.ts`, `vehicles.test.ts`, `web-vitals.test.ts`.

---

## 8. API Routes (`apps/web/src/app/api/`)

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/vehicles` | GET | List vehicles with filters (manufacturer, category, availability, minPrice, maxPrice, sort, page, limit) + primary images. Cache-Control: public, max-age=300, stale-while-revalidate=60. |
| `/api/vehicles/[slug]` | — | Vehicle detail by slug |
| `/api/images/search` | POST | Multi-provider vehicle image search (rate-limited: 30 req/min per IP). Body: `VehicleImageQuery`. Returns ranked, deduplicated, licensed `VehicleImageResult[]`. API keys never reach browser. |
| `/api/auth/login` | — | Session login |
| `/api/auth/logout` | — | Session logout |
| `/api/auth/session` | — | Session lookup |
| `/api/categories` | — | Categories CRUD |
| `/api/enquiries` | — | Customer enquiries |
| `/api/manufacturers` | — | Manufacturers CRUD |
| `/api/test-drives` | — | Test drive requests |
| `/api/admin/...` | — | Admin sub-routes (audit-logs, categories, content, enquiries, manufacturers, test-drives, upload, vehicles) |
| `/api/web-vitals` | POST | Web Vitals ingestion endpoint |

Middleware: `middleware.ts` protects `/admin/:path*` — redirects unauthenticated requests to `/login` (checks `velocity_session` cookie).

---

## 9. Automotive Image System (Multi-Provider Image Engine)

**Dedicated doc:** `AUTOMOTIVE_IMAGE_SYSTEM.md` (root). Subsystem located at `apps/web/src/services/automotive-images/`.

### Architecture

```
Frontend (Next/ImageOptimizer, VehicleGallery)
    │
    ▼
Next.js API Route (/api/images/search)
    │
    ▼
Image Search Service (src/services/automotive-images/)
    │
    ▼
Provider Registry → [CarsXE | Wikimedia | MarketCheck | Auto.dev | Car Image | Unsplash]
    │
    ▼
Validation → Deduplication → Ranking → R2 Cache → CDN → Frontend
```

### Pipeline (image-search.service.ts)

1. Cache check (deterministic key from provider + query)
2. Search all providers (Promise.allSettled — one provider failing never crashes the search)
3. Query expansion (primary → secondary → tertiary when < 3 results)
4. Validate results
5. Deduplicate (by URL)
6. Rank (score by relevance, assign category hero/catalog/detail)
7. License (preserve attribution, flag renders)
8. Cache store (R2)
9. Return results

### Providers (12 files in `providers/`, each with `.test.ts`)

| Provider | API Key | Type | Notes |
|----------|---------|------|-------|
| Wikimedia Commons | No | Real photos | Exotic/sports/luxury/classic cars; attribution required |
| CarsXE | Yes (`CARSXE_API_KEY`) | Real photos | Dealer inventory, make/model/year search |
| MarketCheck | Yes (`MARKETCHECK_API_KEY`) | Real photos | US/Canada dealership listings (optional) |
| Auto.dev | Yes (`AUTODEV_API_KEY`) | Real photos | VIN-based lookup (optional; key placeholder in env example) |
| Car Image API | Yes (`CARIMAGE_API_KEY`) | Renders | Standardized renders, flagged `isRender: true` |
| Unsplash | No key in registry (registered by default in service) | Real photos | Photographer attribution required |

**Provider interface** (`image-provider.interface.ts`): `name`, `isAvailable()`, `searchImages(query)`. Requirements: 8s timeout, 2 retries with exponential backoff, HTTP 429 backoff, response validation, no `any` in output.

**Registry** (`image-provider.registry.ts`): `ProviderRegistry` — registers providers, returns available ones, `searchAll()` with `Promise.allSettled`.

**Services:**
- `image-cache.service.ts` (+ test) — R2 bucket `velocity-images`, deterministic key `provider + hash(query)`, TTL 30 days, skips caching when licensing prohibits.
- `image-deduplication.service.ts` (+ test) — collapses duplicate URLs across providers.
- `image-validation.service.ts` (+ test) — removes invalid URLs / missing fields.
- `image-ranking.service.ts` (+ test) — scores: manufacturer match, model match, year/generation relevance, resolution, vehicle visibility, licensing eligibility. Renders ranked below real photos. Category rules: hero (high-res landscape cinematic), catalog (front 3/4, consistent framing), detail (front/rear/side/interior/engine/wheel).
- `image-license.service.ts` (+ test) — preserves attribution; Wikimedia attribution mandatory; renders flagged `isRender: true`.
- `image-provider.registry.test.ts` (+ registry.ts)
- `image-search.service.test.ts`

**Types:** `types/vehicle-image.types.ts` (`ImageCategory = 'hero' | 'catalog' | 'detail'`, `VehicleImageQuery`, `VehicleImageResult`), `types/provider.types.ts` (`ProviderResult`, `ProviderError`, `CacheEntry`, `CachedImage`).

**Admin integration:** `ImageSearchPanel` component (`components/admin/image-search-panel.tsx`) — search by make/model/year, preview provider results side by side, compare quality, view attribution/licensing, select & assign to vehicle, set hero image, organize galleries, remove/refresh images. Integrated into `VehicleForm`.

**API endpoint:** POST `/api/images/search` — body `{ manufacturer, model, year?, angle?, limit? }`. Response: array of `{ url, thumbnailUrl, width, height, provider, sourceUrl, license, attribution, isRender, angle, relevanceScore, category }`.

**Licensing rule:** If provider terms prohibit R2 caching, serve the provider's authorized CDN URL directly without storing the blob.

**Tests:** 122 tests pass (per AUTOMOTIVE_IMAGE_SYSTEM.md success criteria #13). All provider API calls mocked in tests — no live API credits consumed.

---

## 10. Pages & Routing (`apps/web/src/app/`)

### Root layout (`layout.tsx`)
- Loads Inter + Barlow_Condensed fonts via `next/font/google`
- Metadata template: `%s | Velocity — Premium Automotive Showroom`
- SEO keywords: luxury cars, supercars, sports cars, automotive showroom, Porsche, Mercedes-Benz, BMW, Ferrari, Lamborghini, Audi, Toyota, Lexus, McLaren
- Open Graph / Twitter Card with hero image `https://velocity.showroom/images/hero/hero-candidate-1.jpg` (1920x1080)
- Google Tag Manager scripts (`NEXT_PUBLIC_GA_MEASUREMENT_ID`)
- Wraps children in `SessionProvider` > `WebVitalsProvider` > `Shell`

### Public routes (`app/(public)/`)

| Route | File | Description |
|-------|------|-------------|
| `/` | `page.tsx` | Homepage — renders `CinematicShowroom`. Dynamic (`force-dynamic`). OG: "Beyond the Ordinary — Premium Automotive Showroom" |
| `/inventory` | `inventory/page.tsx` | Browse inventory with filters (manufacturer, category, availability, price), sort, pagination, grid view, `ImageOptimizer` + skeletons |
| `/inventory/[slug]` | `inventory/[slug]/page.tsx` | Vehicle detail page |
| `/category/[slug]` | `category/[slug]/page.tsx` | Category listing |
| `/compare` | `compare/page.tsx`, `compare-content.tsx` | Vehicle comparison (up to 4) |
| `/favorites` | `favorites/page.tsx`, `favorites-content.tsx` | Saved vehicles |
| `/error.tsx` | — | Error page (glow accent + new heading styles) |
| `/not-found.tsx` | — | 404 page |
| `/loading.tsx` | — | Loading UI |

### Admin routes (`app/admin/`)

| Route | Description |
|-------|-------------|
| `/admin` | Dashboard (layout.tsx, page.tsx) |
| `/admin/vehicles` | Vehicle CRUD |
| `/admin/manufacturers` | Brand management |
| `/admin/categories` | Category management |
| `/admin/enquiries` | Enquiry management |
| `/admin/test-drives` | Test drive management |
| `/admin/content` | Homepage content management |
| `/admin/audit-logs` | Activity history |

**Other app files:** `robots.ts` (allow public routes, disallow `/admin`, `/api/admin`; sitemap at velocity.showroom/sitemap.xml), `sitemap.ts` (static routes + dynamic vehicle/category routes fetched from API at build time).

---

## 11. Components (`apps/web/src/components/`)

### Layout
- `shell.tsx` — `Shell` client component: `FavoritesProvider` > `ComparisonProvider` > div(Navbar, main, Footer, WebVitalsProvider); GA page_view events on navigation
- `navbar.tsx` — Fixed glass-morphism navbar (scroll motion), logo "V" mark + "Velocity", nav links (Home, Our collection, About, Contact), "Explore collection" CTA, Framer Motion mobile menu
- `footer.tsx` — Velocity brand, navigate/follow links (Instagram, YouTube, LinkedIn), copyright, "Demo experience · Inventory shown for presentation"

### Showroom
- `cinematic-showroom.tsx` — Cinematic homepage (655 lines): hero with parallax + fetched hero images (fallback to static `/showroom/yellow-supercar.jpg`), performance specs counters (animated numbers), collection gallery (Aventador Ultimae, 911 GT3, Vantage), about section, contact with `InquiryForm` (POST `/api/enquiries`), magnetic links, framer-motion scroll reveals, `cinematic-grain` texture
- `hero.tsx` — Reusable Hero component (eyebrow, headline, support text, dual CTAs)
- `hero-background.tsx` — Hero background
- `vehicle-card.tsx` — Vehicle card (glass panel, image, model/year/price, transmission/fuel)
- `vehicle-card-skeleton.tsx` — Loading skeleton
- `vehicle-gallery.tsx` — Vehicle image gallery
- `vehicle-identity.tsx`, `vehicle-specifications.tsx`, `vehicle-features.tsx` — Vehicle detail sections
- `vehicle-enquiry-panel.tsx` — Enquiry panel on vehicle detail
- `related-vehicles.tsx` — Related vehicles
- `image-optimizer.tsx` — Optimized image component (WebP/AVIF, lazy loading, blur placeholders)
- `web-vitals-provider.tsx` — Web Vitals client provider
- `error-boundary.tsx` — Error boundary

### Admin
- `admin-layout.tsx`, `admin-sidebar.tsx`, `admin-header.tsx` — Admin shell
- `vehicle-form.tsx` — Vehicle CRUD form with `ImageSearchPanel` integration
- `manufacturer-form.tsx`, `category-form.tsx` — Brand/category forms
- `image-uploader.tsx` — File upload
- `image-search-panel.tsx` — Admin image search (see section 9)

### Auth
- `session-provider.tsx` — Session context (session, login, logout)

### Comparison
- `comparison-provider.tsx`, `use-comparison.ts`, `compare-button.tsx`, `comparison-table.tsx`, `comparison-tray.tsx`, `comparison-empty.tsx` — Max-4 comparison tray (localStorage)

### Favorites
- `favorites-provider.tsx`, `use-favorites.ts`, `favorite-button.tsx`, `favorites-empty.tsx` — Favorites (localStorage)

### Inventory
- `filter-sidebar.tsx`, `sort-controls.tsx`, `view-mode-toggle.tsx`

### Enquiry / Test Drive
- `enquiry/enquiry-form.tsx`, `test-drive/test-drive-form.tsx`

### UI primitives (`components/ui/`)
- `button.tsx`, `card.tsx`, `dialog.tsx`, `glass-panel.tsx`, `skeleton.tsx`

---

## 12. Public Assets

- `public/images/manifest.json` — Asset manifest (filename, manufacturer, model, source, license, dimensions)
- `public/images/backgrounds/` — Background imagery
- `public/images/categories/` — Category thumbnail images
- `public/images/hero/` — Hero images (`hero-candidate-1.jpg` used in OG/metadata)
- `public/images/showroom/` — Showroom photography
- `public/images/vehicles/` — Per-manufacturer vehicle photos (audi/rs7.jpg, bmw/m4.jpg, mercedes/s-class.jpg, porsche/911-gt3.jpg, ferrari/sf90.jpg, lamborghini/huracan.jpg, mclaren/750s.jpg, lexus/lx.jpg, toyota/land-cruiser.jpg)
- `public/showroom/` — Hero/showroom JPG/WebP pairs: `yellow-supercar.jpg/.webp` (Lamborghini Aventador LP 700-4, 2013, VIN ZHWUC1ZD7DLA01536), `white-supercar.jpg/.webp` (Aston Martin Vantage, 2025, VIN SCFSMGFW7SGN10682), `aventador-night.jpg`, `headlight-detail.jpg`, `monochrome-supercar.jpg`

Images sourced from auto.dev (no watermarks — real dealer photos) during Figma design application.

---

## 13. Environment Variables (`.env.example`)

| Variable | Required | Purpose |
|----------|----------|---------|
| `CARSXE_API_KEY` | Yes (for full functionality) | CarsXE primary vehicle image provider |
| `MARKETCHECK_API_KEY` | Optional | US/Canada dealership photos |
| `AUTODEV_API_KEY` | Optional | Auto.dev VIN-based photos (key available: `sk_ad_...`) |
| `CARIMAGE_API_KEY` | Optional | Car Image API standardized renders (key starts `cimg_`) |
| `UNSPLASH_ACCESS_KEY` | Optional | Unsplash real vehicle photos (attribution required) |
| `R2_BUCKET_NAME` | — | R2 bucket (`velocity-images`) |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | — | R2 credentials |
| `CLOUDFLARE_ACCOUNT_ID` | — | Cloudflare account ID for wrangler |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | — | Google Analytics measurement ID |
| `NEXT_PUBLIC_SITE_URL` | — | Site URL (default `http://localhost:3000`) |

Never commit real credentials. Copy `.env.example` to `.env.local`.

---

## 14. Cloudflare Infrastructure

- `wrangler.toml`: name `velocity`, compatibility_date `2026-11-09`, account_id `ff22774a243abe09f315f2806a5f58db`, R2 bucket `[[r2_buckets]] binding = "IMAGES" bucket_name = "velocity-images"`, deploy manifest `apps/web/.next`, observability enabled.
- Cloudflare Pages deployment: `velocity-34m.pages.dev` (Danielmarcos account)
- Local-first / Cloudflare-deferred strategy: DB = local in-memory store → D1 binding later; Storage = `public/images/` → R2 later; Auth = local session → Cloudflare-compatible later. No code changes required to switch — only configuration/binding wiring.
- `@cloudflare/next-on-pages` adapter installed for Cloudflare Pages deployment.

---

## 15. Documentation & Plans (`docs/superpowers/`)

### Specs (`docs/superpowers/specs/`)

| File | Date | Subject |
|------|------|---------|
| `2026-11-09-velocity-showroom-design.md` | 2026-11-09 | Main showroom design spec (stack, structure, 14-entity DB schema, design system, phases A–F, Cloudflare deferral, success criteria) |
| `2026-11-11-automotive-image-system-design.md` | 2026-11-11 | Multi-provider image engine spec (providers, services, DB changes vin + image_providers, API route, admin integration, frontend integration, R2, licensing, testing) |
| `2026-11-14-feature-expansion-design.md` | 2026-11-14 | Feature expansion: auth, admin CRUD, favorites, compare, enquiries, test-drive |
| `2026-11-14-performance-optimization-design.md` | 2026-11-14 | Performance: image optimization, bundle analysis, Web Vitals (LCP<2.5s, CLS<0.1, INP<200ms, bundle <500KB gzipped), animation performance, caching |
| `2026-11-14-production-hardening-design.md` | 2026-11-14 | Production hardening: SSL/custom domain `velocity.showroom`, CI/CD (GitHub Actions → Cloudflare Pages), Sentry error tracking, `/api/health` uptime monitoring, rollback |
| `2026-11-14-seo-discoverability-design.md` | 2026-11-14 | SEO: JSON-LD (Vehicle, AutoDealer, Organization, BreadcrumbList), Open Graph, Twitter Cards, sitemap, robots, analytics, social sharing |

### Plans (`docs/superpowers/plans/`)

| File | Subject |
|------|---------|
| `2026-11-09-phase-a-foundation.md` | Phase A: Foundation |
| `2026-11-09-phase-b-public-showroom.md` | Phase B: Public showroom core |
| `2026-11-09-phase-c-user-features.md` | Phase C: User features |
| `2026-11-09-phase-d-admin-console.md` | Phase D: Admin console |
| `2026-11-09-phase-e-content-assets.md` | Phase E: Content & assets |
| `2026-11-09-phase-f-polish-qa.md` | Phase F: Polish & QA |
| `2026-11-11-automotive-image-system.md` | Automotive image system plan |
| `2026-11-14-feature-expansion.md` | Feature expansion plan (9 tasks: auth, admin layout, vehicle CRUD, manufacturer/category CRUD, enquiries, test-drives, content, favorites, comparison, enquiry/test-drive forms, full verification) |
| `2026-11-14-performance-optimization.md` | Performance optimization plan (6 tasks) |

### Root docs
- `AUTOMOTIVE_IMAGE_SYSTEM.md` — detailed multi-provider image system documentation
- `plan-apply-figma-design.md` — record of Figma Make design application + Cloudflare deployment + image sourcing
- `README.md` — stack, development commands, Cloudflare deferred notes

---

## 16. Demo Data (Seed)

**9 manufacturers:** Audi, BMW, Mercedes-Benz, Porsche, Ferrari, Lamborghini, McLaren, Lexus, Toyota.

**7 categories:** Sports Cars, Supercars, Luxury Sedans, Luxury SUVs, Electric Vehicles, Hybrid Vehicles, Classic Cars.

**12 vehicles (all is_demo=0 except one Audi RS7 demo unit):**
1. Audi RS7 Performance 2025 — $134,900 — 630 HP — 305 km/h — quattro AWD — Nardo Grey — featured, new arrival
2. Audi RS7 Performance 2024 Demo — $119,900 — 8,500 km — Mythos Black — is_demo
3. BMW M4 Competition 2025 — $92,500 — 503 HP — M xDrive — featured, new arrival
4. BMW X7 M60i 2025 — $108,000 — 523 HP — xDrive — new arrival
5. Mercedes-Benz S580 2025 — $118,500 — 496 HP — 4MATIC — featured
6. Porsche 911 GT3 2025 — $176,000 — 510 HP — Manual RWD — featured, new arrival
7. Porsche 911 Carrera S 2025 — $134,000 — 473 HP — RWD
8. Ferrari SF90 Stradale 2024 — $580,000 — 1,000 HP — Hybrid PHEV eAWD — 3,200 km — featured
9. Lamborghini Huracán EVO Spyder 2024 — $315,000 — 640 HP — 5.2L V10 — 5,100 km — Giallo Orion
10. McLaren 750S 2025 — $321,000 — 750 HP — RWD — new arrival
11. Lexus LX 600 2025 — $132,000 — 415 HP — Full-time 4WD — new arrival
12. Toyota Land Cruiser 300 Series 2025 — $87,000 — 409 HP — 4WD

Each vehicle has VIN, stock number, and at least one primary image in `public/images/vehicles/`.

---

## 17. Development Workflow

```bash
# Install
npm install

# Dev (starts Next.js on http://localhost:3000 via concurrently)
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

---

## 18. Key Implementation Notes

- **No Prisma / no PostgreSQL:** raw SQL D1-compatible migrations only; in-memory adapter used locally.
- **API credentials server-side only:** all image provider keys and R2 credentials never reach the browser.
- **Fault tolerance:** provider search uses `Promise.allSettled`; one provider failure never crashes the search.
- **Caching:** API responses use `Cache-Control: public, max-age=300, stale-while-revalidate=60`; R2 image cache TTL 30 days.
- **Images:** Next.js Image with AVIF/WebP formats; `ImageOptimizer` for responsive lazy-loaded vehicle images; hero images use `priority`.
- **Auth:** session cookie `velocity_session`; middleware redirects unauthenticated `/admin` requests to `/login`.
- **Persistence:** favorites and comparison use `localStorage` for guests (DB for authenticated users in production design).
- **Testing rule:** all provider API calls mocked; no live API credits consumed during automated tests.
- **SEO:** dynamic metadata, `sitemap.ts` (static + dynamic vehicle/category routes), `robots.ts`, JSON-LD Vehicle/AutoDealer structured data in `lib/seo.ts`.
- **Analytics:** Google Tag Manager + Web Vitals (CLS, FCP, LCP, INP, TTFB) reported to `/api/web-vitals`.

---

## 19. Recent Changes (Figma Design Application)

Per `plan-apply-figma-design.md`: accent color `#3B82F6` → `#D6FF00`; new CSS utilities (section-kicker, section-title, text-stroke, form-label, nav-line, cinematic-grain, vehicle-card hover); Barlow Condensed font loaded; navbar/footer/hero redesigned; new `cinematic-showroom.tsx` homepage; `page.tsx` renders CinematicShowroom; inventory/category/compare/favorites pages got section-kicker + section-title headings; not-found/error got glow accent; design spec doc updated with color tokens & typography. Showroom images sourced from auto.dev (real dealer photos, no watermarks): `yellow-supercar.jpg` (Lamborghini Aventador LP 700-4, 2013) and `white-supercar.jpg` (Aston Martin Vantage, 2025).

---

*End of project documentation. This file consolidates all project details into a single document.*