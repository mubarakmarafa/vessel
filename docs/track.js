'use strict'

// One analyser follows the listener between the stage and the playground.
// Fetch the short loop only on request. Local sets stream from object URLs.
window.vesselTrack = ({playStage, changed, warn: localWarning, pulse}) => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (!AudioEngine) return
  const $ = selector => document.querySelector(selector)
  const button = $('#music'), panel = $('#player'), choose = $('#choose')
  const input = $('#audio-file'), toggle = $('#start-track'), eject = $('#eject')
  const title = $('#track-title'), help = $('#track-help'), error = $('#track-error')
  const demo = $('#demo'), bars = [...demo.querySelectorAll('i')]
  const emptyTitle = title.textContent, hint = help.textContent
  const descriptions = {
    'night-swim': 'Bass, mids and treble draw blue trails.',
    'ink-bloom': 'Bass pushes the blue current. Higher notes pull orange through it.',
    'after-rain': 'Bass makes broad ripples. Higher notes scatter smaller drops.',
    'caldera': 'Bass opens the crust. High notes light up the cracks.',
    'nebula-flight': 'Bass pushes the stars apart. High notes make them flare.'
  }
  let track, raf, pickingForPlayground = false
  function show(open, focus = false) {
    button.setAttribute('aria-expanded', String(open))
    panel.hidden = !open
    if (focus) (open ? toggle : button).focus({preventScroll: true})
  }
  function update() {
    const playing = Boolean(track?.playing)
    const waiting = playing && Boolean(track.loading)
    const label = waiting ? 'Loading…' : playing ? 'Pause music' : 'Play music'
    const source = track?.url ? 'your music' : 'demo music'
    demo.setAttribute('aria-label', (waiting ? 'Cancel ' : playing ? 'Pause ' : 'Play ') + source)
    demo.classList.toggle('sounding', playing && !waiting)
    demo.querySelector('.music-label').textContent = label
    title.textContent = track?.name || emptyTitle
    choose.textContent = track ? 'Change' : 'Choose a file'
    button.setAttribute('aria-label', track ? 'Music controls' : 'Choose your own music')
    help.textContent = track ? descriptions[$('#stage').dataset.work] : hint
    toggle.textContent = !track ? 'Play demo' : waiting ? 'Cancel' : playing ? 'Pause' : 'Play'
    eject.hidden = !track || waiting
    if (!playing) for (const bar of bars) bar.style.removeProperty('transform')
    changed()
  }
  function remove() {
    if (!track) return
    cancelAnimationFrame(raf)
    const {audio, url, context, analyser, request, resume} = track
    track = null
    request?.abort()
    analyser.disconnect()
    if (audio) {
      audio.onended = audio.onerror = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      URL.revokeObjectURL(url)
    }
    // A quick cancel or cached failure can beat the initial resume. WebKit
    // may restart an already closed context when that resume finishes.
    const close = () => context.close().catch(() => {})
    if (resume) resume.then(close, close)
    else close()
    update()
  }
  function warn(message) {
    if (localWarning(message)) return
    error.textContent = message
    error.hidden = false
    show(true)
  }

  // Read spectral peaks in Hz, using the actual output sample rate. A short
  // attack and a slower release keep the trails coherent between beats.
  function listen(time) {
    if (!track?.playing) return
    raf = requestAnimationFrame(listen)
    if (time - track.time < 1000/48) return
    const {analyser, bins, bands, context} = track
    const dt = Math.min(100, time - track.time)
    track.time = time
    analyser.getFloatFrequencyData(bins)
    const bin = hz => Math.round(hz * analyser.fftSize / context.sampleRate)
    function band(i, low, high, floor, headroom = 46) {
      let peak = floor
      const end = Math.min(bin(high), bins.length)
      for (let j = bin(low); j < end; j++) peak = Math.max(peak, bins[j])
      const value = Math.min(1, (peak - floor) / headroom) ** 2
      const ease = 1 - Math.exp(-dt / (value > bands[i] ? 38 : 182))
      return bands[i] += (value - bands[i]) * ease
    }
    // In Undertow the low drone sits just below the kick and the glass
    // percussion is very quiet. Give both room to move between hits.
    const bass = track.url ? band(0, 35, 180, -54) : band(0, 35, 180, -34, 10)
    const mid = track.url ? band(1, 180, 2150, -60) : band(1, 180, 2150, -55, 19)
    const high = track.url ? band(2, 2150, 11000, -70) : band(2, 2150, 11000, -82, 20)
    const levels = [bass*.71, bass, mid, high, high*.58]
    bars.forEach((bar,i) => { bar.style.transform = 'scaleY(' + (.18 + levels[i]*.92) + ')' })
    pulse(bass, mid, high, track.audio?.currentTime ?? context.currentTime - track.start)
  }
  function fail(current, err) {
    if (track !== current) return
    if (err?.name === 'NotAllowedError') {
      current.paused = true
      sync(false)
      warn('Press Play to start the music.')
      return
    }
    remove()
    warn(current.url ? 'Can’t play this track. Try an MP3 or WAV.' : 'Can’t load the demo. Retry or choose a local track.')
  }
  function sync(running) {
    if (!track) return
    help.textContent = descriptions[$('#stage').dataset.work]
    const playing = running && !track.paused
    if (track.playing === playing) return
    const current = track
    current.playing = playing
    update()
    cancelAnimationFrame(raf)
    if (!playing) {
      current.audio?.pause()
      current.context.suspend().catch(() => {})
      return
    }
    current.time = 0
    error.hidden = true
    current.resume = current.context.resume()
    Promise.all([current.resume, current.audio?.play(), current.loading]).then(() => {
      if (track !== current || !current.playing) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(listen)
    }).catch(err => {
      if (current.playing && err.name !== 'AbortError') fail(current, err)
    })
  }

  async function soundtrack(current) {
    const {context, analyser, request} = current
    const response = await fetch(demo.dataset.track, {signal: request.signal})
    if (!response.ok) throw new Error('Demo unavailable')
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    if (track !== current) return
    // The master repeats half a second of the opposite end on each side.
    // Loop exactly 16 bars at 96 BPM, independent of MP3 decoder padding.
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.loopStart = .5
    source.loopEnd = source.loopStart + 64 * 60 / 96
    if (buffer.duration < source.loopEnd) throw new Error('Incomplete demo')
    source.connect(analyser)
    current.start = context.currentTime
    source.start(0, source.loopStart)
    current.loading = null
    update()
  }

  function load(file, playground) {
    remove()
    error.hidden = true
    try {
      const context = new AudioEngine()
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = .32
      const current = track = {context, analyser, name:file?.name || 'Undertow · Demo track',
        playing:null, paused:false, bands:[0,0,0], bins:new Float32Array(analyser.frequencyBinCount)}
      analyser.connect(context.destination)
      if (file) {
        const audio = current.audio = new Audio()
        current.url = URL.createObjectURL(file)
        context.createMediaElementSource(audio).connect(analyser)
        audio.onerror = () => fail(current)
        audio.onended = () => { if (track === current) remove() }
        audio.src = current.url
      } else {
        current.request = new AbortController()
        current.loading = soundtrack(current).catch(err => fail(current, err))
      }
      update()
      show(false, !panel.hidden)
      playStage(playground)
    } catch {
      remove()
      warn('Audio playback isn’t available in this browser.')
    }
  }

  // Pausing the music also stops the analysis, while the scene can keep
  // moving. Visibility changes never undo an explicit request for silence.
  function toggleMusic(playground) {
    if (!track) { load(null, playground); return }
    if (track.loading && track.playing) { remove(); return }
    if (track.playing) {
      track.paused = true
      sync(false)
    } else {
      track.paused = false
      playStage(playground)
    }
  }
  demo.hidden = button.hidden = false
  function pick(playground) {
    pickingForPlayground = playground
    input.click()
  }
  demo.addEventListener('click', () => toggleMusic(false))
  button.addEventListener('click', e => show(panel.hidden, e.detail === 0))
  $('#hide-track').addEventListener('click', () => show(false, true))
  choose.addEventListener('click', () => pick(false))
  input.addEventListener('change', () => {
    if (input.files.length) load(input.files[0], pickingForPlayground)
    input.value = ''
  })
  toggle.addEventListener('click', () => toggleMusic(false))
  eject.addEventListener('click', () => {
    remove()
    error.hidden = true
    choose.focus({preventScroll: true})
  })
  function outside(e) {
    if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) show(false)
  }
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside)
  window.addEventListener('pagehide', remove)
  return {
    sync, remove, toggleMusic: () => toggleMusic(true), choose: () => pick(true), close: () => show(false, true),
    get open() { return !panel.hidden },
    get action() { return demo.getAttribute('aria-label') },
    get playing() { return Boolean(track?.playing) },
    get enabled() { return Boolean(track && !track.paused) },
    get loading() { return Boolean(track?.loading) },
    get local() { return Boolean(track?.url) },
    get loaded() { return Boolean(track) }
  }
}
