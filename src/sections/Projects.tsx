import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { LinkOrTodo, Section, SectionHeader, Todo } from '../components/ui'
import { PROJECTS, type Project } from '../data/projects'
import { hasWebGL } from '../lib/hasWebGL'
import { useReducedMotion } from '../lib/useMediaQuery'

const ProjectView = lazy(() => import('../scenes/projects/ProjectCanvas').then((m) => ({ default: m.ProjectView })))
const ProjectCanvas = lazy(() => import('../scenes/projects/ProjectCanvas').then((m) => ({ default: m.ProjectCanvas })))

function ProjectCard({ project: p, className, live, near, webgl }: { project: Project; className: string; live: boolean; near: boolean; webgl: boolean }) {
  const hover = useRef(false)
  // Reduced motion: the simulation flickers, so it waits to be asked.
  const still = useReducedMotion()
  const [run, setRun] = useState(false)
  return (
    <li
      className={`ticks flex flex-col border border-line bg-panel ${className}`}
      onPointerEnter={() => { hover.current = true }}
      onPointerLeave={() => { hover.current = false }}
    >
      <div aria-hidden={p.embed ? undefined : true} className="relative flex h-64 items-center justify-center overflow-hidden border-b border-line md:aspect-[602/313] md:h-auto">
        <div className="absolute inset-0 opacity-[0.07]" style={{ background: `radial-gradient(circle at center, ${p.accent}, transparent 65%)` }} />
        {p.embed && webgl && (run || (near && !still)) ? (
          <iframe src={import.meta.env.BASE_URL + p.embed} title={`${p.name} chip simulator`} className="absolute inset-0 h-full w-full" />
        ) : p.has3d && live ? (
          <Suspense fallback={null}><ProjectView id={p.id} hover={hover} /></Suspense>
        ) : p.poster ? (
          <img src={`${import.meta.env.BASE_URL}projects/${p.poster}`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <p className="relative max-w-[28ch] text-center font-mono text-xs text-todo">
            TODO: 3D asset, step 4<br /><span className="text-muted">{p.asset}</span>
          </p>
        )}
        {p.embed && webgl && still && !run && (
          <button type="button" onClick={() => setRun(true)} className="relative min-h-11 border border-line-strong bg-ink px-5 font-medium transition-colors hover:border-text">
            Run the simulation
          </button>
        )}
        {!p.embed && <span className="readout absolute bottom-2.5 left-4 z-20">{p.readout}</span>}
      </div>
      <div className="flex grow flex-col p-6">
        <p className="flex items-center gap-2 font-mono text-xs text-text">
          <span className="size-2 shrink-0" style={{ background: p.accent }} />
          {p.status ?? <Todo>status</Todo>}
        </p>
        <h3 className="mt-4 text-2xl font-medium tracking-tight">{p.name}</h3>
        <p className="mt-1 text-text/85">{p.subtitle}</p>
        {p.embed && <p className="readout mt-2">{p.readout}</p>}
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
  const [loaded, setLoaded] = useState(false)
  const [webgl] = useState(hasWebGL)
  const live = !useReducedMotion() && webgl && loaded

  // Nothing 3D loads until the cards are about to scroll into view.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setNear(e.isIntersecting)
      if (e.isIntersecting) setLoaded(true)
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
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} live={live} near={loaded} webgl={webgl} className={span(i, PROJECTS.length)} />)}
      </ul>
      {live && <Suspense fallback={null}><ProjectCanvas active={near} /></Suspense>}
    </Section>
  )
}
