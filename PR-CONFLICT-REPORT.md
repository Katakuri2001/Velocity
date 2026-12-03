# PR Conflict Report — Velocity

Generated: 2026-12-03
Repository: https://github.com/Katakuri2001/Velocity
Base branch tested: `origin/main` (tip `a430643`)

## Summary

Total PRs (all states): 11
Open PRs: 6
Closed / merged PRs: 5

**All PRs resolved — all open PRs merge cleanly into `main`.**

Merged into `origin/main`:
- PR #6: Redesign Velocity to TikTok style (merged)
- PR #7: Seed expanded catalog (merged)
- PR #9: High-end luxury v2 redesign (merged)
- PR #11: Fix auth — bcrypt hashing, signed sessions, login page, admin guards (merged)

Open PRs awaiting merge (conflict-free):
- PR #8: Port PR #4 essentials into TikTok design
- PR #10: Homepage — real car photos + background animation

---

## All Pull Requests — Status

| PR | Title | Status |
|----|-------|--------|
| #11 | Fix auth: bcrypt hashing, signed sessions, login page, and admin guards | ✅ CLEAN (merged) |
| #10 | Homepage: real car photos + background animation | ✅ CLEAN (open, awaiting merge) |
| #9 | Redesign Velocity high-end luxury v2 — noir editorial, intro animation + music | ✅ CLEAN (merged) |
| #8 | Port PR #4 essentials into TikTok design — comparison, favorites, enquiry, test-drive, nav fix | ✅ CLEAN (open, awaiting merge) |
| #7 | Seed expanded catalog: 15 real-photo cars, drop 8 NOT FOUND | ✅ CLEAN (merged) |
| #6 | Redesign Velocity to TikTok style — gold tunnel hero, ivory editorial, AI voice intro | ✅ CLEAN (merged) |

Closed PRs (reference):
- #1 Seed catalog: 11 vehicles with Meter images (R2/D1) — closed (merged)
- #2 Fix VIEW Grid/List toggle contrast — closed (merged)
- #3 Improve showroom responsiveness and sort contrast — closed (merged)
- #4 High-end premium redesign - full site — closed (merged)
- #5 TikTok-style hero + AI voice intro — closed (not merged)

---

## Conflict Files Resolved (historical)

**PR #11** — `fix/auth-hashing-session-login`
- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/package.json`
- `apps/web/vitest.config.ts`
- `apps/web/next.config.js`
- `package-lock.json`

**PR #10** — `redesign/homepage-real-photos-bg-animation`
- `apps/web/src/components/showroom/hero.tsx`
- `apps/web/src/components/showroom/vehicle-card.tsx`
- `apps/web/src/components/showroom/vehicle-identity.tsx`
- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/(public)/inventory/page.tsx`
- `apps/web/src/app/(public)/page.tsx`
- `apps/web/src/components/inventory/view-mode-toggle.tsx`
- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/src/components/layout/shell.tsx`
- `apps/web/src/styles/globals.css`
- `apps/web/tailwind.config.ts`

**PR #9** — `redesign/high-end-luxury-v2`
- `apps/web/src/components/showroom/hero.tsx`
- `apps/web/src/components/showroom/vehicle-card.tsx`
- `apps/web/src/components/showroom/vehicle-identity.tsx`

**PR #8** — `redesign/tiktok-keep-pr4-essentials`
- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/src/components/showroom/vehicle-card.tsx`
- `apps/web/src/components/showroom/vehicle-identity.tsx`

**PR #7** — no conflicts
**PR #6** — no conflicts

---

## Resolution Method

For each conflicting PR:
1. Created a local branch from the PR's head commit
2. Merged current `origin/main` into the PR branch
3. Resolved conflicts keeping the PR branch's feature work (`--ours`)
4. Committed as a proper merge commit and force-pushed to the PR's branch on GitHub

## Local Branch Status

Local `main` is up to date with `origin/main`. All conflict resolution branches have been cleaned up locally.
