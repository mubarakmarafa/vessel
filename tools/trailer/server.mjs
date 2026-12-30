// Vite over the source here and the packages in .build/trailer/app.
import { spawnSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { SHOTS } from './src/cues.js'
export const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../..'), WORK = join(REPO, '.build/trailer'), APP = join(WORK, 'app')
export const KIT = process.env.STAGESHOW ?? join(REPO, '.build/direction/.agents/skills/stageshow')
const need = createRequire(join(APP, 'package.json')), load = (n) => import(pathToFileURL(need.resolve(n)).href)
export const playwright = async () => { const m = await load('playwright-core'); return m.default ?? m }
const ff = (a) => {
  const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...a], { stdio: 'inherit' })
  if (r.error) throw r.error
  if (r.status !== 0) throw new Error(`ffmpeg failed (${r.signal ?? r.status})`)
}
function unpack() {
  for (const s of SHOTS) { // exact RGB, only the frames the cut uses
    const dir = join(WORK, 'frames', s.name), last = s.in + s.to - s.from - 1
    const source = join(WORK, 'rushes', `${s.name}.mp4`), modified = statSync(source).mtimeMs
    const ready = () => {
      for (let i = s.in; i <= last; i++) {
        const frame = statSync(join(dir, `${String(i).padStart(4, '0')}.png`), { throwIfNoEntry: false })
        if (!frame?.size || frame.mtimeMs < modified) return false
      }
      return true
    }
    if (ready()) continue
    mkdirSync(dir, { recursive: true })
    ff(['-i', source, '-vf', `select=between(n\\,${s.in}\\,${last}),scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+lanczos,format=rgb24`, '-fps_mode', 'passthrough', '-compression_level', '1', '-start_number', String(s.in), join(dir, '%04d.png')])
    if (!ready()) throw new Error(`${source} is missing frames required by the edit`)
  }
}
export async function serve({ port = 5189, onTake } = {}) {
  unpack()
  if (!existsSync(join(KIT, 'kit/index.ts'))) throw new Error(`Stageshow kit not found at ${KIT}. Run setup.sh.`)
  const { createServer } = await import(pathToFileURL(join(APP, 'node_modules/vite/dist/node/index.js')).href), react = (await import(pathToFileURL(join(APP, 'node_modules/@vitejs/plugin-react/dist/index.js')).href)).default
  const mod = join(APP, 'node_modules')
  const vite = await createServer({
    root: HERE, configFile: false, logLevel: 'warn', cacheDir: join(WORK, 'vite'), clearScreen: false,
    server: { host: '127.0.0.1', port, strictPort: true, hmr: !onTake, watch: onTake ? null : undefined, fs: { allow: [REPO] } },
    resolve: { alias: [{ find: '@stageshow', replacement: join(KIT, 'kit') }, { find: /^three\/addons\//, replacement: join(mod, 'three/examples/jsm/') }, ...['react-dom', 'react', 'three', 'lucide-react'].map((n) => ({ find: new RegExp(`^${n}(?=/|$)`), replacement: join(mod, n) }))], dedupe: ['react', 'react-dom', 'three'] },
    optimizeDeps: { noDiscovery: false },
    plugins: [react(), { name: 'cutting-room', configureServer(s) {
      s.middlewares.use('/rushes', (q, r) => { const m = /^\/(\w+)\/(\d{4}\.png)$/.exec(q.url.split('?')[0]), p = m && join(WORK, 'frames', m[1], m[2]); if (!p || !existsSync(p)) { r.statusCode = 404; return r.end() } r.setHeader('content-type', 'image/png'); createReadStream(p).pipe(r) })
      s.middlewares.use('/take', async (q, r) => { const parts = []; for await (const c of q) parts.push(c); await onTake?.(Buffer.concat(parts), q.url); r.end('ok') })
    } }],
  })
  await vite.listen(); return vite
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = +(process.env.PORT ?? 5189); await serve({ port }); console.log('Rehearsal room: http://127.0.0.1:' + port + '/  (?frame=960 holds one frame)') }
