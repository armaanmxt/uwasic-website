import { Section, SectionHeader } from '../components/ui'
import { TEAMS, type Team } from '../data/teams'

/** Clock and data for Digital; a step response settling for Analog. */
const TRACES: Record<Team['id'], string[]> = {
  digital: [
    'M0 24H20V8H40V24H60V8H80V24H100V8H120V24H140V8H160V24H180V8H200V24H220V8H240V24H260V8H280V24H300V8H320V24H340V8H360V24H380V8H400',
    'M0 56H20V40H100V56H140V40H180V56H260V40H340V56H400',
  ],
  analog: [
    'M0 54H60V22H400',
    'M0 54H60C78 54 84 6 104 6S128 32 144 32S164 18 178 18S196 25 210 25S226 21 240 21S260 22 400 22',
  ],
}

export function Teams() {
  return (
    <Section id="teams">
      <SectionHeader index="02" title="Teams">
        Pick the side that interests you, or learn both.
      </SectionHeader>
      <div className="grid gap-5 md:grid-cols-2">
        {TEAMS.map((t) => (
          <article key={t.id} className="ticks border border-line bg-panel p-6 md:p-9">
            <svg viewBox="0 0 400 64" preserveAspectRatio="none" className="mb-8 h-16 w-full" aria-hidden="true">
              {TRACES[t.id].map((d, i) => (
                <path key={d} d={d} fill="none" stroke={i ? t.accent : 'var(--color-line-strong)'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <h3 className="text-3xl font-medium tracking-tight" style={{ color: t.accent }}>{t.name}</h3>
            <p className="mt-3 text-lg">{t.summary}</p>
            <h4 className="readout mt-8 mb-1">What you work on</h4>
            <ul>
              {t.work.map((w) => <li key={w} className="border-b border-line py-2.5 text-muted">{w}</li>)}
            </ul>
            <h4 className="readout mt-8 mb-3">Tools you learn</h4>
            <ul className="flex flex-wrap gap-2">
              {t.tools.map((x) => <li key={x} className="border border-line-strong px-2.5 py-1 font-mono text-xs">{x}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  )
}
