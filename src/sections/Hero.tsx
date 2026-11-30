import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Button } from '../components/ui'
import { heroProgress } from '../lib/heroProgress'
import { useMediaQuery, useReducedMotion } from '../lib/useMediaQuery'
import {
  CAMERA_ANCHOR,
  HERO_LENGTH,
  SCALE_LABELS,
  overlayOpacity,
  range,
  scalePower,
  type StageId,
} from '../scenes/hero/scrollTimeline'
import { BOARD_PARTS } from '../data/boardParts'
import { SOC_BLOCKS } from '../data/socBlocks'
import { HeroPlaceholder } from './HeroPlaceholder'

// Three.js is a separate chunk, so text and layout never wait for it.
const HeroScene = lazy(() => import('../scenes/hero/HeroScene'))

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

const COPY: { id: StageId; title: string; body: string; action?: ReactNode }[] = [
  {
    id: 'transistor',
    title: 'Design Chips. Build the Future.',
    body: 'UWASIC is a student design team at the University of Waterloo building real silicon, from transistor to tapeout.',
  },
  {
    id: 'cells',
    title: 'Start with one transistor.',
    body: 'New members learn how a hardware description becomes a circuit, and how engineers check it in simulation.',
  },
  {
    id: 'die',
    title: 'Two teams: Digital and Analog.',
    body: 'Digital writes and verifies RTL. Analog designs, simulates and lays out circuits at the transistor level.',
  },
  {
    id: 'board',
    title: 'Many projects, one team.',
    body: 'Ray tracing, 10G Ethernet, a game in silicon, analog building blocks, imaging. You choose what to work on.',
  },
  {
    id: 'camera',
    title: 'Real silicon, built by students.',
    body: 'Join the Discord, complete the onboarding and pick a project. You do not need a grad-level background.',
    action: <Button href="#join">Join the team</Button>,
  },
]

function StageText({ stage }: { stage: (typeof COPY)[number] }) {
  const Title = stage.id === 'transistor' ? 'h1' : 'h2'
  return (
    <>
      <Title
        className={
          stage.id === 'transistor'
            ? 'text-5xl leading-[1.02] font-semibold tracking-[-0.03em] md:text-7xl'
            : 'text-4xl leading-[1.05] font-medium tracking-[-0.02em] md:text-5xl'
        }
      >
        {stage.title}
      </Title>
      <p className="mt-5 max-w-[46ch] text-lg text-muted">{stage.body}</p>
    </>
  )
}

/** Stage 0 to 4 as plain stacked blocks, for prefers-reduced-motion. */
function StaticHero() {
  return (
    <section aria-label="Introduction" className="wrap pt-14">
      {COPY.map((s) => (
        <div key={s.id} id={s.id === 'camera' ? 'camera' : undefined} className="grid gap-8 border-b border-line py-16 md:grid-cols-2 md:items-center">
          <div>
            <StageText stage={s} />
            {s.action && <div className="mt-8">{s.action}</div>}
          </div>
          <div aria-hidden="true" className="flex aspect-video items-center justify-center border border-dashed border-line-strong font-mono text-xs text-todo">
            TODO: still frame, {s.id} (step 5)
          </div>
        </div>
      ))}
    </section>
  )
}

