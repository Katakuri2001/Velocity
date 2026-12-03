# Automotive Image System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-provider automotive image-fetching system for the Velocity showroom, with provider adapters, ranking, deduplication, R2 caching, API route, admin UI, and frontend integration.

**Architecture:** Provider adapters (5) → Registry → Search Service → Validation → Dedup → Ranking → License → R2 Cache → API Route → Frontend/Admin. All adapters implement a shared interface; one failing never crashes the search.

**Tech Stack:** Next.js 14.2.5 App Router, React 18, TypeScript strict, Tailwind CSS, Framer Motion, Cloudflare D1 (existing db adapter), Cloudflare R2 (new image cache), Vitest (existing test framework).

**Spec:** `docs/superpowers/specs/2026-11-11-automotive-image-system-design.md`

## Global Constraints

- TypeScript strict mode enabled (`"strict": true` in tsconfig.json)
- No Prisma, no PostgreSQL — D1-compatible raw SQL migrations only
- Cloudflare ecosystem preferred; D1 bindings inactive until authentication
- API credentials never exposed to browser (server-side only)
- One provider failing must never crash the entire image-search process
- Rendered images (Car Image API) flagged `isRender: true`, never presented as real photographs
- No fake vehicle photographs as real inventory images
- No unnecessary dependencies — only `@cloudflare/next-on-pages` (already installed) and standard library
- All provider API calls mocked in tests — no live API credits consumed

## Review Focus

- Provider interface consistency — all 5 adapters implement identical signatures
- Provider failure isolation — CarsXE failure must not prevent Wikimedia results
- VIN column migration — must not break existing `vehicles` queries or seed data
- R2 cache key determinism — same query always produces same cache key
- License/attribution preservation — Wikimedia attribution, Car Image API `isRender` flag
- Frontend fallback — missing image → skeleton/placeholder, page never breaks
- API key privacy — keys in env vars only, never in client bundles

---

## Task 1: Types and Provider Interface

**Files:**
- Create: `apps/web/src/services/automotive-images/types/vehicle-image.types.ts`
- Create: `apps/web/src/services/automotive-images/types/provider.types.ts`
- Create: `apps/web/src/services/automotive-images/image-provider.interface.ts`

**Interfaces:**
- Consumes: none
- Produces: exported `VehicleImageQuery`, `VehicleImageResult`, `ImageCategory`, `VehicleImageProvider` types and interface

- [ ] **Step 1: Write `vehicle-image.types.ts`**

Define `VehicleImageQuery`, `VehicleImageResult`, `ImageCategory` union type (`'hero' | 'catalog' | 'detail'`).

- [ ] **Step 2: Write `provider.types.ts`**

Define `ProviderResult`, `ProviderError`, `CacheEntry`, `CachedImage` types.

- [ ] **Step 3: Write `image-provider.interface.ts`**

Export `VehicleImageProvider` interface with `name`, `isAvailable()`, `searchImages(query)`. Include JSDoc on timeout, retry, rate-limit requirements.

- [ ] **Step 4: Typecheck**

