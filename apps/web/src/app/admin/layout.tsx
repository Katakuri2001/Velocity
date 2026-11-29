import React from 'react'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { AdminLayout as AdminShell } from '@/components/admin/admin-layout'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireRole('admin')
  } catch {
    redirect('/login')
  }

  return <AdminShell>{children}</AdminShell>
}
