import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import { DIE_CENTER } from '../../data/socBlocks'
import { heroProgress } from '../../lib/heroProgress'
import { Board, Screen } from './Board'
import { CameraBody, studioEnvironment } from './CameraBody'
import { CellField } from './CellField'
import { Die } from './Die'
import { HeroLabels, LabelProjector } from './HeroLabels'
import { heroState } from './heroState'
import { shared } from './materials'
import { cameraAt, poseAt, range, tourBlock } from './scrollTimeline'
import { Transistor } from './Transistor'

/** Runs before everything else each frame: damps progress, places the camera. */
function Rig({ mobile }: { mobile: boolean }) {
  const size = useThree((s) => s.size)
  useEffect(() => { heroState.p = heroProgress.get() }, [])

  useFrame(({ camera }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    const target = heroProgress.get()
    const gap = target - heroState.p
    // Jumps (skip link, reload mid-page) snap; scrolling eases.
    heroState.p = Math.abs(gap) > 0.3 ? target : heroState.p + gap * (1 - Math.exp(-Math.min(dt, 0.05) * 12))
    const { p } = heroState
    if (range(p, 'rise') < 1 || range(p, 'packageIn') > 0) heroState.hovered = null
    heroState.active = heroState.hovered ?? tourBlock(p)

    const k = cameraAt(p)
    const aspect = size.width / size.height
    const dist = k.dist * THREE.MathUtils.clamp(1.2 / aspect, 1, 2.1)
    heroState.dist = dist
    shared.uDist.value = dist
    const tx = DIE_CENTER.x * k.focus
    const tz = DIE_CENTER.z * k.focus + k.panZ
    cam.position.set(
      tx + dist * Math.sin(k.polar) * Math.sin(k.azimuth),
      dist * Math.cos(k.polar),
      tz + dist * Math.sin(k.polar) * Math.cos(k.azimuth),
    )
    cam.lookAt(tx, 0, tz)
    // Clip planes follow the zoom, so depth precision holds across all scales.
    cam.near = dist * 0.05
    cam.far = dist * 12 + 400
    // Shift the subject clear of the overlay text: right on desktop, up on phones.
    cam.aspect = aspect
    cam.setViewOffset(size.width, size.height, mobile ? 0 : -size.width * 0.17, mobile ? size.height * 0.11 : 0, size.width, size.height)
    cam.updateMatrixWorld()
  }, -1)
  return null
}

/** Everything from the die up turns together when the camera is presented. */
function Pose({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame(() => {
    const { pitch, yaw } = poseAt(Math.max(heroState.p, 0.6))
    group.current?.rotation.set(pitch, yaw, 0, 'YXZ')
  })
  return (
    <group ref={group} position={[DIE_CENTER.x, 0, DIE_CENTER.z]}>
      {children}
    </group>
  )
}

function Studio() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const map = studioEnvironment(gl)
    scene.environment = map
    return () => {
      scene.environment = null
      map.dispose()
    }
  }, [gl, scene])
  // Two camera-facing keys. Lights sit at product scale, outside the Pose group.
  return (
    <>
      <directionalLight position={[-100000, 160000, 260000]} intensity={1.5} />
      <directionalLight position={[220000, 60000, 60000]} intensity={0.7} color="#ffb4ac" />
    </>
  )
}

export default function HeroScene({ container, mobile }: { container: RefObject<HTMLDivElement | null>; mobile: boolean }) {
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    if (!container.current) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(container.current)
    return () => io.disconnect()
  }, [container])

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0">
        <Canvas
          flat
          dpr={[1, 1.5]}
          frameloop={onScreen ? 'always' : 'never'}
          camera={{ fov: 30 }}
          gl={{ antialias: mobile, powerPreference: 'high-performance', alpha: true }}
          eventSource={container as RefObject<HTMLElement>}
          eventPrefix="client"
        >
          <Rig mobile={mobile} />
          <Transistor />
          <CellField mobile={mobile} />
          <Studio />
          <Pose>
            <group position={[-DIE_CENTER.x, 0, -DIE_CENTER.z]}><Die /></group>
            <Board />
            <Screen />
            <CameraBody />
          </Pose>
          <LabelProjector />
          {!mobile && (
            <EffectComposer multisampling={4}>
              <Bloom mipmapBlur luminanceThreshold={0.75} luminanceSmoothing={0.3} intensity={0.55} radius={0.6} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
      <HeroLabels mobile={mobile} />
    </>
  )
}