Run: `cd /home/kkn/Projects/ksh/Velocity && npm run typecheck`
Expected: no TypeScript errors in new files

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/
git commit -m "feat: automotive image types and provider interface"
```

---

## Task 2: Database Migration — VIN Column and image_providers Table

**Files:**
- Modify: `packages/db/migrations/0001_initial.sql`
- Create: `packages/db/migrations/0002_vin_and_image_providers.sql`
- Modify: `apps/web/src/lib/seed.ts`

**Interfaces:**
- Consumes: existing `vehicles` table schema
- Produces: `vin` column on `vehicles`, new `image_providers` table, VINs seeded for demo vehicles

- [ ] **Step 1: Write migration 0002**

Add `vin TEXT` column to `vehicles`, create `image_providers` table with indexes, add `idx_vehicles_vin` index.

- [ ] **Step 2: Add VINs to seed data**

Add `vin` field to all 12 demo vehicles in `seed.ts` with realistic VIN-format strings.

- [ ] **Step 3: Typecheck database types**

Verify `Vehicle` type in `types/database.ts` still compiles (vin is optional).

- [ ] **Step 4: Run tests**

Run: `cd /home/kkn/Projects/ksh/Velocity && npm run test`
Expected: all 39 existing tests pass

- [ ] **Step 5: Commit**

```bash
git add packages/db/ apps/web/src/lib/seed.ts
git commit -m "feat: add vin column and image_providers table"
```

---

## Task 3: Wikimedia Commons Provider Adapter

**Files:**
- Create: `apps/web/src/services/automotive-images/providers/wikimedia.provider.ts`
- Create: `apps/web/src/services/automotive-images/providers/wikimedia.provider.test.ts`

**Interfaces:**
- Consumes: `VehicleImageProvider` interface from Task 1
- Produces: `WikimediaProvider` class implementing `searchImages` via Wikimedia Commons API (no key required)

- [ ] **Step 1: Write failing Wikimedia provider test**

Test: search returns results with license and attribution; handles empty results; handles API error gracefully.

- [ ] **Step 2: Run Wikimedia test — verify it fails**

Run: `cd /home/kkn/Projects/ksh/Velocity/apps/web && npx vitest run src/services/automotive-images/providers/wikimedia.provider.test.ts`
Expected: FAIL (provider not implemented)

- [ ] **Step 3: Implement Wikimedia provider**

Wikimedia Commons `action=query&generator=search&gsrsearch=...&prop=imageinfo&iiprop=url|size|extmetadata`. Map to `VehicleImageResult[]` with `license`, `attribution`, `isRender: false`.

- [ ] **Step 4: Run Wikimedia test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/providers/wikimedia.provider.ts apps/web/src/services/automotive-images/providers/wikimedia.provider.test.ts
git commit -m "feat: Wikimedia Commons image provider adapter"
```

---

## Task 4: CarsXE Provider Adapter

**Files:**
- Create: `apps/web/src/services/automotive-images/providers/carsxe.provider.ts`
- Create: `apps/web/src/services/automotive-images/providers/carsxe.provider.test.ts`

**Interfaces:**
- Consumes: `VehicleImageProvider` interface from Task 1
- Produces: `CarsXEProvider` class; reads `CARSXE_API_KEY` from env; `isAvailable()` returns false if key missing

- [ ] **Step 1: Write failing CarsXE provider test**

Test: `isAvailable()` returns false without key; with mocked key and mocked fetch, returns `VehicleImageResult[]`; handles 429 rate limit with retry.

- [ ] **Step 2: Run CarsXE test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement CarsXE provider**

Search by make/model/year; 8s timeout; 2 retries with exponential backoff; 429 handling; validate response shape.

- [ ] **Step 4: Run CarsXE test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/providers/carsxe.provider.ts apps/web/src/services/automotive-images/providers/carsxe.provider.test.ts
git commit -m "feat: CarsXE image provider adapter"
```

---

## Task 5: MarketCheck Provider Adapter (Optional)

**Files:**
- Create: `apps/web/src/services/automotive-images/providers/marketcheck.provider.ts`
- Create: `apps/web/src/services/automotive-images/providers/marketcheck.provider.test.ts`

**Interfaces:**
- Consumes: `VehicleImageProvider` interface from Task 1
- Produces: `MarketCheckProvider` class; reads `MARKETCHECK_API_KEY` from env; optional — `isAvailable()` returns false without key

- [ ] **Step 1: Write failing MarketCheck provider test**

Test: `isAvailable()` false without key; with mocked key and fetch, returns results; handles missing key gracefully.

- [ ] **Step 2: Run MarketCheck test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement MarketCheck provider**

Inventory search by make/model/year; listing photographs; optional key handling.

- [ ] **Step 4: Run MarketCheck test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/providers/marketcheck.provider.ts apps/web/src/services/automotive-images/providers/marketcheck.provider.test.ts
git commit -m "feat: MarketCheck image provider adapter (optional)"
```

---

## Task 6: Auto.dev Provider Adapter (Optional, VIN-based)

**Files:**
- Create: `apps/web/src/services/automotive-images/providers/autodev.provider.ts`
- Create: `apps/web/src/services/automotive-images/providers/autodev.provider.test.ts`

