import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { blockWorld, SOC_BLOCKS } from '../../data/socBlocks'
import { SLAB_HEIGHT } from './Die'
import { heroState } from './heroState'

const dom = {
  block: null as HTMLDivElement | null,
  line: null as SVGLineElement | null,
  card: null as HTMLDivElement | null,
  swatch: null as HTMLSpanElement | null,
  name: null as HTMLParagraphElement | null,
  desc: null as HTMLParagraphElement | null,
}

function Leader({ ref }: { ref: (el: SVGLineElement | null) => void }) {
  return (
    <svg className="absolute overflow-visible" width="1" height="1">
      <circle r="2.5" fill="var(--color-text)" />
      <line ref={ref} x1="0" y1="0" stroke="var(--color-muted)" strokeWidth="1" />
    </svg>
  )
}

/** Card for the hovered chip block. Its position is written by <LabelProjector>. */
export function HeroLabels() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={(el) => { dom.block = el }} className="absolute top-0 left-0 opacity-0 transition-opacity duration-150">
        <Leader ref={(el) => { dom.line = el }} />
        <div ref={(el) => { dom.card = el }} className="absolute top-0 left-0 w-max max-w-60 border border-line-strong bg-ink/95 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span ref={(el) => { dom.swatch = el }} className="size-2.5 shrink-0" />
            <p ref={(el) => { dom.name = el }} className="font-mono text-sm leading-snug" />
          </div>
          <p ref={(el) => { dom.desc = el }} className="mt-1.5 text-sm leading-snug text-muted" />
        </div>
      </div>
    </div>
  )
}

const v = new THREE.Vector3()
let shownId: string | null = null

/** Lives inside the canvas and pins the card to the hovered block. */
export function LabelProjector() {
  const size = useThree((s) => s.size)
  useFrame(({ camera }) => {
    const { active } = heroState
    const project = (x: number, y: number, z: number) => {
      v.set(x, y, z).project(camera)
      return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as const
    }

    const block = active ? SOC_BLOCKS.find((b) => b.id === active) : null
    const { block: root, card, line, name, desc, swatch } = dom
    if (!root || !card || !line || !name || !desc || !swatch) return
    root.style.opacity = block ? '1' : '0'
    if (!block) return
    if (shownId !== block.id || !name.textContent) {
      shownId = block.id
      name.textContent = block.name
      desc.textContent = block.description
      swatch.style.background = block.color
    }
    const { x, z } = blockWorld(block)
    const [px, py] = project(x, SLAB_HEIGHT + 10, z)
    root.style.transform = `translate(${px}px, ${py}px)`
    // In the clear strip above the tilted die.
    const wide = size.width >= 768
    const left = wide ? Math.min(px + 40, size.width - 24 - card.offsetWidth) : (size.width - card.offsetWidth) / 2
    const top = wide ? 84 : 72
    const dx = left - px
    const dy = top - py
    card.style.transform = `translate(${dx}px, ${dy}px)`
    line.setAttribute('x2', String(wide ? dx + 12 : dx + card.offsetWidth / 2))
    line.setAttribute('y2', String(dy + card.offsetHeight))
  })
  return null
}
