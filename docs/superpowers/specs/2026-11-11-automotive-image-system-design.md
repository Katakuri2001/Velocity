# Velocity — Multi-Provider Automotive Data & Image Engine

## Design Specification

**Date:** 2026-11-11  
**Status:** Draft (pending user review)  
**Path:** `docs/superpowers/specs/2026-11-11-automotive-image-system-design.md`

---

## 1. Project Overview

**Purpose:** Replace unreliable static vehicle images with a robust multi-provider image-fetching system capable of retrieving REAL photographs of vehicles across manufacturers, models, generations, and categories. Admin can search, preview, compare, and assign provider-sourced photographs to vehicles. Frontend integrates ranked images into hero sections, collection cards, and vehicle galleries.

**Scope:** New subsystem (`src/services/automotive-images/`) plus:
- Database migration: `vin` column on `vehicles`, `image_providers` table
- Server-side API route: `src/app/api/images/search/route.ts`
- Admin integration: image search + selection in VehicleForm
- Frontend: ImageOptimizer, VehicleGallery, hero section consume ranked images
- Cloudflare R2: image cache bucket `velocity-images`
- Tests: provider adapters, ranking, dedup, cache, validation
- Documentation: `docs/superpowers/specs/2026-11-11-automotive-image-system-design.md` + `AUTOMOTIVE_IMAGE_SYSTEM.md`

**Out of scope:** Rebuilding the admin dashboard, vehicle specification data sources, replacing D1 with another database.

---

## 2. Architecture

```
Frontend (Next/ImageOptimizer, VehicleGallery)
    │
    ▼
Next.js Server Action / API Route  (/api/images/search)
    │
    ▼
Image Search Service  (src/services/automotive-images/)
    │
    ▼
┌─────────────────────────────────────────────────────┐
│ Provider Registry                                   │
│  ┌─────────┐ ┌───────────┐ ┌──────────┐            │
│  │ CarsXE  │ │ Wikimedia │ │ MarketCheck│ optional│
│  │ (key)   │ │ (no key)  │ │ (optional key)│        │
│  └─────────┘ └───────────┘ └──────────┘            │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐            │
│  │ Auto.dev│ │ Car Image │ │ (fallback) │          │
│  │ (VIN+key│ │ (render,  │ │          │            │
│  │ optional│ │ isRender) │ │          │            │
│  └─────────┘ └──────────┘ └──────────┘            │
└─────────────────────────────────────────────────────┘
    │
    ▼
Validation → Deduplication → Ranking → R2 Cache → CDN → Frontend
```

**Key principles:**
- Provider adapters are independent; one failing never crashes the search.
- API keys never reach the browser (server-side only).
- R2 caches provider images where licensing permits; otherwise authorized CDN URLs are used directly.
- Rendered images (Car Image API) are flagged `isRender: true` and never presented as real photographs.

---

## 3. Provider Interface

**File:** `src/services/automotive-images/image-provider.interface.ts`

```ts
export interface VehicleImageQuery {
  manufacturer: string
  model: string
  year?: number
  generation?: string
  trim?: string
  category?: string
  exteriorColor?: string
  angle?: 'front' | 'rear' | 'side' | 'front-3-4' | 'rear-3-4' | 'interior' | 'detail'
  limit?: number
}

export interface VehicleImageResult {
  url: string
  thumbnailUrl?: string
  width?: number
  height?: number
  provider: string
  sourceUrl: string
  license?: string
  attribution?: string
  isRender: boolean
  angle?: string
  relevanceScore?: number
  category?: 'hero' | 'catalog' | 'detail'
}

export interface VehicleImageProvider {
  name: string
  isAvailable(): boolean
  searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]>
}
```

**Each adapter must implement:**
- Request timeout (default 8s)
- Retry policy (2 retries, exponential backoff)
- Rate-limit handling (429 → backoff)
- Response validation (shape check, URL validation)
- Type safety (no `any` in provider output)

---

## 4. Providers

