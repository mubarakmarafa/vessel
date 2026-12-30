import * as THREE from 'three'
import { H, W, LENGTH, shotAt } from './cues.js'
import { buildLab } from './post.js'
import { buildSet } from './scene.js'

export async function openFilm(canvas) {
  await document.fonts.ready
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
  const set = buildSet(renderer), lab = buildLab(renderer, set), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true
  set.clip.value = blank
  let held = null, heldUrl = ''
  async function rush(f) {
    const s = shotAt(f); if (!s) return void (set.clip.value = blank)
    const url = `/rushes/${s.name}/${String(s.in + Math.floor(f) - s.from).padStart(4, '0')}.png`
    if (url === heldUrl) return void (set.clip.value = held)
    const blob = await (await fetch(url)).blob(), img = await createImageBitmap(blob, { imageOrientation: 'flipY', colorSpaceConversion: 'none' })
    held?.image?.close?.(); held?.dispose(); held = new THREE.Texture(img); held.flipY = false; held.colorSpace = THREE.NoColorSpace; held.generateMipmaps = true; held.minFilter = THREE.LinearMipmapLinearFilter; held.anisotropy = 16; held.needsUpdate = true
    heldUrl = url; set.clip.value = held
  }
  return {
    async show(f, opts) { f = Math.max(0, Math.min(LENGTH - 1, f)); await rush(f); return lab.frame(f, opts) },
    async send(f, samples) { await rush(f); await fetch(`/take?f=${f}`, { method: 'POST', body: lab.frame(f, { samples, read: true, screen: false }) }) },
  }
}
