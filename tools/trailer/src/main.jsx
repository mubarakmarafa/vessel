// The rehearsal room. Stageshow's Stage owns the clock, the script and the
// marks; the film draws whatever frame that clock is on. film.mjs can then
// find any beat by name. render.mjs skips the Stage and asks for exact frames.
import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Stage } from '@stageshow/index.ts'
import { FPS, H, LENGTH, MARKS, W } from './cues.js'
import { openFilm } from './film.js'

const ask = new URLSearchParams(location.search)
function Picture({ run }) {
  const ref = useRef(null)
  useEffect(() => {
    let live = true, id = 0
    openFilm(ref.current).then((film) => {
      window.film = film
      if (ask.has('render')) return void (document.body.dataset.ready = '1')
      const still = ask.get('frame'), t0 = { at: performance.now() }; let busy = false
      const draw = async () => {
        if (!live) return
        const f = still ? +still : ((performance.now() - (run.current ?? t0.at)) / 1000 * FPS) % LENGTH
        if (!busy) { busy = true; await film.show(f, { samples: +(ask.get('samples') ?? (still ? 64 : 5)) }); busy = false }
        id = requestAnimationFrame(draw)
      }
      draw(); document.body.dataset.ready = '1'
    })
    return () => { live = false; cancelAnimationFrame(id) }
  }, [])
  return <canvas ref={ref} width={W} height={H} data-target="picture" style={{ width: '100%', height: '100%', display: 'block' }} />
}
function App() {
  const run = useRef(null)
  const script = async (a) => {
    run.current = performance.now()
    let at = 0
    for (const [f, name] of [...MARKS, [LENGTH, 'end']]) { await a.wait((f - at) / FPS * 1000); at = f; a.mark(name) }
  }
  return <Stage width={W} height={H} theme="dark" play="loop" script={ask.has('render') || ask.has('frame') ? undefined : script} unframed>{() => <Picture run={run} />}</Stage>
}
createRoot(document.getElementById('root')).render(<App />)
