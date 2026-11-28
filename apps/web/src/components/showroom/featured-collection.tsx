'use client'

import Image from 'next/image'
import { CinematicReveal } from './cinematic-reveal'

/** Real photographs only. No studio renders on the homepage. */
const FEATURED = [
  { name: 'Ferrari 812 Superfast', image: '/images/homepage/hero-812-superfast.jpg' },
  { name: 'Lamborghini Aventador', image: '/images/homepage/aventador.jpg' },
  { name: 'McLaren 720S', image: '/images/homepage/mclaren-720s.jpg' },
  { name: 'Nissan GT-R', image: '/images/homepage/nissan-gtr.jpg' },
  { name: 'Audi R8 V10', image: '/images/homepage/audi-r8.jpg' },
]

export function FeaturedCollection() {
  return (
    <section className="bg-[#050505] px-5 py-20 sm:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <CinematicReveal>
          <p className="text-[0.7rem] font-manrope uppercase tracking-[0.42em] text-[#c9a86a]">
            Featured
          </p>
          <h2 className="mt-5 font-display text-[clamp(2rem,5vw,3.6rem)] font-normal italic leading-[1.08] text-[#f5f0e8]">
            The collection.
          </h2>
        </CinematicReveal>

        <div className="card-grid mt-10">
          {FEATURED.map((car, index) => (
            <CinematicReveal key={car.name} delay={index * 0.08}>
              <article className="group h-full overflow-hidden rounded-xl border border-[#262626] bg-[#141414] transition-[border-color] duration-[400ms] ease-out hover:border-[rgba(201,168,106,0.4)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0a0a]">
                  <Image
                    src={car.image}
                    alt={car.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover object-center transition-transform duration-[400ms] ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-normal italic text-[#f5f0e8]">{car.name}</h3>
                  <p className="mt-2 text-[0.65rem] font-manrope uppercase tracking-[0.24em] text-[#a6a39c]">
                    Real photograph
                  </p>
                </div>
              </article>
            </CinematicReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
