import * as THREE from 'three'

/**
 * Accent in linear space. Pastels go near-white once lit, so hue is pushed a
 * little; the config keeps the exact diagram color, which the labels use.
 */
export function glow(hex: string) {
  const hsl = { h: 0, s: 0, l: 0 }
  const c = new THREE.Color(hex)
  c.getHSL(hsl, THREE.SRGBColorSpace)
  if (hsl.s < 0.2) return c
  return c.setHSL(hsl.h, hsl.s, hsl.l * 0.94, THREE.SRGBColorSpace)
}

/** Camera distance, shared by every material that uses the pool of light. */
export const shared = { uDist: { value: 1 } }

const LIGHT = /* glsl */ `
  // Light pools around the subject, so the field falls off to dark behind the text.
  float pool(float r, float dist) { return mix(1.0, 0.16, smoothstep(0.02, 0.36, r / dist)); }
  float lit(vec3 n) { return 0.42 + 0.58 * max(dot(n, normalize(vec3(0.35, 0.85, 0.5))), 0.0); }
`

interface SolidOptions {
  color: THREE.ColorRepresentation
  emissive?: THREE.ColorRepresentation
  edge?: THREE.ColorRepresentation
  edgeAlpha?: number
  opacity?: number
  depthWrite?: boolean
}

/**
 * Flat-lit box material with hairline edges, for the drawn-diagram look.
 * Instances grow from y = 0 as uReveal (a radius from the origin) passes them.
 */
export function solidMaterial(o: SolidOptions) {
  return new THREE.ShaderMaterial({
    transparent: (o.opacity ?? 1) < 1,
    depthWrite: o.depthWrite ?? (o.opacity ?? 1) >= 1,
    uniforms: {
      uColor: { value: new THREE.Color(o.color) },
      uEmissive: { value: new THREE.Color(o.emissive ?? 0) },
      uEdge: { value: new THREE.Color(o.edge ?? o.color) },
      uEdgeAlpha: { value: o.edgeAlpha ?? 0.5 },
      uOpacity: { value: o.opacity ?? 1 },
      uReveal: { value: 1e6 },
      uDist: shared.uDist,
    },
    vertexShader: /* glsl */ `
      uniform float uReveal, uDist;
      varying vec3 vN; varying vec2 vUv; varying float vPool;
      ${LIGHT}
      void main() {
        vUv = uv;
        vPool = 1.0;
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = modelMatrix * instanceMatrix;
        #endif
        vec4 w = m * vec4(position, 1.0);
        #ifdef USE_INSTANCING
          float k = 1.0 - smoothstep(uReveal * 0.7, uReveal, length(m[3].xz));
          w.y *= k;
          if (k < 0.01) w.xyz = vec3(0.0);
          if (uReveal < 1e5) vPool = pool(length(w.xz), uDist);
        #endif
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uEmissive, uEdge; uniform float uEdgeAlpha, uOpacity;
      varying vec3 vN; varying vec2 vUv; varying float vPool;
      ${LIGHT}
      void main() {
        vec2 fw = fwidth(vUv);
        vec2 d = min(vUv, 1.0 - vUv) / fw;
        float e = (1.0 - smoothstep(0.5, 1.6, min(d.x, d.y))) * uEdgeAlpha;
        e *= smoothstep(4.0, 14.0, min(1.0 / fw.x, 1.0 / fw.y));
        vec3 c = uColor * lit(vN) + uEmissive;
        c = mix(c, uEdge, e) * vPool;
        gl_FragColor = vec4(c, mix(uOpacity, 1.0, e * step(uOpacity, 0.99)));
        #include <colorspace_fragment>
      }`,
  })
}

