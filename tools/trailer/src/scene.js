// The set: a dark board, square graphite nodes, real cables, one red pointer.
// pose(f) puts everything where it belongs at frame f (fractions welcome) and
// keeps no memory between calls, so the renderer may sample time freely.
import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import wordmark from '../../../docs/vessel.svg?raw'
import signature from '../../../docs/built-with-blood.svg?raw'
import { CABLES, CARD, CARD_LETTERS, CARD_OUT, CARD_PULSE, DARK, FULL, IGNITE, SHOTS, SIGNATURE, TAGLINE, shotAt } from './cues.js'
import { N, solve } from './rope.js'
import { clamp, enter, hash, house, mix, mix3, ramp, settle, smooth, span, track, trip } from './util.js'

const SILVER = new THREE.Color('#d9dade'), CARMINE = new THREE.Color('#f0102c'), FONT = 'system-ui, Inter, sans-serif'
const FRONT = 0.28, PIN = 0.32, FOV = 28
const V = (a) => new THREE.Vector3(a[0], a[1], a[2])

// ---------------------------------------------------------------- the graph
const NODES = {
  cpu:    { label: 'CPU',    at: [-0.7, 3.75], size: [2.6, 1.5], lamps: 'cpu' },
  bass:   { label: 'Bass',   at: [0, 1.5],     size: [2.6, 1.5], lamps: 'bass' },
  typing: { label: 'Typing', at: [-0.4, -0.8], size: [2.6, 1.5], lamps: 'typing' },
  agent:  { label: 'Agent',  at: [-1.0, -3.05], size: [2.6, 1.5], lamps: 'agent' },
  iris:   { label: 'Iris',   at: [6.4, 0.45],  size: [2.6, 3.0] },
  output: { label: 'Output', at: [14.3, 0.35], size: [8.1, 5.35] },
}
const out = (id, y = 0) => [NODES[id].at[0] + NODES[id].size[0] / 2, NODES[id].at[1] + y, PIN]
const inp = (id, y = 0) => [NODES[id].at[0] - NODES[id].size[0] / 2, NODES[id].at[1] + y, PIN]
const WIRES = {
  cpu: [out('cpu'), inp('iris', 0.6)], bass: [out('bass'), inp('iris', 0.1)],
  typing: [out('typing'), inp('iris', -0.4)], agent: [out('agent'), inp('iris', -0.9)],
  out: [out('iris', 0.1), inp('output', 1.75)],
}
const SCREEN = { w: 7.6, h: 4.275, x: 14.3, y: 0.03, z: FRONT + 0.012 }

// The free end: eased by the hand, then taken by the magnet for the last inch.
const PULL = 9
function tipPath(c) {
  const [a, b] = WIRES[c.id], near = [b[0] - 0.62, b[1] - 0.1, b[2] + 0.3]
  return (f) => {
    if (f >= c.snap) return b
    const t = trip(span(f, c.grab, c.snap - PULL)), arc = Math.sin(Math.PI * t)
    const p = mix3(a, near, t)
    p[1] -= arc * 0.28 * Math.min(1, (b[0] - a[0]) / 4); p[2] += arc * 0.55
    const m = span(f, c.snap - PULL, c.snap)
    return mix3(p, b, m * m * m)
  }
}

