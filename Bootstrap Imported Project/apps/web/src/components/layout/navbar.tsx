'use client'

import * as React from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/#collection', label: 'Our collection' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
]

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const reduceMotion = useReducedMotion()

  React.useEffect(() => {
    const update = () => setScrolled(window.scrollY > 28)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <motion.div
        animate={{
          backgroundColor: scrolled || mobileMenuOpen ? 'rgba(8, 8, 7, 0.82)' : 'rgba(8, 8, 7, 0.24)',
          borderColor: scrolled || mobileMenuOpen ? 'rgba(255, 255, 255, 0.13)' : 'rgba(255, 255, 255, 0.08)',
        }}
        transition={{ duration: reduceMotion ? 0 : 0.35 }}
        className="mx-auto max-w-[1500px] overflow-hidden rounded-2xl border backdrop-blur-xl"
      >
        <div className="flex h-16 items-center justify-between px-5 lg:px-7">
          <Link href="/" className="group flex items-center gap-3" aria-label="Velocity home">
            <span className="relative grid h-8 w-8 place-items-center border border-[#d6ff00]/45 text-[10px] font-bold text-[#d6ff00] transition-colors group-hover:bg-[#d6ff00] group-hover:text-black">
              V
              <span className="absolute -right-1 -top-1 h-1.5 w-1.5 bg-[#d6ff00]" />
            </span>
            <span className="font-display text-xl font-semibold uppercase tracking-[0.2em] text-white">
              Velocity
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-line text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/#collection"
              className="hidden items-center gap-3 bg-[#d6ff00] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-black transition-colors hover:bg-white sm:inline-flex"
            >
              Explore collection
              <span aria-hidden="true">↗</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="grid h-11 w-11 place-items-center border border-white/15 text-white lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.28 }}
              className="border-t border-white/10 lg:hidden"
            >
              <div className="flex flex-col p-3">
                {navLinks.map((link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between border-b border-white/8 px-3 py-4 text-sm uppercase tracking-[0.18em] text-white/75 last:border-0"
                  >
                    {link.label}
                    <span className="text-[10px] text-[#d6ff00]">0{index + 1}</span>
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  )
}
