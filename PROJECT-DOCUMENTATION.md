# Velocity — Project Documentation

> Premium multi-brand automotive showroom. All branches merged into `main`; all PR conflicts resolved.

---

## 1. Project Overview

**Velocity** is a Next.js 14 (App Router) premium automotive showroom built for Cloudflare Pages. It features a noir editorial design system with deep black surfaces, warm ivory editorial breaks, and champagne gold foil accents.

- **Repository:** https://github.com/Katakuri2001/Velocity
- **Framework:** Next.js 14.2.5 (App Router)
- **Runtime:** Node.js / Cloudflare Pages (via `@cloudflare/next-on-pages`)
- **Database:** Cloudflare D1 (production), in-memory adapter (local dev)
- **Object Storage:** Cloudflare R2 (vehicle images)
- **Styling:** Tailwind CSS 3.4
- **Animation:** Framer Motion 11.2
- **Testing:** Vitest 1.6 + Testing Library
- **Language:** TypeScript 5.5

---

## 2. Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 14.2.5 | App Router, SSR, API routes |
| Runtime | Cloudflare Pages | Edge deployment via `@cloudflare/next-on-pages` |
| Styling | Tailwind CSS 3.4 | Utility-first CSS with custom design tokens |
| Animation | Framer Motion 11.2 | Cinematic reveals, staggered entrances |
| Icons | Lucide React 0.390 | SVG icon set |
| Auth | bcryptjs 2.4.3 + Web Crypto | Password hashing, signed session tokens |
| Database | Cloudflare D1 | Production data store |
| Object Storage | Cloudflare R2 | Vehicle image assets |
| Testing | Vitest 1.6 | Unit and integration tests |
| Type Check | TypeScript 5.5 | Static type safety |
| Lint | ESLint + eslint-config-next | Code quality |

---

## 3. Project Structure

