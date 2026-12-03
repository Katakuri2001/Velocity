# Velocity — SEO & Discoverability Design Specification

**Date:** 2026-11-14  
**Status:** Draft (pending user review)  
**Path:** `docs/superpowers/specs/2026-11-14-seo-discoverability-design.md`  
**Sub-project:** 4 of 4 (Automotive Image System improvements)

---

## 1. Project Overview

**Purpose:** Maximize search engine visibility and social sharing for the Velocity showroom. Existing SEO metadata (layout.tsx, sitemap.ts, robots.ts) exists but needs enhancement with JSON-LD structured data, enhanced Open Graph, social sharing images, and analytics.

**Scope:** JSON-LD structured data (Vehicle, AutoDealer, Organization), enhanced Open Graph tags, social sharing, analytics, sitemap enhancement, canonical URLs.

**Out of scope:** Feature development (sub-project 2), performance (sub-project 3), production infrastructure (sub-project 1).

---

## 2. Architecture

```
Search engines / Social platforms
    │
    ├── JSON-LD structured data (Vehicle, AutoDealer, Organization, BreadcrumbList)
    ├── Open Graph tags (title, description, image, type)
    ├── Twitter Cards
    ├── Canonical URLs
    ├── Sitemap.xml (all public routes)
    ├── Robots.txt (allow crawl, disallow admin)
    └── Google Analytics / Plausible (analytics)
```

---

## 3. Components & Changes

### 3.1 JSON-LD Structured Data
- `src/lib/seo.ts` — helper functions for JSON-LD generation
- Vehicle schema: `@type: Vehicle` (make, model, year, image, offers, description)
- AutoDealer schema: `@type: AutoDealer` (name, address, telephone, image)
- Organization schema: `@type: Organization` (name, url, logo, sameAs)
- BreadcrumbList: navigation breadcrumbs for inventory/category pages

### 3.2 Enhanced Open Graph
- Dynamic OG images per vehicle (vehicle image as OG:image)
- Dynamic OG title/description per page
- Twitter Cards with `summary_large_image`
- Facebook Sharing Debugger compatible

### 3.3 Social Sharing
- Share buttons on vehicle detail pages (Twitter, Facebook, LinkedIn, email)
- Dynamic OG images generated per vehicle using existing images
- Canonical URLs on all public pages

### 3.4 Analytics
- Google Analytics 4 or Plausible (privacy-friendly)
- Page view tracking on all routes
- Event tracking: vehicle view, enquiry submit, test-drive book, favorite add, compare add

### 3.5 Sitemap & Robots
- `src/app/sitemap.ts` — dynamic sitemap with all public routes + dynamic vehicle/category pages
- `src/app/robots.txt` — allow crawl, disallow `/admin/*`, `/api/*`
- Dynamic sitemap includes `/inventory/[slug]` and `/category/[slug]` for all vehicles/categories

---

## 4. Design System / Visual

No visual changes required. Share buttons use existing design system (Button, GlassPanel).

---

## 5. Testing

| Test | Description |
|------|-------------|
| Structured data | Valid JSON-LD (Google Rich Results Test) |
| Open Graph | Facebook Sharing Debugger passes |
| Sitemap | All public routes listed |
| Robots.txt | Blocks admin, allows public |
| Analytics | Page views tracked correctly |
| Canonical URLs | Correct on all pages |

---

## 6. Cloudflare Infrastructure

- Cloudflare Pages: automatic edge delivery
- Analytics: external (GA4 or Plausible)
- Sitemap/robots: served from Cloudflare Pages edge

---

## 7. Testing Checklist

- [ ] JSON-LD validates in Google Rich Results Test
- [ ] OG tags render correctly per page
- [ ] Sitemap.xml includes all public routes
- [ ] Robots.txt blocks /admin/*
- [ ] Analytics page views fire on navigation
- [ ] Share buttons work on vehicle pages

---

## 8. Self-Review

| Check | Result |
|-------|--------|
| Placeholder scan | No TBD/TODO — all sections filled |
| Internal consistency | Structured data → OG → analytics flow is coherent |
| Scope check | Focused on SEO only |
| Ambiguity check | All schemas and endpoints specified |

---

## 9. Success Criteria

1. JSON-LD structured data validates without errors
2. Open Graph tags render correctly on all public pages
3. Sitemap.xml includes all vehicle/category pages
4. Robots.txt blocks admin routes
5. Analytics tracks page views and key events

---

**This design document is ready for your review.** Please review it and let me know if you want changes before I proceed to the implementation plan.
