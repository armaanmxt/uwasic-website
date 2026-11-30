import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOARD_PARTS } from '../../data/boardParts'
import { blockWorld, DIE_CENTER, SOC_BLOCKS } from '../../data/socBlocks'
import { SLAB_HEIGHT } from './Die'
import { heroState } from './heroState'
import { partLevel, range, tourPart } from './scrollTimeline'

const dom = {
  parts: [] as (HTMLDivElement | null)[],
  block: null as HTMLDivElement | null,
  line: null as SVGLineElement | null,
  card: null as HTMLDivElement | null,
  swatch: null as HTMLSpanElement | null,
  name: null as HTMLParagraphElement | null,
  desc: null as HTMLParagraphElement | null,
}

function Leader({ to, ref }: { to?: [number, number]; ref?: (el: SVGLineElement | null) => void }) {
  return (
    <svg className="absolute overflow-visible" width="1" height="1">
      <circle r="2.5" fill="var(--color-text)" />
      <line ref={ref} x1="0" y1="0" x2={to?.[0]} y2={to?.[1]} stroke="var(--color-muted)" strokeWidth="1" />
    </svg>
  )
}

/** DOM layer over the canvas. Positions are written by <LabelProjector>. */
export function HeroLabels({ mobile }: { mobile: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {!mobile && BOARD_PARTS.map((b, i) => (
        <div key={b.id} ref={(el) => { dom.parts[i] = el }} className="absolute top-0 left-0 opacity-0">
          <Leader to={[0, -30]} />
          <div className="absolute -top-[30px] left-0 -translate-x-1/2 -translate-y-full border border-line-strong bg-ink/90 px-2 py-1 whitespace-nowrap">
            <p className="font-mono text-xs">{b.label}</p>
          </div>
        </div>
      ))}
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

/** Lives inside the canvas and pins the DOM labels to projected 3D points. */
export function LabelProjector() {
  const size = useThree((s) => s.size)
  useFrame(({ camera }) => {
    const { p, active } = heroState
    const project = (x: number, y: number, z: number) => {
      v.set(x, y, z).project(camera)
      return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as const
    }

    const labelsOut = 1 - range(p, 'partLabelsOut')
    BOARD_PARTS.forEach((b, i) => {
      const el = dom.parts[i]
      if (!el) return
      const o = Math.min(1, partLevel(p, i, BOARD_PARTS.length) * 4) * labelsOut
      el.style.opacity = String(o)
      if (o === 0) return
      const [x, y] = project(DIE_CENTER.x + b.anchor[0], b.anchor[1], DIE_CENTER.z + b.anchor[2])
      el.style.transform = `translate(${x}px, ${y}px)`
    })

    // Phones have no room for eight tags, so the card names one part at a time.
    const part = size.width < 768 ? BOARD_PARTS[tourPart(p, BOARD_PARTS.length)] : undefined
    const block = active ? SOC_BLOCKS.find((b) => b.id === active) : null
    const { block: root, card, line, name, desc, swatch } = dom
    if (!root || !card || !line || !name || !desc || !swatch) return
    root.style.opacity = block || part ? '1' : '0'
    let anchor: [number, number, number]
    if (block) {
      const { x, z } = blockWorld(block)
      anchor = [x, SLAB_HEIGHT + 10, z]
    } else if (part) {
      anchor = [DIE_CENTER.x + part.anchor[0], part.anchor[1], DIE_CENTER.z + part.anchor[2]]
    } else return
    const id = (block ?? part)!.id
    if (shownId !== id || !name.textContent) {
      shownId = id
      name.textContent = block ? block.name : part!.label
      swatch.style.background = block ? block.color : SOC_BLOCKS.find((b) => b.id === part!.traces[0].block)!.color
    }
    // Scrolling only names things. Descriptions appear when a block is hovered.
    const detail = block && heroState.hovered === block.id ? block.description : ''
    if (desc.textContent !== detail) desc.textContent = detail
    desc.style.display = detail ? '' : 'none'
    const [px, py] = project(...anchor)
    root.style.transform = `translate(${px}px, ${py}px)`
    // In the clear strip above the tilted die.
    const wide = size.width >= 768
    const railRoom = size.width >= 1024 ? 190 : 24
    const left = wide ? Math.min(px + 40, size.width - railRoom - card.offsetWidth) : (size.width - card.offsetWidth) / 2
    const top = wide ? 84 : 72
    const dx = left - px
    const dy = top - py
    card.style.transform = `translate(${dx}px, ${dy}px)`
    line.setAttribute('x2', String(wide ? dx + 12 : dx + card.offsetWidth / 2))
    line.setAttribute('y2', String(dy + card.offsetHeight))
  })
  return null
}