// ---------------------------------------------------------------- parts
function slab(w, h, d, mat, bevel = 0.022) {
  const s = new THREE.Shape(), x = w / 2 - bevel, y = h / 2 - bevel
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 })
  g.translate(0, 0, bevel)
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true
  return m
}
function graphite() {
  // Fine blasted grain, so edge light breaks up the way it does on metal.
  const n = 512, d = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) { const v = 150 + (hash(i) + hash(i + 9e4)) * 52; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255 }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.9, 0.9)
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true
  return new THREE.MeshPhysicalMaterial({ color: '#26272b', metalness: 0.72, roughness: 0.62, roughnessMap: t, bumpMap: t, bumpScale: 0.25, clearcoat: 0.12, clearcoatRoughness: 0.5 })
}
function textPlane(text, size, { weight = 600, color = SILVER, glow = 0.16, track: spacing = 0, metal = true } = {}) {
  const px = 220, c = document.createElement('canvas'), g = c.getContext('2d'), font = `${weight} ${px}px ${FONT}`
  g.font = font; g.letterSpacing = `${spacing * px}px`
  const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = px * 1.5
  g.fillStyle = '#000'; g.fillRect(0, 0, w, c.height); g.font = font; g.letterSpacing = `${spacing * px}px`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(text, 20, px * 1.08)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter
  const k = size / px
  const mat = metal
    ? new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.38, alphaMap: t, transparent: true, emissive: color, emissiveIntensity: glow, depthWrite: false })
    : new THREE.MeshBasicMaterial({ color, alphaMap: t, transparent: true, depthWrite: false })
  const geo = new THREE.PlaneGeometry(w * k, c.height * k)
  geo.translate(w * k / 2 - 20 * k, -c.height * k / 2 + px * 1.08 * k, 0) // origin: baseline, left
  const m = new THREE.Mesh(geo, mat); m.userData.width = (w - 40) * k
  return m
}
// A line of light that runs round a slab's rim from its input to the far side.
function rim(w, h, start) {
  const per = 2 * (w + h)
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { size: { value: new THREE.Vector2(w, h) }, head: { value: -1 }, gain: { value: 0 }, hold: { value: 0 }, start: { value: start * per }, tint: { value: CARMINE.clone() } },
    vertexShader: 'varying vec2 p; uniform vec2 size; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform vec2 size; uniform float head,gain,hold,start; uniform vec3 tint;
      void main(){ vec2 h = size*.5, e = h-abs(p); float d = min(e.x,e.y); float per = 2.*(size.x+size.y), s;
        if (e.x<e.y) s = p.x<0. ? h.y-p.y : size.y+size.x+(p.y+h.y); else s = p.y<0. ? size.y+(p.x+h.x) : 2.*size.y+size.x+(h.x-p.x);
        float r = abs(mod(s-start+per*.5,per)-per*.5)/(per*.5);
        float line = smoothstep(.034,.012,abs(d-.02)) + .1*exp(-max(d,0.)*13.);
        float k = exp(-pow(max(head-r,0.)*3.2,1.2))*smoothstep(head+.015,head-.01,r)*gain + hold*step(r,head);
        gl_FragColor = vec4(tint*line*k + vec3(1.,.62,.55)*line*gain*exp(-abs(head-r)*46.)*.7, 1.); }`,
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
}

// Eighteen by five lamps. Each source has its own way of being alive.
const LX = 18, LY = 5
const LIVE = {
  bass: (x, y, f) => { const q = ((f % 40) + 40) % 40, b = Math.min(1, (q + 1) / 5) * Math.exp(-q / 12), h = b * Math.exp(-Math.pow((x - 3) / 5.5, 2)) + 0.1 * hash(x + Math.floor(f / 5) * 31); return clamp((h * 5.6 - y) * 2.5) },
  cpu: (x, y, f) => { const t = x + Math.floor(f / 7), h = 0.5 + 0.28 * Math.sin(t * 0.41) + 0.2 * Math.sin(t * 1.13 + 2) + 0.2 * (hash(t) - 0.5); return y < h * 5 ? 0.35 + 0.65 * x / LX : 0 },
  typing: (x, y, f) => { let v = 0; for (let k = 0; k < 7; k++) { const s = Math.floor(f / 7) - k, at = s * 7, c = Math.floor(hash(s * 3.1) * LX * LY); if (c === x + y * LX) v = Math.max(v, Math.exp(-(f - at) / 14)) } return v },
  agent: (x, y, f) => { const h = (f * 0.42 + y * 7.3) % (LX + 9), d = h - x; return d >= 0 && d < 7 ? Math.exp(-d / 2.4) : 0 },
}
function lampGrid(kind, w, h) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.062, 0.062), new THREE.MeshBasicMaterial(), LX * LY), o = new THREE.Object3D(), c = new THREE.Color()
  for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) { o.position.set(-w / 2 + (x + 0.5) * w / LX, -h / 2 + (y + 0.5) * h / LY, 0); o.updateMatrix(); m.setMatrixAt(y * LX + x, o.matrix); m.setColorAt(y * LX + x, c.set(0)) }
  m.frustumCulled = false
  m.userData.play = (f, gain, red) => {
    for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) {
      const v = LIVE[kind](x, y, f) * gain, base = 0.012 * Math.min(1, gain * 2)
      m.setColorAt(y * LX + x, c.setRGB(base + v * 0.85, base + v * mix(0.83, 0.03, red), base + v * mix(0.86, 0.06, red)))
    }
    m.instanceColor.needsUpdate = true
  }
  return m
}
// The Iris node: a dark eye that gains a quarter with every input it is given.
function eyeLamps() {
  const n = 40, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial(), n * 5), o = new THREE.Object3D(), c = new THREE.Color()
  for (let i = 0; i < n * 5; i++) { const a = (i % n) / n * Math.PI * 2 + Math.PI / 4 + Math.PI / n, r = 0.42 + Math.floor(i / n) * 0.115; o.position.set(-Math.cos(a) * r, Math.sin(a) * r, 0); o.rotation.z = -a; const k = 0.7 + 0.14 * Math.floor(i / n); o.scale.set(k, k, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(0)) }
  m.frustumCulled = false
  m.userData.play = (f, fed, gain) => {
    for (let i = 0; i < n * 5; i++) {
      const x = i % n, ringN = Math.floor(i / n), age = f - fed[Math.floor(x / 10)], h = 0.55 + 0.45 * Math.sin(x * 0.9 - f * 0.12) * Math.sin(x * 0.37 + f * 0.05)
      const v = age < 0 ? 0 : gain * clamp((age - ringN * 4 - (x % 10)) / 6) * (ringN < h * 5 ? 0.45 + 0.7 * Math.exp(-(age % 80) / 16) : 0.05), b = 0.014 * gain
      m.setColorAt(i, c.setRGB(b + v * 0.95, b + v * 0.03, b + v * 0.06))
    }
    m.instanceColor.needsUpdate = true
  }
  return m
}
const ringGeo = new THREE.TorusGeometry(0.082, 0.021, 14, 48), pinGeo = new THREE.LatheGeometry([[0, 0.052], [0.022, 0.052], [0.026, 0.044], [0.045, 0.044], [0.05, 0.035], [0.066, 0.035], [0.074, 0.026], [0.074, -0.035]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 48).rotateX(Math.PI / 2)
function node(spec, mat, { ins = [], outs = [], titled = 0.2 } = {}) {
  const g = new THREE.Group(), [w, h] = spec.size
  g.add(slab(w, h, 0.22, mat).translateZ(0.06))
  const title = textPlane(spec.label, titled); title.position.set(-w / 2 + 0.17, h / 2 - 0.33, FRONT + 0.004); g.add(title)
  const rule = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 0.008), new THREE.MeshStandardMaterial({ color: '#85868c', metalness: 0.6, roughness: 0.4 }))
  rule.position.set(0, h / 2 - 0.47, FRONT + 0.003); g.add(rule)
  const metal = new THREE.MeshStandardMaterial({ color: '#e6e7ea', metalness: 0.75, roughness: 0.28, emissive: '#e6e7ea', emissiveIntensity: 0.05 })
  const dark = new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.6 })
  for (const [x, y] of [...ins, ...outs]) {
    const r = new THREE.Mesh(ringGeo, metal), well = new THREE.Mesh(new THREE.CircleGeometry(0.08, 40), dark)
    r.position.set(x, y, FRONT + 0.012); well.position.set(x, y, FRONT + 0.006); r.castShadow = true; g.add(r, well)
  }
  for (const [x, y] of outs) { const p = new THREE.Mesh(pinGeo, metal); p.position.set(x, y, FRONT + 0.02); g.add(p) }
  const glow = rim(w, h, ins.length ? 0.25 * h / (w + h) : 0.6); glow.position.z = FRONT + 0.008; g.add(glow)
  let lamps = null
  if (spec.lamps) { lamps = lampGrid(spec.lamps, w - 0.34, 0.62); lamps.position.set(0, -h / 2 + 0.47, FRONT + 0.004); g.add(lamps) }
  if (spec.at) g.position.set(spec.at[0], spec.at[1], 0)
  return { g, title, metal, glow: glow.material.uniforms, lamps }
}

const RINGS = 200, SIDES = 14
function cable(radius = 0.042) {
  const geo = new THREE.BufferGeometry(), n = (RINGS + 1) * (SIDES + 1)
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), u = new Float32Array(n), idx = []
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) u[i * (SIDES + 1) + j] = i / RINGS
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const a = i * (SIDES + 1) + j, b = a + SIDES + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('along', new THREE.BufferAttribute(u, 1)); geo.setIndex(idx)
  const uni = { front: { value: -1 }, heads: { value: [new THREE.Vector2(-9, 0), new THREE.Vector2(-9, 0), new THREE.Vector2(-9, 0)] }, len: { value: 1 }, ember: { value: 0 }, white: { value: 0 } }
  const mat = new THREE.MeshPhysicalMaterial({ color: '#f1efec', roughness: 0.42, metalness: 0, clearcoat: 0.28, clearcoatRoughness: 0.35 })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float along; varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = along;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA; uniform float front,len,ember,white; uniform vec2 heads[3];')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fed = smoothstep(front+.004,front-.004,vA); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2,.0008,.004), fed);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += fed*ember*vec3(.62,.003,.014) + (1.-fed)*white*vec3(.9,.89,.88);
        for (int i=0;i<3;i++){ float d=(heads[i].x-vA)*len, k=heads[i].y;
          float tail = d>0. ? exp(-d*2.1) : exp(d*13.); float core = exp(-d*d*(d>0.?16.:150.));
          totalEmissiveRadiance += k*(tail*vec3(2.6,.03,.09) + core*vec3(5.,1.5,1.2)); }`)
  }
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false
  const p = new THREE.Vector3(), q = new THREE.Vector3(), t = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1)
  const at = (pts, x, into) => { // Catmull-Rom through the solved points
    const n = pts.length / 3, s = clamp(x) * (n - 1), i = Math.min(n - 2, Math.floor(s)), r = s - i, r2 = r * r, r3 = r2 * r
    const a = Math.max(0, i - 1) * 3, b = i * 3, c = b + 3, d = Math.min(n - 1, i + 2) * 3, g = (k) => 0.5 * (2 * pts[b + k] + (pts[c + k] - pts[a + k]) * r + (2 * pts[a + k] - 5 * pts[b + k] + 4 * pts[c + k] - pts[d + k]) * r2 + (3 * pts[b + k] - pts[a + k] - 3 * pts[c + k] + pts[d + k]) * r3)
    return into.set(g(0), g(1), g(2))
  }
  mesh.userData = {
    uni, at,
    shape(pts) {
      let len = 0
      for (let i = 0; i <= RINGS; i++) {
        const x = i / RINGS; at(pts, x, p); at(pts, Math.min(1, x + 0.004), q); at(pts, Math.max(0, x - 0.004), t); t.subVectors(q, t).normalize()
        e1.crossVectors(Z, t); if (e1.lengthSq() < 1e-6) e1.set(0, 1, 0); e1.normalize(); e2.crossVectors(t, e1)
        if (i) len += Math.hypot(p.x - pos[(i - 1) * (SIDES + 1) * 3] + nor[(i - 1) * (SIDES + 1) * 3] * radius, p.y - pos[(i - 1) * (SIDES + 1) * 3 + 1] + nor[(i - 1) * (SIDES + 1) * 3 + 1] * radius)
        for (let j = 0; j <= SIDES; j++) {
          const a = j / SIDES * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * (SIDES + 1) + j) * 3
          nor[k] = e1.x * c + e2.x * s; nor[k + 1] = e1.y * c + e2.y * s; nor[k + 2] = e1.z * c + e2.z * s
          pos[k] = p.x + nor[k] * radius; pos[k + 1] = p.y + nor[k + 1] * radius; pos[k + 2] = p.z + nor[k + 2] * radius
        }
      }
      uni.len.value = len; geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true
    },
  }
  return mesh
}

