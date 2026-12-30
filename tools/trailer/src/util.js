import { bezier } from '@stageshow/ease.ts'
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const mix = (a, b, t) => a + (b - a) * t
export const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const span = (f, a, b) => clamp((f - a) / (b - a))
export const smooth = (t) => t * t * (3 - 2 * t)
export const ramp = (f, a, b) => smooth(span(f, a, b))
// Stageshow's measured curves
export const house = bezier('house'), trip = bezier('trip'), settle = bezier('settle'), enter = bezier('enter')
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
export const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

// Keyframes [[frame, value | value[]], ...]. Monotone cubic: continuous speed
// through every key, never past one.
export function track(keys) {
  const vec = Array.isArray(keys[0][1]), n = keys.length, dim = vec ? keys[0][1].length : 1
  const x = keys.map((k) => k[0]), chans = []
  for (let c = 0; c < dim; c++) {
    const y = keys.map((k) => vec ? k[1][c] : k[1]), d = [], m = new Array(n).fill(0)
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]))
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) {
      const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    }
    chans.push((f) => {
      if (f <= x[0]) return y[0]
      if (f >= x[n - 1]) return y[n - 1]
      let i = 0; while (f > x[i + 1]) i++
      const h = x[i + 1] - x[i], t = (f - x[i]) / h, t2 = t * t, t3 = t2 * t
      return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1]
    })
  }
  return vec ? (f) => chans.map((c) => c(f)) : chans[0]
}
