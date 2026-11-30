/**
 * Every scroll-timing value for the hero lives here. All positions are hero
 * progress, 0 (top) to 1 (unpin). Change these without touching scene code.
 */

/**
 * Total scroll length of the hero, in viewport heights. The last one is spent
 * scrolling it off screen, so the animation runs over one less than this.
 */
export const HERO_LENGTH = { desktop: 10.45, mobile: 7.08 }

export const STAGES = {
  transistor: { start: 0, end: 0.1667 },
  cells: { start: 0.1667, end: 0.3889 },
  die: { start: 0.3889, end: 0.5556 },
  board: { start: 0.5556, end: 0.8333 },
  camera: { start: 0.8333, end: 1 },
} as const

export type StageId = keyof typeof STAGES

/** Overlay text fade window: [fade in from, fully in, start fading, gone]. */
export const OVERLAY_WINDOWS: Record<StageId, [number, number, number, number]> = {
  transistor: [-1, -1, 0.1111, 0.1611],
  cells: [0.1833, 0.2222, 0.3333, 0.3778],
  die: [0.4, 0.4444, 0.5261, 0.5444],
  board: [0.5778, 0.6222, 0.7667, 0.8111],
  camera: [0.8667, 0.9111, 2, 2],
}

/** Order of magnitude for the no-WebGL illustration, as [progress, power of ten in metres]. */
export const SCALE_KEYS: [number, number][] = [
  [0, -7],
  [0.2222, -6],
  [0.4444, -3],
  [0.7111, -2],
  [0.8556, -1],
  [1, -1],
]

export const SCALE_LABELS: { power: number; label: string }[] = [
  { power: -7, label: 'transistor' },
  { power: -6, label: 'cell' },
  { power: -3, label: 'die' },
  { power: -2, label: 'board' },
  { power: -1, label: 'camera' },
]

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** Local 0 to 1 progress inside one stage. */
export const stageProgress = (p: number, id: StageId) =>
  clamp01((p - STAGES[id].start) / (STAGES[id].end - STAGES[id].start))

export function overlayOpacity(p: number, id: StageId) {
  const [a, b, c, d] = OVERLAY_WINDOWS[id]
  if (p < a || p > d) return 0
  if (p < b) return (p - a) / (b - a)
  if (p > c) return 1 - (p - c) / (d - c)
  return 1
}

/** Piecewise-linear power of ten at a given progress. */
export function scalePower(p: number) {
  for (let i = 1; i < SCALE_KEYS.length; i++) {
    const [p0, v0] = SCALE_KEYS[i - 1]
    const [p1, v1] = SCALE_KEYS[i]
    if (p <= p1) return v0 + ((p - p0) / (p1 - p0)) * (v1 - v0)
  }
  return SCALE_KEYS[SCALE_KEYS.length - 1][1]
}

/* ---------- Camera ---------- */

/**
 * One continuous move. 1 world unit = 1 micrometre. `dist` is interpolated in
 * log space, so equal scroll gives equal zoom. Angles in degrees; polar 0 looks
 * straight down. `focus` slides the look-at point: 0 transistor, 1 die centre.
 */
export interface CameraKey {
  name: string
  p: number
  dist: number
  polar: number
  azimuth: number
  focus: number
  /** Extra look-at offset towards the viewer (z), in micrometres. */
  panZ?: number
}

export const CAMERA_KEYS: CameraKey[] = [
  { name: 'macro', p: 0, dist: 3.5, polar: 64, azimuth: 30, focus: 0 },
  { name: 'macroDrift', p: 0.1222, dist: 3.7, polar: 60, azimuth: 14, focus: 0 },
  { name: 'neighbours', p: 0.1889, dist: 10, polar: 34, azimuth: 4, focus: 0 },
  { name: 'cellRows', p: 0.2556, dist: 42, polar: 36, azimuth: -6, focus: 0 },
  { name: 'seaOfCells', p: 0.3222, dist: 300, polar: 36, azimuth: -6, focus: 0.1 },
  { name: 'cluster', p: 0.3889, dist: 1350, polar: 22, azimuth: -2, focus: 0.85 },
  { name: 'topDown', p: 0.4333, dist: 1950, polar: 1, azimuth: 0, focus: 1 },
  { name: 'tilt', p: 0.485, dist: 2050, polar: 46, azimuth: -14, focus: 1 },
  { name: 'orbit', p: 0.5556, dist: 2050, polar: 48, azimuth: 8, focus: 1 },
  { name: 'package', p: 0.6222, dist: 10500, polar: 40, azimuth: 10, focus: 1 },
  { name: 'board', p: 0.7056, dist: 122000, polar: 30, azimuth: 0, focus: 1, panZ: -7500 },
  { name: 'boardTour', p: 0.7889, dist: 124000, polar: 38, azimuth: -12, focus: 1, panZ: -7500 },
  { name: 'slideIn', p: 0.8444, dist: 138000, polar: 48, azimuth: -14, focus: 1, panZ: -2000 },
  { name: 'rear', p: 0.9056, dist: 160000, polar: 76, azimuth: 0, focus: 1 },
  { name: 'hero', p: 0.9833, dist: 156000, polar: 76, azimuth: 0, focus: 1 },
  { name: 'end', p: 1, dist: 156000, polar: 76, azimuth: 0, focus: 1 },
]