**Interfaces:**
- Consumes: `VehicleImageProvider` interface from Task 1
- Produces: `AutoDevProvider` class; reads `AUTODEV_API_KEY` from env; VIN-based photo retrieval; optional

- [ ] **Step 1: Write failing Auto.dev provider test**

Test: `isAvailable()` false without key; with VIN and mocked fetch, returns photo results; handles missing VIN gracefully.

- [ ] **Step 2: Run Auto.dev test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement Auto.dev provider**

`GET https://api.auto.dev/photos/{vin}` with Bearer auth; map retail photos to `VehicleImageResult[]`.

- [ ] **Step 4: Run Auto.dev test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/providers/autodev.provider.ts apps/web/src/services/automotive-images/providers/autodev.provider.test.ts
git commit -m "feat: Auto.dev image provider adapter (optional, VIN-based)"
```

---

## Task 7: Car Image API Provider Adapter (Optional, Render Fallback)

**Files:**
- Create: `apps/web/src/services/automotive-images/providers/carimage.provider.ts`
- Create: `apps/web/src/services/automotive-images/providers/carimage.provider.test.ts`

**Interfaces:**
- Consumes: `VehicleImageProvider` interface from Task 1
- Produces: `CarImageProvider` class; reads `CARIMAGE_API_KEY` from env; `isRender: true` on all results

- [ ] **Step 1: Write failing Car Image API provider test**

Test: all results have `isRender: true`; handles missing key gracefully.

- [ ] **Step 2: Run Car Image API test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement Car Image API provider**

Standardized vehicle renders; clearly flagged as renders.

- [ ] **Step 4: Run Car Image API test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/providers/carimage.provider.ts apps/web/src/services/automotive-images/providers/carimage.provider.test.ts
git commit -m "feat: Car Image API provider adapter (optional render fallback)"
```

---

## Task 8: Provider Registry

**Files:**
- Create: `apps/web/src/services/automotive-images/image-provider.registry.ts`
- Create: `apps/web/src/services/automotive-images/image-provider.registry.test.ts`

**Interfaces:**
- Consumes: all 5 provider classes from Tasks 3-7
- Produces: `ProviderRegistry` class with `register(provider)`, `getAvailableProviders()`, `searchAll(query)` — calls all available providers, aggregates results, one failure doesn't crash

- [ ] **Step 1: Write failing registry test**

Test: registers providers; `getAvailableProviders()` returns only those with keys; `searchAll()` aggregates results; one provider throwing doesn't prevent others.

- [ ] **Step 2: Run registry test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement registry**

`searchAll` calls `Promise.allSettled` on available providers, filters out failures, aggregates results.

- [ ] **Step 4: Run registry test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-provider.registry.ts apps/web/src/services/automotive-images/image-provider.registry.test.ts
git commit -m "feat: provider registry with fault-tolerant aggregation"
```

---

## Task 9: Image Deduplication Service

**Files:**
- Create: `apps/web/src/services/automotive-images/image-deduplication.service.ts`
- Create: `apps/web/src/services/automotive-images/image-deduplication.service.test.ts`

**Interfaces:**
- Consumes: `VehicleImageResult[]` from registry
- Produces: deduplicated `VehicleImageResult[]` (by URL), preserving highest-ranked result per URL

- [ ] **Step 1: Write failing dedup test**

Test: duplicate URLs collapsed to one; different URLs preserved; empty array returns empty.

- [ ] **Step 2: Run dedup test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement dedup**

`Map<url, result>` — keep first occurrence (or highest relevance if scores present).

- [ ] **Step 4: Run dedup test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-deduplication.service.ts apps/web/src/services/automotive-images/image-deduplication.service.test.ts
git commit -m "feat: image deduplication service"
```

---

## Task 10: Image Validation Service

**Files:**
- Create: `apps/web/src/services/automotive-images/image-validation.service.ts`
- Create: `apps/web/src/services/automotive-images/image-validation.service.test.ts`

