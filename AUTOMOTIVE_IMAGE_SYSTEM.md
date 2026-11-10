# Velocity — Automotive Image System

## Overview

The Automotive Image System is a multi-provider image-fetching architecture for the Velocity automotive showroom. It retrieves REAL photographs of vehicles from multiple providers, ranks them by relevance and quality, caches them in Cloudflare R2, and serves them through a unified API.

## Architecture

```
Frontend (Next/ImageOptimizer, VehicleGallery)
    │
    ▼
Next.js API Route  (/api/images/search)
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

## Providers

| Provider | API Key Required | Type | Notes |
|----------|-----------------|------|-------|
| Wikimedia Commons | No | Real photos | Exotic/sports/luxury cars, attribution required |
| CarsXE | Yes (`CARSXE_API_KEY`) | Real photos | Dealer inventory, make/model/year search |
| MarketCheck | Yes (`MARKETCHECK_API_KEY`) | Real photos | US/Canada dealership listings, optional |
| Auto.dev | Yes (`AUTODEV_API_KEY`) | Real photos | VIN-based lookup, optional |
| Car Image API | Yes (`CARIMAGE_API_KEY`) | Renders | Standardized renders, flagged `isRender: true` |

## Environment Variables

Create a `.env.local` file (see `.env.example`):

```bash
# Required for CarsXE provider
CARSXE_API_KEY=your_carsxe_api_key

# Optional - MarketCheck (US/Canada only)
MARKETCHECK_API_KEY=your_marketcheck_api_key

# Optional - Auto.dev (VIN-based, you already have this key)
AUTODEV_API_KEY=your_autodev_api_key

# Optional - Car Image API (render fallback, key starts with cimg_)
CARIMAGE_API_KEY=your_carimage_api_key

# R2 Configuration (for image caching)
R2_BUCKET_NAME=velocity-images
R2_ACCESS_KEY_ID=your_r2_access_key
R2_SECRET_ACCESS_KEY=your_r2_secret_key
```

### `.env.example`

See `.env.example` in the project root for a template without real credentials.

## Cloudflare Configuration

### R2 Bucket

Configured in `wrangler.toml`:

```toml
[[r2_buckets]]
binding = "IMAGES"
bucket_name = "velocity-images"
```

The R2 bucket caches provider images with deterministic keys. Images are cached for 30 days. Caching is skipped when provider licensing terms prohibit redistribution.

### Cloudflare Pages

Deployed at `velocity-34m.pages.dev` on the Danielmarcos Cloudflare account.

## Design System

### Image Categories

| Category | Description | Use Case |
|----------|-------------|----------|
| `hero` | High-resolution, cinematic, landscape | Homepage hero banner |
| `catalog` | Clear visibility, front 3/4 view | Vehicle collection cards |
| `detail` | Front/rear/side/interior/detail | Vehicle detail page galleries |

### Image Ranking

Images are scored on:
1. Manufacturer match (exact > partial)
2. Model match (exact > partial)
3. Year/ generation relevance
4. Image resolution (higher = better)
5. Vehicle visibility (full vehicle > cropped)
6. Licensing eligibility (commercial-use eligible > restricted)

Rendered images (Car Image API) are ranked below real photographs.

## Licensing

| Provider | License Type | Attribution Required | R2 Caching |
|----------|-------------|---------------------|------------|
| Wikimedia Commons | CC BY, CC BY-SA, etc. | Yes | Yes (with attribution) |
| CarsXE | Dealer photos | Check terms | Check terms |
| MarketCheck | Dealer photos | Check terms | Check terms |
| Auto.dev | VIN-specific photos | Check terms | Check terms |
| Car Image API | Renders | No | Yes (flagged as render) |

**Rule:** If provider terms prohibit R2 caching, serve the provider's authorized CDN URL directly without storing the blob.

## Adding a New Provider

1. Create a new file in `src/services/automotive-images/providers/`
2. Implement the `VehicleImageProvider` interface:
   - `name: string`
   - `isAvailable(): boolean`
   - `searchImages(query: VehicleImageQuery): Promise<VehicleImageResult[]>`
3. Register the provider in `image-search.service.ts` via `registerProvider()`
4. Add tests following the existing provider test pattern
5. Add API key env var if required

## API Endpoint

### POST `/api/images/search`

**Request Body:**
```json
{
  "manufacturer": "Lamborghini",
  "model": "Aventador",
  "year": 2022,
  "angle": "front-3-4",
  "limit": 10
}
```

**Response:**
```json
[
  {
    "url": "https://...",
    "thumbnailUrl": "https://...",
    "width": 1920,
    "height": 1080,
    "provider": "Wikimedia Commons",
    "sourceUrl": "https://...",
    "license": "CC BY 4.0",
    "attribution": "Photo by Jane Doe",
    "isRender": false,
    "angle": "front-3-4",
    "relevanceScore": 85,
    "category": "catalog"
  }
]
```

## Admin Interface

The admin vehicle form (`src/components/admin/vehicle-form.tsx`) includes an `ImageSearchPanel` component that allows administrators to:

1. Search for vehicle photographs by make, model, year
2. Preview results from different providers side by side
3. Compare image quality (resolution, angle, composition)
4. View image attribution and licensing
5. Select approved photographs
6. Assign images to specific vehicles
7. Set hero images (takes priority over automatic selection)
8. Organize vehicle galleries
9. Remove incorrect images
10. Refresh outdated image results

## Testing

All provider API calls are mocked in tests — no live API credits consumed.

```bash
npm run test
```

## File Structure

```
apps/web/src/services/automotive-images/
├── types/
│   ├── vehicle-image.types.ts
│   └── provider.types.ts
├── image-provider.interface.ts
├── image-provider.registry.ts
├── image-deduplication.service.ts
├── image-validation.service.ts
├── image-ranking.service.ts
├── image-license.service.ts
├── image-cache.service.ts
├── image-search.service.ts
└── providers/
    ├── wikimedia.provider.ts
    ├── carsxe.provider.ts
    ├── marketcheck.provider.ts
    ├── autodev.provider.ts
    └── carimage.provider.ts
```

## Success Criteria

1. ✅ Multiple image providers work through one unified interface
2. ✅ Search supports different manufacturers and vehicle categories
3. ✅ System retrieves genuine vehicle photographs where available
4. ✅ Search results ranked by vehicle relevance and image quality
5. ✅ Duplicate photographs handled
6. ✅ Provider failures trigger appropriate fallbacks
7. ✅ Image licensing information preserved
8. ✅ Cloudflare caching works within provider permissions
9. ✅ API credentials remain private (server-side only)
10. ✅ Existing showroom functionality remains intact
11. ✅ Vehicle galleries and hero sections use the new image service
12. ✅ Admins can manually select and manage photographs
13. ✅ Automated tests pass (122 tests)
14. ✅ Documentation complete