/** Named [start, end] windows, each mapped to 0 to 1 by `range()`. */
export const RANGES = {
  /** Cutaway annotations fade out. */
  macroNotesOut: [0.0889, 0.1333],
  /** Silicon surface closes over the cutaway. */
  ground: [0.1111, 0.1778],
  /** Transistors and cells appear outward from the hero transistor. */
  reveal: [0.1111, 0.3333],
  /** Modelled transistors hand over to the cell shader. */
  transistorsToCells: [0.2222, 0.2611],
  /** Block colors sweep outward and the gaps between blocks clear. */
  tint: [0.3111, 0.4],
  /** Blocks rise into slabs; pads appear. */
  rise: [0.3667, 0.4333],
  /** Individual cells melt into the slab tops. */
  cellsOut: [0.4, 0.4444],
  /** Names appear printed on the blocks. */
  blockNames: [0.4111, 0.4556],
  /** Package and leads rise under the die. */
  packageIn: [0.55, 0.5944],
  /** Bond wires grow from die pads to leads. */
  bondWires: [0.5833, 0.6167],
  /** Package lid closes over the die. */
  lid: [0.6278, 0.6556],
  /** Board appears under the package. */
  boardIn: [0.6167, 0.65],
  /** The traces to each board part light up, one after another. */
  partTour: [0.6778, 0.7778],
  /** Screen folds behind the board on its ribbon. */
  screenFold: [0.7778, 0.82],
  /** Board slides into the camera body. */
  slideIn: [0.7833, 0.8356],
  /** Body turns from x-ray to solid. */
  solid: [0.8389, 0.8622],
  /** Easter egg: from here the camera faces you and its shutter button works. */
  shutter: [0.9756, 0.9822],
  /** The "upcoming projects" note beside the camera fades in. */
  cameraCallout: [0.8389, 0.8833],
  /** Backlight behind the finished camera. */
  glow: [0.8444, 0.9111],
} as const

export const range = (p: number, id: keyof typeof RANGES) => {
  const [a, b] = RANGES[id]
  return clamp01((p - a) / (b - a))
}

/** How lit each board trace is, 0 to 1, as the part tour passes it. */
export const partLevel = (p: number, index: number, count: number) => clamp01(range(p, 'partTour') * count - index)

/**
 * Orientation of the whole product in degrees. Pitch 90 stands the camera up
 * with its lens facing the viewer; yaw then turns it like a turntable.
 */
export const POSE_KEYS = [
  { name: 'flat', p: 0.5556, pitch: 0, yaw: 0 },
  { name: 'assembled', p: 0.8533, pitch: 0, yaw: 0 },
  { name: 'rear', p: 0.9056, pitch: 90, yaw: 150 },
  { name: 'rearHold', p: 0.9333, pitch: 90, yaw: 168 },
  { name: 'hero', p: 0.9833, pitch: 90, yaw: 333 },
  { name: 'end', p: 1, pitch: 90, yaw: 336 },
]

/** Radius in micrometres out to which the sea of cells has appeared. */
export const revealRadius = (p: number) => 0.6 * 2500 ** range(p, 'reveal')

/* Monotone cubic interpolation, so speed is continuous and nothing overshoots. */
function track<K extends { p: number }>(keys: K[], get: (k: K) => number) {
  const x = keys.map((k) => k.p)
  const y = keys.map(get)
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]))
  const m = y.map((_, i) => {
    if (i === 0) return d[0]
    if (i === y.length - 1) return d[i - 1]
    return d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  })
  return (p: number) => {
    let i = 0
    while (i < x.length - 2 && p > x[i + 1]) i++
    const h = x[i + 1] - x[i]
    const t = clamp01((p - x[i]) / h)
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1]
  }
}

const logDist = track(CAMERA_KEYS, (k) => Math.log(k.dist))
const polar = track(CAMERA_KEYS, (k) => k.polar)
const azimuth = track(CAMERA_KEYS, (k) => k.azimuth)
const focus = track(CAMERA_KEYS, (k) => k.focus)

const panZ = track(CAMERA_KEYS, (k) => k.panZ ?? 0)
const pitch = track(POSE_KEYS, (k) => k.pitch)
const yaw = track(POSE_KEYS, (k) => k.yaw)

const RAD = Math.PI / 180
export const cameraAt = (p: number) => ({
  dist: Math.exp(logDist(p)),
  polar: polar(p) * RAD,
  azimuth: azimuth(p) * RAD,
  focus: focus(p),
  panZ: panZ(p),
})

export const poseAt = (p: number) => ({ pitch: pitch(p) * RAD, yaw: yaw(p) * RAD })
