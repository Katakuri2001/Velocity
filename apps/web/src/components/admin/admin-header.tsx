'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSession } from '@/components/auth/session-provider'
import { Bell, User, Menu } from 'lucide-react'

interface AdminHeaderProps {
  user: { email?: string; name?: string } | null | undefined
}

export function AdminHeader({ user }: AdminHeaderProps) {
  return (
    <header className="glass-panel border-b glass-border px-6 py-3.5 flex items-center justify-between z-30 sticky top-0">
      <div className="flex items-center gap-4">
        <button
          className="lg:hidden p-2 rounded-md text-white/60 hover:text-white hover:bg-white/5"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🏎️</span>
          <span className="font-display font-bold text-primaryText text-lg">VELOCITY Admin</span>
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <Link href="/" className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-md text-xs font-manrope text-secondaryText hover:text-primaryText hover:bg-white/5 transition-colors">
          View showroom
        </Link>
        <div className="flex items-center gap-2 ml-2">
          <button className="p-2 rounded-md text-secondaryText hover:text-white hover:bg-white/5 transition-colors" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-md text-white/60 hover:text-white hover:bg-white/5 transition-colors group">
            <span className="text-xs font-manrope text-secondaryText group-hover:text-primaryText">
              {user?.email?.split('@')[0] || 'Admin'}
            </span>
            <User size={16} className="text-secondaryText group-hover:text-primaryText" />
          </div>
        </div>
      </div>
    </header>
  )
}