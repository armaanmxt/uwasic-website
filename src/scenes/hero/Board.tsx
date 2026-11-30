import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOARD, BOARD_PARTS, type Trace } from '../../data/boardParts'
import { DIE, SOC_BLOCKS } from '../../data/socBlocks'
import { PAD_POSITIONS } from './Die'
import { merge, offsetPolyline, ribbon, roundedRect, logoGeometry } from './geometry'
import { heroState } from './heroState'
import { fade, glow, screenMaterial, solidMaterial, traceMaterial } from './materials'
import { partLevel, range } from './scrollTimeline'

/*
 * Everything here is relative to the die centre, in micrometres. The die's
 * underside is y = -30 and the board surface is BOARD.top.
 */
const GOLD = '#c8a45c'
const PKG = 4000

const pkg = {
  body: solidMaterial({ color: '#14161d', edge: '#59617d', edgeAlpha: 0.8 }),
  wall: new THREE.MeshStandardMaterial({ color: '#171a22', roughness: 0.6, metalness: 0.2, envMapIntensity: 0.5 }),
  paddle: solidMaterial({ color: '#5f5136', edge: GOLD, edgeAlpha: 0.7 }),
  lead: solidMaterial({ color: '#8c7443', edge: '#f0d9a0', edgeAlpha: 0.5 }),
  ink: new THREE.MeshBasicMaterial({ color: '#c3c8d6' }),
  inkRed: new THREE.MeshBasicMaterial({ color: '#d40000' }),
  wire: new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uDraw: { value: 0 }, uOpacity: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN;
      void main() { vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uDraw; varying vec2 vUv; varying vec3 vN;
      void main() {
        if (vUv.x > uDraw) discard;
        gl_FragColor = vec4(vec3(0.72, 0.5, 0.2) * (0.35 + 0.75 * pow(max(vN.y, 0.0), 2.0) + 0.25 * vN.z), 1.0);
        #include <colorspace_fragment>
      }`,
  }),
}
const lidMat = new THREE.MeshStandardMaterial({ color: '#12141a', roughness: 0.55, metalness: 0.15, envMapIntensity: 0.6 })

const brd = {
  pcb: new THREE.MeshStandardMaterial({ color: '#0b2a20', roughness: 0.55, metalness: 0.15, envMapIntensity: 0.5 }),
  rim: new THREE.LineBasicMaterial({ color: '#4d8a70' }),
  chip: solidMaterial({ color: '#181b24', edge: '#6b7390', edgeAlpha: 0.8 }),
  metal: solidMaterial({ color: '#7d8494', edge: '#d7dbe6', edgeAlpha: 0.7 }),
  dark: solidMaterial({ color: '#0d0f15', edge: '#4a516a', edgeAlpha: 0.7 }),
  gold: solidMaterial({ color: '#a3803c', edge: '#f2d594', edgeAlpha: 0.5 }),
  passive: solidMaterial({ color: '#6b5a40', edge: '#c9b48c', edgeAlpha: 0.4 }),
  sensor: solidMaterial({ color: '#17463f', emissive: '#0f3d36', edge: '#7ff0dc', edgeAlpha: 0.9 }),
  card: solidMaterial({ color: '#b98489', edge: '#f7d8dc', edgeAlpha: 0.8 }),
  ribbon: solidMaterial({ color: '#7a5528', edge: '#d49a55', edgeAlpha: 0.5 }),
  button: solidMaterial({ color: '#5f9a62', edge: '#cdf5cd', edgeAlpha: 0.8 }),
}

const unit = new THREE.BoxGeometry(1, 1, 1)

function Box({ at, size, material }: { at: [number, number, number]; size: [number, number, number]; material: THREE.Material }) {
  return <mesh geometry={unit} material={material} position={at} scale={size} />
}

function Many({ items, material }: { items: { at: [number, number, number]; size: [number, number, number] }[]; material: THREE.Material }) {
  const set = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    const m = new THREE.Matrix4()
    items.forEach(({ at, size }, i) => mesh.setMatrixAt(i, m.makeScale(...size).setPosition(...at)))
    mesh.instanceMatrix.needsUpdate = true
  }
  return <instancedMesh ref={set} args={[unit, material, items.length]} frustumCulled={false} />
}

/** Where each die pad's bond wire lands on the lead frame. */
const LEADS = PAD_POSITIONS.map(([x, z]) => {
  const side = Math.abs(z) > DIE.height / 2 - 30
  return side
    ? { from: [x, z], to: [x * 4.4, Math.sign(z) * 1330], along: 'z' as const }
    : { from: [x, z], to: [Math.sign(x) * 1330, z * 3.9], along: 'x' as const }
})

function bondWires() {
  return merge(
    LEADS.map(({ from, to }) => {
      const curve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(from[0], 2, from[1]),
        new THREE.Vector3(from[0] + (to[0] - from[0]) * 0.12, 210, from[1] + (to[1] - from[1]) * 0.12),
        new THREE.Vector3(from[0] + (to[0] - from[0]) * 0.6, 170, from[1] + (to[1] - from[1]) * 0.6),
        new THREE.Vector3(to[0], -88, to[1]),
      )
      return new THREE.TubeGeometry(curve, 20, 7, 6)
    }),
  )
}

function packageWall() {
  const outer = roundedRect(PKG, PKG, 120)
  outer.holes.push(roundedRect(PKG - 560, PKG - 560, 120))
  return new THREE.ExtrudeGeometry(outer, { depth: 380, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -150, 0)
}

function Package() {
  const group = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const geo = useMemo(() => ({ wires: bondWires(), wall: packageWall(), word: logoGeometry(680, 6) }), [])
  const fingers = useMemo(
    () => LEADS.map(({ to, along }) => ({
      at: [along === 'x' ? Math.sign(to[0]) * 1500 : to[0], -110, along === 'z' ? Math.sign(to[1]) * 1500 : to[1]] as [number, number, number],
      size: (along === 'x' ? [460, 40, 110] : [110, 40, 460]) as [number, number, number],
    })),
    [],
  )
  const feet = useMemo(
    () => LEADS.map(({ to, along }) => ({
      at: [along === 'x' ? Math.sign(to[0]) * 2030 : to[0], -205, along === 'z' ? Math.sign(to[1]) * 2030 : to[1]] as [number, number, number],
      size: (along === 'x' ? [160, 90, 110] : [110, 90, 160]) as [number, number, number],
    })),
    [],
  )

  useFrame(() => {
    const { p } = heroState
    const k = range(p, 'packageIn')
    if (!group.current || !lid.current) return
    group.current.visible = k > 0
    // Rises to meet the die.
    group.current.position.y = -900 * (1 - k) ** 2
    for (const m of [pkg.body, pkg.wall, pkg.paddle, pkg.lead]) fade(m, k)
    pkg.wire.uniforms.uDraw.value = range(p, 'bondWires')
    const l = range(p, 'lid')
    lid.current.visible = l > 0
    lid.current.position.y = 900 * (1 - l) ** 2
    fade(lidMat, l)
    fade(pkg.ink, l)
    fade(pkg.inkRed, l)
  })

  return (
    <group ref={group}>
      <Box at={[0, -190, 0]} size={[PKG - 40, 100, PKG - 40]} material={pkg.body} />
      <Box at={[0, -86, 0]} size={[1700, 108, 1700]} material={pkg.paddle} />
      <mesh geometry={geo.wall} material={pkg.wall} />
      <Many items={fingers} material={pkg.lead} />
      <Many items={feet} material={pkg.lead} />
      <mesh geometry={geo.wires} material={pkg.wire} />
      <group ref={lid}>
        <mesh geometry={unit} material={lidMat} position={[0, 250, 0]} scale={[PKG - 60, 60, PKG - 60]} />
        <mesh geometry={geo.word.white} material={pkg.ink} position={[0, 282, -150]} />
        <mesh geometry={geo.word.red} material={pkg.inkRed} position={[0, 282, -150]} />
        <mesh material={pkg.ink} position={[-1600, 284, 1600]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[110, 24]} /></mesh>
      </group>
    </group>
  )
}

function Traces({ trace, index }: { trace: Trace; index: number }) {
  const { geometry, material } = useMemo(() => {
    const block = SOC_BLOCKS.find((b) => b.id === trace.block)!
    const lines = Array.from({ length: trace.lines }, (_, i) =>
      ribbon(offsetPolyline(trace.points, (i - (trace.lines - 1) / 2) * 250), 120),
    )
    return { geometry: merge(lines), material: traceMaterial(glow(block.color), trace.flow) }
  }, [trace])
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
    material.uniforms.uLevel.value = partLevel(heroState.p, index, BOARD_PARTS.length)
    material.uniforms.uOpacity.value = range(heroState.p, 'boardIn') * (1 - range(heroState.p, 'solid'))
  })
  return <mesh geometry={geometry} material={material} position={[0, BOARD.top + 30, 0]} renderOrder={2} />
}

function pcbGeometry() {
  const s = roundedRect(BOARD.width, BOARD.depth, 1800)
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    s.holes.push(new THREE.Path().absarc(x * (BOARD.width / 2 - 1700), y * (BOARD.depth / 2 - 1700), 650, 0, Math.PI * 2, true))
  }
  return new THREE.ExtrudeGeometry(s, { depth: BOARD.thickness, bevelEnabled: false, curveSegments: 24 })
    .rotateX(-Math.PI / 2)
    .translate(0, BOARD.top - BOARD.thickness, 0)
}

/** Decoupling parts scattered where no part or trace is. */
function passives() {
  const keepOut: [number, number, number, number][] = [
    [-17000, -8400, -4400, 4400], [7900, 14200, -9500, -3400], [8300, 13600, -3600, 600], [9600, 21000, 400, 9800],
    [5000, 9000, 8000, 11600], [-7500, 5200, 9000, 13000], [-19500, -11500, 7400, 11600], [-6500, 9000, -13000, -10800], [-2700, 2700, -2700, 2700],
  ]
  const near = (x: number, z: number) =>
    BOARD_PARTS.some((b) => b.traces.some((t) => t.points.some((a, i) => {
      if (!i) return false
      const o = t.points[i - 1]
      const len2 = (a[0] - o[0]) ** 2 + (a[1] - o[1]) ** 2
      const k = THREE.MathUtils.clamp(((x - o[0]) * (a[0] - o[0]) + (z - o[1]) * (a[1] - o[1])) / len2, 0, 1)
      return Math.hypot(x - o[0] - k * (a[0] - o[0]), z - o[1] - k * (a[1] - o[1])) < 700 + t.lines * 130
    })))
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const out: { at: [number, number, number]; size: [number, number, number] }[] = []
  for (let tries = 0; out.length < 90 && tries < 4000; tries++) {
    const x = Math.round(((rnd() - 0.5) * (BOARD.width - 4000)) / 900) * 900
    const z = Math.round(((rnd() - 0.5) * (BOARD.depth - 3000)) / 900) * 900
    if (keepOut.some(([a, b, c, d]) => x > a && x < b && z > c && z < d) || near(x, z)) continue
    if (Math.abs(x) > BOARD.width / 2 - 3400 && Math.abs(z) > BOARD.depth / 2 - 3400) continue
    if (out.some((o) => Math.hypot(o.at[0] - x, o.at[2] - z) < 1100)) continue
    out.push({ at: [x, BOARD.top + 180, z], size: rnd() > 0.5 ? [700, 360, 400] : [400, 360, 700] })
  }
  return out
}

/** Screen panel. Lies flat past the board's top edge, then folds behind it. */
export const SCREEN = { x: 2000, w: 24000, h: 15000, hingeZ: -13000, hingeY: -5600 }
const screenMat = screenMaterial()

export function Screen() {
  const hinge = useRef<THREE.Group>(null)
  const ribbonMesh = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const { p } = heroState
    if (!hinge.current || !ribbonMesh.current) return
    const shown = range(p, 'boardIn')
    hinge.current.visible = shown > 0
    const t = THREE.MathUtils.smootherstep(range(p, 'screenFold'), 0, 1)
    hinge.current.rotation.x = -Math.PI * t
    ribbonMesh.current.visible = t < 0.9
    screenMat.uniforms.uTime.value = clock.elapsedTime
    screenMat.uniforms.uOn.value = partLevel(p, 1, BOARD_PARTS.length) * shown
    // Edge-on halfway through the fold, so the picture can turn the right way up unseen.
    screenMat.uniforms.uFlip.value = t > 0.5 ? 1 : 0
    for (const m of [brd.ribbon]) fade(m, shown)
  })
  const { x, w, h, hingeZ, hingeY } = SCREEN
  const y = -hingeY + 100
  return (
    <group ref={hinge} position={[x, hingeY, hingeZ]}>
      <Box at={[0, y - 500, -2000 - h / 2]} size={[w + 1400, 900, h + 1400]} material={brd.dark} />
      <mesh material={screenMat} position={[0, y, -2000 - h / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh ref={ribbonMesh} geometry={unit} material={brd.ribbon} position={[-1000, y - 320, 100]} scale={[4600, 80, 4400]} />
    </group>
  )
}

function Pcb() {
  const group = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const pcb = pcbGeometry()
    return { pcb, rim: new THREE.EdgesGeometry(pcb, 40), parts: passives() }
  }, [])
  const pins = useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({ at: [-17800 + (i % 5) * 1150, 1000, 8950 + Math.floor(i / 5) * 1150] as [number, number, number], size: [320, 2600, 320] as [number, number, number] })),
    [],
  )
  useFrame(() => {
    const { p } = heroState
    const k = range(p, 'boardIn')
    if (!group.current) return
    // Sealed inside once the body is solid.
    group.current.visible = k > 0 && range(p, 'solid') < 1
    for (const m of Object.values(brd)) fade(m, k)
  })
  const t = BOARD.top
  return (
    <group ref={group}>
      <mesh geometry={geo.pcb} material={brd.pcb} />
      <lineSegments geometry={geo.rim} material={brd.rim} />
      <Many items={geo.parts} material={brd.passive} />
      {BOARD_PARTS.flatMap((part, i) => part.traces.map((tr, j) => <Traces key={`${part.id}${j}`} trace={tr} index={i} />))}

      {/* Image sensor */}
      <Box at={[-12500, t + 400, 0]} size={[7000, 800, 7000]} material={brd.dark} />
      <Box at={[-12500, t + 850, 0]} size={[5200, 120, 4200]} material={brd.sensor} />
      {/* PSRAM, SPI flash */}
      <Box at={[11000, t + 450, -6000]} size={[5000, 800, 4000]} material={brd.chip} />
      <Many items={Array.from({ length: 12 }, (_, i) => ({ at: [11000 + (i < 6 ? -2650 : 2650), t + 150, -7500 + (i % 6) * 600], size: [420, 220, 260] }))} material={brd.metal} />
      <Box at={[11000, t + 400, -1500]} size={[3800, 700, 3000]} material={brd.chip} />
      <Many items={Array.from({ length: 8 }, (_, i) => ({ at: [11000 + (i < 4 ? -2050 : 2050), t + 150, -2500 + (i % 4) * 660], size: [420, 220, 280] }))} material={brd.metal} />
      {/* SD slot with a card half in */}
      <Box at={[15200, t + 650, 5000]} size={[9200, 1200, 8400]} material={brd.metal} />
      <Box at={[19800, t + 650, 5000]} size={[5200, 700, 7000]} material={brd.card} />
      {/* Oscillator */}
      <Box at={[7000, t + 350, 9600]} size={[2600, 600, 1900]} material={brd.metal} />
      {/* Buttons and thumbwheel */}
      {[-5500, -3000, -500].map((x) => (
        <group key={x}>
          <Box at={[x, t + 350, 11000]} size={[1800, 600, 1800]} material={brd.metal} />
          <Box at={[x, t + 850, 11000]} size={[900, 500, 900]} material={brd.button} />
        </group>
      ))}
      <mesh material={brd.button} position={[2600, t + 900, 11000]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1000, 1000, 1400, 24]} /></mesh>
      {/* Debug header, screen connector */}
      <Box at={[-15500, t + 500, 9500]} size={[6000, 900, 2600]} material={brd.dark} />
      <Many items={pins} material={brd.gold} />
      <Box at={[1000, t + 450, -12000]} size={[6400, 800, 1300]} material={brd.dark} />
    </group>
  )
}

export function Board() {
  return (
    <>
      <Package />
      <Pcb />
    </>
  )
}
