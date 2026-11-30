import { useEffect, useRef } from 'react'
import { heroProgress } from '../lib/heroProgress'
import { SCALE_LABELS, scalePower } from '../scenes/hero/scrollTimeline'

/**
 * TODO (steps 2 and 3): replaced by the Three.js canvas. Nested frames scale
 * by powers of ten so the pacing in scrollTimeline.ts can be judged already.
 */
export function HeroPlaceholder() {
  const frames = useRef<(HTMLDivElement | null)[]>([])

  useEffect(
    () =>
      heroProgress.subscribe((p) => {
        const power = scalePower(p)
        const base = Math.min(window.innerWidth, window.innerHeight) * 0.42
        SCALE_LABELS.forEach((s, i) => {
          const el = frames.current[i]
          if (!el) return
          const size = base * 10 ** (s.power - power)
          const shown = size > 6 && size < base * 8
          el.style.visibility = shown ? 'visible' : 'hidden'
          if (!shown) return
          el.style.width = el.style.height = `${size}px`
          el.style.opacity = String(Math.min(1, size / (base * 0.2)))
        })
      }),
    [],
  )

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {SCALE_LABELS.map((s, i) => (
        <div
          key={s.label}
          ref={(el) => { frames.current[i] = el }}
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 border border-line-strong md:top-1/2 md:left-[64%]"
        >
          <span className="readout absolute -top-6 left-0 whitespace-nowrap">{s.label}</span>
        </div>
      ))}
      <p className="absolute top-20 left-5 font-mono text-xs text-todo md:left-10">TODO: 3D scene, steps 2 and 3</p>
    </div>
  )
}
