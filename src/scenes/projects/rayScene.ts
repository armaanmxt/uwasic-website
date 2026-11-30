import * as THREE from 'three'
import { BOX, CAMERA, GROUND, MAX_BOUNCES, PANEL, PYRAMID, SKY, SPHERES, type Vec3 } from '../../data/tinytracerScene'

const f = (n: number) => (Number.isInteger(n) ? `${n}.0` : `${n}`)
const v3 = (v: Vec3) => `vec3(${v.map(f).join(', ')})`
const rgb = (v: Vec3) => v3(v.map((c) => +(c / 255).toFixed(4)) as Vec3)
const sub = (a: Vec3, b: Vec3) => a.map((x, i) => x - b[i]) as Vec3
const MAT = { matte: 0, mirror: 1, glass: 2 }

const faces = PYRAMID.base.map((a, i) => ({ a, e1: sub(PYRAMID.base[(i + 1) % 4], a), e2: sub(PYRAMID.apex, a) }))

/** Camera basis as the chip's header stores it: R and U scaled by tan(fov / 2). */
export const VIEW = (() => {
  const yaw = THREE.MathUtils.degToRad(CAMERA.yaw)
  const pitch = THREE.MathUtils.degToRad(CAMERA.pitch)
  const k = Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2))
  const F = new THREE.Vector3(Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch))
  const R = new THREE.Vector3(Math.sin(yaw), -Math.cos(yaw), 0)
  const U = new THREE.Vector3().crossVectors(R, F)
  return { F, R: R.multiplyScalar(k), U: U.multiplyScalar(k), at: new THREE.Vector3(...CAMERA.at) }
})()

/**
 * The demo scene as a GLSL ray tracer. Follows the chip's rules (checker, sky
 * gradient, mirror, IOR 1.5 glass, glow, square-root output curve), but matte
 * surfaces use a direct-light estimate instead of random bounces, so it is
 * noise-free. It is an illustration, not the chip's output.
 */
