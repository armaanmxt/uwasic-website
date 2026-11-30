import { useState } from 'react'
import { NAV } from '../data/site'
import { Logo } from './Logo'

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header
      className="fixed inset-x-0 top-0 z-40 border-b border-line bg-ink"
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <div className="wrap flex h-14 items-center justify-between">
        <a href="#top" className="flex items-center py-2" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="py-2 text-sm text-muted transition-colors hover:text-text">{n.label}</a>
          ))}
          <a href="#join" className="border border-line-strong px-4 py-1.5 text-sm font-medium transition-colors hover:border-text">Join</a>
        </nav>
        <button
          type="button"
          className="-mr-3 min-h-11 px-3 font-mono text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-ink md:hidden">
          {[...NAV, { label: 'Join', href: '#join' }].map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="wrap block border-b border-line py-3.5">
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
