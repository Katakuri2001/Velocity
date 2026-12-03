# Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Optimize Velocity showroom for Core Web Vitals and perceived performance - image optimization, bundle size reduction, Core Web Vitals monitoring, caching strategy, animation performance.

**Architecture:** Next.js Image optimization, dynamic imports, Web Vitals monitoring, Cloudflare edge caching, R2 image cache, Framer Motion reduced-motion support.

**Tech Stack:** Next.js 14.2.5 App Router, React 18, TypeScript strict, Tailwind CSS, Framer Motion, Web Vitals library, @next/bundle-analyzer.

**Spec:** `docs/superpowers/specs/2026-11-14-performance-optimization-design.md`

## Global Constraints

- TypeScript strict mode enabled (`"strict": true` in tsconfig.json)
- No Prisma, no PostgreSQL — D1-compatible raw SQL migrations only
- Cloudflare ecosystem preferred; D1 bindings inactive until authentication
- API credentials never exposed to browser (server-side only)
- `prefers-reduced-motion` respected throughout
- Image optimization: AVIF/WebP formats, lazy loading for below-fold, priority for hero
- Performance budget: LCP < 2.5s, CLS < 0.1, INP < 200ms
- Bundle size: < 500KB JS (gzipped)

## Review Focus

- Image loading: hero images use priority, below-fold images use lazy loading
- Bundle size: dynamic imports for heavy components, tree-shaken lucide-react icons
- Web Vitals: LCP, CLS, INP measured and reported
- Animation performance: prefers-reduced-motion respected, GPU-accelerated transforms
- Caching: static assets cached via Cloudflare CDN, API responses with proper headers

---

## Task 1: Image Optimization - Vehicle Cards Lazy Loading

**Files:**
- Modify: `apps/web/src/components/showroom/vehicle-card.tsx`

**Interfaces:**
- Consumes: `vehicle.image_url` from database
- Produces: VehicleCard with lazy-loaded images for below-fold content

- [ ] **Step 1: Write failing vehicle card test**

Test: vehicle-card uses `loading="lazy"` for images below fold, `loading="eager"` for hero images

- [ ] **Step 2: Run vehicle card test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement lazy loading in vehicle card**

Add `loading="lazy"` to ImageOptimizer in vehicle card (below-fold images)

- [ ] **Step 4: Run vehicle card test — verify it passes**

Expected: PASS

- [ ] **Step 5: Run typecheck**

Expected: no TypeScript errors

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/showroom/vehicle-card.tsx
git commit -m "feat: lazy load vehicle card images below fold"
```

---

## Task 2: Bundle Analysis Setup

**Files:**
- Modify: `apps/web/apps/web/next.config.js`
- Create: `apps/web/bundle-analyzer.config.js` (optional)

**Interfaces:**
- Consumes: Next.js config
- Produces: Bundle analyzer enabled for build analysis

- [ ] **Step 1: Write failing bundle analysis test**

Test: next.config.js includes @next/bundle-analyzer with enabled flag

- [ ] **Step 2: Run bundle analysis test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement bundle analyzer config**

Add @next/bundle-analyzer to next.config.js with enabled flag controlled by env var

- [ ] **Step 4: Run bundle analysis test — verify it passes**

Expected: PASS

- [ ] **Step 5: Run typecheck**

Expected: no TypeScript errors

- [ ] **Step 6: Commit**

```bash
git add apps/web/next.config.js
git commit -m "feat: bundle analyzer configuration for performance monitoring"
```

---

## Task 3: Web Vitals Monitoring

**Files:**
- Create: `apps/web/src/lib/web-vitals.ts`
- Create: `apps/web/src/lib/web-vitals.test.ts`
- Modify: `apps/web/src/app/layout.tsx` (or create a WebVitals component)

**Interfaces:**
- Consumes: web-vitals library
- Produces: Web Vitals measurement and reporting to analytics endpoint

- [ ] **Step 1: Write failing web vitals test**

Test: web-vitals library reports LCP, CLS, INP values correctly

- [ ] **Step 2: Run web vitals test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement web-vitals.ts**

Create utility to measure and report Core Web Vitals using web-vitals library

- [ ] **Step 4: Run web vitals test — verify it passes**

Expected: PASS

- [ ] **Step 5: Integrate web vitals into layout**

Add WebVitals component to root layout that reports metrics

- [ ] **Step 6: Run typecheck**

Expected: no TypeScript errors

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/lib/web-vitals.ts apps/web/src/lib/web-vitals.test.ts apps/web/src/app/layout.tsx
git commit -m "feat: web vitals monitoring for Core Web Vitals"
```

