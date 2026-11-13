import type { Metadata } from 'next'
import { Barlow_Condensed, Inter } from 'next/font/google'
import { SessionProvider } from '@/components/auth/session-provider'
import { Shell } from '@/components/layout/shell'
import { WebVitalsProvider } from '@/components/showroom/web-vitals-provider'
import Script from 'next/script'
import '@/styles/globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: {
    template: '%s | Velocity — Premium Automotive Showroom',
    default: 'Velocity — Premium Automotive Showroom',
  },
  description:
    'Discover an exceptional collection of automobiles where engineering, performance, and design meet.',
  keywords: [
    'luxury cars',
    'supercars',
    'sports cars',
    'automotive showroom',
    'Porsche',
    'Mercedes-Benz',
    'BMW',
    'Ferrari',
    'Lamborghini',
    'Audi',
    'Toyota',
    'Lexus',
    'McLaren',
  ],
  authors: [{ name: 'Velocity Showroom' }],
  creator: 'Velocity Showroom',
  publisher: 'Velocity Showroom',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://velocity.showroom',
    siteName: 'Velocity — Premium Automotive Showroom',
    title: 'Velocity — Premium Automotive Showroom',
    description:
      'Discover an exceptional collection of automobiles where engineering, performance, and design meet.',
    images: [
      {
        url: 'https://velocity.showroom/images/hero/hero-candidate-1.jpg',
        width: 1920,
        height: 1080,
        alt: 'Cinematic sports car hero',
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Velocity — Premium Automotive Showroom',
    description:
      'Discover an exceptional collection of automobiles where engineering, performance, and design meet.',
    images: ['https://velocity.showroom/images/hero/hero-candidate-1.jpg'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} ${barlowCondensed.variable} h-full bg-primaryBg text-primaryText`}>
        <SessionProvider>
          <WebVitalsProvider>
            <Shell>{children}</Shell>
          </WebVitalsProvider>
        </SessionProvider>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script
          id="ga-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
      </body>
    </html>
  )
}
