// node render.mjs film [samples]            the picture edit and poster
// node render.mjs stills 0,400,960 [samples]   PNGs in .build/trailer/stills
// node render.mjs sheet FROM TO STEP [samples]  one contact sheet
// node render.mjs range FROM TO [samples]   a section, for checking motion
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { FPS, H, LENGTH, W } from './src/cues.js'
import { playwright, serve, WORK } from './server.mjs'

const POSTER = 1000
const [job = 'film', ...args] = process.argv.slice(2)
let sink = null
const vite = await serve({ port: +(process.env.PORT ?? 5188), onTake: (b, url) => sink(b, +url.split('f=')[1]) })
const cache = join(homedir(), 'Library/Caches/ms-playwright')
const chrome = process.env.CHROME_PATH ?? readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]).flatMap((d) => ['Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'Chromium.app/Contents/MacOS/Chromium'].map((n) => join(cache, d, 'chrome-mac-arm64', n))).find(existsSync)
const browser = await (await playwright()).chromium.launch({ executablePath: chrome, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|DevTools/.test(m.text())) console.log(m.text().slice(0, 900)) }); page.on('pageerror', (e) => console.log('page:', e.message))
await page.goto(`http://127.0.0.1:${process.env.PORT ?? 5188}/?render`); await page.waitForSelector('body[data-ready]', { timeout: 120000 })
const raw = ['-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${W}x${H}`, '-framerate', String(FPS), '-i', 'pipe:0']
const pipe = (a) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...raw, ...a], { stdio: ['pipe', 'inherit', 'inherit'] }); return { put: (b) => new Promise((ok) => p.stdin.write(b, ok)), end: () => new Promise((ok, no) => { p.on('close', (c) => c ? no(new Error('ffmpeg ' + c)) : ok()); p.stdin.end() }) } }
async function run(frames, out, samples) {
  const t0 = Date.now(); sink = (b) => out.put(b)
  for (let i = 0; i < frames.length; i++) { await page.evaluate(([f, s]) => window.film.send(f, s), [frames[i], samples]); if (i % 100 === 99) console.log(`${i + 1}/${frames.length}  ${((Date.now() - t0) / (i + 1)).toFixed(0)} ms a frame`) }
  await out.end()
}
const seq = (a, b, s = 1) => Array.from({ length: Math.ceil((b - a) / s) }, (_, i) => a + i * s)
// Vertical flip because WebGL reads from the bottom row.
const H264 = ['-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-g', '60', '-an', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart']
if (job === 'stills') { mkdirSync(join(WORK, 'stills'), { recursive: true }); for (const f of args[0].split(',').map(Number)) await run([f], pipe(['-vf', 'vflip', '-frames:v', '1', join(WORK, 'stills', `${String(f).padStart(4, '0')}.png`)]), +(args[1] ?? 96)) }
else if (job === 'sheet') { const [a, b, s] = args.map(Number), f = seq(a, b, s), c = +(process.env.COLS ?? 4); await run(f, pipe(['-vf', `vflip,scale=${process.env.TILE ?? 600}:-1,tile=${c}x${Math.ceil(f.length / c)}:padding=6`, '-frames:v', '1', join(WORK, `sheet-${a}-${b}.png`)]), +(args[3] ?? 24)) }
else if (job === 'range') await run(seq(+args[0], +args[1]), pipe([...H264, join(WORK, `range-${args[0]}-${args[1]}.mp4`)]), +(args[2] ?? 24))
else { const part = join(WORK, 'Vessel-picture.part.mp4'); await run(seq(0, LENGTH), pipe([...H264, part]), +(args[0] ?? 96)); renameSync(part, join(WORK, 'Vessel-picture.mp4')); await run([POSTER], pipe(['-vf', 'vflip', '-frames:v', '1', join(WORK, 'Vessel-poster.png')]), 192) }
await browser.close(); await vite.close()
