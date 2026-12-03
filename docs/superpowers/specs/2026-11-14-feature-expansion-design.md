# Velocity — Feature Expansion Design Specification

**Date:** 2026-11-14  
**Status:** Draft (pending user review)  
**Path:** `docs/superpowers/specs/2026-11-14-feature-expansion-design.md`  
**Sub-project:** 2 of 4 (Automotive Image System improvements)

---

## 1. Project Overview

**Purpose:** Complete the user-facing and admin features for the Velocity showroom. The core showroom (homepage, inventory, vehicle detail, compare, favorites) exists but needs admin dashboard completion, user authentication, and full user feature parity (favorites, compare, enquiries, test-drive booking).

**Scope:** Admin dashboard completion, authentication (session-based), user features (favorites, compare, enquiries, test-drive), admin CRUD for vehicles/manufacturers/enquiries/test-drives/content.

**Out of scope:** Image system (complete), design system (complete), Cloudflare production hardening (sub-project 1).

---

## 2. Architecture

```
User (browser)
    │
    ├── Public routes: /, /inventory, /inventory/[slug], /category/[slug], /compare, /favorites, /contact
    │   └── Session-based auth (login/signup/logout)
    │
    Admin routes (protected): /admin, /admin/vehicles, /admin/manufacturers, /admin/categories, /admin/enquiries, /admin/test-drives, /admin/content, /admin/audit-logs
    │   └── Session-based RBAC (admin/staff/customer)
    │
    API routes: /api/vehicles, /api/enquiries, /api/test-drives, /api/auth/login, /api/auth/logout, /api/auth/session
```

---

## 3. Components & Changes

### 3.1 Authentication
- Session-based auth with JWT cookies (existing `src/lib/auth.ts`, `src/lib/middleware.ts`)
- Login/Signup pages
- Session provider (`src/components/auth/session-provider.tsx`)
- RBAC middleware for admin routes

### 3.2 Admin Dashboard Completion
- Admin layout with sidebar navigation
- Vehicle CRUD (create, read, update, delete) — existing forms need image integration
- Manufacturer CRUD
- Category CRUD
- Enquiry management (view, status update, notes)
- Test-drive management (confirm, reschedule, reject)
- Content management (homepage sections)
- Audit log (read-only activity history)

### 3.3 User Features
- Favorites (localStorage for guests, DB for authenticated)
- Comparison tray (up to 4 vehicles, localStorage persisted)
- Enquiry form (contact dealer about vehicle)
- Test-drive booking form (schedule a viewing)

### 3.4 Admin Image Integration
- Vehicle form includes `ImageSearchPanel` (already implemented in Task 17)
- Admin can search, preview, and assign provider images to vehicles
- Hero image selection per vehicle

---

## 4. Design System / Visual

Uses existing Velocity design system:
- Glass-morphism UI (`GlassPanel`, `Button`, `Card`, `Skeleton`)
- Dark theme (`#08090B` primary bg, `#D6FF00` accent)
- Barlow Condensed display font
- Framer Motion animations

No new design tokens required.

---

## 5. Testing

| Test | Description |
|------|-------------|
| Auth | Login/logout/session persistence |
| Admin CRUD | Create/read/update/delete vehicles, manufacturers, categories |
| Favorites | Add/remove/toggle (guest + authenticated) |
| Comparison | Add up to 4, remove, persist |
| Enquiry form | Submit, validation, success/error states |
| Test-drive booking | Form submit, date/time selection |
| Image search | Search vehicles, select image, assign to vehicle |

---

## 6. Cloudflare Infrastructure

- D1: deferred (in-memory adapter in dev, D1 binding in production)
- R2: vehicle image storage (via image system)
- Auth: session-based (deferred to Cloudflare Auth per existing strategy)

---

## 7. Testing Checklist

- [ ] Login/logout works on public routes
- [ ] Admin dashboard accessible only to authenticated admin/staff
- [ ] Vehicle CRUD operations work end-to-end
- [ ] Enquiry form submits and stores in D1
- [ ] Test-drive booking submits and stores in D1
- [ ] Favorites persist for authenticated users
- [ ] Comparison tray holds up to 4 vehicles
- [ ] Admin image search selects and assigns images

---

## 8. Self-Review

| Check | Result |
|-------|--------|
| Placeholder scan | No TBD/TODO — all sections filled |
| Internal consistency | Auth → admin CRUD → user features flow is coherent |
| Scope check | Focused on feature completion only |
| Ambiguity check | All features and pages specified |

---

## 9. Success Criteria

1. Admin can manage vehicles, manufacturers, categories, enquiries, test-drives, content
2. Users can login/signup, favorite vehicles, compare up to 4, submit enquiries, book test drives
3. Image search panel integrates with vehicle form
4. All features tested end-to-end

---

**This design document is ready for your review.** Please review it and let me know if you want changes before I proceed to the implementation plan.
