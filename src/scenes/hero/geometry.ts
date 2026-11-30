import * as THREE from 'three'
import { LOGO_BOX, LOGO_GLYPHS } from '../../data/logo'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type P = readonly [number, number]

/** Moves a polyline sideways by d, with mitred corners. */
export function offsetPolyline(pts: readonly P[], d: number): P[] {
  const dir = (a: P, b: P) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  }
  return pts.map((p, i) => {
    const a = dir(pts[Math.max(0, i - 1)], pts[Math.max(1, i)])
    const b = dir(pts[Math.min(pts.length - 2, i)], pts[Math.min(pts.length - 1, i + 1)])
    const n = [-(a[1] + b[1]), a[0] + b[0]]
    const l = Math.hypot(n[0], n[1])
    const k = d / (l * Math.max(0.35, (-a[1] * n[0] + a[0] * n[1]) / l)) 
    return [p[0] + n[0] * k, p[1] + n[1] * k]
  })
}

/** Flat ribbon on the xz plane; uv.x runs 0 to 1 along its length. */
export function ribbon(pts: readonly P[], width: number) {
  const l = offsetPolyline(pts, width / 2)
  const r = offsetPolyline(pts, -width / 2)
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  pts.forEach((_, i) => {
    pos.push(l[i][0], 0, l[i][1], r[i][0], 0, r[i][1])
    const u = len[i] / len[len.length - 1]
    uv.push(u, 0, u, 1)
    if (i) {
      const k = i * 2
      index.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  return g
}

/** Rounded rectangle centred on (cx, cy). */
export function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new THREE.Shape()
  const x = cx - w / 2
  const y = cy - h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** Parses one traced glyph (M, L and Z only) into a shape with holes. y points up. */
function glyphShape(d: string) {
  const loops = d.split('Z').filter(Boolean).map((l) => l.slice(1).split('L').map((p) => {
    const [x, y] = p.split(' ').map(Number)
    return new THREE.Vector2(x - LOGO_BOX.x - LOGO_BOX.w / 2, LOGO_BOX.y + LOGO_BOX.h / 2 - y)
  }))
  const shape = new THREE.Shape(loops[0])
  shape.holes = loops.slice(1).map((l) => new THREE.Path(l))
  return shape
}

/**
 * The extruded wordmark lying on the xz plane: reads upright from +y, top
 * towards -z. White and red halves are separate, for two materials.
 */
export function logoGeometry(height: number, depth: number, bevel = 0) {
  const k = height / LOGO_BOX.h
  const half = (red: boolean) =>
    new THREE.ExtrudeGeometry(LOGO_GLYPHS.filter((g) => g.red === red).map((g) => glyphShape(g.d)), {
      depth: depth / k, bevelEnabled: bevel > 0, bevelSize: bevel / k, bevelOffset: -bevel / k, bevelThickness: bevel / k, bevelSegments: 2,
    }).scale(k, k, k).rotateX(-Math.PI / 2)
  return { white: half(false), red: half(true) }
}

export const merge = (g: THREE.BufferGeometry[]) => mergeGeometries(g)!