**Interfaces:**
- Consumes: `VehicleImageResult[]`
- Produces: filtered `VehicleImageResult[]` (invalid URLs removed, missing required fields dropped)

- [ ] **Step 1: Write failing validation test**

Test: results without `url` removed; invalid URLs filtered; valid results preserved.

- [ ] **Step 2: Run validation test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement validation**

URL must be valid http/https; `url` and `provider` required; `isRender` defaults to false.

- [ ] **Step 4: Run validation test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-validation.service.ts apps/web/src/services/automotive-images/image-validation.service.test.ts
git commit -m "feat: image validation service"
```

---

## Task 11: Image Ranking Service

**Files:**
- Create: `apps/web/src/services/automotive-images/image-ranking.service.ts`
- Create: `apps/web/src/services/automotive-images/image-ranking.service.test.ts`

**Interfaces:**
- Consumes: `VehicleImageResult[]` + `VehicleImageQuery`
- Produces: ranked `VehicleImageResult[]` with `relevanceScore` and `category` set

- [ ] **Step 1: Write failing ranking test**

Test: exact manufacturer match scores higher; higher resolution scores higher; category assigned (hero/catalog/detail); renders ranked below real photos.

- [ ] **Step 2: Run ranking test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement ranking**

Score components: manufacturer match, model match, generation/year, resolution, visibility, licensing. Category: hero (high-res landscape), catalog (front 3-4 view), detail (specific angles).

- [ ] **Step 4: Run ranking test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-ranking.service.ts apps/web/src/services/automotive-images/image-ranking.service.test.ts
git commit -m "feat: image ranking and categorization service"
```

---

## Task 12: Image License Service

**Files:**
- Create: `apps/web/src/services/automotive-images/image-license.service.ts`
- Create: `apps/web/src/services/automotive-images/image-license.service.test.ts`

**Interfaces:**
- Consumes: `VehicleImageResult[]`
- Produces: results with license metadata preserved; renders flagged; attribution requirements tagged

- [ ] **Step 1: Write failing license test**

Test: Wikimedia results retain license/attribution; Car Image API results have `isRender: true`; commercial-use eligibility tracked.

- [ ] **Step 2: Run license test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement license service**

Preserve `license` and `attribution` fields; ensure `isRender` is set correctly per provider.

- [ ] **Step 4: Run license test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-license.service.ts apps/web/src/services/automotive-images/image-license.service.test.ts
git commit -m "feat: image license and attribution service"
```

---

## Task 13: Image Cache Service (R2)

**Files:**
- Create: `apps/web/src/services/automotive-images/image-cache.service.ts`
- Create: `apps/web/src/services/automotive-images/image-cache.service.test.ts`

**Interfaces:**
- Consumes: R2 bucket binding (`velocity-images`), env vars for R2 credentials
- Produces: `ImageCacheService` with `get(cacheKey)`, `put(cacheKey, data, metadata)`, `delete(cacheKey)`, deterministic key generation, TTL support

- [ ] **Step 1: Write failing cache test**

Test: deterministic key from query params; cache hit returns stored data; cache miss returns null; TTL expiration; R2 put/get/delete mocked.

- [ ] **Step 2: Run cache test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement cache service**

R2 bucket operations; deterministic key = `provider + sha256(query)`; metadata stored; 30-day TTL; skip caching when provider terms prohibit (configurable per provider).

- [ ] **Step 4: Run cache test — verify it passes**

Expected: PASS (R2 mocked)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-cache.service.ts apps/web/src/services/automotive-images/image-cache.service.test.ts
git commit -m "feat: R2 image cache service"
```

---

## Task 14: Image Search Service (Orchestrator)

**Files:**
- Create: `apps/web/src/services/automotive-images/image-search.service.ts`
- Create: `apps/web/src/services/automotive-images/image-search.service.test.ts`

**Interfaces:**
- Consumes: registry, dedup, validation, ranking, license, cache services
- Produces: `searchImages(query)` — full pipeline: cache check → provider search → validate → dedup → rank → license → cache store → return

- [ ] **Step 1: Write failing search service test**

Test: full pipeline returns ranked results; cache hit skips providers; one provider failure doesn't block others; results capped at limit.

