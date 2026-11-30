import { Canvas } from '@react-three/fiber'
import { View } from '@react-three/drei/web/View'
import type { ComponentType, RefObject } from 'react'
import { PerspectiveCamera } from '@react-three/drei/core/PerspectiveCamera'
import { TinyTracerAsset } from './TinyTracerAsset'

/** One asset per project id. Cards without an entry keep their placeholder. */
const ASSETS: Record<string, ComponentType<{ hover: RefObject<boolean> }>> = {
  tinytracer: TinyTracerAsset,
}

/** Goes inside a card: marks where the shared canvas should draw its asset. */
export function ProjectView({ id, hover }: { id: string; hover: RefObject<boolean> }) {
  const Asset = ASSETS[id]
  if (!Asset) return null
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={26} />
      <Asset hover={hover} />
    </View>
  )
}

/**
 * The single WebGL canvas behind every project card. Fixed to the viewport;
 * each View scissors its own card. Hidden and stopped while no card is near.
 */
export function ProjectCanvas({ active }: { active: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10" style={{ visibility: active ? 'visible' : 'hidden' }}>
      <Canvas flat dpr={[1, 1.5]} frameloop={active ? 'always' : 'never'} gl={{ alpha: true, antialias: true }} style={{ pointerEvents: 'none' }}>
        <View.Port />
      </Canvas>
    </div>
  )
}
