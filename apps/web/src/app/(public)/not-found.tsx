import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-24 text-center">
      <div className="relative inline-flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#d6ff00]/10 blur-[20px]" />
        <div className="relative w-16 h-16 rounded-full bg-secondaryBg flex items-center justify-center mx-auto mb-6 z-10 border glass-border">
          <span className="text-3xl">🏎️</span>
        </div>
      </div>
      <p className="section-kicker mb-4">Vehicle not found</p>
      <h1 className="section-title mb-6">Vehicle not found</h1>
      <p className="text-secondaryText font-manrope mb-10 max-w-md mx-auto">
        The vehicle you're looking for may have been sold or is no longer available.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button size="lg" className="w-full sm:w-auto" onClick={() => {}}>
          <Link href="/inventory" className="flex items-center justify-center w-full h-full">
            Browse all vehicles
          </Link>
        </Button>
        <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={() => {}}>
          <Link href="/" className="flex items-center justify-center w-full h-full">
            Return to homepage
          </Link>
        </Button>
      </div>
    </div>
  )
}
