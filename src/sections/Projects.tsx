import { useEffect, useRef, useState, type ComponentType } from 'react'
import { LinkOrTodo, Section, SectionHeader, Todo } from '../components/ui'
import { PROJECTS, type Project } from '../data/projects'
import { EthernetDiagram } from '../diagrams/EthernetDiagram'
import { TinyTracerDiagram } from '../diagrams/TinyTracerDiagram'
import { hasWebGL } from '../lib/hasWebGL'
import { useReducedMotion } from '../lib/useMediaQuery'

/** Block diagrams, by project id. */
const DIAGRAMS: Record<string, ComponentType> = {
  tinytracer: TinyTracerDiagram,
  ethernet: EthernetDiagram,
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

function ProjectCard({ project: p, className, near }: { project: Project; className: string; near: boolean }) {
  const Diagram = DIAGRAMS[p.id]
  return (
    <li className={`ticks flex flex-col border border-line bg-panel ${className}`}>
      <div className="relative flex h-64 items-center justify-center overflow-hidden border-b border-line md:aspect-[602/313] md:h-auto">
        {Diagram ? <Diagram /> : p.embed ? <Embed project={p} near={near} /> : (
          <>
            <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ background: `radial-gradient(circle at center, ${p.accent}, transparent 65%)` }} />
            <p aria-hidden="true" className="relative max-w-[28ch] text-center font-mono text-xs text-todo">
              TODO: 3D asset, step 4<br /><span className="text-muted">{p.asset}</span>
            </p>
          </>
        )}
      </div>
      <div className="flex grow flex-col p-6">
        <p className="flex items-center gap-2 font-mono text-xs text-text">
          <span className="size-2 shrink-0" style={{ background: p.accent }} />
          {p.status ?? <Todo>status</Todo>}
        </p>
        <h3 className="mt-4 text-2xl font-medium tracking-tight">{p.name}</h3>
        <p className="mt-1 text-text/85">{p.subtitle}</p>
        <p className="readout mt-2">{p.readout}</p>
        <p className="mt-4 max-w-[52ch] text-muted">{p.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
          {p.links.map((l) => <LinkOrTodo key={l.label} {...l} />)}
        </div>
      </div>
    </li>
  )
}

/** Rows of three, ending in rows of two where needed so no card is left alone. */
function span(i: number, count: number) {
  if (count === 1) return 'lg:col-span-6'
  const inPairs = [0, 4, 2][count % 3]
  return i < count - inPairs ? 'lg:col-span-2' : 'lg:col-span-3'
}

export function Projects() {
  const list = useRef<HTMLUListElement>(null)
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
      <SectionHeader index="01" title="Projects">
        What we are designing now, and what has already gone to the fab.
      </SectionHeader>
      <ul ref={list} className="grid gap-5 lg:grid-cols-6">
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} near={near} className={span(i, PROJECTS.length)} />)}
      </ul>
    </Section>
  )
}
