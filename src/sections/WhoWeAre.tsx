import { Section, SectionHeader } from '../components/ui'
import { SPONSORS } from '../data/site'

export function WhoWeAre() {
  return (
    <Section id="who">
      <SectionHeader index="00" title="Who we are" />
      <div className="md:pl-40">
        <p className="max-w-[40ch] text-2xl leading-snug md:text-3xl">
          UWASIC is a student design team at the University of Waterloo focused on ASIC and FPGA development.
        </p>
        <p className="mt-6 max-w-[62ch] text-lg text-muted">
          We bridge academic learning and industry practice. Members work in a{' '}
          <a href="#teams" className="text-text underline decoration-line-strong underline-offset-4 hover:decoration-brand-text">Digital team and an Analog team</a>,
          and take designs from RTL or schematic through simulation and layout to a manufactured chip on a test board. Our Dino game has made that whole trip.
        </p>
        <h3 className="readout mt-16 mb-4">Sponsors</h3>
        <ul className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
          {SPONSORS.map((s) => (
            <li key={s.file} className="flex h-32 items-center justify-center bg-ink px-5">
              <img
                src={`${import.meta.env.BASE_URL}sponsors/${s.file}`}
                alt={s.name}
                width={s.w}
                height={s.h}
                loading="lazy"
                className="h-auto max-w-full"
                style={{ width: s.width }}
              />
            </li>
          ))}
        </ul>
        <a href="#contact" className="mt-4 inline-block py-1 underline decoration-line-strong underline-offset-4 hover:decoration-brand-text">Become a sponsor</a>
      </div>
    </Section>
  )
}
