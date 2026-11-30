import type { ReactNode } from 'react'

/** Visible marker for content that still has to be filled in. */
export function Todo({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block border border-dashed border-todo/60 px-1.5 py-0.5 font-mono text-xs text-todo">
      TODO: {children}
    </span>
  )
}

export function SectionHeader({ index, title, children }: { index: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-10 border-t border-line pt-5 md:mb-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:gap-8">
        <p className="font-mono text-sm text-muted md:w-32 md:shrink-0" aria-hidden="true">{index} /</p>
        <div>
          <h2 className="text-3xl font-medium tracking-tight md:text-5xl">{title}</h2>
          {children && <p className="mt-4 max-w-[58ch] text-lg text-muted">{children}</p>}
        </div>
      </div>
    </header>
  )
}

export function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="wrap py-16 md:py-24">
      {children}
    </section>
  )
}

const BUTTON = {
  solid: 'bg-brand text-white hover:bg-brand-hover',
  outline: 'border border-line-strong text-text hover:border-text',
}

export function Button({ href, variant = 'solid', children }: { href: string; variant?: keyof typeof BUTTON; children: ReactNode }) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noreferrer' })}
      className={`inline-flex min-h-12 items-center gap-2 px-6 font-medium transition-colors ${BUTTON[variant]}`}
    >
      {children}
    </a>
  )
}

/** A text link, or a visible TODO tag while the URL is missing. */
export function LinkOrTodo({ href, label }: { href: string | null; label: string }) {
  if (!href) return <Todo>{label} link</Todo>
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noreferrer' })}
      className="inline-block py-1 underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-brand-text"
    >
      {label}
    </a>
  )
}
