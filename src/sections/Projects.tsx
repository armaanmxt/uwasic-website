import { useState, type ComponentType } from 'react'
import { OptionalLink, Section, SectionHeader } from '../components/ui'
import { PROJECTS, type Project } from '../data/projects'
import { TEAMS, type Team } from '../data/teams'
import { CameraDiagram } from '../diagrams/CameraDiagram'
import { CryptoDiagram } from '../diagrams/CryptoDiagram'
import { EthernetDiagram } from '../diagrams/EthernetDiagram'
import { MvmDiagram } from '../diagrams/MvmDiagram'
import { SerdesDiagram } from '../diagrams/SerdesDiagram'
import { TinyTracerDiagram } from '../diagrams/TinyTracerDiagram'
import { hasWebGL } from '../lib/hasWebGL'
import { useReducedMotion } from '../lib/useMediaQuery'

/** Block diagrams, by project id. */
const DIAGRAMS: Record<string, ComponentType> = {
  tinytracer: TinyTracerDiagram,
  ethernet: EthernetDiagram,
  camera: CameraDiagram,
  crypto: CryptoDiagram,
  pam4: SerdesDiagram,
  mvm: MvmDiagram,
}

/** A live page. Reduced motion waits for a click, and no WebGL gets the still. */
function Embed({ project: p }: { project: Project }) {
  const still = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [run, setRun] = useState(false)
  const base = import.meta.env.BASE_URL

  if (webgl && (run || !still)) {
    return <iframe src={base + p.embed} title={`${p.name} chip simulator`} loading="lazy" className="absolute inset-0 h-full w-full" />
  }
  return (
    <>
      {p.poster && <img src={`${base}projects/${p.poster}`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />}
      {webgl && still && (
        <button type="button" onClick={() => setRun(true)} className="relative min-h-11 border border-line-strong bg-ink px-5 font-medium transition-colors hover:border-text">
          Run the simulation
        </button>
      )}
    </>
  )
}

function ProjectDetail({ project: p }: { project: Project }) {
  const Diagram = DIAGRAMS[p.id]
  return (
    <article id="project-detail" aria-labelledby="selected-project-title" className="min-w-0 border border-line bg-panel">
      <div className="px-5 py-5 md:px-7 md:py-6">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
          <h3 id="selected-project-title" className="text-xl font-medium tracking-tight md:text-2xl">{p.name}</h3>
          {p.status && (
            <span className="inline-flex items-center gap-2 font-mono text-xs text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: p.accent }} />
              {p.status}
            </span>
          )}
        </div>
        <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted md:text-base">{p.description}</p>
        {p.links.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {p.links.map((l) => <OptionalLink key={l.label} {...l} />)}
          </div>
        )}
      </div>
      {(Diagram || p.embed) && (
        <div className="border-t border-line bg-ink/55 px-2 sm:px-4">
          <div className="relative mx-auto flex aspect-[480/250] max-w-[34rem] items-center justify-center overflow-hidden">
            {Diagram ? <Diagram /> : <Embed project={p} />}
          </div>
        </div>
      )}
    </article>
  )
}

const GROUPS: Team['id'][] = ['analog', 'digital']

export function Projects() {
  const [selected, setSelected] = useState(() => PROJECTS.find((project) => project.team === 'digital') ?? PROJECTS[0])
  const team = TEAMS.find((t) => t.id === selected.team)!
  const projects = PROJECTS.filter((p) => p.team === team.id)

  return (
    <Section id="projects">
      <SectionHeader title="Projects" />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(12rem,0.85fr)_minmax(0,2fr)] md:gap-8">
        <div>
          <div role="group" aria-label="Project team" className="grid grid-cols-2 gap-2">
            {GROUPS.map((id) => {
              const group = TEAMS.find((item) => item.id === id)!
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === team.id}
                  aria-controls="project-list"
                  onClick={() => {
                    if (id !== team.id) setSelected(PROJECTS.find((p) => p.team === id)!)
                  }}
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-line-strong bg-ink px-2 text-sm font-medium text-muted hover:bg-panel hover:text-text aria-pressed:border-muted/60 aria-pressed:bg-line/70 aria-pressed:text-text"
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: group.accent }} />
                  {group.name}
                </button>
              )
            })}
          </div>
          <ul id="project-list" aria-label={`${team.name} projects`} className="mt-3 divide-y divide-line border-y border-line">
            {projects.map((p) => {
              const active = selected.id === p.id
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-controls="project-detail"
                    onClick={() => setSelected(p)}
                    style={{ borderLeftColor: active ? team.accent : 'transparent' }}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 border-l-2 px-3 py-2 text-left text-sm text-muted hover:text-text aria-pressed:bg-panel aria-pressed:font-medium aria-pressed:text-text md:text-base"
                  >
                    {p.name}
                    {active && <span aria-hidden="true" className="shrink-0 text-xs">→</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <ProjectDetail key={selected.id} project={selected} />
      </div>
    </Section>
  )
}

