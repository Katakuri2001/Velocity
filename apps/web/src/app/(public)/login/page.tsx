import type { Metadata } from 'next'
import { LoginFormClient } from './login-form'

export const metadata: Metadata = {
  title: 'Login — Velocity Showroom',
  description: 'Sign in to the Velocity admin console.',
}

export const dynamic = 'force-dynamic'

export default function LoginPage() {
  return <LoginFormClient />
}
