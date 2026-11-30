import { LinkOrTodo, Section, SectionHeader, Todo } from '../components/ui'
import { PROJECTS, type Project } from '../data/projects'

function ProjectCard({ project: p, wide }: { project: Project; wide: boolean }) {
  return (
    <li className={`ticks flex flex-col border border-line bg-panel ${wide ? 'md:col-span-2 lg:grid lg:grid-cols-2' : ''}`}>
      {/* Step 4 mounts this project's drei <View> in here. */}
      <div
        aria-hidden="true"
        className={`relative flex items-center justify-center overflow-hidden border-line ${wide ? 'aspect-[16/10] border-b lg:aspect-auto lg:min-h-96 lg:border-r lg:border-b-0' : 'aspect-[16/10] border-b'}`}
      >
        <div className="absolute inset-0 opacity-[0.07]" style={{ background: `radial-gradient(circle at center, ${p.accent}, transparent 65%)` }} />
        <p className="relative max-w-[24ch] text-center font-mono text-xs text-todo">TODO: 3D asset, step 4<br /><span className="text-muted">{p.asset}</span></p>
        <span className="readout absolute bottom-3 left-4">{p.readout}</span>
      </div>
      <div className={`flex grow flex-col p-6 ${wide ? 'lg:justify-center lg:p-12' : ''}`}>
        <p className="flex items-center gap-2 font-mono text-xs text-text">
          <span className="size-2 shrink-0" style={{ background: p.accent }} />
          {p.status ?? <Todo>status</Todo>}
        </p>
        <h3 className={`mt-4 font-medium tracking-tight ${wide ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>{p.name}</h3>
        <p className="mt-1 text-text/85">{p.subtitle}</p>
        <p className="mt-4 max-w-[52ch] text-muted">{p.description}</p>
        <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 ${wide ? '' : 'mt-auto'}`}>
          {p.links.map((l) => <LinkOrTodo key={l.label} {...l} />)}
        </div>
      </div>
    </li>
  )
}

export function Projects() {
  return (
    <Section id="projects">
      <SectionHeader index="01" title="Projects">
        What we are designing now, and what has already gone to the fab.
      </SectionHeader>
      <ul className="grid gap-5 md:grid-cols-2">
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} wide={i === 0} />)}
      </ul>
    </Section>
  )
}
