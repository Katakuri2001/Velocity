import React from 'react'
import { AdminLayout as AdminShell } from '@/components/admin/admin-layout'
import { SessionProvider } from '@/components/auth/session-provider'

export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminShell>{children}</AdminShell>
    </SessionProvider>
  )
}
