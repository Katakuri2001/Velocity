'use client'

import { useRouter } from 'next/navigation'
import * as React from 'react'
import { GlassPanel } from '@/components/ui/glass-panel'
import { Button } from '@/components/ui/button'

export function LoginFormClient() {
  const router = useRouter()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid credentials.')
        setLoading(false)
        return
      }

      // Redirect to admin dashboard on success
      router.push('/admin/dashboard')
    } catch {
      setError('Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-primaryBg px-6 py-12">
      <GlassPanel className="w-full max-w-md p-8 rounded-2xl border glass-border">
        <div className="text-center mb-8">
          <span className="text-2xl font-display font-bold text-accent-electric-blue">
            V
          </span>
          <span className="font-display font-bold text-primaryText text-lg ml-1">
            Velocity
          </span>
          <h2 className="mt-4 text-xl font-display font-bold text-primaryText">
            Admin Login
          </h2>
          <p className="mt-2 text-sm text-secondaryText font-manrope">
            Sign in to the Velocity showroom admin console
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-manrope">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-manrope font-semibold text-secondaryText mb-1">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              placeholder="admin@velocity.showroom"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-manrope font-semibold text-secondaryText mb-1">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white/5 border glass-border text-sm text-primaryText focus:outline-none focus:border-accent-electric-blue"
              placeholder="••••••••"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-accent-electric-blue text-primaryBg hover:bg-accent-champagne disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-xs text-secondaryText font-manrope text-center">
          No account? Contact the system administrator to create one.
        </p>
      </GlassPanel>
    </div>
  )
}