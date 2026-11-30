'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/ui/glass-panel'
import type { TestDriveRequest } from '@/types/database'

export const dynamic = 'force-dynamic'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'declined']

export default function AdminTestDriveDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [testDrive, setTestDrive] = useState<TestDriveRequest | null>(null)
  const [status, setStatus] = useState<string>('pending')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch(`/api/admin/test-drives/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          if (mounted) {
            setTestDrive(data.test_drive_request || null)
            setStatus(data.test_drive_request?.status || 'pending')
            setLoading(false)
          }
        }
      } catch {
        if (mounted) {
          setError('Failed to load test drive')
          setLoading(false)
        }
      }
    }
    load()
    return () => { mounted = false }
  }, [params.id])

  const handleUpdateStatus = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/test-drives/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        // Refetch to keep other fields fresh
        const refetch = await fetch(`/api/admin/test-drives/${params.id}`)
        if (refetch.ok) {
          const data = await refetch.json()
          if (refetch.ok) setTestDrive(data.test_drive_request || null)
        }
      }
    } catch {
      // ignore
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-xl p-12 border glass-border text-center">
          <div className="animate-pulse h-4 w-1/3 mx-auto bg-white/5 rounded" />
        </div>
      </div>
    )
  }

  if (!testDrive) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-xl p-12 border glass-border text-center">
          <p className="text-secondaryText font-manrope">Test drive not found.</p>
          <Button variant="outline" size="sm" className="mt-4">
            <Link href="/admin/test-drives">Back to test drives</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center gap-2 mb-8">
        <Button variant="outline" size="sm" className="text-xs" onClick={() => {}}>
          <Link href="/admin/test-drives" className="flex items-center justify-center w-full h-full">
            Back to test drives
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold text-primaryText">Test Drive</h1>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-manrope mb-6">
          {error}
        </div>
      )}

      <GlassPanel className="rounded-xl p-8 border glass-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Name</p>
            <p className="text-sm font-manrope text-primaryText">{testDrive.name}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Email</p>
            <p className="text-sm font-manrope text-primaryText">{testDrive.email}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Phone</p>
            <p className="text-sm font-manrope text-primaryText">{testDrive.phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Status</p>
            <div className="flex items-center gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <Button size="sm" onClick={handleUpdateStatus} disabled={saving}>
                Save
              </Button>
            </div>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Preferred date</p>
            <p className="text-sm font-manrope text-primaryText">{testDrive.preferred_date}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Preferred time</p>
            <p className="text-sm font-manrope text-primaryText">{testDrive.preferred_time}</p>
          </div>
        </div>
      </GlassPanel>
    </div>
  )
}
