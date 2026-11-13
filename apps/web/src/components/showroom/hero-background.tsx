'use client'

import Image from 'next/image'

interface HeroBackgroundProps {
  src?: string
}

export function HeroBackground({ src = '/images/hero/lamborghini-hero.jpg' }: HeroBackgroundProps) {
  return (
    <div
      className="relative w-full h-[90vh] min-h-[600px] bg-primaryBg overflow-hidden"
      style={{ animation: 'heroPushIn 14s ease-in-out infinite alternate' }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/50" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent" />
      <div
        className="absolute top-1/4 left-1/4 w-[40%] h-[40%] bg-white/10 rounded-full blur-[120px]"
        style={{ animation: 'heroDrift1 8s ease-in-out infinite alternate' }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-[50%] h-[30%] bg-accent-electric-blue/20 rounded-full blur-[100px]"
        style={{ animation: 'heroDrift2 8s ease-in-out infinite alternate', animationDelay: '2s' }}
      />
      <div
        className="absolute inset-0"
        style={{ animation: 'heroFadeIn 1.6s ease-out forwards' }}
      >
        <Image
          src={src}
          alt="Cinematic sports car hero"
          fill
          sizes="100vw"
          className="object-cover object-center"
          priority
        />
      </div>
    </div>
  )
}
