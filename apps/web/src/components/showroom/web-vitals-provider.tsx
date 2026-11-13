'use client'

import { reportWebVitals } from '@/lib/web-vitals'
import { useEffect } from 'react'

/**
 * WebVitalsProvider initializes web vitals monitoring on the client side.
 * Must be a client component because it calls reportWebVitals() which uses
 * browser APIs (web-vitals library).
 */
export function WebVitalsProvider({ children }: { children?: React.ReactNode }) {
  useEffect(() => {
    reportWebVitals()
  }, [])

  return <>{children}</>
}
