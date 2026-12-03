# Velocity — Pull Request Conflict Analysis

## Summary

The open pull requests overlap heavily because several branches were created from unmerged redesign branches and many independently modify the same homepage, inventory, navigation, layout, styles, and shared components. PR #11 and PR #8 are explicitly mergeable as dirty/conflicted, PR #6 also reports direct conflicts with PR #4, and PR #10 inherits additional conflict risk from PR #9 and PR #6.

## PR conflict status

| PR | Title | Status | Primary cause |
|---|---|---|---|
| #11 | Fix auth: bcrypt hashing, signed sessions, login page, and admin guards | Dirty / cannot merge cleanly | Authentication, database, middleware, admin layout, and navbar changes overlap independently redesigned branches. |
| #10 | Homepage: real car photos + background animation | Dirty / cannot merge cleanly | Large homepage and shared UI rewrite overlaps PR #9 and older redesign PRs. |
| #9 | Redesign Velocity high-end luxury v2 | Mergeability unknown or pending rebase | Based on PR #6 and assumes PR #6, #7, and #8 will be merged or rebased afterward. |
| #8 | Port PR #4 essentials into TikTok design | Dirty / cannot merge cleanly | Ports a very large number of shared UI files already changed by redesign branches. |
| #7 | Seed expanded catalog: 15 real-photo cars | Mergeability unknown | Separate seed-file change has little direct code conflict, but catalog counts and image URLs affect other PR assumptions. |
| #6 | Redesign Velocity to TikTok style | Dirty / cannot merge cleanly | Explicitly reports 7 shared-file conflicts with PR #4 and creates downstream overlap with later redesigns. |

## Pull request details

### PR #11 — Authentication fix

**Status:** Dirty; `mergeable_state` is `dirty`.

**Conflict reasons:**

- Adds 479 lines and changes 19 files.
- Adds a new `/login` page and changes `/admin` protection.
- Adds a signed-session implementation, session database migration, and `SESSION_SECRET` requirement.
- Removes sign-in/sign-up controls from the navbar.
- Modifies shared application layout and navbar files that other open redesign PRs also modify.

**Highest-risk files:**

- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/src/app/admin/layout.tsx`
- `apps/web/src/app/layout.tsx`
- `apps/web/src/lib/auth.ts`
- `apps/web/src/lib/session-token.ts`
- `apps/web/src/middleware.ts`
- `packages/db/schema.sql`
- `packages/db/migrations/0002_sessions.sql`
- `package-lock.json`
- `apps/web/package.json`

### PR #10 — Homepage real photos and gold-dust animation

**Status:** Dirty; `mergeable_state` is `dirty`.

**Conflict reasons:**

- Changes 83 files and is based on PR #9.
- Rewrites the homepage and shared components that PR #9 has already rewritten.
- Duplicates or overlaps intro, voice, inventory, card, layout, and design implementations already present in PR #8 and PR #9.
- Adds local real photographs and replaces the previous homepage/R2 image assumptions.
- Explicitly states that all 15 PR #7 R2 photo URLs return 404 and that the PR must rebase after other branches merge.

**Highest-risk files:**

- `apps/web/src/app/(public)/page.tsx`
- `apps/web/src/components/showroom/hero.tsx`
- `apps/web/src/components/showroom/featured-collection.tsx`
- `apps/web/src/components/showroom/showroom-section.tsx`
- `apps/web/src/components/showroom/cinematic-sections.tsx`
- `apps/web/src/components/intro/intro-overlay.tsx`
- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/src/components/layout/shell.tsx`
- `apps/web/src/styles/globals.css`
- `apps/web/tailwind.config.ts`

### PR #9 — High-end luxury redesign v2

**Status:** Mergeability status is unknown or pending rebase.

**Conflict reasons:**

- Based on the PR #6 branch.
- Was created while PR #6, #7, and #8 were open and unmerged.
- Rewrites 69 files, including the same homepage and inventory areas changed by PR #8 and PR #10.
- Introduces an intro with voice and music, a new noir editorial design system, and new shared components.
- Assumes the current 11-car catalog until PR #7 is merged.

**Highest-risk areas:**

- Homepage composition and hero
- Inventory grid and list
- Category and detail pages
- Navbar and shell
- Vehicle cards and identity components
- CSS and Tailwind design tokens
- Intro and audio components

### PR #8 — Port PR #4 essentials

**Status:** Dirty; `mergeable_state` is `dirty`.

**Conflict reasons:**

- Changes 76 files and ports 24 files from another redesign branch.
- Ports comparison, favourites, enquiry, test-drive, navigation, inventory, detail, footer, and category features into the TikTok redesign.
- Modifies the same shared files used by PR #6, PR #9, and PR #10.
- Its large scope means a merge can produce many small conflicts even when the functional changes are compatible.

**Highest-risk files:**

