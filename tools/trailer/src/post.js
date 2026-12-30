// The lens and the lab. Each frame is many small exposures spread over a
// 180-degree shutter, the lens disc and the pixel, summed in linear light:
// true motion blur, focus and antialiasing. Then halation, print curve, grain.
import * as THREE from 'three'
import { H, W, FADE, shotAt, FULL, IGNITE } from './cues.js'
import { halton, hash, mix, ramp } from './util.js'

const VS = 'varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy,0.,1.); }'
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene(); quad.frustumCulled = false; stage.add(quad)
const mat = (fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra })
const target = (w, h, type = THREE.HalfFloatType, depthBuffer = false) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })

export function buildLab(renderer, set) {
  const one = target(W, H, THREE.HalfFloatType, true), sum = target(W, H, THREE.FloatType), print = target(W, H, THREE.UnsignedByteType)
  sum.texture.minFilter = sum.texture.magFilter = THREE.NearestFilter
  const LEVELS = 7, down = [], up = []
  for (let i = 0; i < LEVELS; i++) { const w = Math.max(2, W >> (i + 1)), h = Math.max(2, H >> (i + 1)); down.push(target(w, h)); up.push(target(w, h)) }
  const add = mat('varying vec2 p; uniform sampler2D a; uniform float k; void main(){ vec4 c = texture2D(a,p); gl_FragColor = vec4(min(c.rgb,vec3(24.)),c.a)*k; }', { a: { value: one.texture }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true })
  const shrink = mat(`varying vec2 p; uniform sampler2D a; uniform vec2 px; uniform float first; vec3 g(float x,float y){ vec3 c = texture2D(a,p+vec2(x,y)*px).rgb; return first>.5 ? c/(1.+.12*max(c.r,max(c.g,c.b))) : c; }
    void main(){ vec3 c = g(0.,0.)*.125 + (g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.))*.125 + (g(-2.,-2.)+g(2.,-2.)+g(-2.,2.)+g(2.,2.))*.03125 + (g(0.,-2.)+g(0.,2.)+g(-2.,0.)+g(2.,0.))*.0625; gl_FragColor = vec4(c,1.); }`, { a: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } })
  const grow = mat(`varying vec2 p; uniform sampler2D a,b; uniform vec2 px; vec3 g(float x,float y){ return texture2D(a,p+vec2(x,y)*px).rgb; }
    void main(){ vec3 c = (g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.)+2.*(g(0.,-1.)+g(0.,1.)+g(-1.,0.)+g(1.,0.))+4.*g(0.,0.))/16.; gl_FragColor = vec4(texture2D(b,p).rgb + c*.86, 1.); }`, { a: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } })
  const lab = mat(`varying vec2 p; uniform sampler2D a,halo,clip; uniform float bloom,vig,grain,seed,over,zoom,fade,shade,sum;
    float r(vec2 q){ vec3 h = fract(vec3(q.xyx)*vec3(.1031,.1030,.0973)); h += dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z); }
    vec3 enc(vec3 l){ return mix(l*12.92, 1.055*pow(l,vec3(1./2.4))-.055, step(.0031308,l)); }
    vec3 dec(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055,vec3(2.4)), step(.04045,c)); }
    void main(){
      vec4 s = texture2D(a,p); vec3 h = texture2D(halo,p).rgb; vec2 q = (p-.5)*vec2(16./9.,1.);
      float v = mix(1., 1.-smoothstep(.35,1.25,length(q))*.75, vig);
      vec3 x = (s.rgb + h*bloom*vec3(1.05,.9,.92))*v; vec3 c;
      if (over > .5) { vec2 u = (p-.5)/zoom; vec3 k = dec(texture2D(clip, vec2(u.x,u.y*.9)+.5).rgb);
        float d = length((p-vec2(.125,.145))*vec2(1.5,1.)); k *= 1.-shade*.34*smoothstep(.34,.02,d);
        c = k*(1.-clamp(s.a,0.,1.)) + (1.-exp(-x)); }
      else c = 1.-exp(-x);
      c = enc(clamp(c*fade,0.,1.));
      float n = r(gl_FragCoord.xy+seed*vec2(17.13,9.71)) + r(gl_FragCoord.yx+seed*vec2(5.37,23.9)) - 1.;
      c += n*(grain*mix(1.,.45,dot(c,vec3(.333))) + 1./255.)*mix(1.,step(.0005,fade),1.); gl_FragColor = vec4(c,1.); }`,
    { a: { value: sum.texture }, halo: { value: null }, clip: { value: null }, bloom: { value: 0 }, vig: { value: 0 }, grain: { value: 0 }, seed: { value: 0 }, over: { value: 0 }, zoom: { value: 1 }, fade: { value: 1 }, shade: { value: 0 }, sum: { value: 1 } })
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(stage, flat) }
  const pixels = new Uint8Array(W * H * 4)

  function lensShift(i, n) {
    const { camera, info } = set, r = Math.sqrt((i + 0.5) / n), a = i * 2.399963, lx = Math.cos(a) * r * info.aperture, ly = Math.sin(a) * r * info.aperture
    // Slide the camera across the lens and shear the frustum so the focal plane holds still.
    const jx = halton(i + 1, 2) + halton(i + 1, 5) - 1, jy = halton(i + 1, 3) + halton(i + 1, 7) - 1
    camera.translateX(lx); camera.translateY(ly); camera.updateMatrixWorld()
    const P = camera.projectionMatrix.elements; P[8] += -lx / info.focus * P[0] + jx * 2 / W * 0.8; P[9] += -ly / info.focus * P[5] + jy * 2 / H * 0.8
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  return {
    /** samples: exposures per frame. Returns RGBA bytes, bottom row first, when read. */
    frame(f, { samples = 64, read = false, screen = true } = {}) {
      const mode = set.mode(f), shot = shotAt(f)
      renderer.setClearColor(0, 0); renderer.setRenderTarget(sum); renderer.clear()
      const n = mode === 'clip' ? 0 : mode === 'badge' ? Math.min(samples, 32) : samples
      set.scene.background = mode === 'badge' ? null : new THREE.Color(0)
      for (let i = 0; i < n; i++) {
        // Never expose across a cut.
        const t = Math.floor(f) + ((i + 0.5) / n) * 0.5
        set.pose(t, [halton(i + 1, 3), halton(i + 1, 5)]); lensShift((i * 37) % n, n)
        renderer.setRenderTarget(one); renderer.clear(); renderer.render(set.scene, set.camera)
        add.uniforms.k.value = 1 / n; const ac = renderer.autoClear; renderer.autoClear = false; pass(add, sum); renderer.autoClear = ac
      }
      const u = lab.uniforms, near = 1 - ramp(f, FULL - 45, FULL - 4)
      if (n) {
        let src = sum.texture, w = W, h = H
        for (let i = 0; i < LEVELS; i++) { shrink.uniforms.a.value = src; shrink.uniforms.px.value.set(1 / w, 1 / h); shrink.uniforms.first.value = i ? 0 : 1; pass(shrink, down[i]); src = down[i].texture; w = down[i].width; h = down[i].height }
        let low = down[LEVELS - 1]
        for (let i = LEVELS - 2; i >= 0; i--) { grow.uniforms.a.value = low.texture; grow.uniforms.b.value = down[i].texture; grow.uniforms.px.value.set(1 / low.width, 1 / low.height); pass(grow, up[i]); low = up[i] }
        u.halo.value = low.texture
      }
      const over = mode === 'clip' || mode === 'badge'
      u.over.value = over ? 1 : 0; u.clip.value = set.clip.value; u.seed.value = Math.floor(f) % 997
      u.bloom.value = mode === 'graph' ? 0.05 * near * (1 + (f >= IGNITE + 11 ? 2.2 * Math.exp(-(f - IGNITE - 11) / 15) : 0)) : mode === 'card' ? 0.045 : 0
      u.vig.value = mode === 'graph' ? near : mode === 'card' ? 0.8 : 0; u.grain.value = mode === 'graph' ? 0.02 * near : mode === 'card' ? 0.018 : 0
      u.shade.value = mode === 'badge' ? 1 : 0; u.fade.value = 1 - ramp(f, ...FADE)
      if (over) { const t = (f - shot.from) / (shot.to - shot.from), start = shot.name === 'Iris' ? (f - FULL) / (shot.to - FULL) : t; u.zoom.value = mix(...shot.zoom, shot.name === 'Iris' ? start * start * (0.6 + 0.4 * start) : t) }
      pass(lab, print)
      if (screen) pass(lab, null)
      if (read) { renderer.readRenderTargetPixels(print, 0, 0, W, H, pixels); return pixels }
    },
  }
}
