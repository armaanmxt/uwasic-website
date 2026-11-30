import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SCREEN } from './Board'
import { roundedRect, logoGeometry } from './geometry'
import { heroState } from './heroState'
import { fade } from './materials'
import { range } from './scrollTimeline'

/*
 * Compact camera, drawn lying on its back: +y is the front, -z is the top,
 * -x is the photographer's right hand. Units are micrometres.
 */
const FRONT = 9000
const BACK = -11000
const W = 56000
const LENS: [number, number, number] = [-12500, FRONT, 1500]

/** Fine grain for the leatherette band. */
function grain() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 128, 128)
  let s = 3
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(90 + rnd() * 110)
    g.fillStyle = `rgb(${v},${v},${v})`
    g.beginPath()
    g.arc(rnd() * 128, rnd() * 128, 1 + rnd() * 2.4, 0, 7)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1 / 5000, 1 / 5000)
  return t
}

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o)

function makeMaterials() {
  return {
    plate: std({ color: '#6a7084', roughness: 0.36, metalness: 0.8 }),
    band: std({ color: '#272a33', roughness: 0.8, metalness: 0.1, bumpMap: grain(), bumpScale: 3 }),
    barrel: std({ color: '#2c2f3a', roughness: 0.32, metalness: 0.8, side: THREE.DoubleSide }),
    knurl: std({ color: '#2a2d38', roughness: 0.5, metalness: 0.8 }),
    accent: std({ color: '#d40000', roughness: 0.35, metalness: 0.55, emissive: '#5a0000', emissiveIntensity: 0.6 }),
    silver: std({ color: '#c4c8d4', roughness: 0.28, metalness: 0.95 }),
    letters: std({ color: '#e8eaf0', roughness: 0.35, metalness: 0.35, emissive: '#8a8fa0', emissiveIntensity: 0.35 }),
    lettersRed: std({ color: '#e00a0a', roughness: 0.4, metalness: 0.2, emissive: '#7a0000', emissiveIntensity: 0.7 }),
    black: std({ color: '#07080b', roughness: 0.5, metalness: 0.2 }),
  }
}

/** Glass keeps its own opacity; the x-ray fade multiplies it. */
function makeGlass() {
  const glass = (color: string, opacity: number, iridescence: number) =>
    new THREE.MeshPhysicalMaterial({
      color, transparent: true, opacity, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
      iridescence, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420], envMapIntensity: 1.6, depthWrite: false,
    })
  return [glass('#20244a', 0.34, 1), glass('#123a3a', 0.3, 0.9), glass('#3a1f4a', 0.4, 0.8)]
}

/** Slice of the body between two heights; the footprint is a rounded rectangle. */
function slice(z0: number, z1: number, inset = 0) {
  const bevel = 350
  const shape = roundedRect(W - 2 * (inset + bevel), FRONT - BACK - 2 * (inset + bevel), 6500, 0, (FRONT + BACK) / 2)
  return new THREE.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 })
    .translate(0, 0, z0 + bevel)
}

const lathe = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)

/** Spherical cap bulging towards the front, rim at the given height. */
function Element({ aperture, radius, rim, material, order }: { aperture: number; radius: number; rim: number; material: THREE.Material; order: number }) {
  const theta = Math.asin(aperture / radius)
  return (
    <mesh material={material} position={[0, rim - radius * Math.cos(theta), 0]} renderOrder={order}>
      <sphereGeometry args={[radius, 64, 24, 0, Math.PI * 2, 0, theta]} />
    </mesh>
  )
}

function Ridges({ count, radius, size, y, material }: { count: number; radius: number; size: [number, number, number]; y: number; material: THREE.Material }) {
  const set = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      o.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius)
      o.rotation.y = -a
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return (
    <instancedMesh ref={set} args={[undefined, material, count]} frustumCulled={false}>
      <boxGeometry args={size} />
    </instancedMesh>
  )
}

function Lens({ m, glass, sensor }: { m: ReturnType<typeof makeMaterials>; glass: THREE.Material[]; sensor: THREE.Material }) {
  const geo = useMemo(
    () => ({
      outer: lathe([[10800, -200], [10800, 900], [10300, 1200], [9700, 1200], [9700, 6200], [9300, 6600], [9300, 8600], [8900, 9100], [7900, 9100]]),
      inner: lathe([[7900, 9100], [7500, 8500], [7500, 7000], [6600, 5400], [6600, 4800], [5400, 3200], [5400, 2400], [4200, 1300], [0, 1300]]),
      ring: lathe([[9760, 6350], [9760, 6750]], 96),
    }),
    [],
  )
  return (
    <group position={LENS}>
      <mesh geometry={geo.outer} material={m.barrel} />
      <mesh geometry={geo.inner} material={m.black} />
      <mesh geometry={geo.ring} material={m.accent} />
      <Ridges count={84} radius={9750} y={3700} size={[420, 3600, 300]} material={m.knurl} />
      <mesh material={m.silver} position={[0, 9110, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[8350, 8520, 96]} /></mesh>
      {/* Sensor at the bottom, aperture blades above it, then the elements. */}
      <mesh material={sensor} position={[0, 1400, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4600, 3500]} /></mesh>
      <mesh material={m.barrel} position={[0, 2500, 0]} rotation={[-Math.PI / 2, 0, 0.2]}><ringGeometry args={[2900, 5400, 8]} /></mesh>
      <Element aperture={5300} radius={8200} rim={2900} material={glass[2]} order={11} />
      <Element aperture={6500} radius={12500} rim={5000} material={glass[1]} order={12} />
      <Element aperture={7480} radius={13500} rim={7300} material={glass[0]} order={13} />
    </group>
  )
}

/** Softbox studio, rendered once to an environment map. No HDR download. */
export function studioEnvironment(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x05060a)
  const panel = (color: string, power: number, w: number, h: number, pos: [number, number, number]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    mesh.position.set(...pos)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
  }
  panel('#ffffff', 8, 7, 2.6, [0, 6, 3])
  panel('#dfe3ff', 5, 2, 6, [-6, 1.5, 3])
  panel('#ff5a4f', 3, 1.4, 6, [6.5, 0.5, -1])
  panel('#ddf5f1', 1.6, 5, 1, [2, -4, 5])
  panel('#ffffff', 4, 0.9, 5, [4.5, 2, 5])
  panel('#ffffff', 1.4, 6, 2, [0, 3, -7])
  const pmrem = new THREE.PMREMGenerator(gl)
  const map = pmrem.fromScene(scene, 0.03).texture
  pmrem.dispose()
  return map
}

