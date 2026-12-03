import Link from 'next/link'

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050505] px-5 py-12 sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 font-display text-[22vw] font-bold uppercase leading-none tracking-[-0.07em] text-white/[0.025]">
        Velocity
      </div>
      <div className="relative mx-auto max-w-[1500px]">
        <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-display text-3xl font-semibold uppercase tracking-[0.16em] text-white">
              Velocity
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/45">
              Rare machines. Personal curation. A private automotive experience built around the art of motion.
            </p>
          </div>
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6ff00]">Navigate</p>
            <div className="flex flex-col gap-3 text-sm text-white/60">
              <Link href="/#collection" className="hover:text-white">Collection</Link>
              <Link href="/#performance" className="hover:text-white">Performance</Link>
              <Link href="/#about" className="hover:text-white">Our philosophy</Link>
              <Link href="/#contact" className="hover:text-white">Private inquiry</Link>
            </div>
          </div>
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6ff00]">Follow</p>
            <div className="flex flex-col gap-3 text-sm text-white/60">
              <a href="https://www.instagram.com/lamborghini/" target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram ↗
              </a>
              <a href="https://www.youtube.com/@Lamborghini" target="_blank" rel="noreferrer" className="hover:text-white">
                YouTube ↗
              </a>
              <a href="https://www.linkedin.com/company/automobili-lamborghini-s-p-a-/" target="_blank" rel="noreferrer" className="hover:text-white">
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-[10px] uppercase tracking-[0.16em] text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Velocity Private Showroom</p>
          <p>Demo experience · Inventory shown for presentation</p>
        </div>
      </div>
    </footer>
  )
}
