import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { blockWorld, DIE, DIE_CENTER, DIE_ORIGIN, SOC_BLOCKS, type SocBlock } from '../../data/socBlocks'
import { heroState } from './heroState'
import { glow, pulseMaterial, slabMaterial, solidMaterial } from './materials'
import { range } from './scrollTimeline'

export const SLAB_HEIGHT = 16
const LIFT = 10

const baseMat = solidMaterial({ color: '#0c0f18', edge: '#5a6384', edgeAlpha: 0.9, opacity: 0.999, depthWrite: true })
const padMat = solidMaterial({ color: '#8f8668', edge: '#e6dcb8', edgeAlpha: 0.6 })
const box = new THREE.BoxGeometry(1, 1, 1)

function Slab({ block }: { block: SocBlock }) {
  const { x, z, w, h } = blockWorld(block)
  const mesh = useRef<THREE.Mesh>(null)
  const outline = useRef<THREE.LineSegments>(null)
  const state = useRef({ lift: 0, level: 1 })
  const color = useMemo(() => glow(block.color), [block.color])
  const material = useMemo(() => slabMaterial(color, [w, h], block.planned), [color, w, h, block.planned])

  // Planned blocks: dashed edges, matching the diagram. Built at true size so dashes stay even.
  const dashed = useMemo(() => {
    if (!block.planned) return null
    const lines = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, SLAB_HEIGHT, h)),
      new THREE.LineDashedMaterial({ color: block.color, dashSize: 7, gapSize: 5 }),
    )
    lines.computeLineDistances()
    return lines
  }, [block, w, h])

  useFrame((_, dt) => {
    const m = mesh.current
    if (!m) return
    const rise = range(heroState.p, 'rise')
    const shown = range(heroState.p, 'tint') > 0.9
    m.visible = shown
    const { active } = heroState
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 9)
    const s = state.current
    s.lift += ((active === block.id ? LIFT : 0) - s.lift) * k
    s.level += ((active === null ? 1 : active === block.id ? 1.3 : 0.42) - s.level) * k
    const height = Math.max(0.05, rise * SLAB_HEIGHT)
    m.scale.set(w, height, h)
    m.position.set(x, height / 2 - 0.02 + s.lift, z)
    material.uniforms.uLevel.value = s.level
    if (outline.current) {
      outline.current.visible = shown && rise > 0.4
      outline.current.position.set(x, SLAB_HEIGHT / 2 + s.lift, z)
    }
  })

  return (
    <>
      <mesh
        ref={mesh}
        geometry={box}
        material={material}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (e.pointerType === 'mouse' && range(heroState.p, 'rise') === 1) heroState.hovered = block.id
        }}
        onPointerOut={() => { if (heroState.hovered === block.id) heroState.hovered = null }}
      />
      {dashed && <primitive object={dashed} ref={outline} />}
    </>
  )
}

const PADS_X = 14
const PADS_Z = 16

/** Pad centres relative to the die centre, shared with the bond wires. */
export const PAD_POSITIONS: [x: number, z: number][] = []
for (let i = 0; i < PADS_X; i++) {
  const x = -DIE.width / 2 + 46 + (i * (DIE.width - 92)) / (PADS_X - 1)
  PAD_POSITIONS.push([x, 17 - DIE.height / 2], [x, DIE.height / 2 - 17])
}
for (let i = 0; i < PADS_Z; i++) {
  const z = -DIE.height / 2 + 46 + (i * (DIE.height - 92)) / (PADS_Z - 1)
  PAD_POSITIONS.push([17 - DIE.width / 2, z], [DIE.width / 2 - 17, z])
}

const padMatrices = () =>
  PAD_POSITIONS.map(([x, z]) => new THREE.Matrix4().makeScale(15, 2.4, 15).setPosition(x + DIE_CENTER.x, 1.2, z + DIE_CENTER.z))

/** Sensor data's route: Pixel Capture, ISP, Display, then off the top of the die. */
function DataPath() {
  const mesh = useRef<THREE.Mesh>(null)
  const { geometry, material } = useMemo(() => {
    const at = (id: string) => blockWorld(SOC_BLOCKS.find((b) => b.id === id)!)
    const y = SLAB_HEIGHT + 4
    const [pixel, isp, display] = ['pixel', 'isp', 'display'].map(at)
    const path = new THREE.CurvePath<THREE.Vector3>()
    const pts = [
      new THREE.Vector3(pixel.x, y, pixel.z),
      new THREE.Vector3(isp.x, y, isp.z),
      new THREE.Vector3(isp.x, y, display.z),
      new THREE.Vector3(isp.x, y, -DIE_ORIGIN.y - 60),
    ]
    for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]))
    return {
      geometry: new THREE.TubeGeometry(path, 240, 2, 8),
      material: pulseMaterial(new THREE.Color('#6ff0da')),
    }
  }, [])
  useFrame(({ clock }) => {
    const draw = range(heroState.p, 'dataPath')
    if (mesh.current) mesh.current.visible = draw > 0
    material.uniforms.uDraw.value = draw
    material.uniforms.uTime.value = clock.elapsedTime
  })
  return <mesh ref={mesh} geometry={geometry} material={material} renderOrder={6} />
}

export function Die() {
  const pads = useRef<THREE.InstancedMesh>(null)
  const base = useRef<THREE.Mesh>(null)
  const root = useRef<THREE.Group>(null)
  const matrices = useMemo(padMatrices, [])

  useFrame(() => {
    // Nothing here is visible once the package lid is shut.
    if (root.current) root.current.visible = range(heroState.p, 'lid') < 1
    const ground = range(heroState.p, 'ground')
    baseMat.uniforms.uOpacity.value = ground
    baseMat.depthWrite = ground === 1
    if (base.current) base.current.visible = ground > 0
    if (pads.current) pads.current.visible = range(heroState.p, 'rise') > 0.3
  })

  return (
    <group ref={root}>
      <mesh ref={base} geometry={box} material={baseMat} position={[DIE_CENTER.x, -15.03, DIE_CENTER.z]} scale={[DIE.width, 30, DIE.height]} renderOrder={-1} />
      <instancedMesh
        ref={(m) => {
          pads.current = m
          if (m) {
            matrices.forEach((x, i) => m.setMatrixAt(i, x))
            m.instanceMatrix.needsUpdate = true
          }
        }}
        args={[box, padMat, matrices.length]}
        frustumCulled={false}
      />
      {SOC_BLOCKS.map((b) => <Slab key={b.id} block={b} />)}
      <DataPath />
    </group>
  )
}
