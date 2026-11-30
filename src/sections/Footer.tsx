import { OptionalLink } from '../components/ui'
import { Logo } from '../components/Logo'
import { SOCIALS } from '../data/site'

const SITEMAP = [
  { label: 'Projects', href: '#projects' },
  { label: 'Teams', href: '#teams' },
  { label: 'Join', href: '#join' },
  { label: 'Contact', href: '#contact' },
]

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo height={34} />
          <p className="mt-4 max-w-[32ch] text-muted">The ASIC and FPGA student design team at the University of Waterloo.</p>
        </div>
        <nav aria-label="Sitemap">
          <h2 className="readout mb-2">Sitemap</h2>
          <ul>{SITEMAP.map((l) => <li key={l.label}><OptionalLink {...l} /></li>)}</ul>
        </nav>
        <nav aria-label="Social">
          <h2 className="readout mb-2">Elsewhere</h2>
          <ul>{SOCIALS.map((l) => <li key={l.label} className="min-h-8"><OptionalLink {...l} /></li>)}</ul>
        </nav>
      </div>
      <p className="wrap pb-8 text-sm text-muted">© 2026 UWASIC</p>
    </footer>
  )
}

