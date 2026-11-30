/**
 * TinyTracer's demo scene, from sim/scene_demo.txt in UW-ASIC/TinyTracer
 * (Apache-2.0). z is up, colours are 0 to 255, the ground is z = 0.
 */
export type Vec3 = [number, number, number]
export type Material = 'matte' | 'mirror' | 'glass'

export const SPHERES: { c: Vec3; r: number; material: Material; rgb: Vec3 }[] = [
  { c: [32, 22, 6], r: 6, material: 'matte', rgb: [220, 60, 50] },
  { c: [22, 34, 4], r: 4, material: 'mirror', rgb: [235, 235, 235] },
  { c: [26, 18, 1.5], r: 1.5, material: 'matte', rgb: [250, 250, 250] },
  { c: [28, 12, 4], r: 4, material: 'glass', rgb: [250, 250, 250] },
  { c: [58, 42, 10], r: 10, material: 'mirror', rgb: [255, 210, 150] },
  { c: [48, 24, 3], r: 3, material: 'matte', rgb: [60, 200, 90] },
]

/** Glowing panel: one corner and two edges. */
export const PANEL = { v: [54, 18, 0.5] as Vec3, e1: [8, 6, 0] as Vec3, e2: [0, 0, 6.5] as Vec3, rgb: [255, 170, 80] as Vec3, strength: 8 }
export const BOX = { min: [30, 52, 0] as Vec3, max: [40, 62, 10] as Vec3, rgb: [70, 110, 230] as Vec3 }
export const PYRAMID = { base: [[12, 48, 0], [22, 48, 0], [22, 58, 0], [12, 58, 0]] as Vec3[], apex: [17, 53, 9] as Vec3, rgb: [230, 200, 90] as Vec3 }

export const CAMERA = { at: [5, 5, 12] as Vec3, yaw: 45, pitch: -12, fov: 90 }
export const SKY = { horizon: [235, 240, 255] as Vec3, top: [110, 160, 255] as Vec3 }
export const GROUND = { a: [205, 205, 200] as Vec3, b: [120, 120, 130] as Vec3, square: 4 }
export const MAX_BOUNCES = 8

/**
 * The five top-level units and their sub-blocks, positioned and coloured as in
 * the docs' block diagram. Rects are [x, y, w, h] in diagram pixels.
 */
export const DIAGRAM = { w: 430, h: 486 }
export const UNITS: { color: string; rect: [number, number, number, number]; blocks: { color: string; rect: [number, number, number, number] }[] }[] = [
  { color: '#1f4a2c', rect: [96, 0, 190, 42], blocks: [{ color: '#3c7d2e', rect: [106, 21, 94, 14] }, { color: '#3c7d2e', rect: [217, 21, 60, 14] }] },
  { color: '#4a3a10', rect: [0, 52, 80, 208], blocks: [{ color: '#7a5524', rect: [22, 84, 45, 27] }, { color: '#5448a0', rect: [22, 125, 45, 120] }] },
  {
    color: '#1b4a5c', rect: [90, 52, 216, 260],
    blocks: [
      { color: '#2f5c9c', rect: [112, 82, 112, 21] }, { color: '#5448a0', rect: [243, 82, 53, 21] },
      { color: '#3f7cd0', rect: [112, 139, 112, 28] }, { color: '#5448a0', rect: [112, 184, 40, 122] },
      { color: '#2f5c9c', rect: [167, 184, 57, 28] }, { color: '#2f5c9c', rect: [167, 226, 57, 28] }, { color: '#2f5c9c', rect: [247, 139, 44, 167] },
    ],
  },
  { color: '#5c3a12', rect: [316, 0, 80, 312], blocks: [{ color: '#8a4a22', rect: [325, 82, 63, 20] }, { color: '#5448a0', rect: [325, 116, 63, 190] }] },
  {
    color: '#6e3634', rect: [94, 324, 243, 162],
    blocks: [
      { color: '#5448a0', rect: [104, 355, 84, 28] }, { color: '#b85a56', rect: [220, 355, 104, 28] }, { color: '#b85a56', rect: [220, 395, 104, 20] },
      { color: '#7a5524', rect: [112, 452, 31, 20] }, { color: '#7a5524', rect: [151, 452, 84, 20] }, { color: '#7a5524', rect: [244, 452, 68, 20] },
    ],
  },
]
/** Centre of the Ray Generator block, where rays leave the chip. */
export const RAY_GENERATOR: [number, number] = [168, 153]
/** Centre of the UART block, where pixels leave the chip. */
export const UART: [number, number] = [153, 28]
