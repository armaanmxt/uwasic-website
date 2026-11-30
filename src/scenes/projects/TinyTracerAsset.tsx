import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BOX, DIAGRAM, PANEL, PYRAMID, RAY_GENERATOR, SPHERES, UART, UNITS } from '../../data/tinytracerScene'
import { solidMaterial } from '../hero/materials'
import { lightPath, TRACE_GLSL, VIEW } from './rayScene'

/*
 * Left: the chip, drawn from the docs' block diagram. Right: the demo scene,
 * with light paths leaving the Ray Generator and bouncing through it. Behind
 * the chip, the image fills in one pixel at a time, row by row.
 */
const CHIP = new THREE.Vector3(-3.0, 0, 0.35)
const CHIP_K = 2.6 / DIAGRAM.h
const SCENE_AT = new THREE.Vector3(1.75, 0, 0.1)
const S = 0.062
const H = Math.SQRT1_2
/** Scene units (z up, camera looking along x + y) to card space, camera corner facing the chip. */
const TO_CARD = new THREE.Matrix4().set(
  S * H, S * H, 0, SCENE_AT.x - 70 * S * H,
  0, 0, S, SCENE_AT.y,
  S * H, -S * H, 0, SCENE_AT.z,
  0, 0, 0, 1,
)
const card = (v: THREE.Vector3) => v.clone().applyMatrix4(TO_CARD)
const onChip = ([x, y]: [number, number], h: number) =>
  new THREE.Vector3(CHIP.x + (x - DIAGRAM.w / 2 + 17) * CHIP_K, h, CHIP.z + (y - DIAGRAM.h / 2) * CHIP_K)

const unit = new THREE.BoxGeometry(1, 1, 1)
const IMAGE = 96

function sceneGeometry() {
  const parts: THREE.BufferGeometry[] = [new THREE.PlaneGeometry(70, 70).translate(35, 35, 0)]
  for (const s of SPHERES) parts.push(new THREE.SphereGeometry(s.r, 48, 32).translate(...s.c))
  const size = BOX.max.map((m, i) => m - BOX.min[i])
  parts.push(new THREE.BoxGeometry(size[0], size[1], size[2]).translate(BOX.min[0] + size[0] / 2, BOX.min[1] + size[1] / 2, BOX.min[2] + size[2] / 2))
  const flat = (pts: number[][]) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3))
    return g
  }
  const { base, apex } = PYRAMID
  parts.push(flat(base.flatMap((a, i) => [a, base[(i + 1) % 4], apex])))
  const [a, b, c] = [PANEL.v, PANEL.e1, PANEL.e2]
  const q = (u: number, w: number) => a.map((x, i) => x + b[i] * u + c[i] * w)
  parts.push(flat([q(0, 0), q(1, 0), q(1, 1), q(0, 0), q(1, 1), q(0, 1)]))
  return mergeGeometries(parts.map((g) => {
    const n = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(n.attributes)) if (k !== 'position') n.deleteAttribute(k)
    return n
  }))!
}

function sceneMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uEye: { value: new THREE.Vector3() } },
    vertexShader: `varying vec3 vP;
      void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uEye; varying vec3 vP;
      ${TRACE_GLSL}
      void main() {
        vec3 rd = normalize(vP - uEye);
        // Start just before this surface, so the mesh decides what is visible.
        vec3 c = radiance(vP - rd * 0.6, rd);
        // The ground fades into the card; objects keep their full colour.
        float edge = smoothstep(58.0, 16.0, length(vP.xy - 35.0));
        c *= vP.z < 0.01 ? mix(0.03, 0.42, edge) : 0.95;
        gl_FragColor = vec4(sqrt(clamp(c, 0.0, 1.0)), 1.0);
      }`,
  })
}

