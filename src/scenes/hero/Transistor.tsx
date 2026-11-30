import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { solidMaterial } from './materials'
import { range, revealRadius } from './scrollTimeline'

/*
 * Planar MOSFET, 1 unit = 1 micrometre. Silicon surface is y = 0, current runs
 * along x, and the front face (z = FRONT) is a cutaway through the channel.
 */
const FRONT = 0.215
const PITCH = 0.5
const ROW = 2.72
const MINT = '#4fd6c0'
const RED = '#ff2a1f'
const METAL = '#c8bfa0'

const mats = {
  substrate: solidMaterial({ color: '#141a2c', edge: '#56608a', edgeAlpha: 0.8, opacity: 0.55 }),
  oxide: solidMaterial({ color: '#39415c', edge: '#6b7699', edgeAlpha: 0.5, opacity: 0.5 }),
  diffusion: solidMaterial({ color: '#1f6e63', edge: MINT, edgeAlpha: 0.9, opacity: 0.5 }),
  gateOxide: solidMaterial({ color: '#d6e4fb', emissive: '#3d4a66', edgeAlpha: 0 }),
  poly: solidMaterial({ color: '#a01414', edge: '#ff9088', edgeAlpha: 0.8 }),
  spacer: solidMaterial({ color: '#4a5470', edgeAlpha: 0.2, opacity: 0.45 }),
  contact: solidMaterial({ color: '#8e8a80', edge: '#e6dfc8', edgeAlpha: 0.5 }),
  metal: solidMaterial({ color: METAL, edge: '#fff4d2', edgeAlpha: 0.8 }),
  channel: new THREE.MeshBasicMaterial({ color: MINT, transparent: true, depthWrite: false }),
  // Neighbouring transistors: instanced, revealed outward.
  nPoly: solidMaterial({ color: '#841616', edge: '#dc6058', edgeAlpha: 0.5 }),
  nDiff: solidMaterial({ color: '#174a44', edge: '#2c8f80', edgeAlpha: 0.5 }),
  nContact: solidMaterial({ color: '#77736a', edgeAlpha: 0.2 }),
  nMetal: solidMaterial({ color: '#978f76', edge: '#d8ceac', edgeAlpha: 0.5 }),
}
const REVEALED = [mats.nPoly, mats.nDiff, mats.nContact, mats.nMetal]

const unit = new THREE.BoxGeometry(1, 1, 1)
// Unit box with its base on y = 0, so instances grow upward out of the silicon.
const based = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)

type Span = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number]

function Box({ span: [x0, x1, y0, y1, z0, z1], material, order }: { span: Span; material: THREE.Material; order?: number }) {
  return (
    <mesh
      geometry={unit}
      material={material}
      position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]}
      scale={[x1 - x0, y1 - y0, z1 - z0]}
      renderOrder={order}
    />
  )
}

const ELECTRONS = 150
/** Source contact, through the diffusion, along the channel, out of the drain. */
const PATH = new THREE.CatmullRomCurve3(
  [[-0.25, 0.2], [-0.25, 0.0], [-0.21, -0.055], [-0.11, -0.03], [-0.06, -0.01], [0.06, -0.01], [0.11, -0.03], [0.21, -0.055], [0.25, 0.0], [0.25, 0.2]]
    .map(([x, y]) => new THREE.Vector3(x, y, 0)),
)
const PATH_POINTS = PATH.getSpacedPoints(200)

function Electrons({ gate }: { gate: { current: number } }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const seeds = useMemo(
    () => Array.from({ length: ELECTRONS }, (_, i) => ({ t: i / ELECTRONS, z: Math.sin(i * 91.7) * 0.19, y: Math.sin(i * 37.1) * 0.5 + 0.5, s: 0.7 + 0.6 * Math.abs(Math.sin(i * 13.3)) })),
    [],
  )
  const phase = useRef(0)
  const m = useMemo(() => new THREE.Matrix4(), [])
  useFrame((state, dt) => {
    const inst = mesh.current
    if (!inst) return
    const g = gate.current
    phase.current += Math.min(dt, 0.05) * 0.2 * g
    const jitter = state.clock.elapsedTime * 3
    seeds.forEach((e, i) => {
      const t = (e.t + phase.current * e.s) % 1
      const pt = PATH_POINTS[Math.floor(t * 200)]
      // Deep in the diffusion they spread out; in the channel they hug the surface.
      const spread = Math.min(1, Math.max(0, (Math.abs(pt.x) - 0.06) / 0.1))
      const inChannel = Math.abs(pt.x) < 0.085
      const s = 0.0085 * (inChannel ? g : 1)
      const contact = pt.y > 0.0 ? 0.3 : 1
      m.makeScale(s, s, s)
      m.setPosition(
        pt.x + (pt.x < 0 ? -1 : 1) * spread * e.y * 0.1 * contact + Math.sin(jitter + i) * 0.003,
        pt.y - spread * e.y * 0.04 * contact + Math.cos(jitter * 1.1 + i * 2) * 0.003,
        e.z * (pt.y > 0 ? 0.25 : 1),
      )
      inst.setMatrixAt(i, m)
    })
    inst.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, ELECTRONS]} frustumCulled={false} renderOrder={5}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color={[1.1, 2.4, 2.2]} transparent toneMapped={false} />
    </instancedMesh>
  )
}

