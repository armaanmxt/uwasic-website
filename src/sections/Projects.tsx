import { useEffect, useRef, useState, type ComponentType } from 'react'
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
function Embed({ project: p, near }: { project: Project; near: boolean }) {
  const still = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [run, setRun] = useState(false)
  const base = import.meta.env.BASE_URL

  if (webgl && (run || (near && !still))) {
    return <iframe src={base + p.embed} title={`${p.name} chip simulator`} className="absolute inset-0 h-full w-full" />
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

function ProjectCard({ project: p, near, wide }: { project: Project; near: boolean; wide: boolean }) {
  const Diagram = DIAGRAMS[p.id]
  return (
    <li className={`flex flex-col border border-line bg-panel ${wide ? 'lg:col-span-2 lg:flex-row' : ''}`}>
      {(Diagram || p.embed) && <div className={`relative flex h-64 items-center justify-center overflow-hidden border-b border-line md:aspect-[602/313] md:h-auto ${wide ? 'lg:w-1/2 lg:shrink-0 lg:self-start lg:border-r' : ''}`}>
        {Diagram ? <Diagram /> : <Embed project={p} near={near} />}
      </div>}
      <div className="flex grow flex-col p-6">
        {p.status && <p className="mb-4 flex items-center gap-2 font-mono text-xs text-text">
          <span className="size-2 shrink-0" style={{ background: p.accent }} />
          {p.status}
        </p>}
        <h4 className="text-2xl font-medium tracking-tight">{p.name}</h4>
        <p className="mt-1 text-text/85">{p.subtitle}</p>
        <p className="mt-4 max-w-[52ch] text-muted">{p.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
          {p.links.map((l) => <OptionalLink key={l.label} {...l} />)}
        </div>
      </div>
    </li>
  )
}

/** Analog first. Headings use each team's color, as in the Teams section. */
const GROUPS: Team['id'][] = ['analog', 'digital']

function ProjectGroup({ id, near }: { id: Team['id']; near: boolean }) {
  const team = TEAMS.find((t) => t.id === id)!
  const projects = PROJECTS.filter((p) => p.team === id)
  return (
    <div className="mt-14 first:mt-0">
      <h3 className="mb-5 flex items-center gap-5 text-2xl font-medium tracking-tight md:text-3xl" style={{ color: team.accent }}>
        {team.name}
        <span aria-hidden="true" className="h-px grow bg-line" />
      </h3>
      {/* Two per row, so diagrams stay readable. An odd last card lies on its side. */}
      <ul className="grid gap-5 lg:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.id} project={p} near={near} wide={projects.length % 2 === 1 && i === projects.length - 1} />
        ))}
      </ul>
    </div>
  )
}

export function Projects() {
  const list = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  // Embeds load only when the cards are about to scroll into view.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setNear(true)
      io.disconnect()
    }, { rootMargin: '300px' })
    io.observe(list.current!)
    return () => io.disconnect()
  }, [])

  return (
    <Section id="projects">
      <SectionHeader title="Projects" />
      <div ref={list}>
        {GROUPS.map((id) => <ProjectGroup key={id} id={id} near={near} />)}
      </div>
    </Section>
  )
}