/** Standard cells. The layout (poly, diffusion, rails) is drawn in world space. */
export function cellMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uReveal: { value: 0 },
      uPatch: { value: 0 },
      uTint: { value: 0 },
      uRise: { value: 0 },
      uOut: { value: 0 },
      uTime: { value: 0 },
      uDist: shared.uDist,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor; attribute vec4 aInfo; // rnd, inBlock, inPatch, planned
      uniform float uReveal, uPatch, uTint, uRise, uOut;
      varying vec3 vN, vW, vColor; varying vec2 vUv; varying float vRnd, vTint;
      void main() {
        vUv = uv; vRnd = aInfo.x; vColor = aColor;
        vec3 c = instanceMatrix[3].xyz;
        float r = length(c.xz);
        float wave = smoothstep(0.0, 1.0, clamp(uTint * 2.0 - r / 620.0, 0.0, 1.0));
        vTint = wave * aInfo.y;
        float k = 1.0 - smoothstep(uReveal * 0.6, uReveal, r);
        k *= mix(1.0, uPatch, aInfo.z);
        k *= mix(1.0 - wave, 1.0, aInfo.y);
        k *= mix(1.0, 1.0 - wave, aInfo.w);
        vec4 w = instanceMatrix * vec4(position, 1.0);
        w.y = w.y * k * (1.0 - uOut) + aInfo.y * uRise;
        if (k < 0.01) w.xyz = vec3(0.0);
        vW = w.xyz; vN = normal;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOut, uTime, uDist;
      varying vec3 vN, vW, vColor; varying vec2 vUv; varying float vRnd, vTint;
      ${LIGHT}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() {
        vec3 neutral = vec3(0.034, 0.04, 0.062) * (0.55 + 0.9 * vRnd);
        vec3 col = neutral;
        if (vN.y > 0.5) {
          float z = mod(vW.z + 2.04, 2.72);
          float x = mod(vW.x + 0.25, 0.5) - 0.25;
          float fw = max(fwidth(vW.x), fwidth(vW.z));
          float fine = 1.0 - smoothstep(0.05, 0.2, fw);
          float rows = 1.0 - smoothstep(0.35, 1.3, fw);
          vec3 lay = neutral;
          lay = mix(lay, vec3(0.05, 0.16, 0.14), step(abs(z - 2.04), 0.25) * 0.9);
          lay = mix(lay, vec3(0.15, 0.10, 0.13), step(abs(z - 0.68), 0.34) * 0.9);
          lay = mix(lay, vec3(0.50, 0.045, 0.04), step(abs(x), 0.075) * step(0.3, z) * step(z, 2.4));
          float sx = mod(vW.x, 0.5) - 0.25;
          float strap = step(0.55, hash(vec2(floor(vW.x / 0.5), floor((vW.z + 2.04) / 2.72))));
          lay = mix(lay, vec3(0.32, 0.29, 0.2), strap * step(abs(sx), 0.085) * step(0.5, z) * step(z, 2.2));
          col = mix(neutral, lay * 0.8, fine);
          float rail = step(z, 0.24) + step(2.48, z);
          col = mix(col, vec3(0.17, 0.155, 0.12), rail * rows * 0.8);
        }
        // A few cells switch at any moment.
        float on = smoothstep(0.96, 1.0, sin(uTime * (0.6 + vRnd * 1.7) + vRnd * 400.0));
        col += vec3(0.6, 0.07, 0.06) * on * 0.4 * (1.0 - vTint);
        col *= mix(pool(length(vW.xz), uDist), 1.0, vTint);
        vec3 tinted = vColor * mix(0.45 + 0.36 * vRnd, 0.68, uOut) + col * 0.35 * (1.0 - uOut);
        col = mix(col, tinted, vTint) * lit(vN);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

/** One functional block on the die. */
export function slabMaterial(color: THREE.Color, size: [number, number], planned: boolean) {
  return new THREE.ShaderMaterial({
    transparent: planned,
    depthWrite: !planned,
    uniforms: {
      uColor: { value: color },
      uSize: { value: new THREE.Vector2(...size) },
      uLevel: { value: 1 },
      uOpacity: { value: planned ? 0.13 : 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN, vL; varying vec2 vUv;
      void main() {
        vUv = uv; vN = normal; vL = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec2 uSize; uniform float uLevel, uOpacity;
      varying vec3 vN, vL; varying vec2 vUv;
      ${LIGHT}
      void main() {
        vec3 c = uColor * 0.68 * lit(vN);
        if (vN.y > 0.5) {
          vec2 p = vL.xz * uSize;
          vec2 d = uSize * 0.5 - abs(p);
          float e = min(d.x, d.y);
          float fw = fwidth(p.x) + fwidth(p.y);
          // Placement rows, faded out before they can shimmer.
          float row = smoothstep(0.75, 0.95, abs(fract(p.y / 8.16) - 0.5) * 2.0);
          c *= 1.0 - 0.16 * row * (1.0 - smoothstep(1.5, 4.0, fw));
          c += uColor * 0.4 * exp(-e / 3.0);
        } else {
          c *= 0.75;
          c += uColor * 0.3 * smoothstep(0.8, 1.0, vUv.y);
        }
        gl_FragColor = vec4(c * uLevel, uOpacity);
        #include <colorspace_fragment>
      }`,
  })
}

/** Pulses running along a tube's length (uv.x). */
export function pulseMaterial(color: THREE.Color) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: color }, uTime: { value: 0 }, uDraw: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uDraw; varying vec2 vUv;
      void main() {
        if (vUv.x > uDraw) discard;
        float t = fract(vUv.x * 3.0 - uTime * 0.45);
        float pulse = smoothstep(0.55, 1.0, t);
        gl_FragColor = vec4(uColor * (0.5 + 2.2 * pulse), 0.35 + 0.65 * pulse);
        #include <colorspace_fragment>
      }`,
  })
}

/** Board trace: dim copper until lit, then pulses in the signal's direction. */
export function traceMaterial(color: THREE.Color, flow: 'in' | 'out' | 'both') {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uColor: { value: color },
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uOpacity: { value: 1 },
      uFlow: { value: flow === 'in' ? -1 : flow === 'out' ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uLevel, uOpacity, uFlow; varying vec2 vUv;
      float pulse(float u) { return smoothstep(0.6, 1.0, fract(u * 2.0 - uTime * 0.6)); }
      void main() {
        float p = uFlow > 0.5 ? pulse(vUv.x) : uFlow < -0.5 ? pulse(1.0 - vUv.x) : max(pulse(vUv.x), pulse(1.0 - vUv.x));
        float reached = smoothstep(vUv.x - 0.05, vUv.x, uLevel * 1.05);
        vec3 c = mix(vec3(0.06, 0.09, 0.06), uColor * uColor * (0.5 + 0.75 * p), reached);
        gl_FragColor = vec4(c, uOpacity);
        #include <colorspace_fragment>
      }`,
  })
}

/** The camera's live view: a drawn landscape that pans like a handheld shot. */
export function screenMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOn: { value: 0 }, uFlip: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOn, uFlip; varying vec2 vUv;
      float hash(float n) { return fract(sin(n * 127.1) * 43758.5); }
      float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
      float ridge(float x) { return noise(x) * 0.55 + noise(x * 2.3 + 7.0) * 0.28 + noise(x * 6.1 + 3.0) * 0.1; }
      float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return max(d.x, d.y); }
      void main() {
        vec2 uv = mix(vUv, 1.0 - vUv, uFlip);
        vec2 p = uv * vec2(1.6, 1.0);
        float pan = uTime * 0.02 + sin(uTime * 0.5) * 0.01;
        float bob = sin(uTime * 0.7) * 0.006;
        float y = p.y + bob;
        vec3 c = mix(vec3(0.86, 0.36, 0.20), vec3(0.09, 0.12, 0.34), smoothstep(0.34, 0.95, y));
        vec2 sun = p - vec2(1.12 - sin(pan) * 0.1, 0.56 - bob);
        c += vec3(1.0, 0.72, 0.36) * (smoothstep(0.075, 0.068, length(sun)) * 0.9 + 0.22 * exp(-length(sun) * 6.0));
        float h1 = 0.36 + 0.26 * ridge(p.x * 2.2 + pan);
        c = mix(c, vec3(0.28, 0.13, 0.28), smoothstep(0.004, -0.004, y - h1));
        float h2 = 0.25 + 0.2 * ridge(p.x * 3.1 + pan * 2.4 + 20.0);
        c = mix(c, vec3(0.10, 0.07, 0.19), smoothstep(0.004, -0.004, y - h2));
        float tx = p.x * 16.0 + pan * 40.0;
        float tree = 0.1 + 0.05 * noise(tx * 0.3) + (0.5 - abs(fract(tx) - 0.5)) * (0.05 + 0.14 * hash(floor(tx)));
        c = mix(c, vec3(0.015, 0.02, 0.05), smoothstep(0.004, -0.004, y - tree));
        // Viewfinder: focus brackets, frame corners, live dot.
        vec2 q = p - vec2(0.8 + 0.12 * sin(uTime * 0.3), 0.5 + 0.03 * cos(uTime * 0.4));
        float f = abs(box(q, vec2(0.12, 0.09)));
        float corner = step(0.07, abs(q.x)) * step(0.045, abs(q.y));
        c = mix(c, vec3(0.75, 1.0, 0.85), smoothstep(0.006, 0.003, f) * corner);
        vec2 m = p - vec2(0.8, 0.5);
        float e = abs(box(m, vec2(0.74, 0.44)));
        c = mix(c, vec3(0.9), smoothstep(0.005, 0.002, e) * step(0.64, abs(m.x)) * step(0.34, abs(m.y)) * 0.8);
        float blink = step(0.5, fract(uTime * 0.6));
        c = mix(c, vec3(1.0, 0.12, 0.12), smoothstep(0.022, 0.017, length(p - vec2(0.14, 0.86))) * blink);
        float batt = box(p - vec2(1.42, 0.87), vec2(0.05, 0.022));
        c = mix(c, vec3(0.9), smoothstep(0.004, 0.001, abs(batt)) + step(batt, -0.008) * step(p.x, 1.45) * 0.9);
        // Subpixel rows, faded out before they can shimmer.
        float row = fract(uv.y * 160.0);
        c *= 1.0 - 0.18 * smoothstep(0.5, 1.0, abs(row - 0.5) * 2.0) * (1.0 - smoothstep(0.15, 0.4, fwidth(uv.y * 160.0)));
        vec2 ed = abs(uv - 0.5) * 2.0;
        c *= 1.0 - 0.35 * pow(max(ed.x, ed.y), 6.0);
        gl_FragColor = vec4(mix(vec3(0.004, 0.005, 0.008), c * 0.95, uOn), 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

/** Cross-fades any material used here, keeping depth writes sane while translucent. */
export function fade(m: THREE.Material, o: number) {
  m.transparent = o < 1
  m.depthWrite = o >= 0.99
  if (m instanceof THREE.ShaderMaterial) m.uniforms.uOpacity.value = o
  else m.opacity = o
}