```
velocity/
├── apps/web/                     # Next.js frontend (main application)
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages & API routes
│   │   │   ├── layout.tsx        # Root layout
│   │   │   ├── page.tsx          # Public homepage (not used; see (public))
│   │   │   ├── middleware.ts     # Auth middleware for /admin routes
│   │   │   ├── (public)/         # Public-facing routes
│   │   │   │   ├── page.tsx      # Homepage (Hero + Showroom + Featured + etc.)
│   │   │   │   ├── layout.tsx    # Public layout shell
│   │   │   │   ├── loading.tsx   # Loading UI
│   │   │   │   ├── error.tsx     # Error boundary UI
│   │   │   │   ├── not-found.tsx # 404 page
│   │   │   │   ├── login/        # Login page + form
│   │   │   │   ├── inventory/    # Vehicle inventory (list + detail)
│   │   │   │   ├── category/     # Category pages
│   │   │   │   ├── compare/      # Vehicle comparison
│   │   │   │   └── favorites/    # Favorites management
│   │   │   ├── (admin)/          # Admin routes (protected by middleware)
│   │   │   │   ├── layout.tsx    # Admin layout
│   │   │   │   ├── dashboard/    # Admin dashboard
│   │   │   │   ├── vehicles/     # Vehicle CRUD
│   │   │   │   ├── manufacturers/# Manufacturer CRUD
│   │   │   │   ├── categories/   # Category CRUD
│   │   │   │   ├── enquiries/    # Enquiry management
│   │   │   │   ├── test-drives/  # Test drive management
│   │   │   │   ├── content/      # Content management
│   │   │   │   └── audit-logs/   # Audit trail
│   │   │   └── api/              # API routes (REST)
│   │   │       ├── vehicles/     # Public vehicle API
│   │   │       ├── categories/   # Public category API
│   │   │       ├── manufacturers/# Public manufacturer API
│   │   │       ├── enquiries/    # Enquiry submission
│   │   │       ├── test-drives/  # Test drive submission
│   │   │       ├── images/search/# R2 image search
│   │   │       ├── auth/         # Login, session, logout
│   │   │       ├── web-vitals/   # Web vitals reporting
│   │   │       └── health/       # Health check
│   │   │       └── admin/        # Admin API routes (protected)
│   │   ├── components/           # React components
│   │   │   ├── showroom/         # Showroom-specific (Hero, VehicleCard, etc.)
│   │   │   ├── layout/           # Navbar, Footer, Shell, VoiceToggle
│   │   │   ├── ui/               # Base UI (Button, Card, GlassPanel, etc.)
│   │   │   ├── inventory/        # Inventory collection, filters, sort
│   │   │   ├── admin/            # Admin forms and panels
│   │   │   ├── comparison/       # Vehicle comparison tray/table
│   │   │   ├── favorites/        # Favorites provider + button
│   │   │   ├── intro/            # Intro overlay
│   │   │   └── test-drive/       # Test drive form
│   │   ├── lib/                  # Core libraries
│   │   │   ├── auth.ts           # bcrypt auth (hash, signIn, getSession)
│   │   │   ├── session-token.ts  # Web Crypto signed session tokens
│   │   │   ├── db.ts             # Database adapter (D1 + in-memory)
│   │   │   ├── db.d1.ts          # Cloudflare D1 adapter
│   │   │   ├── voice.ts          # Welcome voice audio control
│   │   │   ├── intro-music.ts    # Intro background music (12s cue)
│   │   │   ├── seo.ts            # SEO metadata helpers
│   │   │   ├── design-tokens.ts  # Design token constants
│   │   │   ├── db.ts, vehicles.ts, favorites.ts, comparison.ts
│   │   │   ├── manufacturer.ts, r2.ts, presentation.ts, web-vitals.ts
│   │   │   ├── migrate.ts, seed.ts (demo data seeding)
│   │   │   └── *.test.ts         # Test files
│   │   ├── types/                # TypeScript type definitions
│   │   ├── styles/               # CSS (globals.css)
│   │   ├── services/             # Service layer
│   │   └── test/                 # Test setup
│   ├── public/                   # Static assets
│   │   ├── images/               # Vehicle, category, hero images
│   │   ├── backgrounds/          # Background images
│   │   └── audio/                # Welcome voice + intro music
│   ├── next.config.js            # Next.js configuration
│   ├── tailwind.config.ts        # Tailwind design tokens
│   ├── vitest.config.ts          # Vitest configuration
│   ├── package.json              # Dependencies & scripts
│   └── DESIGN.md                 # Design system specification
├── packages/db/                  # Database package
│   ├── schema.sql                # D1 schema definition
│   └── migrations/               # SQL migrations (0001–0003)
├── scripts/                      # Utility scripts
│   ├── seed-velocity.sql         # Initial catalog seed (11 vehicles)
│   ├── seed-velocity-expanded.sql# Expanded catalog seed (26 vehicles, PR #7)
│   ├── seed-roles.sql            # Roles seed (admin/staff/customer)
│   ├── seed-velocity.ts          # TypeScript seed script
│   ├── seed-report.json          # Seed report
│   ├── r2-urls.txt               # R2 image URLs
│   └── cloudflare-ids.txt        # Cloudflare resource IDs
├── wrangler.toml                 # Cloudflare Pages + D1 + R2 config
├── package.json                  # Root workspace config
├── tailwind.config.ts            # Root Tailwind config
├── next.config.js                # Root Next.js config
├── wrangler.toml                 # Cloudflare configuration
├── PR-CONFLICT-REPORT.md         # PR conflict resolution report
├── CONFLICT_ANALYSIS.md          # Conflict analysis document
├── PROJECT-DETAILS.md            # Project details
├── AUTOMOTIVE_IMAGE_SYSTEM.md    # Image system documentation
├── plan-apply-figma-design.md    # Figma design application plan
├── .env.example                  # Environment variables template
├── README.md                     # Project README
└── Bootstrap Imported Project/   # Imported project archive
```

---

## 4. Key Features