function pointer() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#d30d25', roughness: 0.45, emissive: '#ff1230', emissiveIntensity: 0.55 })
  // Stageshow's solid arrow, tip at the origin (kit/cursor.tsx)
  const s = new THREE.Shape([[0, 0], [14.5, -6.6], [7.8, -8.8], [5.6, -15.5]].map(([x, y]) => new THREE.Vector2(x, y)))
  const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.5, bevelSegments: 3 }), red); arrow.scale.setScalar(1.35)
  const text = textPlane('your agent', 12.4, { weight: 550, color: new THREE.Color('#fff6f4'), metal: false }), w = text.userData.width + 17
  const tag = new THREE.Mesh(new THREE.BoxGeometry(w, 23, 1.2), red); tag.position.set(17 + w / 2, -31, 0)
  text.position.set(17 + 8.5, -35.2, 0.9); g.add(arrow, tag, text)
  g.userData.fade = (k) => { red.transparent = k < 1; red.opacity = k; red.emissiveIntensity = 0.55 * k; text.material.opacity = k }
  return g
}

function burst(seed) {
  const n = 52, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), n), o = new THREE.Object3D(), c = new THREE.Color()
  for (let i = 0; i < n; i++) m.setColorAt(i, c.set(0))
  m.frustumCulled = false
  const g = new THREE.Group(); g.add(m)
  g.userData.play = (f) => {
    const t = f / 60; g.visible = t >= 0 && t < 0.8; if (!g.visible) return
    for (let i = 0; i < n; i++) {
      const a = hash(i * 1.7 + seed) * Math.PI * 2, v = 2 + 15 * Math.pow(hash(i * 7 + seed), 3), life = 0.12 + 0.55 * Math.pow(hash(i * 3 + seed), 2), r = 0.08 + v * (1 - Math.exp(-11 * t)) / 11, k = clamp(1 - t / life)
      o.position.set(Math.cos(a) * r, Math.sin(a) * r - 1.6 * t * t, 0.05 + 0.9 * hash(i + 40) * t); o.rotation.z = a; o.scale.set(0.005 + 0.02 * v / 17 * Math.exp(-9 * t), 0.0055, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix)
      const h = Math.exp(-t * 11), b = k * k; m.setColorAt(i, c.setRGB(b * (6 + 16 * h), b * (0.5 + 13 * h), b * (0.35 + 11 * h)))
    }
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true
  }
  return g
}