- [ ] **Step 2: Run search service test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement search service**

Pipeline orchestration with all services; query expansion (primary → secondary → tertiary) when results insufficient.

- [ ] **Step 4: Run search service test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/services/automotive-images/image-search.service.ts apps/web/src/services/automotive-images/image-search.service.test.ts
git commit -m "feat: image search orchestration service"
```

---

## Task 15: API Route — Image Search

**Files:**
- Create: `apps/web/src/app/api/images/search/route.ts`
- Create: `apps/web/src/app/api/images/search/route.test.ts`

**Interfaces:**
- Consumes: `image-search.service.ts`
- Produces: POST `/api/images/search` endpoint; rate-limited; validates request body; returns ranked `VehicleImageResult[]`

- [ ] **Step 1: Write failing API route test**

Test: POST with valid query returns 200 + results; missing fields returns 400; server error returns 500 without crashing.

- [ ] **Step 2: Run API route test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement API route**

Next.js Route handler; body validation; call search service; return JSON.

- [ ] **Step 4: Run API route test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/app/api/images/search/
git commit -m "feat: image search API route"
```

---

## Task 15b: wrangler.toml R2 Configuration

**Files:**
- Modify: `wrangler.toml`

**Interfaces:**
- Consumes: none
- Produces: R2 bucket binding `velocity-images` configured in wrangler.toml

- [ ] **Step 1: Add R2 binding to wrangler.toml**

Add `[[r2_buckets]]` with `binding = "IMAGES"`, `bucket_name = "velocity-images"`.

- [ ] **Step 2: Verify wrangler.toml parses**

Run: `wrangler types` or `wrangler deploy --dry-run`
Expected: no configuration errors

- [ ] **Step 3: Commit**

```bash
git add wrangler.toml
git commit -m "feat: configure R2 bucket binding for image cache"
```

---

## Task 16: Admin Image Search Panel Component

**Files:**
- Create: `apps/web/src/components/admin/image-search-panel.tsx`
- Create: `apps/web/src/components/admin/image-search-panel.test.tsx`

**Interfaces:**
- Consumes: `image-search.service.ts` types
- Produces: React component for admin to search photos, preview provider results, select & assign to vehicle, set hero image, view attribution

- [ ] **Step 1: Write failing admin panel test**

Test: component renders search form; displays results grouped by provider; selection state tracked; hero image toggle works.

- [ ] **Step 2: Run admin panel test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement admin panel**

Search by make/model/year; preview cards per provider; attribution display; select/assign actions.

- [ ] **Step 4: Run admin panel test — verify it passes**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/admin/image-search-panel.tsx apps/web/src/components/admin/image-search-panel.test.tsx
git commit -m "feat: admin image search panel component"
```

---

## Task 17: VehicleForm Integration — Image Management

**Files:**
- Modify: `apps/web/src/components/admin/vehicle-form.tsx`

**Interfaces:**
- Consumes: `image-search-panel.tsx` component
- Produces: VehicleForm extended with "Search vehicle photos" button, assigned images list, hero image selection

- [ ] **Step 1: Add image fields to VehicleForm state**

Add `images: Array<{url, alt, provider, isPrimary, isHero}>` to form state.

- [ ] **Step 2: Integrate ImageSearchPanel**

Render panel when "Search photos" clicked; on selection, merge images into form state.

- [ ] **Step 3: Render assigned images in form**

Display thumbnails of assigned images with remove option; hero image indicator.

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: no errors

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/admin/vehicle-form.tsx
git commit -m "feat: integrate image search into vehicle form"
```

---

## Task 18: Frontend Integration — Hero, Collection, Gallery

**Files:**
- Modify: `apps/web/src/components/showroom/cinematic-showroom.tsx`
- Modify: `apps/web/src/components/showroom/vehicle-card.tsx`
- Modify: `apps/web/src/components/showroom/vehicle-gallery.tsx`
- Modify: `apps/web/src/app/(public)/page.tsx` (if needed for hero image fetch)

**Interfaces:**
- Consumes: ranked images from search service or vehicle_images table
- Produces: hero section uses hero-category images; collection cards use catalog images; gallery uses detail images; graceful fallback on load failure

