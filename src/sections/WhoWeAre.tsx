import { Section, SectionHeader } from '../components/ui'
import { SPONSORS } from '../data/site'

export function WhoWeAre() {
  return (
    <Section id="who">
      <SectionHeader title="Who we are" />
      <div>
        <p className="max-w-[40ch] text-2xl leading-snug md:text-3xl">
          UWASIC is a student design team at the University of Waterloo focused on ASIC and FPGA development.
        </p>
        <p className="mt-6 max-w-[62ch] text-lg text-muted">
          Members of the{' '}
          <a href="#teams" className="text-text underline decoration-line-strong underline-offset-4 hover:decoration-brand-text">digital and analog teams</a>{' '}
          work on circuit design, verification and physical layout for ASICs and FPGAs. The team fabricated and tested the Dino game on a Tiny Tapeout board.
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
