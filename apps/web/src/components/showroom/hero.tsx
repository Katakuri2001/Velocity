'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CinematicReveal } from './cinematic-reveal'
import { GoldDustBackground } from './gold-dust-background'

const HERO_PHOTO = '/images/homepage/hero-812-superfast.jpg'

/** Full-bleed real photograph, thin gold light strips, one italic headline. */
export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#050505]">
      <div className="absolute inset-0">
        <Image
          src={HERO_PHOTO}
          alt="Ferrari 812 Superfast on a race track"
          fill
          priority
          sizes="100vw"
          className="object-contain object-center p-4 sm:object-cover sm:p-0"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#050505]/55" />
      </div>

      <GoldDustBackground />

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-5 z-10 w-px bg-[#c9a86a]/30 sm:left-10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-5 z-10 w-px bg-[#c9a86a]/30 sm:right-10" />

      <div className="relative z-20 px-5 pb-16 pt-28 sm:px-8 md:pb-20 md:pt-32">
        <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
          <CinematicReveal>
            <p className="text-[0.7rem] font-manrope uppercase tracking-[0.42em] text-[#c9a86a]">
              The collection
            </p>
          </CinematicReveal>

          <CinematicReveal delay={0.08}>
            <h1 className="mt-6 font-display text-[clamp(3rem,9.5vw,7rem)] font-normal italic leading-[0.98] text-[#f5f0e8]">
              The art of arrival.
            </h1>
          </CinematicReveal>

          <CinematicReveal delay={0.16}>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#f5f0e8] sm:text-lg">
              Eleven cars. One standard.
            </p>
          </CinematicReveal>

          <CinematicReveal delay={0.24}>
            <Link
              href="/inventory"
              className="focus-ring mt-9 inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#c9a86a] px-8 py-3 text-xs font-manrope uppercase tracking-[0.22em] text-[#f5f0e8] transition-colors duration-[400ms] hover:bg-[#c9a86a] hover:text-[#050505]"
            >
              Explore collection
            </Link>
          </CinematicReveal>

          <CinematicReveal delay={0.32}>
            <p className="mt-10 text-[0.68rem] font-manrope uppercase tracking-[0.34em] text-[#f5f0e8]">
              Ferrari 812 Superfast
            </p>
          </CinematicReveal>
        </div>
      </div>
    </section>
  )
}