- [ ] **Step 1: Update hero section**

`cinematic-showroom.tsx` — consume hero images; landscape orientation; fallback to static image.

- [ ] **Step 2: Update vehicle card**

`vehicle-card.tsx` — use provider-sourced `image_url`; consistent 16:9 ratio; blur placeholder; graceful fallback.

- [ ] **Step 3: Update vehicle gallery**

`vehicle-gallery.tsx` — support multiple exterior angles + interior/detail from provider results; fullscreen viewer preserved.

- [ ] **Step 4: Typecheck + build**

Run: `npm run typecheck && npm run build`
Expected: no errors, build succeeds

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/showroom/ apps/web/src/app/(public)/page.tsx
git commit -m "feat: integrate ranked images into hero, collection, and gallery"
```

---

## Task 19: Full Test Suite and Verification

**Files:** none (verification only)

**Interfaces:**
- Consumes: all test files from Tasks 1-18
- Produces: complete test run, typecheck, lint, build all pass

- [ ] **Step 1: Run full test suite**

Run: `cd /home/kkn/Projects/ksh/Velocity && npm run test`
Expected: all tests pass (including new provider tests)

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

## Task 20: Documentation — AUTOMOTIVE_IMAGE_SYSTEM.md

**Files:**
- Create: `AUTOMOTIVE_IMAGE_SYSTEM.md`
- Create: `.env.example` (no real credentials)

**Interfaces:**
- Consumes: design spec + all implementation files
- Produces: complete documentation for the image system

- [ ] **Step 1: Write AUTOMOTIVE_IMAGE_SYSTEM.md**

Document: architecture, provider comparison, API setup, environment variables, Cloudflare Worker secrets, R2 configuration, caching strategy, licensing considerations, provider fallback behavior, troubleshooting, how to add new providers.

- [ ] **Step 2: Write .env.example**

Example file with all required env var names, no real values.

- [ ] **Step 3: Commit**

```bash
git add AUTOMOTIVE_IMAGE_SYSTEM.md .env.example
git commit -m "docs: automotive image system documentation"
```

---

## Self-Review

**1. Spec coverage:** Every requirement in the design spec is mapped:
- Provider interface → Task 1
- 5 provider adapters → Tasks 3-7
- Provider registry → Task 8
- Deduplication → Task 9
- Validation → Task 10
- Ranking → Task 11
- License → Task 12
- R2 cache → Task 13
- Search service → Task 14
- API route → Task 15
- wrangler.toml R2 config → Task 15b
- Admin integration → Tasks 16-17
- Frontend integration → Task 18
- Tests → Tasks 1-18 (each has tests) + Task 19 (full suite)
- Documentation → Task 20

**2. Step scan:** Every step produces exactly one checkable result. No step carries more than one action. No "TBD" or vague instructions.

**3. Type consistency:** `VehicleImageProvider` interface (Task 1) is consumed by all providers (Tasks 3-7), registry (Task 8), search service (Task 14), and API route (Task 15). Types are consistent throughout.

**4. Review Focus:** All failure modes addressed:
- Provider failure isolation → Task 8 (Promise.allSettled)
- VIN column migration → Task 2 (additive, doesn't break existing queries)
- R2 cache determinism → Task 13 (sha256 of query params)
- License preservation → Task 12
- Frontend fallback → Task 18 (skeleton/placeholder)
- API key privacy → Tasks 4-7 (env vars, server-side only)

**5. Proportion:** Plan is ~20 tasks for a substantial new subsystem. Each task is appropriately sized.

---

**Plan complete and saved to `docs/superpowers/plans/2026-11-11-automotive-image-system.md`.**

Please review the plan. **Which execution approach would you prefer?**

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.

- **Native** — I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

**For this plan I recommend Native**, because the 20 tasks are tightly coupled through shared interfaces (provider interface → registry → search → ranking → cache → API route → frontend), and the plan carries exact signatures so no context is lost between tasks. A single end-to-end reviewer is sufficient.

**Does the plan capture what you want, and which approach should we use?**