### 4.1 Public Showroom
- **Hero section:** Full-bleed real photograph (Ferrari 812 Superfast) with thin gold light strips and italic Playfair Display headline ("The art of arrival.")
- **Cinematic reveals:** Framer Motion staggered entrances (opacity 0→1, y 16→0, 0.8s ease-out, 0.08s stagger)
- **Gold dust background:** Subtle animated particle effect behind hero
- **Vehicle cards:** Dark surface (`#141414`), 1px hairline border (`#262626`), hover scale + gold border transition
- **Featured collection:** Curated vehicle grid
- **Detail sections:** Ivory editorial breaks with serif statements
- **Numbered cards:** Verified facts (11 vehicles, 4 categories, 1 showroom)
- **Footer closer:** Oversized muted-gold wordmark

### 4.2 Vehicle Inventory
- List view and grid view (toggleable)
- Category filtering
- Sort controls (price, name, date)
- Vehicle detail pages with specifications, gallery, and enquiry panel
- "Price on enquiry" for unset prices; "To be confirmed" for NULL specs

### 4.3 Comparison & Favorites
- Vehicle comparison tray with comparison table
- Favorites provider with local persistence
- Favorite button on vehicle cards

### 4.4 Authentication (PR #11)
- **bcrypt password hashing** (cost factor 10)
- **Signed session tokens** using Web Crypto HMAC-SHA256
- **Session storage** in D1 `sessions` table (hashed token, expiry, user ID)
- **7-day session TTL**
- **HttpOnly, Secure (production), SameSite=Lax** cookie
- **Rate limiting** on login attempts (10 per 15 min per email)
- **Role-based access control** (admin, staff, customer)
- **Middleware protection** for `/admin/*` routes
- **Admin guards** on `/admin` pages (server-side `requireRole('admin')`)
- **Login page** at `/login` with dark theme

### 4.5 Admin Console (PR #4, #6, #8)
- Dashboard with overview stats
- Vehicle CRUD (create, read, update, delete)
- Manufacturer management
- Category management
- Enquiry management
- Test drive management
- Content management
- Audit logs
- Image upload (R2)

### 4.6 Intro Experience (PR #5, #6)
- Welcome voice audio (plays once, non-looping)
- Intro background music (12s cinematic piano, fade in/out)
- Voice toggle (mute/unmute) in navbar
- Intro overlay with skip option
- SessionStorage-based intro seen flag

### 4.7 Design System (`DESIGN.md`)
- **Background:** `#050505` (primary), `#0a0a0a` (well), `#141414` (card)
- **Text:** Ivory `#f5f0e8`, secondary `#a6a39c`
- **Foil:** `#c9a86a` — 1px rules, small-caps labels, one CTA outline
- **Display type:** Playfair Display italic for headlines
- **Body type:** Inter / system sans, 16px+
- **Motion:** Reveals at 0.8s ease-out, reduced motion support

---

## 5. Authentication System

### 5.1 Architecture

```
Client (browser)
    │
    ├─ POST /api/auth/login  (email + password)
    │   ├─ bcrypt.compare(password, storedHash)
    │   ├─ signSession({ uid, role, exp, nonce })  → Web Crypto HMAC-SHA256
    │   ├─ hashSessionToken(token)                 → SHA-256 digest
    │   ├─ INSERT INTO sessions (token_hash, user_id, expires_at)
    │   └─ Set-Cookie: velocity_session=<token>
    │
    └─ Cookie sent on every request
        │
        ├─ Middleware: verifySessionToken(token) → role check → /admin access
        └─ getSession(): verify token → lookup session → lookup user → lookup role
```

### 5.2 Key Files

| File | Purpose |
|------|---------|
| `apps/web/src/lib/auth.ts` | bcrypt hash/compare, signIn, getSession, signOut, requireAuth, requireRole |
| `apps/web/src/lib/session-token.ts` | Web Crypto HMAC-SHA256 sign/verify, nonce generation |
| `apps/web/src/middleware.ts` | Next.js middleware protecting `/admin/*` routes |
| `apps/web/src/app/api/auth/login/route.ts` | Login API endpoint |
| `apps/web/src/app/api/auth/session/route.ts` | Session validation endpoint |
| `apps/web/src/app/api/auth/logout/route.ts` | Logout endpoint |
| `apps/web/src/app/(public)/login/page.tsx` | Login page UI |
| `scripts/seed-roles.sql` | Roles seed (admin/staff/customer, no users) |

