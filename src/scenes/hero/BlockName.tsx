import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SocBlock } from '../../data/socBlocks'
import { heroState } from './heroState'
import { range } from './scrollTimeline'

const FONT = '"Space Grotesk Variable", system-ui, sans-serif'
/** Texture pixels per micrometre of block. */
const DENSITY = 3
const MAX_SIZE = 30
const INK = '#0a0b0f'

/** Breaks a name into lines that fit the width at this font size, or null. */
function wrap(g: CanvasRenderingContext2D, words: string[], width: number) {
  const lines: string[] = []
  for (const word of words) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length && g.measureText(joined).width <= width) lines[lines.length - 1] = joined
    else if (g.measureText(word).width <= width) lines.push(word)
    else return null
  }
  return lines
}

/** Draws the name as large as the block allows. Tall, narrow blocks read sideways. */
function draw(canvas: HTMLCanvasElement, block: SocBlock, w: number, h: number) {
  const sideways = h > w * 2.5
  const [bw, bh] = sideways ? [h, w] : [w, h]
  canvas.width = w * DENSITY
  canvas.height = h * DENSITY
  const g = canvas.getContext('2d')!
  g.scale(DENSITY, DENSITY)
  g.translate(w / 2, h / 2)
  if (sideways) g.rotate(-Math.PI / 2)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  // Dark text on light blocks. Dark and see-through ones need light text.
  const c = new THREE.Color(block.color)
  const light = block.planned || 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.4
  g.fillStyle = light ? '#cdd0dc' : INK
  const words = block.name.split(' ')
  for (let size = MAX_SIZE; size >= 10; size -= 1) {
    g.font = `600 ${size}px ${FONT}`
    const lines = wrap(g, words, bw - 14)
    if (!lines || lines.length * size * 1.12 > bh - 10) continue
    lines.forEach((line, i) => g.fillText(line, 0, (i - (lines.length - 1) / 2) * size * 1.12))
    return
  }
}

/** The block's name, printed flat on its top face. */
export function BlockName({ block, x, z, w, h, top }: { block: SocBlock; x: number; z: number; w: number; h: number; top: { current: number } }) {
  const mesh = useRef<THREE.Mesh>(null)
  const { canvas, texture, material } = useMemo(() => {
    const canvas = document.createElement('canvas')
    draw(canvas, block, w, h)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { canvas, texture, material: new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0 }) }
  }, [block, w, h])

  // The canvas falls back to a system font until the web font is ready.
  useEffect(() => {
    let live = true
    document.fonts.load(`600 20px ${FONT}`).then(() => {
      if (!live) return
      draw(canvas, block, w, h)
      texture.needsUpdate = true
    })
    return () => { live = false }
  }, [canvas, texture, block, w, h])

  useFrame(() => {
    const o = range(heroState.p, 'blockNames')
    if (!mesh.current) return
    mesh.current.visible = o > 0
    mesh.current.position.y = top.current + 0.6
    material.opacity = o
  })

  return (
    <mesh ref={mesh} material={material} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
      <planeGeometry args={[w, h]} />
    </mesh>
  )
}
