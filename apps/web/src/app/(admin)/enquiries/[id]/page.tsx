'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/ui/glass-panel'
import type { Enquiry } from '@/types/database'

export const dynamic = 'force-dynamic'

const STATUSES = ['new', 'contacted', 'in_progress', 'resolved', 'closed', 'lost']

export default function AdminEnquiryDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null)
  const [status, setStatus] = useState<string>('new')
  const [saving, setSaving] = useState(false)
  const mountedRef = React.useRef(true)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch(`/api/admin/enquiries/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          if (mounted) {
            setEnquiry(data.enquiry || null)
            setStatus(data.enquiry?.status || 'new')
            setLoading(false)
          }
        }
      } catch {
        if (mounted) {
          setError('Failed to load enquiry')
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
      const res = await fetch(`/api/admin/enquiries/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        if (mountedRef.current) setEnquiry((prev) => (prev ? { ...prev, status } : prev))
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

  if (!enquiry) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-xl p-12 border glass-border text-center">
          <p className="text-secondaryText font-manrope">Enquiry not found.</p>
          <Button variant="outline" size="sm" className="mt-4">
            <Link href="/admin/enquiries">Back to enquiries</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center gap-2 mb-8">
        <Button variant="outline" size="sm" className="text-xs" onClick={() => {}}>
          <Link href="/admin/enquiries" className="flex items-center justify-center w-full h-full">
            Back to enquiries
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold text-primaryText">Enquiry</h1>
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
            <p className="text-sm font-manrope text-primaryText">{enquiry.name}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Email</p>
            <p className="text-sm font-manrope text-primaryText">{enquiry.email}</p>
          </div>
          <div>
            <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Phone</p>
            <p className="text-sm font-manrope text-primaryText">{enquiry.phone || '—'}</p>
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
        </div>
        <div className="mt-6">
          <p className="text-xs font-manrope text-secondaryText uppercase mb-1">Message</p>
          <p className="text-sm font-manrope text-primaryText whitespace-pre-wrap">{enquiry.message}</p>
        </div>
      </GlassPanel>
    </div>
  )
}