// ---------------------------------------------------------------- the set
export function buildSet(renderer) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0)
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.05, 90)
  // Three hard strips and one dim ceiling. Everything seen on steel is these.
  const box = new THREE.Scene(), strip = (w, h, p, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.05), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); box.add(m) }
  strip(14, 0.9, [0, 9, 1.5], 34); strip(0.7, 10, [-9, 1, 2.2], 20); strip(0.4, 8, [9, -1, 0.8], 13); strip(7, 5, [-3, 4, 10], 0.32)
  const env = new THREE.PMREMGenerator(renderer).fromScene(box, 0.012).texture
  scene.environment = env

  const steel = graphite(), board = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshLambertMaterial({ color: '#0c0c0e' }))
  board.position.set(7, 0, 0); board.receiveShadow = true
  const graph = new THREE.Group(); scene.add(graph); graph.add(board)
  const nodes = {}
  const local = (id) => (p) => [p[0] - NODES[id].at[0], p[1] - NODES[id].at[1]]
  for (const id of Object.keys(NODES)) {
    const outs = Object.keys(WIRES).filter((w) => (w === 'out' ? 'iris' : w) === id).map((w) => WIRES[w][0]).map(local(id))
    const ins = Object.keys(WIRES).filter((w) => (w === 'out' ? 'output' : 'iris') === id).map((w) => WIRES[w][1]).map(local(id))
    nodes[id] = node(NODES[id], steel, { ins, outs }); graph.add(nodes[id].g)
  }
  const pupil = eyeLamps(); pupil.position.set(0, -0.3, FRONT + 0.004); nodes.iris.g.add(pupil)
  const key = new THREE.SpotLight('#e9eeff', 0, 0, 0.62, 1, 2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.camera.near = 4; key.shadow.camera.far = 60
  scene.add(key, key.target)
  const sparks = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ff1f35', 0, 9, 2); scene.add(l); return l })

  // Cables
  const wires = CABLES.map((c) => {
    const tip = tipPath(c), at = solve({ a: WIRES[c.id][0], tip, grab: c.grab, snap: c.snap, end: FULL + 4 })
    const mesh = cable(), pin = new THREE.Mesh(pinGeo, new THREE.MeshStandardMaterial({ color: '#f2f1ee', metalness: 0.7, roughness: 0.25, emissive: '#fff', emissiveIntensity: 0.1 })); pin.castShadow = true
    const pop = burst(c.snap); pop.position.copy(V(WIRES[c.id][1])).setZ(PIN + 0.06); graph.add(mesh, pin, pop)
    return { c, tip, at, mesh, pin, pop, pts: new Float32Array(N * 3) }
  })

  // The board's points: each knows when every pulse passes and how far off.
  const GX = 74, GY = 34, count = GX * GY, dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0135, 10), new THREE.MeshBasicMaterial(), count), dot = new THREE.Object3D(), tint = new THREE.Color(), wake = [], shock = []
  dots.frustumCulled = false
  for (let i = 0; i < count; i++) { dot.position.set(-9.75 + (i % GX) * 0.5, -8.25 + Math.floor(i / GX) * 0.5, 0.004); dot.updateMatrix(); dots.setMatrixAt(i, dot.matrix); dots.setColorAt(i, tint.set(0)); wake.push([]); shock.push([]) }
  graph.add(dots)
  for (const w of wires) w.c.pulses.forEach(([p0, p1], n) => {
    w.at((p0 + p1) / 2, w.pts); const v = new THREE.Vector3()
    for (let i = 0; i < count; i++) {
      const x = -9.75 + (i % GX) * 0.5, y = -8.25 + Math.floor(i / GX) * 0.5; let best = 1e9, u = 0
      for (let k = 0; k <= 60; k++) { w.mesh.userData.at(w.pts, k / 60, v); const d = Math.hypot(v.x - x, v.y - y); if (d < best) { best = d; u = k / 60 } }
      if (best < 2.6) wake[i].push([p0 + (p1 - p0) * travel(u, true) + best * 9, Math.exp(-best * best / 1.5) * (n && w.c.id !== 'bass' ? 0.6 : 1) + 0.1 * Math.exp(-best)])
    }
  })

  // Each seat knocks the board: a white ring runs out through the points.
  for (const c of CABLES) for (let i = 0; i < count; i++) { const b = WIRES[c.id][1], d = Math.hypot(-9.75 + (i % GX) * 0.5 - b[0], -8.25 + Math.floor(i / GX) * 0.5 - b[1]); if (d < 3.4) shock[i].push([c.snap + d * 6, Math.exp(-d / 1.1)]) }

  // Output's glass
  const clip = { value: null }, screenMat = new THREE.ShaderMaterial({
    uniforms: { map: clip, gain: { value: 0 }, open: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    // Undo the print curve in post.js, so the picture on the glass is exactly the rush.
    fragmentShader: `varying vec2 p; uniform sampler2D map; uniform float gain,open;
      void main(){ vec2 q = vec2(p.x,(p.y-.5)*.9+.5); vec3 c = texture2D(map,q).rgb; vec3 l = mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
        float iris = smoothstep(open,open-.12,length((p-.5)*vec2(16./9.,1.)));
        gl_FragColor = vec4(-log(1.-min(l,.9985))*gain*iris, 1.); }`,
  })
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat); glass.position.set(SCREEN.x, SCREEN.y, SCREEN.z); graph.add(glass)
  const halo = new THREE.PointLight('#ff6236', 0, 26, 1.6); halo.position.set(SCREEN.x, SCREEN.y, 3.2); scene.add(halo)

  const hand = pointer(); scene.add(hand)

  // Overlay node for the first four cuts
  const badge = new THREE.Group(); scene.add(badge)
  const badges = {}
  for (const s of SHOTS) if (s.input) {
    const spec = { label: s.input, size: [2.6, 1.5], lamps: { Bass: 'bass', CPU: 'cpu', Typing: 'typing', Agent: 'agent' }[s.input] }
    const n = node(spec, steel, { outs: [[1.3, 0]] }); badge.add(n.g); badges[s.input] = n
  }
  const lead = cable(); badge.add(lead)
  const plug = new THREE.Mesh(pinGeo, nodes.bass.metal); plug.position.set(1.3, 0, FRONT + 0.05); badge.add(plug)
  badge.scale.setScalar(0.78)

  // End card
  const card = new THREE.Group(); scene.add(card)
  const svg = new SVGLoader(), letters = [], K = 6.6 / 480
  svg.parse(wordmark).paths.forEach((path, i) => {
    const g = new THREE.ExtrudeGeometry(SVGLoader.createShapes(path), { depth: 15, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.9, bevelSegments: 4, curveSegments: 20 })
    g.scale(K, -K, K); const ix = g.index; if (ix) { const a = ix.array; for (let j = 0; j < a.length; j += 3) [a[j], a[j + 1]] = [a[j + 1], a[j]] } else { for (const at of Object.values(g.attributes)) for (let j = 0; j < at.count; j += 3) for (let k = 0; k < at.itemSize; k++) { const a = (j) * at.itemSize + k, b = (j + 1) * at.itemSize + k, s = at.array[a]; at.array[a] = at.array[b]; at.array[b] = s } }
    g.computeVertexNormals(); g.translate(-240 * K, 64 * K, 0)
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#b9babd', metalness: 0.95, roughness: 0.3, emissive: '#000' })); m.castShadow = true; card.add(m); letters.push(m)
  })
  const markW = 2.52, sig = new THREE.Group(), SK = markW / 740
  svg.parse(signature).paths.forEach((path) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(SVGLoader.createShapes(path), 10), new THREE.MeshBasicMaterial({ color: '#fb253a', side: 2, transparent: true, depthWrite: false })); sig.add(m)
  })
  sig.scale.set(SK, -SK, 1); card.add(sig)
  const tag = textPlane('The everything visualizer', 0.302, { weight: 480, glow: 0.78 }); tag.position.set(-tag.userData.width / 2, -1.42, 0.05); card.add(tag)
  const cIn = cable(0.036), cOut = cable(0.036), jack = [node0(), node0()]; card.add(cIn, cOut, ...jack)
  function node0() { const g = new THREE.Group(); g.add(new THREE.Mesh(ringGeo, nodes.bass.metal), new THREE.Mesh(pinGeo, nodes.bass.metal)); return g }
  const cardLights = [new THREE.PointLight('#ff1f35', 0, 7, 2)]; card.add(...cardLights)

  // ---------------------------------------------------------------- direction
  const eye = track([
    [0, [-2.55, 1.3, 1.45]], [200, [-0.75, 1.0, 2.0]], [280, [0.95, 0.75, 2.9]], [340, [2.5, 0.35, 3.7]], [400, [3.75, 0.2, 4.3]],
    [480, [3.6, -0.2, 7.2]], [600, [2.7, -0.1, 13.2]], [740, [6.4, 0.1, 23.6]], [840, [8.15, 0.15, 26.2]], [886, [9.0, 0.7, 18]], [960, [11.5, 0.35, 14.4]],
    [1080, [SCREEN.x, SCREEN.y, SCREEN.z + SCREEN.h / 2 / Math.tan(FOV * Math.PI / 360)]],
  ])
  const look = track([
    [0, [-1.0, 2.02, 0.28]], [200, [0.25, 1.72, 0.3]], [280, [1.55, 1.42, 0.3]], [340, [2.85, 1.0, 0.4]], [400, [4.45, 0.95, 0.3]],
    [480, [3.55, 0.85, 0.2]], [600, [2.55, 0.75, 0]], [740, [6.3, 0.35, 0]], [840, [8.2, 0.3, 0]], [886, [9.1, 0.95, 0]], [960, [12.1, 0.4, 0.1]], [1080, [SCREEN.x, SCREEN.y, SCREEN.z]],
  ])
  const lens = track([[0, 0.028], [200, 0.032], [280, 0.034], [400, 0.042], [480, 0.055], [600, 0.06], [840, 0.05], [960, 0.05], [1050, 0], [1080, 0]])
  const rimLight = track([[0, 0], [26, 0.90], [78, 2.4], [180, 1.7], [280, 0.85], [400, 0.55], [600, 0.6], [838, 0.75], [848, 0.012], [958, 0.012], [968, 0.24], [1080, 0.2]])
  const sweep = track([[0, -0.62], [200, 0.1], [400, 0.42], [840, 0.15], [1080, 0]])
  const keyLight = track([[0, 0], [150, 0], [280, 55], [400, 80], [600, 260], [740, 520], [838, 820], [848, 0], [1080, 0]])
  const keyAt = track([[0, [0, 1.5, 0]], [280, [1, 1.4, 0]], [400, [4, 0.8, 0]], [600, [2.6, 0.6, 0]], [840, [7, 0.3, 0]]])
  const base = track([[0, 0], [380, 0.012], [600, 0.05], [838, 0.08], [850, 0.004], [960, 0.004], [975, 0.02], [1080, 0.02]])
  const legs = pointerLegs()

  function pointerLegs() {
    const rest = CABLES.map((c) => ({ c, tip: tipPath(c), a: WIRES[c.id][0], b: WIRES[c.id][1] }))
    return (f) => {
      const hold = (p) => [p[0] + 0.015, p[1] - 0.02, p[2] + 0.14]
      for (let i = 0; i < rest.length; i++) {
        const { c, tip, a, b } = rest[i], prev = rest[i - 1]
        if (f < c.grab) {
          if (!prev) { const t = enter(span(f, 196, 262)); return mix3([3.0, -0.3, 1.1], hold(a), t).map((v, k) => k === 1 ? v - Math.sin(Math.PI * t) * 0.1 : v) }
          const from = hold(prev.b), t = trip(span(f, prev.c.snap + (i === 1 ? 26 : 3), c.grab - 3)), p = mix3(from, hold(a), t); p[2] += Math.sin(Math.PI * t) * 0.6; p[1] += Math.sin(Math.PI * t) * (i === 1 ? 0.5 : 0.25); return p
        }
        if (f < c.snap) { const p = hold(tip(f)), lag = span(f, c.snap - PULL, c.snap), n = hold(tip(c.snap - PULL)); return lag > 0 ? mix3(n, hold(b), 0.35 * lag * lag) : p }
        if (f < c.snap + 14 && !(rest[i + 1] && f >= rest[i + 1].c.grab)) { const n = hold(tip(c.snap - PULL)); return mix3(mix3(n, hold(b), 0.35), hold(b), settle(span(f, c.snap, c.snap + 10))) }
      }
      const last = hold(rest[4].b); return mix3(last, [8.2, -3.8, 2.0], house(span(f, 846, 905)))
    }
  }
  const envTurn = new THREE.Euler(), v = new THREE.Vector3(), fwd = new THREE.Vector3(), info = { focus: 1, aperture: 0 }
  const flash = new THREE.Color('#fff1ee')

  function poseGraph(f) {
    camera.fov = FOV; camera.up.set(0, 1, 0)
    const e = eye(f), l = look(f)
    // Every seat lands in the camera too: a small damped knock.
    for (const c of CABLES) { const t = (f - c.snap) / 60; if (t > 0 && t < 0.6) { const k = Math.exp(-t * 9) * Math.sin(t * 62) * 0.0016 * e[2]; l[0] += k; l[1] += k * 0.6 } }
    camera.position.set(...e); camera.lookAt(...l); camera.rotateZ(track0(f)); camera.updateMatrixWorld()
    scene.environmentIntensity = rimLight(f); envTurn.set(sweep(f), 0, sweep(f) * 0.5); scene.environmentRotation.copy(envTurn)
    // One glint walks the first edge before anything else is visible.
    const k = keyAt(f); key.position.set(k[0] - 7, k[1] + 9, 11); key.target.position.set(...k); key.intensity = keyLight(f)

    // The hand
    const hp = legs(f), shown = ramp(f, 198, 214) * (1 - ramp(f, 850, 880))
    hand.visible = shown > 0; hand.position.set(...hp); hand.quaternion.copy(camera.quaternion)
    fwd.set(0, 0, -1).applyQuaternion(camera.quaternion); const depth = v.copy(hand.position).sub(camera.position).dot(fwd)
    const px = 2 * depth * Math.tan(FOV * Math.PI / 360) / 1080
    let press = 0; for (const c of CABLES) press = Math.max(press, Math.min(ramp(f, c.grab - 6, c.grab), 1 - ramp(f, c.snap, c.snap + 8)))
    hand.scale.setScalar(px * 2.45 * (1 - 0.1 * press)); hand.userData.fade(shown)

    // Cables, pulses, lights
    const glow = []
    for (const w of wires) {
      const on = f >= w.c.grab; w.mesh.visible = w.pin.visible = on; w.pop.userData.play(f - w.c.snap); if (!on) continue
      w.at(f, w.pts); w.mesh.userData.shape(w.pts); const t = w.tip(f); w.pin.position.set(t[0], t[1], t[2] + 0.02)
      const u = w.mesh.userData.uni, dark = ramp(f, DARK, DARK + 8)
      u.front.value = f < w.c.pulses[0][0] ? -1 : travel(span(f, ...w.c.pulses[0])) * 1.02
      u.ember.value = (0.3 + 0.1 * Math.sin(f / 26 + w.c.snap)) * mix(1, 0.16, dark) * mix(1, 0.6, ramp(f, 1000, 1070)); u.white.value = 0.09 * (1 - dark) + 0.012 * dark
      u.heads.value.forEach((h) => h.set(-9, 0)); let n = 0
      for (const [a, b] of w.c.pulses) if (f > a - 4 && f < b + 16) {
        const x = travel(span(f, a, b)), k = Math.min(ramp(f, a - 4, a + 5), 1 - ramp(f, b, b + 16)); if (n < 3) u.heads.value[n++].set(x, k)
        w.mesh.userData.at(w.pts, x, v); glow.push([v.x, v.y, v.z + 0.35, k * (w.c.id === 'out' ? 7 : 4.2), CARMINE])
      }
      const q = f - w.c.snap; if (q >= 0 && q < 30) glow.push([w.c && WIRES[w.c.id][1][0] - 0.12, WIRES[w.c.id][1][1], 0.9, 1.5 * Math.exp(-q / 4), flash])
    }
    glow.sort((a, b) => b[3] - a[3]); sparks.forEach((s, i) => { const g = glow[i]; s.intensity = g ? g[3] : 0; if (g) { s.position.set(g[0], g[1], g[2]); s.color.copy(g[4]) } })

    // Nodes wake as their first pulse arrives and answer every one after
    const lit = (id, arrivals) => {
      const g = nodes[id].glow; g.gain.value = 0; g.head.value = -1; g.hold.value = 0
      for (const a of arrivals) { const t = f - a; if (t >= 0 && t < 74) { g.head.value = settleRim(t / 46) * 1.05; g.gain.value = 1.7 * (1 - ramp(t, 24, 74)) } }
      if (f >= DARK) g.gain.value *= id === 'output' ? 1 : Math.exp(-(f - DARK) / 7)
    }
    lit('iris', wires.slice(0, 4).flatMap((w) => w.c.pulses.map((p) => p[1])).sort((a, b) => a - b)); lit('output', [IGNITE])
    const wakeAt = { bass: [60, 200], cpu: [470, 540], typing: [560, 640], agent: [640, 700] }
    for (const id in wakeAt) {
      const live = ramp(f, ...wakeAt[id]) * (1 - ramp(f, DARK, DARK + 7)) * (id === 'bass' ? mix(0.34, 1, ramp(f, 240, 420)) : 1), c = CABLES.find((c) => c.id === id)
      nodes[id].lamps.userData.play(f, live, ramp(f, c.snap, c.pulses[0][0] + 6)); lit(id, c.pulses.map((p) => p[0]))
    }
    pupil.userData.play(f, ['cpu', 'bass', 'typing', 'agent'].map((id) => CABLES.find((c) => c.id === id).pulses[0][1]), ramp(f, 380, 470) * (1 - ramp(f, DARK, DARK + 7)))
    const text = track1(f); for (const id in nodes) { nodes[id].title.material.emissiveIntensity = 0.2 * text; nodes[id].metal.emissiveIntensity = 0.1 * text }

    // The grid changes slowly: four updates a frame are plenty.
    const q4 = Math.floor(f * 4)
    if (q4 !== dots.userData.at) {
      dots.userData.at = q4; const f = q4 / 4, b = base(f)
      for (let i = 0; i < count; i++) { let k = 0; for (const [at, a] of wake[i]) { const t = f - at; if (t > 0) k += a * Math.min(1, t / 4) * Math.exp(-t / 34) } let w = b; for (const [at, a] of shock[i]) { const t = f - at; if (t > 0) w += 1.5 * a * Math.min(1, t / 3) * Math.exp(-t / 9) } dots.setColorAt(i, tint.setRGB(w + k * 2.4, w + k * 0.045, w + k * 0.09)) }
      dots.instanceColor.needsUpdate = true
    }

    // One continuous ignition over the first 200 ms.
    const s = f - IGNITE, g = ramp(s, -1, 11)
    screenMat.uniforms.gain.value = g; screenMat.uniforms.open.value = 0.16 + 1.2 * settle(span(s, 0, 60)); halo.intensity = 13 * g * (1 + 2.6 * Math.exp(-Math.max(0, s - 11) / 16)) * (1 - ramp(f, 1030, 1075))

    // Focus rides the tip, then settles on whatever the eye should read
    const tip = V(wires[0].tip(clamp(f, 280, 420))), target = f < 280 ? v.set(...mix3([-1.0, 2.0, FRONT], [1.3, 1.5, 0.4], ramp(f, 60, 270))) : f < 420 ? tip : v.set(...mix3([tip.x, tip.y, tip.z], l, ramp(f, 420, 520)))
    info.focus = Math.max(0.4, target.clone().sub(camera.position).dot(fwd)); info.aperture = lens(f)
  }
  const track0 = track([[0, -0.1], [200, -0.03], [400, 0.02], [600, 0], [1080, 0]])
  const track1 = track([[0, 0], [70, 0], [130, 0.7], [200, 1], [280, 1], [838, 1.3], [848, 0.02], [958, 0.02], [980, 0.6], [1080, 0.6]])
  const settleRim = (t) => 1 - Math.pow(1 - clamp(t), 2.2)

  function poseBadge(f, shot) {
    camera.fov = FOV; camera.position.set(0, 0, 12); camera.lookAt(0, 0, 0); camera.updateMatrixWorld()
    for (const k in badges) badges[k].g.visible = k === shot.input
    const n = badges[shot.input], t = (f - shot.from) / 60, j = Math.exp(-t * 8) * Math.sin(t * 34)
    badge.position.set(-3.82, -1.98, 0); badge.rotation.set(0.0, 0.16, 0)
    n.lamps.userData.play(f, 1, 1); n.title.material.emissiveIntensity = 0.55; n.metal.emissiveIntensity = 0.2
    n.glow.head.value = settleRim((f - shot.from) / 34) * 1.05; n.glow.gain.value = 1.5 * (1 - ramp(f, shot.from + 14, shot.from + 50))
    const pts = new Float32Array(30 * 3), a = [1.3, 0, PIN + 0.02], q = [3.6 + j * 0.2, -2.6, 0.5]
    for (let i = 0; i < 30; i++) { const s = i / 29, r = 1 - s, c1 = [2.7, 0.1 + j * 0.25, 0.4], c2 = [3.2, -1.0 + j * 0.2, 0.5]; for (let k = 0; k < 3; k++) pts[i * 3 + k] = r * r * r * a[k] + 3 * r * r * s * c1[k] + 3 * r * s * s * c2[k] + s * s * s * q[k] }
    lead.userData.shape(pts); const u = lead.userData.uni; u.front.value = 2; u.ember.value = 0.5; u.white.value = 0; u.heads.value.forEach((h) => h.set(-9, 0)); u.heads.value[0].set((f - shot.from) / 26, 1 - ramp(f, shot.from + 24, shot.from + 34))
    scene.environmentIntensity = 0.95; envTurn.set(0.1, 0, 0.1); scene.environmentRotation.copy(envTurn)
    key.position.set(-8, 9, 12); key.target.position.set(-4, -2, 0); key.intensity = 420; sparks.forEach((s) => { s.intensity = 0 }); halo.intensity = 0
    info.focus = 12; info.aperture = 0
  }

  const cardIn = [-3.62, 0, 0.12], cardOut = [3.62, 0, 0.12]
  function poseCard(f) {
    const t = f - CARD, d = settle(span(t, 0, 150))
    camera.fov = FOV; camera.position.set(-0.55 * (1 - d), -0.35 + 0.1 * d, 12.6 - 0.7 * d + 0.4); camera.lookAt(0, -0.42, 0); camera.updateMatrixWorld()
    scene.environmentIntensity = 0.75 * ramp(f, CARD, CARD + 30) + 0.69 * ramp(f, CARD_LETTERS[1] - 15, CARD_LETTERS[1] + 21); envTurn.set(mix(-0.7, 0.24, smooth(span(t, 0, 110))), 0, 0.12); scene.environmentRotation.copy(envTurn)
    key.position.set(-5, 6, 14); key.target.position.set(0, 0, 0); key.intensity = 360 * ramp(f, CARD_LETTERS[1] - 14, CARD_LETTERS[1] + 20); sparks.forEach((s) => { s.intensity = 0 }); halo.intensity = 0
    letters.forEach((m, i) => { const q = f - mix(CARD_LETTERS[0], CARD_LETTERS[1], i / 5), k = q < 0 ? 0 : Math.min(1, q / 3) * Math.exp(-q / 10); m.material.emissive.setRGB(2.0 * k + 0.012 * ramp(q, 0, 30), 0.004 * k + 0.012 * ramp(q, 0, 30), 0.018 * k + 0.012 * ramp(q, 0, 30)) })
    const swing = Math.exp(-t / 50) * Math.sin(t / 60 * 5.2) * 0.12
    const curve = (a, b, sag) => { const p = new Float32Array(30 * 3); for (let i = 0; i < 30; i++) { const s = i / 29, e = s * s * s * (s * (6 * s - 15) + 10); p[i * 3] = mix(a[0], b[0], s); p[i * 3 + 1] = mix(a[1], b[1], e) - (sag + swing) * Math.sin(Math.PI * s) ** 2; p[i * 3 + 2] = mix(a[2], b[2], s) } return p }
    const pi = curve([-8.4, 1.5, 0.2], cardIn, 0.42), po = curve(cardOut, [8.4, 1.1, 0.2], 0.62)
    cIn.userData.shape(pi); cOut.userData.shape(po); jack[0].position.set(...cardIn); jack[1].position.set(...cardOut)
    const run = (m, [a, b], pre) => { const u = m.userData.uni, x = span(f, a, b), k = Math.min(ramp(f, a - 4, a + 4), 1 - ramp(f, b, b + 10)); u.front.value = pre ? 2 : f < a ? -1 : x * 1.03; u.ember.value = 0.34; u.white.value = 0.05; u.heads.value.forEach((h) => h.set(-9, 0)); u.heads.value[0].set(x, k); return [x, k] }
    const [x, k] = run(cIn, CARD_PULSE), [y, h] = run(cOut, CARD_OUT); const L = cardLights[0]
    if (h > 0.01) { cOut.userData.at(po, y, v); L.position.set(v.x, v.y, 0.8); L.intensity = 6 * h } else { cIn.userData.at(pi, x, v); L.position.set(v.x, v.y, 0.8); L.intensity = 6 * k }
    tag.material.opacity = ramp(f, TAGLINE, TAGLINE + 22); tag.position.y = -1.42 - 0.05 * (1 - settle(span(f, TAGLINE, TAGLINE + 26)))
    sig.position.set(-markW / 2, -1.88, 0.05); sig.children.forEach((m) => { m.material.opacity = ramp(f, SIGNATURE, SIGNATURE + 18) })
    info.focus = 12.4; info.aperture = 0.0
  }

  return {
    scene, camera, info, clip, steel,
    /** Which picture this frame is: the set, a full-screen rush (with or without the node over it), or the card. */
    mode: (f) => f < FULL ? 'graph' : f < CARD ? (shotAt(f).input ? 'badge' : 'clip') : 'card',
    pose(f, jitter) {
      const card_ = f >= CARD, shot = shotAt(f), b = f >= FULL && f < CARD
      graph.visible = f < FULL; hand.visible = false; badge.visible = b && !!shot?.input; card.visible = card_
      if (f < FULL) poseGraph(f); else if (card_) poseCard(f); else if (shot.input) poseBadge(f, shot)
      // Soft shadows come from moving the lamp between samples
      key.position.x += (jitter[0] - 0.5) * 1.4; key.position.y += (jitter[1] - 0.5) * 1.4
      camera.updateProjectionMatrix()
    },
  }
}
// A pulse leans into the run and eases out of it. invert: the time a point is passed.
function travel(t, invert) { const f = (x) => 0.35 * x + 0.65 * x * x * (3 - 2 * x); if (!invert) return f(clamp(t)); let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) < t) a = m; else b = m } return (a + b) / 2 }
