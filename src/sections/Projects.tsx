import { LinkOrTodo, Section, SectionHeader, Todo } from '../components/ui'
import { PROJECTS, type Project } from '../data/projects'

function ProjectCard({ project: p, className }: { project: Project; className: string }) {
  return (
    <li className={`ticks flex flex-col border border-line bg-panel ${className}`}>
      {/* Step 4 mounts this project's drei <View> in here. */}
      <div aria-hidden="true" className="relative flex h-64 items-center justify-center overflow-hidden border-b border-line">
        <div className="absolute inset-0 opacity-[0.07]" style={{ background: `radial-gradient(circle at center, ${p.accent}, transparent 65%)` }} />
        <p className="relative max-w-[24ch] text-center font-mono text-xs text-todo">TODO: 3D asset, step 4<br /><span className="text-muted">{p.asset}</span></p>
        <span className="readout absolute bottom-3 left-4">{p.readout}</span>
      </div>
      <div className="flex grow flex-col p-6">
        <p className="flex items-center gap-2 font-mono text-xs text-text">
          <span className="size-2 shrink-0" style={{ background: p.accent }} />
          {p.status ?? <Todo>status</Todo>}
        </p>
        <h3 className="mt-4 text-2xl font-medium tracking-tight">{p.name}</h3>
        <p className="mt-1 text-text/85">{p.subtitle}</p>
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
  return (
    <Section id="projects">
      <SectionHeader index="01" title="Projects">
        What we are designing now, and what has already gone to the fab.
      </SectionHeader>
      <ul className="grid gap-5 lg:grid-cols-6">
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} className={span(i, PROJECTS.length)} />)}
      </ul>
    </Section>
  )
}
