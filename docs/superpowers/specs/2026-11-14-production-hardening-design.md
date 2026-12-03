# Velocity — Production Hardening Design Specification

**Date:** 2026-11-14  
**Status:** Draft (pending user review)  
**Path:** `docs/superpowers/specs/2026-11-14-production-hardening-design.md`  
**Sub-project:** 1 of 4 (Automotive Image System improvements)

---

## 1. Project Overview

**Purpose:** Ensure the Velocity showroom is production-ready and reliably operating on Cloudflare Pages. The site is deployed at `velocity-34m.pages.dev` but needs SSL certificate confirmation, production monitoring, error tracking, CI/CD automation, and deployment safety mechanisms.

**Scope:** Cloudflare Pages production configuration, monitoring, error tracking, CI/CD pipeline, deployment safety, SSL/custom domain readiness.

**Out of scope:** Feature development (handled in sub-projects 2-4), database migration beyond D1 (deferred per existing strategy).

---

## 2. Architecture

```
Cloudflare Pages (production)
    │
    ├── Custom domain (velocity.showroom) — DNS + SSL
    ├── Git-connected deployments (GitHub Actions → Pages)
    ├── Sentry error tracking (client + server)
    ├── Uptime monitoring (external ping)
    └── Health check endpoint (/api/health)
```

**Deployment flow:** GitHub push → GitHub Actions (lint, typecheck, test, build) → Cloudflare Pages deploy → health check → uptime monitoring

---

## 3. Components & Changes

### 3.1 SSL / Custom Domain
- Configure `velocity.showroom` custom domain in Cloudflare Pages
- Verify SSL certificate issuance (automatic via Cloudflare)
- Update `wrangler.toml` / `next.config.js` with production domain
- Update Open Graph / metadata URLs to production domain

### 3.2 CI/CD Pipeline
- `.github/workflows/deploy.yml` — on push to main:
  1. Install dependencies
  2. Run typecheck (`tsc --noEmit`)
  3. Run lint (`next lint`)
  4. Run tests (`vitest run`)
  5. Run build (`next build`)
  6. Deploy to Cloudflare Pages via `wrangler pages deploy`
- Branch protection: require status checks before merge

### 3.3 Error Tracking
- Install `@sentry/nextjs`
- Configure `sentry.server.config.ts` and `sentry.client.config.ts`
- Capture server errors from API routes and client errors from components
- Filter out known noise (network errors, preferred-reduced-motion)

### 3.4 Uptime Monitoring
- Add `/api/health` endpoint returning `{ status: "ok", timestamp }`
- External uptime monitor (external service or Vercel/Cron)
- Alert on 3+ consecutive failures

### 3.5 Deployment Safety
- `commit-dirty=true` handling in CI
- Rollback procedure documented in README
- Deployment verification (homepage loads, API responds)

---

## 4. Design System / Visual

No UI changes required. All changes are infrastructure/backend.

---

## 5. Testing

| Test | Description |
|------|-------------|
| Health endpoint | `/api/health` returns 200 + JSON |
| CI pipeline | All checks pass on push |
| Build | `next build` succeeds without errors |
| Typecheck | `tsc --noEmit` passes |
| Lint | `next lint` passes |

---

## 6. Cloudflare Infrastructure

- Cloudflare Pages: production deployment connected to GitHub
- R2 bucket: `velocity-images` (already configured in wrangler.toml)
- D1: deferred (inactive per existing strategy)
- Custom domain: `velocity.showroom` (pending SSL)

---

## 7. Testing Checklist

- [ ] SSL certificate active on `velocity.showroom`
- [ ] CI pipeline passes on main
- [ ] Rollback procedure documented
- [ ] `/api/health` returns 200
- [ ] Error tracking captures test exception

---

## 8. Self-Review

| Check | Result |
|-------|--------|
| Placeholder scan | No TBD/TODO — all sections filled |
| Internal consistency | CI → deploy → monitor flow is coherent |
| Scope check | Focused on production hardening only |
| Ambiguity check | All file paths and commands specified |

---

## 9. Success Criteria

1. Site loads over HTTPS on `velocity.showroom`
2. CI pipeline blocks broken merges
3. Errors are captured in Sentry
4. Uptime monitoring alerts on downtime
5. Rollback procedure documented and tested

---

**This design document is ready for your review.** Please review it and let me know if you want changes before I proceed to the implementation plan.
