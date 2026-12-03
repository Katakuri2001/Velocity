# Velocity — Performance Optimization Design Specification

**Date:** 2026-11-14  
**Status:** Draft (pending user review)  
**Path:** `docs/superpowers/specs/2026-11-14-performance-optimization-design.md`  
**Sub-project:** 3 of 4 (Automotive Image System improvements)

---

## 1. Project Overview

**Purpose:** Optimize the Velocity showroom for Core Web Vitals and perceived performance. The cinematic showroom with large hero images, vehicle galleries, and framer-motion animations needs image optimization, bundle analysis, cache strategy, and performance monitoring.

**Scope:** Image loading optimization, bundle size reduction, Core Web Vitals monitoring, caching strategy, animation performance.

**Out of scope:** Feature development (sub-project 2), production infrastructure (sub-project 1), SEO (sub-project 4).

---

## 2. Architecture

```
Browser
    │
    ├── Next.js Image (next/image) — AVIF/WebP, lazy loading, blur placeholders
    ├── ImageOptimizer component — responsive sizes, priority detection
    ├── Framer Motion — reduced-motion support, GPU-accelerated transforms
    └── Service Worker / CDN cache — static asset caching
```

---

## 3. Components & Changes

### 3.1 Image Optimization
- All `next/image` components use `formats: ['image/avif', 'image/webp']` (already in next.config.js)
- `ImageOptimizer` component — responsive `sizes`, `loading="lazy"` for below-fold, `placeholder="blur"` for hero
- Vehicle cards use `loading="lazy"` (below-fold), hero uses `priority` (above-fold)
- Provider images from `image-search.service.ts` served via R2/CDN

### 3.2 Bundle Size Optimization
- Bundle analyzer (`@next/bundle-analyzer`) to identify large dependencies
- Dynamic imports (`next/dynamic`) for heavy components (charts, maps, heavy UI)
- Tree-shake unused lucide-react icons (import individual icons, not the whole package)
- Code-split admin routes (lazy load admin components)

### 3.3 Core Web Vitals Monitoring
- Web Vitals library (`web-vitals`) — LCP, CLS, FID/INP
- Report to analytics/analytics endpoint
- Performance budget: LCP < 2.5s, CLS < 0.1, INP < 200ms

### 3.4 Animation Performance
- `prefers-reduced-motion` respected throughout (already implemented)
- GPU-accelerated transforms (`transform`, `opacity`) instead of layout properties
- `will-change` on animated elements
- Framer Motion `useReducedMotion` hook

### 3.5 Caching Strategy
- Static assets cached via Cloudflare CDN (1 year, immutable)
- API responses cached with appropriate `Cache-Control` headers
- Image search results cached in R2 (30 days TTL, already implemented)

---

## 4. Design System / Visual

No visual changes. Performance optimizations are invisible to users (faster loading, smoother animations).

---

## 5. Testing

| Test | Description |
|------|-------------|
| Lighthouse | LCP < 2.5s, CLS < 0.1, INP < 200ms |
| Bundle size | < 500KB JS (gzipped) |
| Image optimization | AVIF/WebP served, lazy loading works |
| Reduced motion | Animations disabled when preferred |
| Cache headers | Static assets cached, API responses appropriate |

---

## 6. Cloudflare Infrastructure

- Cloudflare Pages: automatic edge caching
- R2: image cache origin
- CDN: automatic for static assets

---

## 7. Testing Checklist

- [ ] Lighthouse score ≥ 90 on mobile
- [ ] LCP < 2.5s on hero page
- [ ] CLS < 0.1 (no layout shift)
- [ ] Images served in WebP/AVIF format
- [ ] Lazy loading works for below-fold images
- [ ] Reduced motion disables animations

---

## 8. Self-Review

| Check | Result |
|-------|--------|
| Placeholder scan | No TBD/TODO — all sections filled |
| Internal consistency | Image optimization → bundle → CWV flow is coherent |
| Scope check | Focused on performance only |
| Ambiguity check | All metrics and thresholds specified |

---

## 9. Success Criteria

1. Lighthouse mobile score ≥ 90
2. LCP < 2.5s on homepage
3. CLS < 0.1 across all pages
4. Images served in modern formats (WebP/AVIF)
5. `prefers-reduced-motion` respected site-wide

---

**This design document is ready for your review.** Please review it and let me know if you want changes before I proceed to the implementation plan.