function PinnedHero() {
  const section = useRef<HTMLElement>(null)
  const overlays = useRef<Partial<Record<StageId, HTMLDivElement | null>>>({})
  const actions = useRef<Partial<Record<StageId, HTMLDivElement | null>>>({})
  const marker = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const [webgl] = useState(hasWebGL)
  const mobile = useMediaQuery('(max-width: 767px)')
  const length = mobile ? HERO_LENGTH.mobile : HERO_LENGTH.desktop

  // Pinning is CSS sticky, ScrollTrigger only reports progress. No pin spacer,
  // so nothing jumps when the hero releases into the content below.
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => heroProgress.set(self.progress),
      onRefresh: (self) => heroProgress.set(self.progress),
    })
    return () => st.kill()
  }, [length])

  useEffect(
    () =>
      heroProgress.subscribe((p) => {
        for (const { id } of COPY) {
          const o = overlayOpacity(p, id)
          const el = overlays.current[id]
          if (el) {
            el.style.opacity = String(o)
            el.style.transform = `translateY(${(1 - o) * 12}px)`
          }
          // Text stays available to screen readers; hidden buttons leave the tab order.
          const action = actions.current[id]
          if (action) action.style.visibility = o > 0.05 ? 'visible' : 'hidden'
        }
        if (glow.current) glow.current.style.opacity = String(range(p, 'glow'))
        if (hint.current) {
          hint.current.style.opacity = String(Math.max(0, 1 - p / 0.06))
        }
        const power = scalePower(p)
        const first = SCALE_LABELS[0].power
        const span = SCALE_LABELS[SCALE_LABELS.length - 1].power - first
        if (marker.current) marker.current.style.top = `${(1 - (power - first) / span) * 100}%`
      }),
    [],
  )

  const first = SCALE_LABELS[0].power
  const span = SCALE_LABELS[SCALE_LABELS.length - 1].power - first

  return (
    <section ref={section} aria-label="Introduction" className="relative" style={{ height: `${length * 100}svh` }}>
      <div id="camera" data-anchor className="absolute" style={{ top: `calc(${CAMERA_ANCHOR} * (100% - 100svh))`, scrollMarginTop: 0 }} />
      <div ref={sticky} className="sticky top-0 h-svh overflow-hidden">
        <div ref={glow} aria-hidden="true" className="hero-glow absolute inset-0 opacity-0" />
        {webgl ? (
          <Suspense fallback={null}>
            <HeroScene container={sticky} mobile={mobile} />
          </Suspense>
        ) : (
          <HeroPlaceholder />
        )}
        {/* Keeps the overlay text readable whatever the scene shows behind it. */}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        {/* The canvas labels are visual only; this is the same content for screen readers. */}
        <ul className="sr-only" aria-label="Camera SoC blocks">
          {SOC_BLOCKS.map((b) => <li key={b.id}>{b.name}: {b.description}</li>)}
        </ul>
        <ul className="sr-only" aria-label="Parts on the board">
          {BOARD_PARTS.map((b) => <li key={b.id}>{b.label}: {b.connection}</li>)}
        </ul>

        {/* Scale rail: where this frame sits between a transistor and a camera. */}
        <div aria-hidden="true" className="absolute top-24 right-10 bottom-24 hidden w-28 lg:block">
          <div className="absolute inset-y-0 right-0 w-px bg-line-strong" />
          {SCALE_LABELS.map((s) => (
            <div
              key={s.label}
              className="readout absolute right-0 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap"
              style={{ top: `${(1 - (s.power - first) / span) * 100}%` }}
            >
              <span>10<sup>{s.power}</sup> m, {s.label}</span>
              <span className="h-px w-3 bg-line-strong" />
            </div>
          ))}
          <div ref={marker} className="absolute -right-1 size-2.25 -translate-y-1/2 bg-brand" />
        </div>

        {COPY.map((s) => (
          <div
            key={s.id}
            ref={(el) => { overlays.current[s.id] = el }}
            className="wrap pointer-events-none absolute inset-x-0 bottom-24 md:bottom-20"
            style={{ opacity: overlayOpacity(0, s.id) }}
          >
            <div className={s.id === 'transistor' ? 'max-w-xl' : 'max-w-md'}>
              <StageText stage={s} />
              {s.action && (
                <div ref={(el) => { actions.current[s.id] = el }} className="pointer-events-auto mt-8">{s.action}</div>
              )}
            </div>
          </div>
        ))}

        <div className="wrap absolute inset-x-0 bottom-5 flex items-center justify-between lg:justify-start lg:gap-10">
          <a href="#who" className="py-2 font-mono text-sm underline decoration-line-strong underline-offset-4 hover:decoration-brand-text">
            Skip intro
          </a>
          <div ref={hint} className="readout" aria-hidden="true">Scroll ↓</div>
        </div>
      </div>
    </section>
  )
}

export function Hero() {
  return useReducedMotion() ? <StaticHero /> : <PinnedHero />
}