/** The demo scene seen from its own camera, revealed pixel by pixel. */
function imageMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDone: { value: 0 },
      F: { value: VIEW.F }, R: { value: VIEW.R }, U: { value: VIEW.U }, O: { value: VIEW.at },
    },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uDone; uniform vec3 F, R, U, O; varying vec2 vUv;
      ${TRACE_GLSL}
      void main() {
        float n = ${IMAGE}.0;
        vec2 cell = floor(vec2(vUv.x, 1.0 - vUv.y) * n);
        float index = cell.y * n + cell.x;
        vec3 c = vec3(0.012, 0.014, 0.02);
        if (index < uDone) {
          vec2 s = (cell + 0.5) / n * 2.0 - 1.0;
          c = sqrt(clamp(radiance(O, normalize(F + R * s.x - U * s.y)), 0.0, 1.0)) * 0.92;
        } else if (cell.y == floor(uDone / n)) c = vec3(0.10, 0.02, 0.02);
        if (abs(index - floor(uDone)) < 2.0) c = vec3(1.0, 0.25, 0.2);
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
}

/** Points in the scene that camera rays are sent through, so every material gets hit. */
const AIM: [number, number, number][] = [
  // large mirror, small mirror, glass
  [55, 38, 13], [58, 41, 17], [54, 42, 8], [57, 37, 5], [21, 32, 5.5], [23, 33, 2.5], [27, 11, 5], [29, 12.5, 2.5],
  // matte spheres, box, pyramid, glowing panel
  [31, 20, 8], [48, 24, 4], [34, 52, 7], [17, 50, 5], [58, 21, 4],
]

function rayGeometry() {
  const origin = onChip(RAY_GENERATOR, 0.2)
  const eye = card(VIEW.at)
  const hop = new THREE.QuadraticBezierCurve3(origin, origin.clone().lerp(eye, 0.45).setY(1.75), eye).getPoints(20)
  const paths = AIM.map((p, i) => lightPath(new THREE.Vector3(...p).sub(VIEW.at), 17 + i * 131))
  const geos: THREE.BufferGeometry[] = []
  const tube = (pts: THREE.Vector3[], t0: number, seed: number, radius: number) => {
    let t = t0
    for (let i = 1; i < pts.length; i++) {
      const len = pts[i].distanceTo(pts[i - 1])
      if (len < 1e-4) continue
      const g = new THREE.TubeGeometry(new THREE.LineCurve3(pts[i - 1], pts[i]), 1, radius, 6)
      const n = g.attributes.position.count
      const uv = g.attributes.uv
      const at = new Float32Array(n * 3)
      for (let k = 0; k < n; k++) at.set([t + uv.getX(k) * len, seed, i], k * 3)
      g.setAttribute('aPath', new THREE.BufferAttribute(at, 3))
      geos.push(g)
      t += len
    }
    return t
  }
  const start = tube(hop, 0, -1, 0.02)
  paths.forEach((p, i) => tube(p.map(card), start, i / paths.length, 0.012))
  return mergeGeometries(geos)!
}

function rayMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `attribute vec3 aPath; varying vec3 vPath;
      void main() { vPath = aPath; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec3 vPath;
      void main() {
        bool beam = vPath.y < 0.0;
        float period = beam ? 1.6 : 9.0;
        float head = fract(uTime / period + (beam ? 0.0 : vPath.y)) * (beam ? 5.0 : 13.0);
        float d = head - vPath.x;
        float tail = d < 0.0 ? 0.0 : exp(-d * (beam ? 1.6 : 0.5));
        vec3 c = mix(vec3(1.0, 0.16, 0.1), vec3(1.0, 0.72, 0.5), tail);
        gl_FragColor = vec4(c * (0.16 + 1.25 * tail), 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

function Chip() {
  const items = useMemo(() => {
    const out: { color: string; at: THREE.Vector3; size: [number, number, number] }[] = []
    const add = (color: string, [x, y, w, h]: number[], base: number, height: number) =>
      out.push({ color, at: onChip([x + w / 2, y + h / 2], base + height / 2), size: [w * CHIP_K, height, h * CHIP_K] })
    for (const u of UNITS) {
      add(u.color, u.rect, 0.0, 0.07)
      for (const b of u.blocks) add(b.color, b.rect, 0.07, 0.09)
    }
    return out.map((o) => ({ ...o, material: solidMaterial({ color: o.color, edge: new THREE.Color(o.color).multiplyScalar(2.4), edgeAlpha: 0.75 }) }))
  }, [])
  const mats = useMemo(
    () => ({
      base: solidMaterial({ color: '#0d1018', edge: '#59617d', edgeAlpha: 0.9 }),
      pin: solidMaterial({ color: '#8c7443', edge: '#f0d9a0', edgeAlpha: 0.4 }),
    }),
    [],
  )
  const W = 410 * CHIP_K + 0.22
  const D = DIAGRAM.h * CHIP_K + 0.2
  const pins = useMemo(() => {
    const out: [number, number, number, number][] = []
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12 - 0.5
      out.push([k * W * 0.92, D / 2 + 0.07, 0.1, 0.16], [k * W * 0.92, -D / 2 - 0.07, 0.1, 0.16], [W / 2 + 0.07, k * D * 0.92, 0.16, 0.1], [-W / 2 - 0.07, k * D * 0.92, 0.16, 0.1])
    }
    return out
  }, [W, D])
  return (
    <>
      <mesh geometry={unit} material={mats.base} position={[CHIP.x, -0.09, CHIP.z]} scale={[W, 0.17, D]} />
      {pins.map(([x, z, w, d]) => (
        <mesh key={`${x},${z}`} geometry={unit} material={mats.pin} position={[CHIP.x + x, -0.14, CHIP.z + z]} scale={[w, 0.05, d]} />
      ))}
      {items.map((o, i) => <mesh key={i} geometry={unit} material={o.material} position={o.at} scale={o.size} />)}
    </>
  )
}

export function TinyTracerAsset({ hover }: { hover: RefObject<boolean> }) {
  const root = useRef<THREE.Group>(null)
  const scene = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => ({ scene: sceneGeometry(), rays: rayGeometry() }), [])
  const mat = useMemo(() => ({ scene: sceneMaterial(), rays: rayMaterial(), image: imageMaterial() }), [])
  const frame = useMemo(() => solidMaterial({ color: '#11141d', edge: '#6b7390', edgeAlpha: 0.9 }), [])
  const size = useThree((s) => s.size)
  const state = useRef({ t: 0, rays: 3, done: IMAGE * IMAGE * 0.45, speed: 1 })
  const inv = useMemo(() => new THREE.Matrix4(), [])

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = state.current
    // Hovering speeds everything up.
    s.speed += ((hover.current ? 2.8 : 1) - s.speed) * (1 - Math.exp(-dt * 5))
    s.t += dt
    s.rays += dt * s.speed
    const total = IMAGE * IMAGE
    s.done = (s.done + dt * s.speed * (total / 14)) % (total * 1.3)

    const fit = Math.max(1, 2.12 / (size.width / size.height))
    camera.position.set(0.25, 4.9 * fit, 9.9 * fit)
    camera.lookAt(0.25, 0.48, 0)
    if (root.current) root.current.rotation.y = Math.sin(s.t * 0.35) * 0.1
    mat.rays.uniforms.uTime.value = s.rays
    mat.image.uniforms.uDone.value = Math.min(s.done, total)
    if (scene.current) {
      root.current?.updateMatrixWorld()
      mat.scene.uniforms.uEye.value.copy(camera.position).applyMatrix4(inv.copy(scene.current.matrixWorld).invert())
    }
  })

  // UART to the bottom of the image: the pixel stream leaving the chip.
  const uart = onChip(UART, 0.2)
  const screen = new THREE.Vector3(CHIP.x + 0.1, 1.3, CHIP.z - 2.1)
  return (
    <group ref={root}>
      <Chip />
      <mesh ref={scene} geometry={geo.scene} material={mat.scene} matrixAutoUpdate={false} matrix={TO_CARD} frustumCulled={false} />
      <mesh geometry={geo.rays} material={mat.rays} frustumCulled={false} />
      <mesh position={card(VIEW.at)}>
        <sphereGeometry args={[0.055, 20, 14]} />
        <meshBasicMaterial color="#ff5a4f" />
      </mesh>
      <group position={screen} rotation={[-0.2, 0.12, 0]}>
        <mesh geometry={unit} material={frame} position={[0, 0, -0.05]} scale={[2.2, 2.2, 0.08]} />
        <mesh material={mat.image}><planeGeometry args={[2.05, 2.05]} /></mesh>
      </group>
      <mesh position={[uart.x, (uart.y + 0.4) / 2, uart.z - 0.2]} geometry={unit} scale={[0.02, 0.4, 0.02]}>
        <meshBasicMaterial color="#d40000" />
      </mesh>
    </group>
  )
}