export const TRACE_GLSL = /* glsl */ `
  struct Hit { float t; vec3 n; vec3 c; int m; };
  void sphere(vec3 ro, vec3 rd, vec3 c, float r, vec3 col, int m, inout Hit h) {
    vec3 o = ro - c; float b = dot(o, rd); float q = b * b - dot(o, o) + r * r;
    if (q < 0.0) return;
    float t = -b - sqrt(q);
    if (t > 0.01 && t < h.t) { h.t = t; h.n = (o + rd * t) / r; h.c = col; h.m = m; }
  }
  void tri(vec3 ro, vec3 rd, vec3 a, vec3 e1, vec3 e2, bool quad, vec3 col, int m, inout Hit h) {
    vec3 p = cross(rd, e2); float d = dot(e1, p);
    if (abs(d) < 1e-6) return;
    vec3 s = ro - a; float u = dot(s, p) / d; vec3 q = cross(s, e1); float w = dot(rd, q) / d;
    if (u < 0.0 || w < 0.0 || u > 1.0 || w > 1.0 || (!quad && u + w > 1.0)) return;
    float t = dot(e2, q) / d;
    if (t > 0.01 && t < h.t) { h.t = t; vec3 n = normalize(cross(e1, e2)); h.n = dot(n, rd) > 0.0 ? -n : n; h.c = col; h.m = m; }
  }
  Hit trace(vec3 ro, vec3 rd) {
    Hit h = Hit(1e5, vec3(0.0), vec3(0.0), -1);
    if (rd.z < -1e-4) {
      float t = -ro.z / rd.z;
      if (t > 0.01) {
        vec2 g = floor((ro.xy + rd.xy * t) / ${f(GROUND.square)});
        vec3 checker = mod(g.x + g.y, 2.0) < 0.5 ? ${rgb(GROUND.a)} : ${rgb(GROUND.b)};
        // Distant squares blend to their average before they can alias.
        vec3 mean = 0.5 * (${rgb(GROUND.a)} + ${rgb(GROUND.b)});
        h = Hit(t, vec3(0.0, 0.0, 1.0), mix(checker, mean, smoothstep(45.0, 130.0, t)), 0);
      }
    }
    ${SPHERES.map((s) => `sphere(ro, rd, ${v3(s.c)}, ${f(s.r)}, ${rgb(s.rgb)}, ${MAT[s.material]}, h);`).join('\n    ')}
    tri(ro, rd, ${v3(PANEL.v)}, ${v3(PANEL.e1)}, ${v3(PANEL.e2)}, true, ${rgb(PANEL.rgb)}, 3, h);
    ${faces.map((p) => `tri(ro, rd, ${v3(p.a)}, ${v3(p.e1)}, ${v3(p.e2)}, false, ${rgb(PYRAMID.rgb)}, 0, h);`).join('\n    ')}
    vec3 inv = 1.0 / rd; vec3 a = (${v3(BOX.min)} - ro) * inv, b = (${v3(BOX.max)} - ro) * inv;
    vec3 lo = min(a, b), hi = max(a, b); float tn = max(max(lo.x, lo.y), lo.z), tf = min(min(hi.x, hi.y), hi.z);
    if (tn < tf && tn > 0.01 && tn < h.t) {
      h.t = tn; h.n = -sign(rd) * step(lo.yzx, lo.xyz) * step(lo.zxy, lo.xyz); h.c = ${rgb(BOX.rgb)}; h.m = 0;
    }
    return h;
  }
  vec3 sky(vec3 rd) { return mix(${rgb(SKY.horizon)}, ${rgb(SKY.top)}, clamp(rd.z, 0.0, 1.0)); }
  float occ(vec3 p, vec3 n, vec3 c, float r) {
    vec3 d = c - p; float l = length(d);
    return 1.0 - clamp(dot(n, d) / l, 0.0, 1.0) * min(1.0, r * r / (l * l));
  }
  vec3 light(vec3 p, vec3 n) {
    vec3 amb = mix(vec3(0.36, 0.36, 0.38), vec3(0.72, 0.81, 1.0), 0.5 + 0.5 * n.z);
    ${SPHERES.map((s) => `amb *= occ(p, n, ${v3(s.c)}, ${f(s.r)});`).join('\n    ')}
    amb *= occ(p, n, vec3(35.0, 57.0, 4.0), 6.0) * occ(p, n, vec3(17.0, 53.0, 2.5), 4.0);
    vec3 pc = ${v3(PANEL.v)} + 0.5 * (${v3(PANEL.e1)} + ${v3(PANEL.e2)});
    vec3 pn = normalize(cross(${v3(PANEL.e1)}, ${v3(PANEL.e2)}));
    vec3 d = pc - p; float l2 = dot(d, d); vec3 l = d / sqrt(l2);
    float e = max(dot(n, l), 0.0) * abs(dot(pn, l)) * 65.0 * ${f(PANEL.strength)} / (3.14159 * (l2 + 12.0));
    return amb + ${rgb(PANEL.rgb)} * e;
  }
  vec3 radiance(vec3 ro, vec3 rd) {
    vec3 col = vec3(0.0), att = vec3(1.0);
    for (int i = 0; i < 6; i++) {
      Hit h = trace(ro, rd);
      if (h.m < 0) { col += att * sky(rd); break; }
      vec3 p = ro + rd * h.t;
      if (h.m == 3) { col += att * h.c * 1.6; break; }
      if (h.m == 0) { col += att * h.c * light(p + h.n * 0.02, h.n); break; }
      att *= h.c;
      if (h.m == 1) { rd = reflect(rd, h.n); ro = p + h.n * 0.02; continue; }
      float fr = 0.04 + 0.96 * pow(1.0 - abs(dot(rd, h.n)), 5.0);
      col += att * fr * sky(reflect(rd, h.n));
      att *= 1.0 - fr;
      // Through the glass sphere and out of its far side.
      vec3 c = ${v3(SPHERES.find((s) => s.material === 'glass')!.c)};
      rd = refract(rd, h.n, 1.0 / 1.5);
      vec3 q = p + rd * (-2.0 * dot(rd, p - c));
      vec3 n2 = normalize(c - q);
      vec3 o = refract(rd, n2, 1.5);
      rd = dot(o, o) < 0.1 ? reflect(rd, n2) : o;
      ro = q - n2 * 0.02;
    }
    return col;
  }
`

/* ---- The same scene on the CPU, to find the light paths that are drawn. ---- */

type Hit = { t: number; n: THREE.Vector3; kind: 'matte' | 'mirror' | 'glass' | 'glow'; r?: number; c?: THREE.Vector3 }
const V = (v: Vec3) => new THREE.Vector3(...v)

