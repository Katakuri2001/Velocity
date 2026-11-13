'use client'

import * as React from 'react'
import { Navbar } from './navbar'
import { Footer } from './footer'
import { FavoritesProvider } from '@/components/favorites/favorites-provider'
import { ComparisonProvider } from '@/components/comparison/comparison-provider'
import { WebVitalsProvider } from '@/components/showroom/web-vitals-provider'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof (window as any).gtag !== 'undefined') {
      ;(window as any).gtag('event', 'page_view', {
        page_path: pathname + searchParams.toString(),
      })
    }
  }, [pathname, searchParams])

  return (
    <FavoritesProvider>
      <ComparisonProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
          <WebVitalsProvider />
        </div>
      </ComparisonProvider>
    </FavoritesProvider>
  )
}
