import type { ReactNode } from 'react'
import { Button, LinkOrTodo, Todo } from '../components/ui'
import { CONTACT_EMAIL, DISCORD_URL, ONBOARDING_URL } from '../data/site'

function Card({ id, audience, title, body, children }: { id?: string; audience: string; title: string; body: string; children: ReactNode }) {
  return (
    <article id={id} data-anchor className="ticks flex flex-col border border-line bg-panel p-6 md:p-9">
      <p className="readout">{audience}</p>
      <h3 className="mt-4 text-3xl font-medium tracking-tight">{title}</h3>
      <p className="mt-4 mb-10 max-w-[46ch] text-lg text-muted">{body}</p>
      <div className="mt-auto flex flex-wrap items-center gap-4">{children}</div>
    </article>
  )
}

export function GetInvolved() {
  return (
    <section id="join" className="wrap py-16 md:py-24">
      <div className="border-t border-line pt-5">
        <p className="font-mono text-sm text-muted">
          <span aria-hidden="true">04 / </span>Get involved
        </p>
        <h2 className="mt-8 mb-12 text-6xl font-semibold tracking-[-0.04em] md:text-9xl">Join UWASIC</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card audience="For Students" title="Join the team" body="Join our Discord, complete the onboarding, and pick a project to work on.">
          <Button href={DISCORD_URL}>Join our Discord →</Button>
          <LinkOrTodo href={ONBOARDING_URL} label="Read the onboarding guide" />
        </Card>
        <Card id="contact" audience="Sponsors & Partners" title="Work with us" body="Help us put student designs on silicon. We welcome sponsors for tapeouts, tools and events.">
          <Button variant="outline" href={`mailto:${CONTACT_EMAIL ?? 'todo@example.com'}`}>Get in touch →</Button>
          {!CONTACT_EMAIL && <Todo>email</Todo>}
        </Card>
      </div>
    </section>
  )
}
