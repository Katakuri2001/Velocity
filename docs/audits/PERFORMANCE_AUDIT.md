# Velocity — Performance Audit

**Project:** Velocity — Premium Multi-Brand Automotive Showroom  
**Audit Date:** 2026-11-14  
**Auditor:** OpenCode Development Agent  
**Scope:** Frontend loading, bundle size, image optimization, rendering, API performance, database queries, caching, animation performance, mobile performance

---

## 1. Executive Summary

The Velocity application has a solid performance foundation: Next.js Image optimization (AVIF/WebP), Framer Motion with `prefers-reduced-motion` support, lazy-loaded skeletons, and responsive image sizing. However, no production performance testing has been conducted (no Lighthouse data, no bundle analysis, no Web Vitals reporting beyond console.log). The cinematic homepage with large hero images and client-side hero image fetching may impact LCP and CLS.

**Overall assessment:** Good baseline architecture; unmeasured in production. Performance targets (LCP < 2.5s, CLS < 0.1, INP < 200ms, bundle < 500KB gzipped) are defined in the design spec but not verified.

---

## 2. Frontend Performance

### 2.1 Image Optimization

**Configuration** (`next.config.js`):
```js
images: {
  domains: [],
  formats: ['image/avif', 'image/webp'],
}
```
**Status:** ✅ AVIF/WebP enabled. No external image domains configured (all images are local or from provider APIs via Next/Image proxy).

**Hero images** (`cinematic-showroom.tsx`):
- Uses `next/image` with `fill`, `priority`, `sizes="100vw"` ✅
- Hero image fetched client-side via `useEffect` → `/api/images/search` — causes delay and potential layout shift ⚠️
- Falls back to static `/showroom/yellow-supercar.jpg` ✅

**Vehicle cards** (`inventory/page.tsx`, `category/[slug]/page.tsx`):
- Uses `ImageOptimizer` component with `fill`, `sizes` responsive breakpoints ✅
- `Skeleton` placeholder when no image ✅
- No explicit `loading="lazy"` on ImageOptimizer (needs verification in component) ⚠️

**ImageOptimizer** (`components/showroom/image-optimizer.tsx`): Not fully inspected in this audit. Should verify it implements `loading="lazy"` for below-fold images and `placeholder="blur"` for hero.

### 2.2 Bundle Size

**Configuration:** `@next/bundle-analyzer` installed but only enabled when `ANALYZE=true` env var is set.

**Dependencies** (`apps/web/package.json`):
- `next` 14.2.5, `react` 18.3.1, `react-dom` 18.3.1
- `framer-motion` 11.2.0 (large animation library)
- `lucide-react` 0.390.0 (icon library — individual imports used, good for tree-shaking)
- `clsx` 2.1.1, `tailwind-merge` 2.4.0
- `web-vitals` 6.2.3

**Finding:** No bundle size measurement has been performed. The 500KB gzipped JS target from the design spec is unverified. Framer Motion is a significant bundle contributor.

**Requirement:** Run `ANALYZE=true npm run build` to analyze bundle. Consider dynamic imports for heavy admin components.

### 2.3 Rendering Strategy

**Pages:** All public pages use `export const dynamic = 'force-dynamic'` — server-side rendered on every request, no static generation. This impacts performance for high-traffic pages (homepage, inventory) that could be statically generated or ISR.

**Finding:** `force-dynamic` on all pages prevents CDN edge caching of HTML. Every request hits the Next.js server. For a showroom with mostly static content (vehicles change infrequently), ISR or static generation with revalidation would improve TTFB and reduce server load.

**Requirement:** Evaluate `force-dynamic` usage. Consider static generation for homepage, category pages, and vehicle detail pages with `revalidate` for ISR.

### 2.4 Loading States

**Skeleton component** (`components/ui/skeleton.tsx`): Used in inventory and category pages. ✅

**Vehicle card skeleton** (`components/showroom/vehicle-card-skeleton.tsx`): Exists. ✅

**Loading UI** (`app/(public)/loading.tsx`): Exists for Next.js loading states. ✅

**Cinematic showroom hero:** Client-side image fetch causes a delay before hero image appears. The static fallback is shown immediately, then replaced. ⚠️ Potential CLS.

---

## 3. Animation Performance

**Framer Motion configuration:**
- `useReducedMotion()` used throughout (`cinematic-showroom.tsx`, `navbar.tsx`, `hero.tsx`) ✅
- Animation durations: 0.6s–1.7s for entrances, 0.28s–0.35s for transitions ✅
- `ease: [0.22, 1, 0.36, 1]` custom easing ✅
- `useScroll`, `useTransform`, `useSpring` for parallax and smooth effects ✅

**Finding:** Animations use `transform` and `opacity` (GPU-accelerated) rather than layout properties. ✅

**Finding:** `cinematic-grain` class applies a `blur-[70px]` backdrop filter — this is expensive on mobile and low-end devices. ⚠️

**Finding:** `float` animation (6s infinite) and `pulse-slow` (4s infinite) create constant decorative movement. The design spec says "No constant decorative movement" but these animations exist in Tailwind config and may be applied somewhere. ⚠️

