'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { CategoryForm } from '@/components/admin/category-form'
import { GlassPanel } from '@/components/ui/glass-panel'
import { Button } from '@/components/ui/button'
import type { VehicleCategory } from '@/types/database'

export const dynamic = 'force-dynamic'

export default function EditCategoryPage({
  params,
}: {
  params: { id: string }
}) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState<VehicleCategory | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch(`/api/admin/categories/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          if (mounted) {
            setCategory(data.category || null)
            setLoading(false)
          }
        }
      } catch {
        if (mounted) {
          setError('Failed to load category')
          setLoading(false)
        }
      }
    }
    load()
    return () => { mounted = false }
  }, [params.id])

  const handleSubmit = async (data: any) => {
    setError(null)
    try {
      const res = await fetch(`/api/admin/categories/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        window.location.href = '/admin/categories'
      } else {
        const err = await res.json()
        setError(err.error || 'Failed to update category')
      }
    } catch {
      setError('Failed to update category. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-xl p-12 border glass-border text-center">
          <div className="animate-pulse h-4 w-1/3 mx-auto bg-white/5 rounded" />
        </div>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-xl p-12 border glass-border text-center">
          <p className="text-secondaryText font-manrope">Category not found.</p>
          <Button variant="outline" size="sm" className="mt-4">
            <Link href="/admin/categories">Back to categories</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="flex items-center gap-2 mb-8">
        <Button variant="outline" size="sm" className="text-xs" onClick={() => {}}>
          <Link href="/admin/categories" className="flex items-center justify-center w-full h-full">
            Back to categories
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold text-primaryText">Edit Category</h1>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-manrope mb-6">
          {error}
        </div>
      )}

      <GlassPanel className="rounded-xl p-8 border glass-border">
        <CategoryForm initialData={category} onSubmit={handleSubmit} loading={false} />
      </GlassPanel>
    </div>
  )
}