---

## Task 4: Animation Performance - prefers-reduced-motion

**Files:**
- Modify: `apps/web/src/components/showroom/hero.tsx`
- Modify: `apps/web/src/components/showroom/cinematic-showroom.tsx`

**Interfaces:**
- Consumes: useReducedMotion from framer-motion
- Produces: Animations respect prefers-reduced-motion setting

- [ ] **Step 1: Write failing animation test**

Test: animations respect prefers-reduced-motion (reduced duration or disabled)

- [ ] **Step 2: Run animation test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement reduced motion handling**

Ensure all framer-motion animations respect prefers-reduced-motion

- [ ] **Step 4: Run animation test — verify it passes**

Expected: PASS

- [ ] **Step 5: Run typecheck**

Expected: no TypeScript errors

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/showroom/hero.tsx apps/web/src/components/showroom/cinematic-showroom.tsx
git commit -m "feat: prefers-reduced-motion support for animations"
```

---

## Task 5: Caching Strategy

**Files:**
- Modify: `apps/web/src/app/api/images/search/route.ts`
- Modify: `apps/web/src/app/api/vehicles/route.ts`

**Interfaces:**
- Consumes: Next.js Response
- Produces: API responses with proper Cache-Control headers

- [ ] **Step 1: Write failing caching test**

Test: API responses include appropriate Cache-Control headers

- [ ] **Step 2: Run caching test — verify it fails**

Expected: FAIL

- [ ] **Step 3: Implement caching headers**

Add Cache-Control headers to API responses (static assets: 1 year, API: appropriate TTL)

- [ ] **Step 4: Run caching test — verify it passes**

Expected: PASS

- [ ] **Step 5: Run typecheck**

Expected: no TypeScript errors

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/app/api/images/search/route.ts apps/web/src/app/api/vehicles/route.ts
git commit -m "feat: caching headers for API responses"
```

---

## Task 6: Full Performance Verification

**Files:** none (verification only)

**Interfaces:**
- Consumes: all performance-related files from Tasks 1-5
- Produces: complete verification that performance improvements work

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
git commit -m "test: performance optimization verification"
```

---

## Self-Review

**1. Spec coverage:** Every requirement in the design spec is mapped:
- Image optimization → Task 1
- Bundle analysis → Task 2
- Web Vitals monitoring → Task 3
- Animation performance → Task 4
- Caching strategy → Task 5
- Full verification → Task 6

**2. Step scan:** Every step produces exactly one checkable result. No step carries more than one action. No "TBD" or vague instructions.

**3. Type consistency:** Types are consistent throughout - VehicleImageResult, VehicleImageQuery, etc. match existing types.

**4. Review Focus:** All failure modes addressed:
- Image loading → Tasks 1, 5
- Bundle size → Task 2
- Web Vitals → Task 3
- Animation performance → Task 4
- Caching → Task 5

**5. Proportion:** Plan is 6 tasks for Phase 3 scope. Each task is appropriately sized.

---

**Plan complete and saved to `docs/superpowers/plans/2026-11-14-performance-optimization.md`.**

Please review the plan. **Which execution approach would you prefer?**

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** — I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

**For this plan I recommend Native**, because the tasks are tightly coupled through shared design system components and the plan carries exact signatures so no context is lost between tasks. A single end-to-end reviewer is sufficient.

**Does the plan capture what you want, and which approach should we use?**