export function CameraBody() {
  const group = useRef<THREE.Group>(null)
  const m = useMemo(makeMaterials, [])
  const glass = useMemo(makeGlass, [])
  const sensor = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color('#4fd6c0').multiplyScalar(0.55) }), [])
  const geo = useMemo(
    () => {
      const bezel = roundedRect(SCREEN.w + 3600, SCREEN.h + 3600, 1200)
      bezel.holes.push(roundedRect(SCREEN.w + 200, SCREEN.h + 200, 300))
      return {
        top: slice(-18000, -9600),
        band: slice(-9600, 14200, 250),
        bottom: slice(14200, 18000),
        word: logoGeometry(5400, 320, 70),
        bezel: new THREE.ExtrudeGeometry(bezel, { depth: 500, bevelEnabled: false }).rotateX(Math.PI / 2),
        window: new THREE.ExtrudeGeometry(roundedRect(7000, 3800, 900), { depth: 200, bevelEnabled: false }).rotateX(-Math.PI / 2),
      }
    },
    [],
  )

  useFrame(() => {
    const { p } = heroState
    if (!group.current) return
    const t = range(p, 'slideIn')
    group.current.visible = t > 0
    if (t === 0) return
    group.current.position.z = -90000 * (1 - THREE.MathUtils.smootherstep(t, 0, 1))
    const o = THREE.MathUtils.lerp(0.16 * Math.min(1, t * 4), 1, range(p, 'solid'))
    for (const mat of Object.values(m)) fade(mat, o)
    fade(sensor, o)
    glass.forEach((g, i) => { (g as THREE.Material).opacity = [0.34, 0.3, 0.4][i] * o })
  })

  const screenZ = SCREEN.hingeZ + 2000 + SCREEN.h / 2
  return (
    <group ref={group}>
      <mesh geometry={geo.top} material={m.plate} />
      <mesh geometry={geo.band} material={m.band} />
      <mesh geometry={geo.bottom} material={m.plate} />
      <Lens m={m} glass={glass} sensor={sensor} />

      {/* Front plate: embossed name, viewfinder window */}
      <mesh geometry={geo.word.white} material={m.letters} position={[12800, FRONT, -13800]} />
      <mesh geometry={geo.word.red} material={m.lettersRed} position={[12800, FRONT, -13800]} />
      <mesh geometry={geo.window} material={m.black} position={[-12500, FRONT, -13900]} />

      {/* Top: shutter button with collar, power lever, mode dial */}
      <group position={[-20000, -1500, -18000]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh material={m.silver} position={[0, 500, 0]}><cylinderGeometry args={[3500, 3800, 1200, 48]} /></mesh>
        <mesh material={m.accent} position={[0, 1400, 0]}><cylinderGeometry args={[2300, 2500, 1200, 48]} /></mesh>
      </group>
      <group position={[-10000, -2500, -18000]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh material={m.knurl} position={[0, 900, 0]}><cylinderGeometry args={[3300, 3300, 2000, 48]} /></mesh>
        <Ridges count={40} radius={3300} y={900} size={[300, 1700, 260]} material={m.silver} />
      </group>
      {/* Thumbwheel, set into the rear right shoulder */}
      <group position={[-22500, BACK + 300, -11800]}>
        <mesh material={m.knurl} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[2600, 2600, 3400, 40]} /></mesh>
        <group rotation={[0, 0, Math.PI / 2]}><Ridges count={30} radius={2600} y={0} size={[260, 3000, 240]} material={m.accent} /></group>
      </group>

      {/* Back: screen bezel and buttons */}
      <mesh geometry={geo.bezel} material={m.black} position={[SCREEN.x, BACK - 60, screenZ]} />
      {[-4500, 800, 6100].map((z) => (
        <mesh key={z} material={m.silver} position={[-20500, BACK - 150, z]}><cylinderGeometry args={[1700, 1700, 700, 40]} /></mesh>
      ))}

      {/* Strap lugs */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={m.silver} position={[s * (W / 2 + 500), -1000, -12500]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1300, 320, 12, 32]} />
        </mesh>
      ))}
    </group>
  )
}