function Instances({ spans, material }: { spans: Span[]; material: THREE.Material }) {
  const set = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    const m = new THREE.Matrix4()
    spans.forEach(([x0, x1, y0, y1, z0, z1], i) => {
      m.makeScale(x1 - x0, y1 - y0, z1 - z0).setPosition((x0 + x1) / 2, y0, (z0 + z1) / 2)
      mesh.setMatrixAt(i, m)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  return <instancedMesh ref={set} args={[based, material, spans.length]} frustumCulled={false} />
}

/** Half-extent of the modelled neighbourhood. CellField leaves this area to us. */
export const PATCH = { x: 12, z: 8.4 }

function neighbours() {
  const poly: Span[] = []
  const diff: Span[] = []
  const contact: Span[] = []
  const metal: Span[] = []
  const cols = Math.floor(PATCH.x / PITCH)
  for (let j = -3; j <= 2; j++) {
    const n = j * ROW
    const p = n - 1.36
    const isHero = (i: number, isN: boolean) => j === 0 && isN && Math.abs(i) <= 1
    for (const [z, w, isN] of [[n, 0.25, true], [p, 0.34, false]] as const) {
      for (const [a, b] of j === 0 && isN ? [[-PATCH.x, -0.75], [0.75, PATCH.x]] : [[-PATCH.x, PATCH.x]]) {
        diff.push([a, b, 0, 0.012, z - w, z + w])
      }
    }
    metal.push([-PATCH.x, PATCH.x, 0.28, 0.36, n + 0.44, n + 0.92])
    for (let i = -cols; i <= cols; i++) {
      const x = i * PITCH
      if (!isHero(i, true)) poly.push([x - 0.075, x + 0.075, 0, 0.15, p - 0.5, n + 0.36])
      const cx = x + 0.25
      const free = !(j === 0 && Math.abs(cx) < 0.8)
      if (free) contact.push([cx - 0.06, cx + 0.06, 0.012, 0.28, n - 0.06, n + 0.06])
      contact.push([cx - 0.06, cx + 0.06, 0.012, 0.28, p - 0.06, p + 0.06])
      const h = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1
      if (free && h > 0.5) metal.push([cx - 0.085, cx + 0.085, 0.28, 0.36, p - 0.3, n + (h > 0.8 ? 0.5 : 0.2)])
    }
  }
  return { poly, diff, contact, metal }
}

export function Transistor() {
  const root = useRef<THREE.Group>(null)
  const gate = useRef(0)
  const n = useMemo(neighbours, [])

  useFrame(({ clock }) => {
    const { p } = heroState
    const visible = range(p, 'transistorsToCells') < 1
    if (root.current) root.current.visible = visible
    if (!visible) return
    const wave = Math.sin(clock.elapsedTime * 1.3) * 0.5 + 0.5
    const g = THREE.MathUtils.smoothstep(wave, 0.2, 0.6)
    gate.current = g
    mats.channel.opacity = 0.85 * g
    mats.channel.color.set(MINT).multiplyScalar(1 + g)
    mats.poly.uniforms.uEmissive.value.set(RED).multiplyScalar(0.35 * g)
    mats.gateOxide.uniforms.uEmissive.value.set('#d6e4fb').multiplyScalar(0.15 + 0.7 * g)
    const r = revealRadius(p)
    REVEALED.forEach((m) => { m.uniforms.uReveal.value = r })
  })

  return (
    <group ref={root}>
      {/* Opaque first, then the translucent silicon around it. */}
      <Box span={[-0.075, 0.075, 0, 0.014, -0.25, FRONT]} material={mats.gateOxide} />
      <Box span={[-0.075, 0.075, 0.014, 0.16, -0.44, FRONT]} material={mats.poly} />
      {[-0.25, 0.25].map((x) => (
        <group key={x}>
          <Box span={[x - 0.06, x + 0.06, 0, 0.28, -0.14, -0.02]} material={mats.contact} />
          <Box span={[x - 0.06, x + 0.06, 0, 0.28, 0.04, 0.16]} material={mats.contact} />
        </group>
      ))}
      <Box span={[-0.335, -0.165, 0.28, 0.36, -0.55, 0.2]} material={mats.metal} />
      <Box span={[0.165, 0.335, 0.28, 0.36, -0.22, 0.2]} material={mats.metal} />
      <Box span={[0.165, 0.56, 0.28, 0.36, -0.22, -0.05]} material={mats.metal} />
      <Box span={[-0.05, 0.05, 0.16, 0.28, -0.4, -0.3]} material={mats.contact} />
      <Box span={[-0.085, 0.085, 0.28, 0.36, -0.55, -0.27]} material={mats.metal} />

      <Box span={[-0.72, 0.72, -0.5, 0, -0.55, FRONT]} material={mats.substrate} order={1} />
      <Box span={[-0.72, -0.42, -0.2, 0.001, -0.549, FRONT + 0.001]} material={mats.oxide} order={2} />
      <Box span={[0.42, 0.72, -0.2, 0.001, -0.549, FRONT + 0.001]} material={mats.oxide} order={2} />
      <Box span={[-0.42, -0.07, -0.13, 0.002, -0.25, FRONT + 0.002]} material={mats.diffusion} order={3} />
      <Box span={[0.07, 0.42, -0.13, 0.002, -0.25, FRONT + 0.002]} material={mats.diffusion} order={3} />
      <Box span={[-0.072, 0.072, -0.02, -0.001, -0.25, FRONT + 0.003]} material={mats.channel} order={4} />
      <Box span={[-0.112, -0.076, 0.002, 0.13, -0.25, FRONT]} material={mats.spacer} order={4} />
      <Box span={[0.076, 0.112, 0.002, 0.13, -0.25, FRONT]} material={mats.spacer} order={4} />
      <Electrons gate={gate} />

      <Instances spans={n.diff} material={mats.nDiff} />
      <Instances spans={n.poly} material={mats.nPoly} />
      <Instances spans={n.contact} material={mats.nContact} />
      <Instances spans={n.metal} material={mats.nMetal} />
    </group>
  )
}