**Requirement:** Audit all animated elements for `prefers-reduced-motion` compliance. Consider removing infinite decorative animations that conflict with the "no constant movement" principle.

---

## 4. Backend Performance

### 4.1 Database Queries

**Adapter:** `InMemoryDatabase` with lightweight SQL parser.

**Findings:**
- All queries are parameterized (`?` placeholders) ✅
- Indexes defined on frequently queried columns (`slug`, `manufacturer_id`, `category_id`, `availability`, `featured`, `created_at`, `vin`) ✅
- `getFilteredVehicles` supports pagination with `LIMIT ? OFFSET ?` ✅
- N+1 risk: `/api/vehicles` fetches vehicles, then runs a separate query for primary images. This is a single batch query (not per-vehicle), so acceptable. ✅
- Admin dashboard fetches 4 APIs in `Promise.all` ✅

**Production concern:** `InMemoryDatabase` does not support transactions. D1 supports `batch()` for atomic operations. The adapter interface does not expose batch operations. ⚠️

### 4.2 API Response Times

**Public routes:** All use `cache: 'no-store'` in client-side fetches (inventory page, vehicle detail, category page). Server-side API routes set `Cache-Control: public, max-age=300, stale-while-revalidate=60`. ✅

**Image search:** Rate-limited (30 req/min per IP). Results cached in R2 (when configured) with 30-day TTL. ✅

**Web Vitals endpoint** (`/api/web-vitals/route.ts`): Only `console.log`s the payload. No storage, no aggregation, no alerting. ⚠️

### 4.3 Caching

**API Cache-Control headers:**
- `/api/vehicles`: `public, max-age=300, stale-while-revalidate=60` ✅
- `/api/images/search`: `public, max-age=300, stale-while-revalidate=60` ✅

**Static assets:** Next.js handles static asset caching on Cloudflare Pages. No custom `vercel.json`/`wrangler.toml` header rules for long-term static asset caching. ⚠️

**R2 image cache:** `ImageCacheService` exists with 30-day TTL but R2 bucket is inactive. Currently uses a no-op cache. ⚠️

---

## 5. Core Web Vitals Targets (from design spec)

| Metric | Target | Status |
|--------|--------|--------|
| LCP | < 2.5s | ❌ Not measured |
| CLS | < 0.1 | ❌ Not measured |
| INP | < 200ms | ❌ Not measured |
| FCP | — | ❌ Not measured |
| TTFB | — | ❌ Not measured |
| Bundle size (gzipped) | < 500KB | ❌ Not measured |

**Finding:** The `web-vitals.ts` library and `/api/web-vitals` endpoint exist but only log to console. No Real User Monitoring (RUM) data is collected or stored. No performance budgets are enforced.

---

## 6. Mobile Performance

**Responsive design:** Tailwind-based with `md:` and `lg:` breakpoints. ✅

**Navigation:** Mobile hamburger menu with Framer Motion animation. ✅

**Images:** Responsive `sizes` attributes on `ImageOptimizer`. ✅

**Grain overlay:** `blur-[70px]` backdrop filter on hero section — expensive on mobile GPUs. ⚠️

**Finding:** No mobile-specific performance testing has been conducted. No device-tier-based animation scaling.

---

## 7. Performance Findings

| # | Finding | Severity | Location | Impact |
|---|---------|----------|----------|--------|
| 1 | No Lighthouse/CWV measurement | High | — | Unknown production performance |
| 2 | `force-dynamic` on all pages | Medium | `app/**/page.tsx` | Higher TTFB, no edge caching |
| 3 | Client-side hero image fetch | Medium | `cinematic-showroom.tsx` | Delayed LCP, potential CLS |
| 4 | `blur-[70px]` backdrop filter | Medium | `cinematic-showroom.tsx` | Expensive on mobile |
| 5 | No bundle analysis | Medium | `next.config.js` | Unknown bundle size |
| 6 | Web Vitals not stored/reported | Medium | `lib/web-vitals.ts`, `api/web-vitals` | No RUM data |
| 7 | No static generation/ISR | Low | `app/**/page.tsx` | Higher server load |
| 8 | Infinite decorative animations | Low | `tailwind.config.ts` | Wasted GPU cycles |
| 9 | No CDN header rules for static assets | Low | `wrangler.toml` | Suboptimal asset caching |

---

## 8. Recommendations

### Immediate (Phase 1):
1. Add Lighthouse CI to CI/CD pipeline
2. Run `ANALYZE=true npm run build` and review bundle
3. Implement `/api/health` endpoint for uptime monitoring
4. Store Web Vitals data (not just console.log)
5. Evaluate removing `force-dynamic` from high-traffic static pages

### Phase 2+:
6. Implement ISR for homepage, categories, vehicle detail
7. Add bundle size budget enforcement in CI
8. Optimize hero image loading (server-side fetch or static generation)
9. Review `blur-[70px]` backdrop filter for mobile performance
10. Add `loading="lazy"` verification on all below-fold images
11. Implement image quality/size budgets
