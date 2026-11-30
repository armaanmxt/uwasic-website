import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { heroState } from './heroState'
import { range } from './scrollTimeline'

/*
 * Easter egg. While the finished camera faces you, clicking the red shutter
 * button pushes it down and fires a small flash from the front window.
 */
const TRAVEL = 900
/** Seconds between shots, so repeated clicks cannot strobe. */
const COOLDOWN = 0.7
const PRESS = 0.07
const RELEASE = 0.22

const armed = () => range(heroState.p, 'shutter') === 1

/** Button depth, 0 up to 1 down, at t seconds after a click. */
function depth(t: number) {
  if (t < PRESS) return t / PRESS
  return 1 - THREE.MathUtils.smoothstep(t, PRESS + 0.05, PRESS + 0.05 + RELEASE)
}

/** Flash brightness at t seconds after a click. It fires as the button bottoms out. */
function brightness(t: number) {
  const s = t - PRESS
  return s < 0 ? 0 : Math.min(1, s / 0.025) * Math.exp(-s * 8)
}

function flashMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uLevel: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uLevel; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float edge = smoothstep(1.0, 0.35, r);
        float core = exp(-r * r * 60.0) * 2.4;
        float halo = exp(-r * 5.0) * 0.8;
        float rays = exp(-abs(p.y) * 42.0) * exp(-abs(p.x) * 3.2) + exp(-abs(p.x) * 60.0) * exp(-abs(p.y) * 5.5) * 0.5;
        // The canvas is see-through, so alpha has to follow brightness. A solid
        // alpha would cover the page behind the glow with black.
        float v = (core + halo + rays) * edge * uLevel;
        float a = clamp(v, 0.0, 1.0);
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.9) * v / max(a, 1e-4), a);
      }`,
  })
}

interface Props {
  collar: THREE.Material
  cap: THREE.Material
  /** Flash position on the front plate, in camera-body space. */
  flashAt: [number, number, number]
}

export function Shutter({ collar, cap, flashAt }: Props) {
  const button = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const firedAt = useRef(-Infinity)
  const hovering = useRef(false)
  const now = useRef(0)
  const flash = useMemo(flashMaterial, [])
  const phone = useThree((s) => s.size.width < 768)

  const setCursor = (on: boolean) => {
    if (hovering.current === on) return
    hovering.current = on
    document.body.style.cursor = on ? 'pointer' : ''
  }
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  useFrame(({ clock }) => {
    now.current = clock.elapsedTime
    // Scrolling away moves the button out from under a still pointer.
    if (hovering.current && !armed()) setCursor(false)
    const t = now.current - firedAt.current
    const live = t < 1.2
    const level = live ? brightness(t) : 0
    if (button.current) button.current.position.y = 1400 - (live ? depth(t) : 0) * TRAVEL
    // Drawn from before it is needed, so its shader is ready for the first flash.
    if (glow.current) glow.current.visible = range(heroState.p, 'shutter') > 0 || level > 0.004
    flash.uniforms.uLevel.value = level
    if (light.current) light.current.intensity = level * 0.9
  })

  return (
    <>
      <group position={[-20000, -1500, -18000]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh material={collar} position={[0, 500, 0]}><cylinderGeometry args={[3500, 3800, 1200, 48]} /></mesh>
        <mesh ref={button} material={cap} position={[0, 1400, 0]}><cylinderGeometry args={[2300, 2500, 1200, 48]} /></mesh>
        {/* Invisible and roomier than the button, more so for thumbs on phones. */}
        <mesh
          position={[0, 1500, 0]}
          scale={phone ? [2, 2.6, 2] : 1}
          onClick={(e) => {
            if (!armed() || now.current - firedAt.current < COOLDOWN) return
            e.stopPropagation()
            firedAt.current = now.current
          }}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') setCursor(armed()) }}
          onPointerOut={() => setCursor(false)}
        >
          <cylinderGeometry args={[3500, 3700, 3400, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      </group>
      <mesh ref={glow} material={flash} position={[flashAt[0], flashAt[1] + 220, flashAt[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={20} visible={false}>
        <planeGeometry args={[44000, 44000]} />
      </mesh>
      {/* decay 0: the scene is in micrometres, where physical falloff would be invisible. */}
      <pointLight ref={light} position={[flashAt[0], flashAt[1] + 60000, flashAt[2] - 20000]} color="#fff3df" intensity={0} decay={0} />
    </>
  )
}