function hitTri(ro: THREE.Vector3, rd: THREE.Vector3, a: THREE.Vector3, e1: THREE.Vector3, e2: THREE.Vector3, quad: boolean) {
  const p = new THREE.Vector3().crossVectors(rd, e2)
  const d = e1.dot(p)
  if (Math.abs(d) < 1e-6) return null
  const s = ro.clone().sub(a)
  const u = s.dot(p) / d
  const q = new THREE.Vector3().crossVectors(s, e1)
  const w = rd.dot(q) / d
  if (u < 0 || w < 0 || u > 1 || w > 1 || (!quad && u + w > 1)) return null
  const n = new THREE.Vector3().crossVectors(e1, e2).normalize()
  return { t: e2.dot(q) / d, n: n.dot(rd) > 0 ? n.negate() : n }
}

function closest(ro: THREE.Vector3, rd: THREE.Vector3): Hit | null {
  let best: Hit | null = null
  const keep = (h: Hit) => { if (h.t > 0.01 && (!best || h.t < best.t)) best = h }
  if (rd.z < -1e-4) keep({ t: -ro.z / rd.z, n: new THREE.Vector3(0, 0, 1), kind: 'matte' })
  for (const s of SPHERES) {
    const c = V(s.c)
    const o = ro.clone().sub(c)
    const b = o.dot(rd)
    const q = b * b - o.lengthSq() + s.r * s.r
    if (q < 0) continue
    const t = -b - Math.sqrt(q)
    keep({ t, n: o.addScaledVector(rd, t).divideScalar(s.r), kind: s.material, r: s.r, c })
  }
  const panel = hitTri(ro, rd, V(PANEL.v), V(PANEL.e1), V(PANEL.e2), true)
  if (panel) keep({ ...panel, kind: 'glow' })
  for (const p of faces) {
    const h = hitTri(ro, rd, V(p.a), V(p.e1), V(p.e2), false)
    if (h) keep({ ...h, kind: 'matte' })
  }
  const box = new THREE.Ray(ro, rd).intersectBox(new THREE.Box3(V(BOX.min), V(BOX.max)), new THREE.Vector3())
  if (box) {
    const m = box.clone().sub(V(BOX.min))
    const M = box.clone().sub(V(BOX.max))
    const n = new THREE.Vector3(Math.abs(m.x) < 1e-3 ? -1 : Math.abs(M.x) < 1e-3 ? 1 : 0, Math.abs(m.y) < 1e-3 ? -1 : Math.abs(M.y) < 1e-3 ? 1 : 0, Math.abs(M.z) < 1e-3 ? 1 : 0)
    keep({ t: box.distanceTo(ro), n: n.normalize(), kind: 'matte' })
  }
  return best
}

const refract = (d: THREE.Vector3, n: THREE.Vector3, eta: number) => {
  const c = -n.dot(d)
  const k = 1 - eta * eta * (1 - c * c)
  return k < 0 ? null : d.clone().multiplyScalar(eta).addScaledVector(n, eta * c - Math.sqrt(k))
}

/** Follows one ray from the scene camera through at most MAX_BOUNCES bounces. */
export function lightPath(dir: THREE.Vector3, seed: number) {
  let s = seed
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  let ro = VIEW.at.clone()
  let rd = dir.clone().normalize()
  const pts = [ro.clone()]
  for (let i = 0; i <= MAX_BOUNCES; i++) {
    const h = closest(ro, rd)
    if (!h || h.t > 90) {
      pts.push(ro.clone().addScaledVector(rd, 22))
      break
    }
    const p = ro.clone().addScaledVector(rd, h.t)
    pts.push(p)
    // The drawn ground ends at the platform's edge, so paths that leave it stop there.
    if (h.kind === 'glow' || p.x < -2 || p.y < -2 || p.x > 72 || p.y > 72) break
    if (h.kind === 'mirror') rd = rd.clone().reflect(h.n)
    else if (h.kind === 'glass') {
      const inside = refract(rd, h.n, 1 / 1.5) ?? rd
      const q = p.clone().addScaledVector(inside, -2 * inside.dot(p.clone().sub(h.c!)))
      pts.push(q)
      const n2 = h.c!.clone().sub(q).normalize()
      rd = refract(inside, n2, 1.5) ?? inside.clone().reflect(n2)
      ro = q.clone().addScaledVector(n2, -0.02)
      continue
    } else {
      // Matte: normal plus a random unit vector, as the chip does.
      const z = rnd() * 2 - 1
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(1 - z * z)
      rd = h.n.clone().add(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), z)).normalize()
    }
    ro = p.clone().addScaledVector(h.n, 0.02)
  }
  return pts
}
