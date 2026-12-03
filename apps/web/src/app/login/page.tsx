'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok || !data.success) {
        setError(data.error || 'Invalid email or password')
        return
      }
      router.push('/admin')
      router.refresh()
    } catch {
      setError('Invalid email or password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-primaryBg px-5 py-16">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="focus-ring block text-center font-display text-xl font-bold tracking-[0.18em] text-primaryText"
        >
          VELOCITY
        </Link>

        <div className="glass-panel mt-8 rounded-2xl p-7 sm:p-9">
          <h1 className="font-display text-3xl italic text-primaryText">Showroom access</h1>
          <p className="mt-2 text-sm leading-relaxed text-secondaryText">
            Sign in to manage the showroom.
          </p>

          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-manrope uppercase tracking-[0.18em] text-secondaryText">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="focus-ring min-h-[48px] w-full rounded-lg border border-glassBorder bg-white/5 px-4 text-sm text-primaryText placeholder:text-secondaryText"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-manrope uppercase tracking-[0.18em] text-secondaryText">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="focus-ring min-h-[48px] w-full rounded-lg border border-glassBorder bg-white/5 px-4 text-sm text-primaryText"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-[#e8cfa5]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="focus-ring min-h-[48px] w-full rounded-lg bg-accentChampagne px-6 text-sm font-semibold text-[#241a0c] transition-colors hover:bg-[#e8cfa5] disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
