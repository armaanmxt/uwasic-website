import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DIE, DIE_ORIGIN, SOC_BLOCKS } from '../../data/socBlocks'
import { SLAB_HEIGHT } from './Die'
import { heroState } from './heroState'
import { cellMaterial, glow } from './materials'
import { range, revealRadius } from './scrollTimeline'
import { PATCH } from './Transistor'

const ROW = 2.72
const HEIGHT = 0.34

/** Rows of cells with varied widths, like a placed standard-cell design. */
function buildCells(mobile: boolean) {
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const colors = SOC_BLOCKS.map((b) => glow(b.color))
  const at = (x: number, y: number) => SOC_BLOCKS.findIndex(({ rect: [bx, by, w, h] }) => x > bx && x < bx + w && y > by && y < by + h)
  const matrix: number[] = []
  const color: number[] = []
  const info: number[] = []
  const m = new THREE.Matrix4()
  const x0 = -DIE_ORIGIN.x + 14
  const x1 = DIE.width - DIE_ORIGIN.x - 14
  for (let j = Math.ceil((14 - DIE_ORIGIN.y) / ROW); j * ROW < DIE.height - DIE_ORIGIN.y - 14; j++) {
    // Row centre lines up with the modelled transistors (NMOS at z = 0).
    const z = j * ROW - 0.68
    for (let x = x0; x < x1; ) {
      const w = mobile ? 8 + Math.floor(rnd() * 16) / 2 : 2 + Math.floor(rnd() * 9) / 2
      const cx = x + w / 2
      const k = at(cx + DIE_ORIGIN.x, z + DIE_ORIGIN.y)
      const c = k >= 0 ? colors[k] : colors[0]
      m.makeScale(w - 0.06, HEIGHT, ROW - 0.04).setPosition(cx, 0, z)
      matrix.push(...m.elements)
      color.push(c.r, c.g, c.b)
      const inPatch = Math.abs(cx) < PATCH.x + w / 2 && z > -9.6 && z < 5.6
      info.push(rnd(), k >= 0 ? 1 : 0, inPatch ? 1 : 0, k >= 0 && SOC_BLOCKS[k].planned ? 1 : 0)
      x += w
    }
  }
  const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(color), 3))
  geometry.setAttribute('aInfo', new THREE.InstancedBufferAttribute(new Float32Array(info), 4))
  const count = info.length / 4
  const mesh = new THREE.InstancedMesh(geometry, cellMaterial(), count)
  mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(matrix), 16)
  mesh.frustumCulled = false
  return mesh
}

export function CellField({ mobile }: { mobile: boolean }) {
  const mesh = useMemo(() => buildCells(mobile), [mobile])
  const ref = useRef<THREE.InstancedMesh>(null)

  useFrame(({ clock }) => {
    const { p } = heroState
    const inst = ref.current
    if (!inst) return
    const out = range(p, 'cellsOut')
    const r = revealRadius(p)
    inst.visible = out < 1 && r > 6
    const u = (inst.material as THREE.ShaderMaterial).uniforms
    u.uReveal.value = r
    u.uPatch.value = range(p, 'transistorsToCells')
    u.uTint.value = range(p, 'tint')
    u.uRise.value = range(p, 'rise') * SLAB_HEIGHT
    u.uOut.value = out
    u.uTime.value = clock.elapsedTime
  })
  return <primitive object={mesh} ref={ref} />
}