| Provider | Key Required | Capabilities | Optional/Mandatory |
|----------|-------------|--------------|-------------------|
| CarsXE | Yes | make/model/year search, exterior/interior photos, multiple angles, source metadata | Primary |
| Wikimedia Commons | No | exotic/sports/luxury/classic cars, original + thumbnail URLs, dimensions, photographer, license | Mandatory (no key needed) |
| MarketCheck | Yes | dealership inventory photos, make/model/year filter | Optional |
| Auto.dev | Yes | VIN-based photos, exterior/interior, metadata | Optional (requires VIN column) |
| Car Image API | Yes | standardized renders, flagged `isRender: true` | Optional fallback only |

---

## 5. Services

### Image Search Service (`image-search.service.ts`)
- Query expansion: primary → secondary → tertiary (only when initial results insufficient)
- Provider fallback: one provider failing does not crash the search
- Deduplication by URL across providers
- Category assignment (hero/catalog/detail)

### Image Ranking Service (`image-ranking.service.ts`)
Scores each image on:
1. Manufacturer match (exact > partial)
2. Model match (exact > partial)
3. Generation/year relevance
4. Image resolution (higher = better)
5. Vehicle visibility (full vehicle > cropped)
6. Licensing eligibility (commercial-use eligible > restricted)

Category rules:
- **Hero:** high-res, landscape, cinematic composition, vehicle clearly visible
- **Catalog:** clear visibility, preferably front three-quarter view, consistent framing
- **Detail:** front/rear/side/interior/dashboard/engine/wheel detail

### Image Cache Service (`image-cache.service.ts`)
- R2 bucket `velocity-images`
- Deterministic cache key: `provider + hash(query params)`
- Stores: image blob, metadata (provider, source URL, license, attribution, dimensions, format), TTL (30 days)
- Skips caching when provider terms prohibit redistribution
- Cache hit: serve from R2 via CDN; cache miss: fetch from provider, store if permitted

### Image License Service (`image-license.service.ts`)
- Preserves provider attribution requirements
- Wikimedia: attribution mandatory
- Renders: flagged `isRender: true`, labeled as render in UI
- Commercial-use eligibility tracked per image

---

## 6. Database Changes

### Migration: Add `vin` column to `vehicles`
```sql
ALTER TABLE vehicles ADD COLUMN vin TEXT;
CREATE INDEX IF NOT EXISTS idx_vehicles_vin ON vehicles(vin);
```

### New table: `image_providers`
```sql
CREATE TABLE IF NOT EXISTS image_providers (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  provider_image_id TEXT,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  license TEXT,
  attribution TEXT,
  is_render INTEGER NOT NULL DEFAULT 0,
  is_hero INTEGER NOT NULL DEFAULT 0,
  is_primary INTEGER NOT NULL DEFAULT 0,
  source_url TEXT,
  width INTEGER,
  height INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_image_providers_vehicle ON image_providers(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_image_providers_hero ON image_providers(is_hero);
```

### Seed data
- Add VINs to 12 demo vehicles
- No provider-sourced images seeded (admins populate via search)

---

## 7. API Route

**File:** `src/app/api/images/search/route.ts`

- Method: POST
- Body: `VehicleImageQuery`
- Auth: none (public search), rate-limited per IP
- Returns: `VehicleImageResult[]` ranked and deduplicated
- Calls Image Search Service server-side; API keys never exposed

---

## 8. Admin Integration

**Files modified:**
- `src/components/admin/vehicle-form.tsx` — add "Search vehicle photos" button + image selection UI
- `src/app/admin/upload/route.ts` — preserve existing file upload; add provider-image save option

**New component:**
- `src/components/admin/image-search-panel.tsx` — search by make/model/year, preview provider results, select & assign to vehicle, set hero image, view attribution

**Admin capabilities:**
1. Search vehicle photographs by manufacturer/model/year
2. Preview results from each provider side by side
3. Compare image quality (resolution, angle, composition)
4. View attribution and licensing
5. Select approved photographs, assign to vehicle
6. Set hero image (takes priority over auto-selection)
7. Organize vehicle galleries
8. Remove incorrect images
9. Refresh outdated results
10. Manual selection overrides automatic ranking

---

## 9. Frontend Integration

