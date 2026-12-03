'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, ChevronLeft, LogOut, Menu, X, Shield, Users, Building2, Grid, FileText, Calendar, Settings } from 'lucide-react'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    ],
  },
  {
    label: 'Inventory',
    items: [
      { href: '/admin/vehicles', label: 'All Vehicles', icon: '🚗' },
      { href: '/admin/vehicles/new', label: 'Add Vehicle', icon: '➕' },
      { href: '/admin/manufacturers', label: 'Manufacturers', icon: '🏭' },
      { href: '/admin/categories', label: 'Categories', icon: '📂' },
    ],
  },
  {
    label: 'CRM',
    items: [
      { href: '/admin/enquiries', label: 'Enquiries', icon: '✉️' },
      { href: '/admin/test-drives', label: 'Test Drives', icon: '📅' },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/content', label: 'Content', icon: '📝' },
      { href: '/admin/audit-logs', label: 'Audit Log', icon: '📋' },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  // Determine if a nav group is active (any child route matches)
  const isGroupActive = (group: { items: Array<{ href: string }> }) => {
    return group.items.some((item) => pathname === item.href || pathname.startsWith(item.href + '/'))
  }

  const isItemActive = (href: string) => {
    if (href === pathname) return true
    // For vehicles/[id] routes, match the parent vehicles route
    if (href === '/admin/vehicles' && pathname.startsWith('/admin/vehicles/')) return true
    if (href === '/admin/manufacturers' && pathname.startsWith('/admin/manufacturers/')) return true
    if (href === '/admin/categories' && pathname.startsWith('/admin/categories/')) return true
    return false
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`transition-all duration-300 ease-in-out z-30 bg-secondaryBg border-r glass-border flex-shrink-0 ${
          collapsed ? 'w-16' : 'w-72'
        }`}
      >
        {/* Mobile header toggle */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b glass-border bg-secondaryBg">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏎️</span>
            <span className="font-display font-bold text-primaryText text-lg">VELOCITY</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-md text-white/60 hover:text-white hover:bg-white/5"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>

        <div className="flex flex-col h-full">
          <div className="overflow-y-auto">
            {/* Logo / Brand (desktop only) */}
            {!collapsed && (
              <div className="p-6 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏎️</span>
                  <span className="font-display font-bold text-primaryText text-lg">VELOCITY</span>
                </div>
                <p className="text-[10px] text-secondaryText font-manrope uppercase tracking-wider mt-2">
                  Admin Console
                </p>
              </div>
            )}

            {/* Navigation groups */}
            <nav className="space-y-1 px-2">
              {navGroups.map((group, groupIdx) => {
                const groupActive = isGroupActive(group)
                return (
                  <div key={group.label} className="mb-2">
                    {/* Group header */}
                    <h3 className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-secondaryText">
                      {group.label}
                    </h3>
                    {/* Group items */}
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const active = isItemActive(item.href)
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-manrope transition-colors ${
                              active
                                ? 'bg-accent-electric-blue text-primaryBg'
                                : groupActive
                                  ? 'bg-white/5 text-primaryText'
                                  : 'text-secondaryText hover:bg-white/5 hover:text-primaryText'
                            }`}
                          >
                            <span className={`w-5 text-center ${
                              active ? 'font-bold' : ''
                            }`}>{item.icon}</span>
                            {!collapsed && <span>{item.label}</span>}
                            {collapsed && (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold text-accent-electric-blue">
                                {'>'}
                              </span>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </nav>
          </div>

          {/* User profile (desktop only) */}
          {!collapsed && (
            <div className="p-4 border-t glass-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-electric-blue/20 flex items-center justify-center text-accent-electric-blue">
                  <span className="text-xs font-bold">A</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-manrope font-medium text-primaryText">Admin User</p>
                  <p className="text-[10px] text-secondaryText">administrator</p>
                </div>
              </div>
              <div className="mt-3">
                <button
                  onClick={() => {}}
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-manrope text-secondaryText hover:bg-white/5 hover:text-primaryText transition-colors"
                >
                  <LogOut size={16} className="text-secondaryText" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}

          {/* Collapsed user profile (desktop only) */}
          {collapsed && (
            <div className="p-3 border-t glass-border">
              <button
                onClick={() => {}}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-secondaryText hover:bg-white/5 hover:text-primaryText transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Collapse toggle (desktop only) */}
        {!mobileOpen && !collapsed && (
          <div className="p-2 border-t glass-border">
            <button
              onClick={() => setCollapsed(true)}
              className="w-full flex items-center justify-center p-2 rounded-lg text-secondaryText hover:bg-white/5 hover:text-primaryText transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
        )}
        {!mobileOpen && collapsed && (
          <div className="p-2 border-t glass-border">
            <button
              onClick={() => setCollapsed(false)}
              className="w-full flex items-center justify-center p-2 rounded-lg text-accent-electric-blue hover:bg-white/5 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile sidebar panel */}
      {mobileOpen && (
        <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-secondaryBg border-r glass-border flex flex-col transform transition-transform duration-300 ease-in-out">
          <div className="flex items-center justify-between p-4 border-b glass-border">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏎️</span>
              <span className="font-display font-bold text-primaryText text-lg">VELOCITY</span>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-md text-white/60 hover:text-white hover:bg-white/5"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {navGroups.map((group) => (
              <div key={group.label} className="mb-4">
                <h3 className="px-2 py-2 text-[10px] font-bold uppercase tracking-wider text-secondaryText">
                  {group.label}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active = isItemActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-manrope transition-colors ${
                          active
                            ? 'bg-accent-electric-blue text-primaryBg'
                            : group.items.some((i) => isItemActive(i.href))
                              ? 'bg-white/5 text-primaryText'
                              : 'text-secondaryText hover:bg-white/5 hover:text-primaryText'
                        }`}
                      >
                        <span className={`w-5 text-center ${active ? 'font-bold' : ''}`}>{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t glass-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent-electric-blue/20 flex items-center justify-center text-accent-electric-blue">
                <span className="text-xs font-bold">A</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-manrope font-medium text-primaryText">Admin User</p>
                <p className="text-[10px] text-secondaryText">administrator</p>
              </div>
            </div>
            <button
              onClick={() => {}}
              className="mt-3 flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-manrope text-secondaryText hover:bg-white/5 hover:text-primaryText transition-colors"
            >
              <LogOut size={16} className="text-secondaryText" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>
      )}
    </>
  )
}