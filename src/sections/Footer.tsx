import { OptionalLink } from '../components/ui'
import { Logo } from '../components/Logo'
import { SOCIALS } from '../data/site'

const SITEMAP = [
  { label: 'Projects', href: '#projects' },
  { label: 'Teams', href: '#teams' },
  { label: 'Join', href: '#join' },
  { label: 'Contact', href: '#contact' },
]

const TITLE_BLOCK = [
  ['Title', 'UWASIC'],
  ['Location', 'Waterloo, ON'],
  ['Rev', '2027'],
  ['Scale', '1:1'],
]

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.8fr_1fr_1.3fr]">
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
        <dl className="grid h-fit grid-cols-2 gap-px border border-line-strong bg-line-strong font-mono">
          {TITLE_BLOCK.map(([k, v]) => (
            <div key={k} className="bg-ink px-3 py-2.5">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="wrap pb-8 text-sm text-muted">© 2026 UWASIC</p>
    </footer>
  )
}

