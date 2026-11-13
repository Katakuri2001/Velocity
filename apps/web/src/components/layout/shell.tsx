'use client'

import * as React from 'react'
import { Navbar } from './navbar'
import { Footer } from './footer'
import { FavoritesProvider } from '@/components/favorites/favorites-provider'
import { ComparisonProvider } from '@/components/comparison/comparison-provider'

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <FavoritesProvider>
      <ComparisonProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
      </ComparisonProvider>
    </FavoritesProvider>
  )
}
