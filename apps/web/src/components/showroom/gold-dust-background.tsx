'use client'

import * as React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Deterministic gold dust — 18 motes, transform + opacity only, no layout animation. */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 41 + 7) % 100}%`,
  bottom: `${(i * 17) % 40}%`,
  size: 2 + (i % 3),
  duration: 14 + (i % 5) * 2,
  delay: (i % 6) * 1.6,
  peak: 0.12 + (i % 3) * 0.03,
}))

/**
 * Homepage-only ambient background. One slow drift of low-opacity gold dust.
 * Under reduced motion the layer is static and no particles render.
 */
export function GoldDustBackground() {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div aria-hidden="true" className="pointer-events-none absolute inset-0" />
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((particle, index) => (
        <motion.span
          key={index}
          className="absolute rounded-full bg-[#c9a86a]"
          style={{
            left: particle.left,
            bottom: particle.bottom,
            width: particle.size,
            height: particle.size,
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, particle.peak, 0], y: [0, -80] }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