### Homepage Hero (`cinematic-showroom.tsx`)
- Consumes hero-category images
- Landscape orientation, focal-point positioning
- Responsive image variants via Next.js Image
- Static fallback image if provider fails

### Vehicle Collection (`vehicle-card.tsx`, `inventory/page.tsx`)
- Consistent image ratios (16:9 cards)
- Optimized delivery via ImageOptimizer (WebP/AVIF, lazy loading, blur placeholder)
- Fallback to static image if provider image missing

### Vehicle Detail Pages (`vehicle-gallery.tsx`, `[slug]/page.tsx`)
- Multiple exterior angles
- Interior galleries
- Detail photography
- Fullscreen image viewer (existing)
- Smooth transitions (existing framer-motion)
- Image load failure does not break the page (graceful fallback)

---

## 10. Cloudflare Infrastructure

### R2 Bucket: `velocity-images`
- Configured in `wrangler.toml`
- Used for provider image caching (where licensing permits)
- Deterministic keys prevent duplicate uploads
- Cache expiration: 30 days

### Cloudflare Pages
- Existing deployment target (`velocity-34m.pages.dev`)
- No new build steps required

### Environment Variables / Secrets
```
CARSXE_API_KEY        # required for CarsXE provider
MARKETCHECK_API_KEY   # optional for MarketCheck
AUTODEV_API_KEY       # optional for Auto.dev (already have: sk_ad_...)
CARIMAGE_API_KEY      # optional for Car Image API
R2_BUCKET_NAME        # velocity-images
R2_ACCESS_KEY_ID      # R2 credentials
R2_SECRET_ACCESS_KEY  # R2 credentials
```

---

## 11. Testing

| Test | Description |
|------|-------------|
| Provider adapter unit tests | Mocked API responses for all 5 providers |
| Provider timeout handling | 8s timeout triggers fallback |
| Invalid API responses | Malformed JSON, missing fields handled gracefully |
| Rate-limit responses | 429 → backoff + retry |
| Empty search results | Returns empty array, no crash |
| Image URL validation | Invalid URLs filtered out |
| Duplicate detection | Same URL from multiple providers → one result |
| Search fallback | Provider A fails → Providers B/C still return results |
| Cache behavior | R2 hit/miss, TTL expiration, deterministic keys |
| R2 upload handling | Mock R2 put/get/delete |
| Licensing metadata | Attribution preserved, renders flagged |
| Frontend fallback | Missing image → skeleton/placeholder, page doesn't break |

**Testing rule:** Mocked API responses only. No live API calls during automated tests (avoid consuming paid credits).

---

## 12. Licensing Considerations

- CarsXE: dealer photos; check terms before R2 caching
- Wikimedia: attribution required; license varies per image (CC BY, CC BY-SA, etc.)
- MarketCheck: dealership photos; commercial use may be restricted
- Auto.dev: VIN-specific photos; check terms
- Car Image API: standardized renders; flagged `isRender: true`, labeled as render

**Rule:** If provider terms prohibit R2 caching, serve the provider's authorized CDN URL directly and do not store the blob.

---

## 13. Success Criteria

1. Multiple image providers work through one unified interface
2. Search supports different manufacturers and vehicle categories
3. System retrieves genuine vehicle photographs where available
4. Search results ranked by vehicle relevance and image quality
5. Duplicate photographs handled
6. Provider failures trigger appropriate fallbacks
7. Image licensing information preserved
8. Cloudflare caching works within provider permissions
9. API credentials remain private (server-side only)
10. Existing showroom functionality remains intact
11. Vehicle galleries and hero sections use the new image service
12. Admins can manually select and manage photographs
13. Automated tests pass
14. Documentation complete

---

## 14. Assumptions Made

| Item | Assumption |
|------|------------|
| API credentials | Adapters use env var placeholders; providers requiring keys are optional until configured |
| VIN field | `vin` column added to `vehicles` table + migration + seed data |
| R2 bucket | Bucket `velocity-images` configured as part of this implementation |
| Scope | All phases implemented in one plan, executed incrementally |

---

**This design document is ready for your review.** Please review it and let me know if you want any changes before I proceed to write the implementation plan (via the `writing-plans` skill) and begin implementation.