import { Section, SectionHeader } from '../components/ui'

const REASONS = [
  {
    title: 'Bridge the academia-industry gap',
    body: 'Work with professional ASIC and FPGA tools and workflows, and leave with a portfolio for your co-op applications.',
  },
  {
    title: 'Low risk, high reward',
    body: 'Learn the fundamentals of chip design without a grad-level background.',
  },
  {
    title: 'Grow your network',
    body: 'Meet industry mentors, alumni and students who care about hardware as much as you do.',
  },
]

export function WhyJoin() {
  return (
    <Section id="why">
      <SectionHeader index="03" title="Why join" />
      <dl className="md:pl-40">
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