- `apps/web/src/app/(public)/inventory/page.tsx`
- `apps/web/src/app/(public)/inventory/[slug]/page.tsx`
- `apps/web/src/app/(public)/category/[slug]/page.tsx`
- `apps/web/src/app/layout.tsx`
- `apps/web/src/components/layout/navbar.tsx`
- `apps/web/src/components/layout/footer.tsx`
- `apps/web/src/components/showroom/vehicle-card.tsx`
- `apps/web/src/components/showroom/vehicle-specifications.tsx`
- `apps/web/src/styles/globals.css`
- `apps/web/tailwind.config.ts`

### PR #7 — Expanded catalog

**Status:** Mergeability status is unknown.

**Conflict reasons:**

- Adds only one seed SQL file, so direct code conflicts are less likely.
- Has content-level dependency on future UI and homepage changes.
- Introduces 15 vehicles and 26 total catalog entries.
- Changes the catalog from 11 to 26 vehicles.
- PR #9 and PR #10 contain text and count-up values that currently assume 11 vehicles.
- PR #10 reports that all R2 image URLs seeded by PR #7 currently return HTTP 404.

**Affected area:**

- `scripts/seed-velocity-expanded.sql`

### PR #6 — TikTok redesign

**Status:** Dirty; `mergeable_state` is `dirty`.

**Conflict reasons:**

- The PR explicitly reports 7 shared-file conflicts with PR #4.
- Rewrites both the homepage and shared application UI.
- Creates a redesign baseline that PR #9 and PR #10 continue rather than rebasing before those PRs merge.

**The seven explicitly reported conflict files:**

1. `apps/web/src/app/(public)/page.tsx`
2. `apps/web/src/app/(public)/inventory/page.tsx`
3. `apps/web/src/app/layout.tsx`
4. `apps/web/src/components/layout/navbar.tsx`
5. `apps/web/src/components/showroom/hero.tsx`
6. `apps/web/src/styles/globals.css`
7. `apps/web/tailwind.config.ts`

## Shared conflict themes

### 1. Homepage overlap

PR #6, #9, and #10 all change the homepage, hero, showroom section, detail section, and footer. Each branch contains a substantially different implementation of the same UI areas.

### 2. Stacked branches

The branch relationships are not based on merged code:

- PR #9 is based on PR #6.
- PR #10 is based on PR #9.
- PR #9 and PR #10 assume PR #6, #7, and #8 will be merged or rebased.

### 3. Shared component duplication

Several PRs contain duplicate or alternative implementations of:

- Inventory results
- Grid/list toggles
- Navbar voice controls
- Vehicle cards
- Vehicle specifications
- Intro overlays
- Cinematic reveal components

### 4. Global design-system changes

PR #6, #8, #9, and #10 modify global design values, including:

- Primary and secondary colors
- Gold/champagne accent colors
- Fonts
- Card borders and surfaces
- Tailwind configuration
- Shared CSS classes

### 5. Catalog assumptions

PR #7 changes the catalog size, while PR #9 and PR #10 display a 11-vehicle catalog and PR #10 changes the homepage to five newly photographed cars. These branches must agree on whether the expanded catalog is already available.

### 6. Independent authentication work

PR #11 changes authentication and navigation independently. It removes sign-in/sign-up controls and introduces admin protection, while PR #8 and the redesign branches also modify the navbar and layout.

## Recommended merge sequence

1. **Merge PR #7 first**, if the catalog seed is approved and the R2 images are uploaded successfully.
2. **Merge PR #8 second**, because it ported PR #4 functionality into the newer TikTok design structure.
3. **Merge PR #6 third**, but first rebase it onto the latest `main` and resolve the 7 conflicts it identified against PR #4.
4. **Rebase PR #9 and resolve conflicts**, since it depends on PR #6 and contains a broad redesign rewrite.
5. **Rebase PR #10 last among the redesign PRs**, then reconcile real photographs and gold-dust animation with PR #9's intro and layout.
6. **Merge PR #11 after the UI PRs**, because authentication changes the navbar and admin layout and will be easier to resolve once those areas are stable.

## Resolution guidance

- Merge or rebase one PR at a time instead of merging many large PRs together.
- Prefer a single canonical implementation of shared components.
- Preserve the PR #2 inventory toggle contrast while reconciling redesign files.
- Decide on one confirmed catalog size before merging PR #7, #9, and #10.
- Upload and verify all PR #7 R2 images before advertising them in the homepage.
- Reconcile authentication controls between PR #11 and the redesign navbars.
- Run typecheck, lint, tests, and build after every merge or rebase.
- Recheck responsive layout and reduced-motion behavior after shared component conflicts are resolved.

## Recommended conflict resolution ownership

- **Shared homepage:** PR #10's real-photo homepage should be reconciled against PR #9's noir editorial structure.
- **Shared inventory and detail UI:** Choose PR #8 or PR #9/PR #10's current canonical implementation, then apply only necessary PR #4 functionality.
- **Navbar and authentication:** Resolve PR #11 against the latest merged redesign navbar so login, logout, and admin entry points remain accessible and consistent.
- **Global CSS/Tailwind:** Adopt one design token set and update components that still use removed or conflicting classes.
- **Catalog content:** Agree on 11 versus 26 cars and ensure counts, category facts, images, prices, and specifications are consistent.