### 5.3 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SESSION_SECRET` | Yes | HMAC signing key for session tokens |
| `DB` | No (D1 binding) | Cloudflare D1 database binding |
| `IMAGES` | No (R2 binding) | Cloudflare R2 bucket binding |
| `NODE_ENV` | No | `development` or `production` |

---

## 6. Database Layer

### 6.1 Dual Adapter Pattern

The `db` module supports two backends behind a single interface:

1. **Cloudflare D1** (production): When `process.env.DB` binding is available
2. **In-memory** (local dev): Falls back when no D1 binding

This allows local development without Cloudflare infrastructure while using the same SQL interface.

### 6.2 Schema (`packages/db/schema.sql`)

Tables: `roles`, `users`, `sessions`, `vehicles`, `manufacturers`, `categories`, `enquiries`, `test_drives`, `content`, `audit_logs`

### 6.3 Migrations

| Migration | Description |
|-----------|-------------|
| `0001_initial.sql` | Core tables (roles, users, vehicles, etc.) |
| `0002_sessions.sql` | Sessions table for auth (PR #11) |
| `0002_vin_and_image_providers.sql` | VIN and image provider columns |
| `0003_migration_status.sql` | Migration tracking |

### 6.4 Seed Data

| Script | Description |
|--------|-------------|
| `scripts/seed-roles.sql` | 3 roles: admin, staff, customer (no users/passwords) |
| `scripts/seed-velocity.sql` | 11 vehicles with Meter studio images on R2 |
| `scripts/seed-velocity-expanded.sql` | 26 vehicles (PR #7, not merged) |
| `scripts/seed-velocity.ts` | TypeScript seed runner |

---

## 7. Configuration Files

### 7.1 `wrangler.toml` (Cloudflare)

```toml
name = "velocity"
compatibility_date = "2026-11-09"
account_id = "ff22774a243abe09f315f2806a5f58db"

[[d1_databases]]
binding = "DB"
database_name = "velocity"
database_id = "571e27e9-9d6a-4fc7-8f89-444f3748f786"

[[r2_buckets]]
binding = "IMAGES"
bucket_name = "velocity-images"

[deploy]
manifest = "apps/web/.next"

[observability]
enabled = true
```

### 7.2 `apps/web/tailwind.config.ts`

Custom design tokens:
- **Colors:** primaryBg `#050505`, card `#141414`, foil `#c9a86a`, ivory `#F5F0E8`, hairline `#262626`
- **Fonts:** Inter (sans), Manrope, Space Grotesk (mono), Playfair Display (serif)
- **Animations:** fade-in (0.6s), fade-in-up (0.8s), scale-in (0.5s), float (6s)
- **Shadows:** pavilion (`0 24px 70px rgba(0,0,0,0.55)`)

### 7.3 `apps/web/next.config.js`

Bundle analyzer support, image remote patterns for R2 domains.

---

## 8. API Routes

### Public API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/vehicles` | GET | List vehicles (with filters) |
| `/api/vehicles/[slug]` | GET | Single vehicle detail |
| `/api/categories` | GET | List categories |
| `/api/manufacturers` | GET | List manufacturers |
| `/api/enquiries` | POST | Submit vehicle enquiry |
| `/api/test-drives` | POST | Submit test drive request |
| `/api/images/search` | GET | Search R2 images |
| `/api/auth/login` | POST | Authenticate user |
| `/api/auth/session` | GET | Validate session |
| `/api/auth/logout` | POST | Logout |
| `/api/web-vitals` | POST | Report web vitals |
| `/api/health` | GET | Health check |

### Admin API (protected)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/vehicles` | GET/POST | List/create vehicles |
| `/api/admin/vehicles/[id]` | GET/PUT/DELETE | Vehicle CRUD |
| `/api/admin/manufacturers` | GET/POST | Manufacturer CRUD |
| `/api/admin/categories` | GET/POST | Category CRUD |
| `/api/admin/enquiries` | GET | List enquiries |
| `/api/admin/test-drives` | GET | List test drives |
| `/api/admin/content` | GET/POST | Content management |
| `/api/admin/audit-logs` | GET | Audit trail |
| `/api/admin/upload` | POST | Image upload to R2 |

---

## 9. Components Reference

### Showroom Components

| Component | File | Description |
|-----------|------|-------------|
| Hero | `showroom/hero.tsx` | Full-bleed hero with real photo + gold strips |
| ShowroomSection | `showroom/showroom-section.tsx` | Showroom content section |
| FeaturedCollection | `showroom/featured-collection.tsx` | Featured vehicle grid |
| VehicleCard | `showroom/vehicle-card.tsx` | Vehicle display card |
| VehicleIdentity | `showroom/vehicle-identity.tsx` | Vehicle name + price |
| VehicleSpecifications | `showroom/vehicle-specifications.tsx` | Specs table |
| VehicleGallery | `showroom/vehicle-gallery.tsx` | Image gallery |
| VehicleFeatures | `showroom/vehicle-features.tsx` | Feature list |
| VehicleEnquiryPanel | `showroom/vehicle-enquiry-panel.tsx` | Enquiry form |
| CinematicReveal | `showroom/cinematic-reveal.tsx` | Staggered reveal animation |
| CinematicSections | `showroom/cinematic-sections.tsx` | Detail, Ivory, NumberedCards, FooterCloser |
| CinematicShowroom | `showroom/cinematic-showroom.tsx` | Full cinematic showroom |
| GoldDustBackground | `showroom/gold-dust-background.tsx` | Particle background |
| HeroBackground | `showroom/hero-background.tsx` | Hero background layer |

### Layout Components

| Component | File | Description |
|-----------|------|-------------|
| Navbar | `layout/navbar.tsx` | Sticky header with nav + voice toggle + enquire |
| Footer | `layout/footer.tsx` | Site footer |
| Shell | `layout/shell.tsx` | Page shell wrapper |
| VoiceToggle | `layout/voice-toggle.tsx` | Speaker mute/unmute button |

### UI Components

| Component | File | Description |
|-----------|------|-------------|
| Button | `ui/button.tsx` | Base button component |
| Card | `ui/card.tsx` | Base card component |
| GlassPanel | `ui/glass-panel.tsx` | Backdrop-blur panel |
| Skeleton | `ui/skeleton.tsx` | Loading skeleton |
| Dialog | `ui/dialog.tsx` | Modal dialog |

---

## 10. Deployment

### Cloudflare Pages

1. Connect repository to Cloudflare Pages
2. Configure build command: `npm run build` (workspace: apps/web)
3. Set output directory: `apps/web/.next`
4. Add D1 database binding (`DB`) and R2 bucket binding (`IMAGES`)
5. Set environment variable `SESSION_SECRET`
6. Deploy on push to `main`

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Type check
npm run typecheck

# Lint
npm run lint

# Run tests
npm run test

# Build for production
npm run build
```

### Database Setup

```bash
# Create D1 database
npx wrangler d1 create velocity

# Apply migrations
npx wrangler d1 execute velocity --remote --file=packages/db/schema.sql
npx wrangler d1 execute velocity --remote --file=packages/db/migrations/0002_sessions.sql

# Seed roles
npx wrangler d1 execute velocity --remote --file=scripts/seed-roles.sql

# Seed vehicles
npx wrangler d1 execute velocity --remote --file=scripts/seed-velocity.sql
```

### Creating Admin User

The owner creates the first admin manually (no passwords in code):

```bash
# Generate bcrypt hash
node -e "console.log(require('bcryptjs').hashSync('<password>', 10))"

# Insert admin user via D1
npx wrangler d1 execute velocity --remote \
  --command "INSERT INTO users (id, email, password_hash, role_id, is_active) VALUES \
  (lower(hex(randomblob(16))), '<email>', '<bcrypt_hash>', \
  (SELECT id FROM roles WHERE name='admin'), 1);"
```

---

## 11. PR History & Conflict Resolution

All 11 branches were merged into `main`. PR conflicts were resolved across multiple rounds:

### Merged PRs
- #1 Seed catalog (11 vehicles)
- #2 Fix VIEW toggle contrast
- #3 Fix responsive design + sort contrast
- #4 High-end premium redesign
- #5 TikTok-style hero + AI voice intro
- #6 TikTok style redesign
- #7 Seed expanded catalog (26 vehicles)
- #8 Port PR #4 essentials into TikTok design
- #9 High-end luxury v2 redesign
- #10 Homepage real photos + background animation
- #11 Fix auth: bcrypt, sessions, login, admin guards

### Conflict Resolution Pattern

For each conflicting PR:
1. Created local branch from PR head
2. Merged `origin/main` into the PR branch
3. Resolved conflicts keeping PR branch feature work (`--ours`)
4. Committed as proper merge commit
5. Force-pushed to PR branch on GitHub

See `PR-CONFLICT-REPORT.md` for full conflict details per PR.

---

## 12. Environment Variables (`.env.example`)

```bash
SESSION_SECRET=<random-string-for-hmac-signing>
# D1 and R2 are configured via wrangler.toml bindings, not env vars
```

---

## 13. Testing

```bash
# Run all tests
npm run test

# Tests are co-located with source (*.test.ts):
# - apps/web/src/lib/auth.test.ts
# - apps/web/src/lib/auth.security.test.ts
# - apps/web/src/lib/comparison.test.ts
# - apps/web/src/lib/favorites.test.ts
# - apps/web/src/lib/migrations.test.ts
# - apps/web/src/lib/seo.test.ts
# - apps/web/src/lib/vehicles.test.ts
# - apps/web/src/lib/web-vitals.test.ts
# - apps/web/src/app/api/vehicles/route.test.ts
# - apps/web/src/app/api/images/search/route.test.ts
# - apps/web/src/components/admin/image-search-panel.test.tsx
```

---

## 14. Scripts

| Script | Description |
|--------|-------------|
| `scripts/seed-roles.sql` | Insert admin/staff/customer roles |
| `scripts/seed-velocity.sql` | Seed 11 vehicles (R2 images) |
| `scripts/seed-velocity-expanded.sql` | Seed 26 vehicles (PR #7) |
| `scripts/seed-velocity.ts` | TypeScript seed runner |
| `scripts/cloudflare-ids.txt` | Cloudflare resource IDs |
| `scripts/r2-urls.txt` | R2 image URLs |
| `scripts/seed-report.json` | Seed execution report |

---

## 15. Design Principles

1. **No borrowed imagery** — real car photography only
2. **No gradients, no violet, no pink** — noir editorial palette
3. **Foil as accent only** — champagne gold `#c9a86a` for 1px rules and small labels
4. **Verified numbers only** — count-ups show real data (11 vehicles, 4 categories)
5. **No looping animation** — intro plays once ≤2.2s, skip always visible
6. **Accessibility** — focus rings, ARIA labels, skip links, reduced motion support
7. **Security** — bcrypt hashing, signed session tokens, role-based admin access

---

## 16. Related Documents

| File | Description |
|------|-------------|
| `apps/web/DESIGN.md` | Design system specification |
| `PROJECT-DETAILS.md` | Project details and context |
| `AUTOMOTIVE_IMAGE_SYSTEM.md` | Image system documentation |
| `PR-CONFLICT-REPORT.md` | PR conflict resolution report |
| `CONFLICT_ANALYSIS.md` | Conflict analysis |
| `docs/IMPLEMENTATION_PROGRESS.md` | Implementation progress |
| `docs/ROADMAP.md` | Project roadmap |
| `docs/audits/` | Security, performance, initial audits |
| `plan-apply-figma-design.md` | Figma design application plan |
