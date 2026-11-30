'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { GlassPanel } from '@/components/ui/glass-panel'
import { Button } from '@/components/ui/button'
import type { AdminVehicle, AdminEnquiry, AdminTestDrive, AdminAuditLog } from '@/lib/admin-types'

export const dynamic = 'force-dynamic'

type StatCard = {
  title: string
  value: string | number
  subtitle: string
  icon: string
}

const statCards: StatCard[] = [
  {
    title: 'Total vehicles',
    value: '—',
    subtitle: 'Across all manufacturers',
    icon: '🚗',
  },
  {
    title: 'Available',
    value: '—',
    subtitle: 'Ready for sale',
    icon: '✅',
  },
  {
    title: 'Manufacturers',
    value: '—',
    subtitle: 'Active brands',
    icon: '🏭',
  },
  {
    title: 'Categories',
    value: '—',
    subtitle: 'Vehicle categories',
    icon: '📂',
  },
  {
    title: 'New enquiries',
    value: '—',
    subtitle: 'Customer messages',
    icon: '✉️',
  },
  {
    title: 'Pending test drives',
    value: '—',
    subtitle: 'Awaiting confirmation',
    icon: '📅',
  },
  {
    title: 'Recently added',
    value: '—',
    subtitle: 'Last 7 days',
    icon: '🆕',
  },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<StatCard[]>(statCards)
  const [activity, setActivity] = useState<AdminAuditLog[]>([])
  const [recentVehicles, setRecentVehicles] = useState<AdminVehicle[]>([])
  const [recentEnquiries, setRecentEnquiries] = useState<AdminEnquiry[]>([])
  const [pendingTestDrives, setPendingTestDrives] = useState<AdminTestDrive[]>([])
  const [availabilityBreakdown, setAvailabilityBreakdown] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const [vehRes, manuRes, catRes, enquiryRes, tdrRes, auditRes] =
          await Promise.all([
            fetch('/api/vehicles?limit=1000'),
            fetch('/api/manufacturers'),
            fetch('/api/categories'),
            fetch('/api/admin/enquiries'),
            fetch('/api/admin/test-drives'),
            fetch('/api/admin/audit-logs?limit=10'),
          ])

        if (mounted) {
          const vehData = await vehRes.json()
          const manuData = await manuRes.json()
          const catData = await catRes.json()
          const enquiryData = await enquiryRes.json()
          const tdrData = await tdrRes.json()
          const auditData = await auditRes.json()

          const vehicles = (vehData.vehicles || []) as AdminVehicle[]
          const now = new Date()
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          const recentlyAdded = vehicles.filter((v) => {
            const created = new Date(v.created_at)
            return !isNaN(created.getTime()) && created >= sevenDaysAgo
          }).length

          // Availability breakdown
          const breakdown: Record<string, number> = {}
          vehicles.forEach((v) => {
            const status = v.availability || 'unknown'
            breakdown[status] = (breakdown[status] || 0) + 1
          })

          // Sort vehicles by created_at descending, take 5 most recent
          const sortedVehicles = [...vehicles].sort(
            (a, b) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
          )
          const recent5 = sortedVehicles.slice(0, 5)

          // Sort enquiries by created_at descending, take 5 most recent
          const enquiries = (enquiryData.enquiries || []) as AdminEnquiry[]
          const sortedEnquiries = [...enquiries].sort(
            (a, b) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
          )
          const recentEnq5 = sortedEnquiries.slice(0, 5)

          // Pending test drives
          const testDrives = (tdrData.test_drive_requests || []) as AdminTestDrive[]
          const pending5 = testDrives
            .filter((t) => t.status === 'pending')
            .sort(
              (a, b) =>
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
            )
            .slice(0, 5)

          setStats([
            {
              title: 'Total vehicles',
              value: vehData.total || 0,
              subtitle: 'Across all manufacturers',
              icon: '🚗',
            },
            {
              title: 'Available',
              value: breakdown.available || 0,
              subtitle: 'Ready for sale',
              icon: '✅',
            },
            {
              title: 'Manufacturers',
              value: manuData.manufacturers?.length || 0,
              subtitle: 'Active brands',
              icon: '🏭',
            },
            {
              title: 'Categories',
              value: catData.categories?.length || 0,
              subtitle: 'Vehicle categories',
              icon: '📂',
            },
            {
              title: 'New enquiries',
              value: enquiries.filter((e) => e.status === 'new').length,
              subtitle: 'Customer messages',
              icon: '✉️',
            },
            {
              title: 'Pending test drives',
              value: testDrives.filter((t) => t.status === 'pending').length,
              subtitle: 'Awaiting confirmation',
              icon: '📅',
            },
            {
              title: 'Recently added',
              value: recentlyAdded,
              subtitle: 'Last 7 days',
              icon: '🆕',
            },
          ])
          setActivity(auditData.audit_logs || [])
          setRecentVehicles(recent5)
          setRecentEnquiries(recentEnq5)
          setPendingTestDrives(pending5)
          setAvailabilityBreakdown(breakdown)
          setLoading(false)
        }
      } catch {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="font-display text-3xl font-bold text-primaryText mb-8">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <GlassPanel key={i} className="p-6 rounded-xl border glass-border">
              <div className="h-8 w-24 animate-pulse bg-white/5 rounded" />
              <div className="mt-4 h-4 w-16 animate-pulse bg-white/5 rounded" />
            </GlassPanel>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-primaryText">Dashboard</h1>
          <p className="text-secondaryText font-manrope">
            Welcome back to the Velocity showroom admin console.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/vehicles">
            <Button size="sm">Manage Vehicles</Button>
          </Link>
          <Button size="sm" variant="outline">
            New Vehicle
          </Button>
        </div>
      </div>

      {/* Overview Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-8">
        {stats.map((stat) => (
          <GlassPanel key={stat.title} className="p-6 rounded-xl border glass-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-manrope text-secondaryText">{stat.icon}</span>
            </div>
            <div className="flex-1">
              <p className="text-2xl font-display font-bold text-primaryText">{stat.value}</p>
              <p className="text-xs text-secondaryText font-manrope">{stat.subtitle}</p>
            </div>
          </GlassPanel>
        ))}
      </div>

      {/* Vehicle Availability Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <GlassPanel className="rounded-xl p-6 border glass-border flex-1">
          <h2 className="font-display text-xl font-bold text-primaryText mb-4">
            Vehicle Availability
          </h2>
          <div className="space-y-4">
            {[
              { key: 'available', label: 'Available', color: 'text-green-400', bg: 'bg-green-500/10' },
              { key: 'reserved', label: 'Reserved', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              { key: 'sold', label: 'Sold', color: 'text-red-400', bg: 'bg-red-500/10' },
              { key: 'incoming', label: 'Incoming', color: 'text-blue-400', bg: 'bg-blue-500/10' },
            ].map((status) => (
              <div
                key={status.key}
                className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/5"
              >
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-manrope font-medium ${status.color}`}>
                    {status.label}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-current" />
                </div>
                <span className="text-xl font-display font-bold text-primaryText">
                  {availabilityBreakdown[status.key] || 0}
                </span>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-secondaryText font-manrope">
                Total tracked:{" "}
                <span className="text-primaryText font-medium">
                  {Object.values(availabilityBreakdown).reduce((a, b) => a + b, 0)}
                </span>
              </p>
            </div>
          </div>
        </GlassPanel>

        <GlassPanel className="rounded-xl p-6 border glass-border flex-1">
          <h2 className="font-display text-xl font-bold text-primaryText mb-4">Quick actions</h2>
          <div className="space-y-3">
            <Link href="/admin/vehicles">
              <Button className="w-full justify-start">Browse all vehicles</Button>
            </Link>
            <Link href="/admin/manufacturers">
              <Button className="w-full justify-start">Manage manufacturers</Button>
            </Link>
            <Link href="/admin/categories">
              <Button className="w-full justify-start">Manage categories</Button>
            </Link>
            <Link href="/admin/enquiries">
              <Button className="w-full justify-start">Review enquiries</Button>
            </Link>
            <Link href="/admin/test-drives">
              <Button className="w-full justify-start">Manage test drives</Button>
            </Link>
            <Link href="/admin/audit-logs">
              <Button className="w-full justify-start">View audit log</Button>
            </Link>
          </div>
        </GlassPanel>

        <GlassPanel className="rounded-xl p-6 border glass-border flex-1">
          <h2 className="font-display text-xl font-bold text-primaryText mb-4">Recent activity</h2>
          <div className="space-y-4">
            {activity.length === 0 ? (
              <p className="text-xs text-secondaryText font-manrope">No recent activity.</p>
            ) : (
              activity.map((log) => (
                <div key={log.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent-electric-blue/20 flex items-center justify-center text-accent-electric-blue">
                    📝
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-manrope text-primaryText">{log.action}</p>
                    <p className="text-xs text-secondaryText">
                      {log.actor} · {log.created_at ? log.created_at.substring(0, 16) : '—'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassPanel>
      </div>

      {/* Recent Vehicles */}
      {recentVehicles.length > 0 && (
        <GlassPanel className="rounded-xl p-6 border glass-border mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-primaryText">Recent Vehicles</h2>
            <Link href="/admin/vehicles" className="text-xs font-manrope text-accent-electric-blue hover:text-accent-champagne transition-colors">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-6 py-4 text-xs font-manrope font-semibold text-secondaryText uppercase">Vehicle</th>
                  <th className="px-6 py-4 text-xs font-manrope font-semibold text-secondaryText uppercase">Year / Price</th>
                  <th className="px-6 py-4 text-xs font-manrope font-semibold text-secondaryText uppercase">Condition</th>
                  <th className="px-6 py-4 text-xs font-manrope font-semibold text-secondaryText uppercase">Availability</th>
                  <th className="px-6 py-4 text-xs font-manrope font-semibold text-secondaryText uppercase">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-primaryText">
                        {v.model} {v.variant ? `- ${v.variant}` : ''}
                      </div>
                      <p className="text-xs text-secondaryText font-manrope mt-1">
                        {v.manufacturer_id?.substring(0, 8) || 'Unknown'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-manrope text-primaryText">{v.year}</p>
                      <p className="text-sm text-secondaryText font-manrope">
                        ${v.price?.toLocaleString() || '—'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-manrope ${
                        v.condition === 'new' ? 'bg-green-500/20 text-green-400' :
                        v.condition === 'certified' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-white/10 text-secondaryText'
                      }`}>
                        {v.condition || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-manrope ${
                        v.availability === 'available' ? 'bg-green-500/20 text-green-400' :
                        v.availability === 'reserved' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {v.availability || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-secondaryText font-manrope">
                        {v.created_at ? v.created_at.substring(0, 10) : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassPanel>
      )}

      {/* Recent Enquiries */}
      {recentEnquiries.length > 0 && (
        <GlassPanel className="rounded-xl p-6 border glass-border mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-primaryText">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-manrope text-accent-electric-blue hover:text-accent-champagne transition-colors">
              View all →
            </Link>
          </div>
          <div className="space-y-4">
            {recentEnquiries.map((e) => (
              <div key={e.id} className="p-4 rounded-lg border border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-manrope text-primaryText">{e.name}</p>
                  <p className="text-xs text-secondaryText font-manrope">{e.email}</p>
                  {e.vehicle_id && (
                    <p className="text-xs text-secondaryText font-manrope mt-1">
                      Vehicle #{e.vehicle_id}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-1 rounded-md text-xs font-manrope ${
                    e.status === 'new' ? 'bg-yellow-500/20 text-yellow-400' :
                    e.status === 'contacted' ? 'bg-blue-500/20 text-blue-400' :
                    e.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                    e.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {e.status}
                  </span>
                  <span className="text-xs text-secondaryText font-manrope">
                    {e.created_at ? e.created_at.substring(0, 16) : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}

      {/* Pending Test Drives */}
      {pendingTestDrives.length > 0 && (
        <GlassPanel className="rounded-xl p-6 border glass-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-primaryText">Pending Test Drives</h2>
            <Link href="/admin/test-drives" className="text-xs font-manrope text-accent-electric-blue hover:text-accent-champagne transition-colors">
              View all →
            </Link>
          </div>
          <div className="space-y-4">
            {pendingTestDrives.map((t) => (
              <div key={t.id} className="p-4 rounded-lg border border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-manrope text-primaryText">{t.name}</p>
                  <p className="text-xs text-secondaryText font-manrope">{t.email}</p>
                  {t.vehicle_id && (
                    <p className="text-xs text-secondaryText font-manrope mt-1">
                      Vehicle #{t.vehicle_id}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 rounded-md text-xs font-manrope bg-yellow-500/20 text-yellow-400">
                    {t.status}
                  </span>
                  <span className="text-xs text-secondaryText font-manrope">
                    {t.preferred_date} {t.preferred_time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}
    </div>
  )
}