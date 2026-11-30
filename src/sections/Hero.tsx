import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Button } from '../components/ui'
import { hasWebGL } from '../lib/hasWebGL'
import { heroProgress } from '../lib/heroProgress'
import { useMediaQuery, useReducedMotion } from '../lib/useMediaQuery'
import {
  CAMERA_ANCHOR,
  HERO_LENGTH,
  overlayOpacity,
  range,
  type StageId,
} from '../scenes/hero/scrollTimeline'
import { BOARD_PARTS } from '../data/boardParts'
import { SOC_BLOCKS } from '../data/socBlocks'
import { HeroPlaceholder } from './HeroPlaceholder'

// Three.js is a separate chunk, so text and layout never wait for it.
const HeroScene = lazy(() => import('../scenes/hero/HeroScene'))

type BannerStage = Extract<StageId, 'transistor' | 'camera'>

const COPY: { id: BannerStage; title: string; body?: string; action?: ReactNode }[] = [
  {
    id: 'transistor',
    title: 'UWASIC',
    body: 'The University of Waterloo’s student team for ASIC and FPGA design.',
  },
  {
    id: 'camera',
    title: 'Explore UWASIC',
    action: <Button href="#join">Join the team</Button>,
  },
]

function StageText({ stage, bodyRef }: { stage: (typeof COPY)[number]; bodyRef?: (el: HTMLParagraphElement | null) => void }) {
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
      {stage.body && <p ref={bodyRef} className="mt-5 max-w-[46ch] text-lg text-muted">{stage.body}</p>}
    </>
  )
}

/** Intro and final banners as plain stacked blocks for reduced motion. */
function StaticHero() {
  return (
    <section aria-label="Introduction" className="wrap pt-14">
      {COPY.map((s) => (
        <div key={s.id} id={s.id === 'camera' ? 'camera' : undefined} className="max-w-3xl border-b border-line py-16">
          <div>
            <StageText stage={s} />
            {s.action && <div className="mt-8">{s.action}</div>}
          </div>
        </div>
      ))}
    </section>
  )
}

function PinnedHero() {
  const section = useRef<HTMLElement>(null)
  const prefix = useRef<HTMLSpanElement>(null)
  const joinAction = useRef<HTMLDivElement>(null)
  const cameraCallout = useRef<HTMLDivElement>(null)
  const openingDescription = useRef<HTMLParagraphElement>(null)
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
        const ending = overlayOpacity(p, 'camera')
        const reveal = ending * ending * (3 - 2 * ending)
        if (prefix.current) {
          const width = prefix.current.firstElementChild?.getBoundingClientRect().width ?? 0
          prefix.current.style.width = `${width * reveal}px`
          prefix.current.style.visibility = reveal > 0 ? 'visible' : 'hidden'
        }
        if (joinAction.current) {
          joinAction.current.style.opacity = String(reveal)
          joinAction.current.style.visibility = reveal > 0.95 ? 'visible' : 'hidden'
        }
        if (cameraCallout.current) {
          const opacity = Math.max(0, Math.min(1, (p - 0.855) / 0.04))
          cameraCallout.current.style.opacity = String(opacity)
          cameraCallout.current.style.visibility = opacity > 0 ? 'visible' : 'hidden'
        }
        if (openingDescription.current) {
          openingDescription.current.style.opacity = String(overlayOpacity(p, 'transistor'))
        }
        if (glow.current) glow.current.style.opacity = String(range(p, 'glow'))
        if (hint.current) {
          hint.current.style.opacity = String(Math.max(0, 1 - p / 0.06))
        }
      }),
    [],
  )

  return (
    <section ref={section} data-intro aria-label="Introduction" className="relative" style={{ height: `${length * 100}svh` }}>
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
        <ul className="sr-only" aria-label="Camera ASIC blocks">
          {SOC_BLOCKS.map((b) => <li key={b.id}>{b.name}: {b.description}</li>)}
        </ul>
        <ul className="sr-only" aria-label="Parts on the board">
          {BOARD_PARTS.map((b) => <li key={b.id}>{b.label}: {b.connection}</li>)}
        </ul>

        {webgl && (
          <div ref={cameraCallout} className="pointer-events-none invisible absolute top-[18%] right-[5%] opacity-0 md:top-[20%] md:right-[13%]">
            <span className="rounded-sm bg-ink/80 px-2 py-1 font-mono text-xs text-text">One of our upcoming projects!</span>
            <svg aria-hidden="true" viewBox="0 0 68 42" width="68" height="42" className="ml-auto mr-5 block text-muted">
              <path d="M66 2 3 39m0 0 4-9m-4 9 10-1" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
        )}

        <div className="wrap pointer-events-none absolute inset-x-0 bottom-24 md:bottom-20">
          <h1 className={`flex items-baseline whitespace-nowrap text-5xl leading-[1.02] font-semibold tracking-[-0.03em] md:text-7xl`}>
            <span ref={prefix} className="invisible inline-flex w-0 shrink-0 justify-end overflow-hidden text-[0.72em] sm:text-[1em]">
              <span className="shrink-0 pr-[0.24em]">Explore{' '}</span>
            </span>
            UWASIC
          </h1>
          <div className="relative">
            <p ref={openingDescription} className="mt-5 max-w-[46ch] text-lg text-muted">{COPY[0].body}</p>
            <div ref={joinAction} className="pointer-events-auto invisible absolute top-0 left-0 opacity-0">
              <Button href="#join">Join the team</Button>
            </div>
          </div>
        </div>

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

