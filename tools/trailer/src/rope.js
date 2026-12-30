// A real hanging cable: Verlet at 240 Hz, solved once from frame 0 and stored,
// so any sub-frame can be sampled in any order and always comes out the same.
import { FPS } from './cues.js'
export const N = 44
const RATE = 240, KEEP = 2, G = 19, DRAG = 0.979

export function solve({ a, tip, grab, snap, end }) {
  const steps = Math.ceil((end - grab) / FPS * RATE), out = new Float32Array((Math.floor(steps / KEEP) + 1) * N * 3)
  const p = new Float64Array(N * 3), q = new Float64Array(N * 3)
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 3 + k] = a[k]
  const dt2 = 1 / RATE / RATE
  let len = 0.02
  for (let s = 0; s <= steps; s++) {
    const f = grab + s / RATE * FPS, b = tip(f)
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const want = d * 1.1 + 0.14 * Math.min(1, d)
    // The socket pays cable out quickly and takes back slack slowly.
    len += (want - len) * (want > len ? (f < snap - 12 ? 0.2 : 0.012) : 0.02)
    const seg = len / (N - 1)
    for (let i = 1; i < N - 1; i++) for (let k = 0; k < 3; k++) {
      const j = i * 3 + k, v = (p[j] - q[j]) * DRAG
      q[j] = p[j]; p[j] += v + (k === 1 ? -G * dt2 : 0)
    }
    // A thick jacket cannot hold a tight ripple: relax curvature every step.
    for (let pass = 0; pass < 7; pass++) for (let k = 0; k < 3; k++) { let was = p[k]; for (let i = 1; i < N - 1; i++) { const j = i * 3 + k, here = p[j]; p[j] += 0.25 * ((was + p[j + 3]) / 2 - here); was = here } }
    // Vessel's leads leave their sockets level. Coax the ends that way, gently, so no neck forms.
    const plugged = f >= snap
    for (let i = 1; i < 10; i++) { const w = 0.05 * (1 - i / 10), j = i * 3 + 1, e = (N - 1 - i) * 3 + 1; p[j] += (a[1] - p[j]) * w; if (d > 0.8) p[e] += (b[1] - p[e]) * w * (plugged ? 1 : 0.4) }
    for (let it = 0; it < 46; it++) {
      for (let k = 0; k < 3; k++) { p[k] = a[k]; p[(N - 1) * 3 + k] = b[k] }
      for (let i = 0; i < N - 1; i++) link(p, i, i + 1, seg, 1)
      for (let i = 0; i < N - 2; i++) link(p, i, i + 2, seg * 2, 0.05) // bend stiffness
      for (let i = 1; i < N - 1; i++) if (p[i * 3 + 2] < 0.12) p[i * 3 + 2] = 0.12
    }
    for (let k = 0; k < 3; k++) { p[k] = a[k]; p[(N - 1) * 3 + k] = b[k] }
    if (s % KEEP === 0) out.set(p, s / KEEP * N * 3)
  }
  const last = Math.floor(steps / KEEP)
  return (f, into) => {
    const x = Math.max(0, Math.min(last - 1e-6, (f - grab) / FPS * RATE / KEEP)), i = Math.floor(x), t = x - i
    for (let j = 0; j < N * 3; j++) into[j] = out[i * N * 3 + j] * (1 - t) + out[(i + 1) * N * 3 + j] * t
    return into
  }
}
function link(p, i, j, rest, k) {
  const a = i * 3, b = j * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2]
  const d = Math.hypot(x, y, z) || 1e-9, m = (d - rest) / d * 0.5 * k
  p[a] += x * m; p[a + 1] += y * m; p[a + 2] += z * m
  p[b] -= x * m; p[b + 1] -= y * m; p[b + 2] -= z * m
}
