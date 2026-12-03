'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowDown, ArrowRight, Check, Gauge, MoveUpRight, Sparkles, Wind } from 'lucide-react'
import type { VehicleImageResult } from '@/services/automotive-images/types/vehicle-image.types'

const collection = [
  {
    name: 'Aventador Ultimae',
    marque: 'Lamborghini',
    year: '2022',
    category: 'V12 Supercar',
    image: '/showroom/yellow-supercar.jpg',
    position: 'center 56%',
    description: 'The final, purest expression of a naturally aspirated V12.',
  },
  {
    name: '911 GT3',
    marque: 'Porsche',
    year: '2024',
    category: 'Track Icon',
    image: '/showroom/monochrome-supercar.jpg',
    position: 'center',
    description: 'Motorsport precision distilled into a road-going silhouette.',
  },
  {
    name: 'Vantage',
    marque: 'Aston Martin',
    year: '2024',
    category: 'Grand Tourer',
    image: '/showroom/white-supercar.jpg',
    position: 'center',
    description: 'Sculpted elegance driven by uncompromising performance.',
  },
]

const featureSpecs = [
  { value: 769, suffix: ' HP', label: 'Power output' },
  { value: 355, suffix: ' KM/H', label: 'Maximum speed' },
  { value: 2.8, suffix: ' S', label: '0–100 km/h', decimals: 1 },
]

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: reduceMotion ? 0 : 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function AnimatedNumber({
  value,
  suffix,
  decimals = 0,
}: {
  value: number
  suffix: string
  decimals?: number
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = React.useState(reduceMotion ? value : 0)

  React.useEffect(() => {
    if (!inView) return
    if (reduceMotion) {
      setDisplay(value)
      return
    }

    const start = performance.now()
    const duration = 1200
    let frame = 0

    const tick = (time: number) => {
      const progress = Math.min((time - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(value * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, reduceMotion, value])

  return (
    <span ref={ref}>
      {display.toFixed(decimals)}
      <small>{suffix}</small>
    </span>
  )
}

function MagneticLink({
  href,
  children,
  className = '',
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 220, damping: 18 })
  const springY = useSpring(y, { stiffness: 220, damping: 18 })
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      style={reduceMotion ? undefined : { x: springX, y: springY }}
      onMouseMove={(event) => {
        if (reduceMotion) return
        const rect = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - rect.left - rect.width / 2) * 0.12)
        y.set((event.clientY - rect.top - rect.height / 2) * 0.12)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <Link href={href} className={className}>
        {children}
      </Link>
    </motion.div>
  )
}

function InquiryForm() {
  const [state, setState] = React.useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = React.useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState('sending')
    setError('')
    const form = new FormData(event.currentTarget)

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          phone: form.get('phone'),
          vehicle_id: form.get('vehicle'),
          preferred_contact: 'email',
          message: form.get('message'),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to send your inquiry.')
      setState('sent')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to send your inquiry.')
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[420px] flex-col items-center justify-center border border-white/10 bg-white/[0.035] p-8 text-center"
      >
        <div className="mb-6 grid h-14 w-14 place-items-center rounded-full bg-[#d6ff00] text-black">
          <Check size={24} />
        </div>
        <p className="font-display text-4xl uppercase text-white">Inquiry received</p>
        <p className="mt-3 max-w-sm text-sm leading-7 text-white/50">
          A Velocity specialist will contact you to arrange a private consultation.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="mt-8 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6ff00]"
        >
          Send another inquiry
        </button>
      </motion.div>
    )
  }

  const fieldClass =
    'w-full border-0 border-b border-white/15 bg-transparent px-0 py-4 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-[#d6ff00]'

  return (
    <form onSubmit={submit} className="grid gap-x-7 gap-y-3 sm:grid-cols-2">
      <label className="block">
        <span className="form-label">Name</span>
        <input name="name" required className={fieldClass} placeholder="Your full name" />
      </label>
      <label className="block">
        <span className="form-label">Email</span>
        <input name="email" type="email" required className={fieldClass} placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className="form-label">Phone</span>
        <input name="phone" type="tel" className={fieldClass} placeholder="+1 000 000 0000" />
      </label>
      <label className="block">
        <span className="form-label">Vehicle of interest</span>
        <select name="vehicle" className={`${fieldClass} text-white/70`} defaultValue="aventador-ultimae">
          <option className="bg-black" value="aventador-ultimae">Lamborghini Aventador Ultimae</option>
          <option className="bg-black" value="porsche-911-gt3">Porsche 911 GT3</option>
          <option className="bg-black" value="aston-martin-vantage">Aston Martin Vantage</option>
          <option className="bg-black" value="">Private sourcing consultation</option>
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="form-label">Message</span>
        <textarea
          name="message"
          required
          rows={3}
          className={`${fieldClass} resize-none`}
          placeholder="Tell us how we can curate your experience"
        />
      </label>
      <div className="mt-5 sm:col-span-2">
        <button
          type="submit"
          disabled={state === 'sending'}
          className="group flex w-full items-center justify-between bg-[#d6ff00] px-6 py-5 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          {state === 'sending' ? 'Sending inquiry' : 'Request a private viewing'}
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </button>
        <AnimatePresence>
          {state === 'error' && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-xs text-red-300">
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}

export function CinematicShowroom() {
  const [heroImages, setHeroImages] = React.useState<VehicleImageResult[]>([])
  const [heroImagesLoaded, setHeroImagesLoaded] = React.useState(false)

  // Fetch hero images from the image search service on mount
  React.useEffect(() => {
    let cancelled = false

    async function fetchHeroImages() {
      try {
        const response = await fetch('/api/images/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            manufacturer: 'Lamborghini',
            model: 'Aventador',
            year: 2022,
            angle: 'front-3-4',
            limit: 3,
          }),
        })
        if (!response.ok) return
        const data = await response.json()
        if (!cancelled && Array.isArray(data)) {
          setHeroImages(data)
        }
      } catch {
        // Silently fail — fallback to static images
      } finally {
        if (!cancelled) setHeroImagesLoaded(true)
      }
    }

    fetchHeroImages()
    return () => { cancelled = true }
  }, [])

  const heroRef = React.useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const smoothX = useSpring(cursorX, { stiffness: 45, damping: 22 })
  const smoothY = useSpring(cursorY, { stiffness: 45, damping: 22 })
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.18])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.2])
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 150])

  function updateParallax(event: React.MouseEvent<HTMLElement>) {
    if (reduceMotion) return
    const x = event.clientX / window.innerWidth - 0.5
    const y = event.clientY / window.innerHeight - 0.5
    cursorX.set(x * 22)
    cursorY.set(y * 14)
  }

  // Use fetched hero images, falling back to static images
  const heroImage = heroImages[0] ?? {
    url: '/showroom/yellow-supercar.jpg',
    provider: 'static',
    sourceUrl: '/showroom/yellow-supercar.jpg',
    isRender: false,
  }

  return (
    <div className="bg-[#070706] text-white">
      <section
        ref={heroRef}
        onMouseMove={updateParallax}
        className="relative min-h-[760px] overflow-hidden bg-black"
        style={{ height: '100svh' }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.7, delay: reduceMotion ? 0 : 0.25 }}
          style={{ scale: reduceMotion ? 1 : heroScale, opacity: heroOpacity, x: smoothX, y: smoothY }}
          className="absolute inset-0"
        >
          <Image
            src={heroImage.url.startsWith('data:') ? heroImage.url : heroImage.url.startsWith('http') ? heroImage.url : `/${heroImage.url.replace(/^\//, '')}`}
            alt={`Lamborghini Aventador Ultimae — ${heroImage.provider}`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center]"
          />
        </motion.div>

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.88)_0%,rgba(0,0,0,.48)_43%,rgba(0,0,0,.12)_72%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.65)_0%,transparent_24%,transparent_62%,#070706_100%)]" />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0.2] }}
          transition={{ duration: reduceMotion ? 0 : 2.8, delay: 0.7 }}
          className="absolute right-[15%] top-[45%] h-20 w-72 rounded-full bg-[#e7ff9a]/30 blur-[70px]"
        />
        <div className="cinematic-grain absolute inset-0 opacity-30" />

        <motion.div
          style={reduceMotion ? undefined : { y: heroTextY }}
          className="relative z-10 mx-auto flex h-full max-w-[1500px] items-end px-5 pb-24 pt-32 sm:px-8 sm:pb-16 lg:items-center lg:px-12 lg:pb-0"
        >
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.9 }}
              className="mb-6 flex items-center gap-4"
            >
              <span className="h-px w-10 bg-[#d6ff00]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#d6ff00]">
                The final V12 · No. 01
              </span>
            </motion.div>
            <h1 className="overflow-hidden font-display text-[clamp(4.7rem,12vw,10rem)] font-semibold uppercase leading-[0.76] tracking-[-0.045em]">
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 1.05, delay: reduceMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Aventador
              </motion.span>
            </h1>
            <div className="mt-3 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 1.25 }}
                className="max-w-md text-sm leading-7 text-white/58 sm:text-base"
              >
                A naturally aspirated V12. An unmistakable silhouette. The last of a bloodline engineered to make the impossible visceral.
              </motion.p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 1.45 }}
                className="flex flex-wrap gap-4"
              >
                <MagneticLink
                  href="#collection"
                  className="group flex items-center gap-6 bg-[#d6ff00] px-6 py-4 text-[10px] font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-white"
                >
                  Explore the collection
                  <MoveUpRight size={16} className="transition-transform group-hover:rotate-45" />
                </MagneticLink>
                <Link
                  href="#performance"
                  className="flex items-center gap-4 border border-white/20 px-6 py-4 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/5"
                >
                  Discover performance
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>

        <div className="absolute bottom-7 right-6 z-10 hidden items-center gap-3 text-[9px] uppercase tracking-[0.22em] text-white/38 sm:flex lg:right-12">
          Scroll to enter
          <ArrowDown size={14} className="animate-bounce text-[#d6ff00]" />
        </div>
      </section>

      <section className="border-y border-white/8 bg-[#0a0a09] px-5 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-x-10 gap-y-4 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/35">
          <span>Automobili Lamborghini</span>
          <span>Stuttgart · Sant’Agata · Maranello</span>
          <span>Private sourcing worldwide</span>
          <span className="text-[#d6ff00]">By appointment only</span>
        </div>
      </section>

      <section id="performance" className="relative overflow-hidden px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
        <div className="pointer-events-none absolute left-0 top-0 font-display text-[28vw] font-bold uppercase leading-none tracking-[-0.08em] text-white/[0.022]">
          V12
        </div>
        <div className="relative mx-auto grid max-w-[1500px] gap-16 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
          <Reveal>
            <p className="section-kicker">Featured machine · 001</p>
            <h2 className="section-title mt-6">
              Born to be
              <br />
              <span className="text-stroke">unrepeatable.</span>
            </h2>
            <p className="mt-8 max-w-lg text-sm leading-7 text-white/45 sm:text-base">
              The Aventador Ultimae unites the rawest performance of the SVJ with the effortless elegance of the Aventador S. Not a farewell. A final statement.
            </p>
            <Link
              href="/inventory"
              className="mt-9 inline-flex items-center gap-4 border-b border-[#d6ff00] pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white"
            >
              Explore vehicle details <ArrowRight size={15} />
            </Link>
          </Reveal>

          <Reveal className="grid border-l border-white/10 sm:grid-cols-3" delay={0.15}>
            {featureSpecs.map((spec) => (
              <div key={spec.label} className="border-b border-r border-t border-white/10 p-7 sm:p-8">
                <p className="font-display text-5xl font-medium tracking-[-0.04em] text-white lg:text-6xl">
                  <AnimatedNumber value={spec.value} suffix={spec.suffix} decimals={spec.decimals} />
                </p>
                <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/35">{spec.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="relative min-h-[80vh] overflow-hidden">
        <Image
          src="/showroom/headlight-detail.jpg"
          alt="Close detail of a high-performance car headlight"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.88),rgba(0,0,0,.18)_65%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070706] via-transparent to-[#070706]/30" />
        <div className="relative z-10 mx-auto flex min-h-[80vh] max-w-[1500px] items-center px-5 py-24 sm:px-8 lg:px-12">
          <Reveal className="max-w-xl">
            <p className="section-kicker">Engineered emotion</p>
            <h2 className="mt-6 font-display text-6xl font-medium uppercase leading-[0.84] tracking-[-0.04em] sm:text-8xl">
              Light cuts
              <br />
              through dark.
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-8 border-t border-white/20 pt-7">
              <div className="flex gap-3">
                <Gauge className="mt-0.5 text-[#d6ff00]" size={18} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em]">Active dynamics</p>
                  <p className="mt-2 text-xs leading-5 text-white/40">Four-wheel steering. Adaptive suspension.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Wind className="mt-0.5 text-[#d6ff00]" size={18} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em]">Aero logic</p>
                  <p className="mt-2 text-xs leading-5 text-white/40">Airflow sculpted with absolute intent.</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="collection" className="px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-14 flex flex-col gap-7 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <p className="section-kicker">The collection</p>
              <h2 className="section-title mt-6">Rare by nature.</h2>
            </Reveal>
            <Reveal delay={0.1} className="max-w-md text-sm leading-7 text-white/45">
              A deliberately limited edit of the world’s most evocative machines, selected for provenance, engineering, and emotional impact.
            </Reveal>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {collection.map((vehicle, index) => (
              <Reveal
                key={vehicle.name}
                delay={index * 0.08}
                className={index === 0 ? 'lg:col-span-7' : index === 1 ? 'lg:col-span-5' : 'lg:col-span-12'}
              >
                <Link
                  href="/inventory"
                  className={`vehicle-card group relative block overflow-hidden ${index === 2 ? 'h-[520px] sm:h-[610px]' : 'h-[560px] sm:h-[680px]'}`}
                >
                  <Image
                    src={vehicle.image}
                    alt={`${vehicle.marque} ${vehicle.name}`}
                    fill
                    sizes={index === 2 ? '100vw' : '(max-width: 1024px) 100vw, 60vw'}
                    className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.055]"
                    style={{ objectPosition: vehicle.position }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/15" />
                  <div className="absolute left-5 top-5 flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/60 sm:left-7 sm:top-7">
                    <span className="text-[#d6ff00]">0{index + 1}</span>
                    {vehicle.category}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d6ff00]">
                      {vehicle.marque} · {vehicle.year}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-5">
                      <div>
                        <h3 className="font-display text-5xl font-medium uppercase leading-none tracking-[-0.035em] sm:text-7xl">
                          {vehicle.name}
                        </h3>
                        <p className="mt-4 max-w-lg translate-y-3 text-sm leading-6 text-white/0 transition-all duration-500 group-hover:translate-y-0 group-hover:text-white/55">
                          {vehicle.description}
                        </p>
                      </div>
                      <span className="grid h-12 w-12 shrink-0 place-items-center border border-white/25 transition-colors group-hover:border-[#d6ff00] group-hover:bg-[#d6ff00] group-hover:text-black">
                        <MoveUpRight size={17} />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="overflow-hidden border-y border-white/10 bg-[#0b0b0a] px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
        <div className="mx-auto grid max-w-[1500px] gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Reveal className="relative min-h-[520px] overflow-hidden">
            <Image
              src="/showroom/monochrome-supercar.jpg"
              alt="Sculptural supercar photographed in monochrome"
              fill
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
            <div className="absolute bottom-6 left-6 flex items-center gap-3 text-[9px] uppercase tracking-[0.22em] text-white/55">
              <Sparkles size={14} className="text-[#d6ff00]" />
              Curated without compromise
            </div>
          </Reveal>
          <Reveal className="lg:pl-12" delay={0.12}>
            <p className="section-kicker">The Velocity philosophy</p>
            <h2 className="section-title mt-6">
              More than metal.
              <br />
              <span className="text-stroke">A living legacy.</span>
            </h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <p className="text-sm leading-7 text-white/46">
                We believe a remarkable automobile is never simply acquired. It is discovered, understood, and placed within the story of its next custodian.
              </p>
              <p className="text-sm leading-7 text-white/46">
                From private sourcing to discreet delivery, every detail is orchestrated by specialists who share your instinct for the exceptional.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-3 border-y border-white/10">
              {[
                ['25+', 'Global marques'],
                ['18', 'Markets served'],
                ['1:1', 'Private curation'],
              ].map(([value, label]) => (
                <div key={label} className="border-r border-white/10 py-6 pr-4 last:border-0 sm:px-5 sm:first:pl-0">
                  <p className="font-display text-3xl text-white sm:text-4xl">{value}</p>
                  <p className="mt-2 text-[8px] uppercase tracking-[0.17em] text-white/30">{label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="contact" className="px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
        <div className="mx-auto grid max-w-[1500px] gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="section-kicker">Private inquiry</p>
            <h2 className="section-title mt-6">
              Your next
              <br />
              chapter starts
              <br />
              <span className="text-[#d6ff00]">here.</span>
            </h2>
            <p className="mt-8 max-w-md text-sm leading-7 text-white/45">
              Tell us what moves you. Our private client team will create a viewing around your schedule and interests.
            </p>
            <div className="mt-10 space-y-3 text-xs uppercase tracking-[0.14em] text-white/40">
              <p>Private showroom · By appointment</p>
              <p><a href="mailto:concierge@velocity.showroom" className="hover:text-white">concierge@velocity.showroom</a></p>
              <p><a href="tel:+15550119863" className="hover:text-white">+1 555 011 9863</a></p>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="border border-white/10 bg-white/[0.025] p-6 sm:p-9 lg:p-12">
            <InquiryForm />
          </Reveal>
        </div>
      </section>
    </div>
  )
}
