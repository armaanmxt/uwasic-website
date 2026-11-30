import { Section, SectionHeader } from '../components/ui'

const REASONS = [
  {
    title: 'Build a circuit of your own',
    body: 'Start with a small design, test it in simulation, and see what happens when you change it.',
  },
  {
    title: 'Work on a team project',
    body: 'Try a part of chip design that interests you and see how your work fits into the larger design.',
  },
  {
    title: 'Meet people who like hardware',
    body: 'Ask questions, share what you figure out, and get to know other students who enjoy building circuits.',
  },
]

export function WhyJoin() {
  return (
    <Section id="why">
      <SectionHeader title="Why join" />
      <dl>
        {REASONS.map((r) => (
          <div key={r.title} className="grid gap-2 border-b border-line py-7 first:pt-0 last:border-0 md:grid-cols-2 md:gap-10">
            <dt className="text-xl font-medium md:text-2xl">{r.title}</dt>
            <dd className="max-w-[48ch] text-lg text-muted">{r.body}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
