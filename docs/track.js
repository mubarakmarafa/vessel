'use strict'

// Only play files explicitly chosen by the visitor. The media element streams
// a local object URL, so even a long set doesn't have to be decoded up front.
window.vesselTrack = ({playStage, pauseStage, cleared, warn: localWarning, pulse}) => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (!AudioEngine) return
  const $ = selector => document.querySelector(selector)
  const button = $('#music'), panel = $('#player'), choose = $('#choose')
  const input = $('#audio-file'), toggle = $('#start-track'), eject = $('#eject')
  const title = $('#track-title'), help = $('#track-help'), error = $('#track-error')
  const bars = [...button.querySelectorAll('i')]
  const emptyTitle = title.textContent, hint = help.textContent
  const descriptions = {
    'night-swim': 'Bass, mids and treble each leave a trail of blue light.',
    'ink-bloom': 'Bass pushes the blue current. Higher notes pull orange through it.',
    'after-rain': 'Bass makes broad ripples. Higher notes scatter smaller drops.',
    'caldera': 'Bass opens the crust. High notes light up the cracks.',
    'nebula-flight': 'Bass pushes the stars apart. High notes make them flare.'
  }
  let track, raf
  function show(open, focus = false) {
    button.setAttribute('aria-expanded', String(open))
    panel.hidden = !open
    if (focus) (open ? track ? toggle : choose : button).focus({preventScroll: true})
  }
  function update() {
    const loaded = Boolean(track)
    toggle.hidden = eject.hidden = !loaded
    title.textContent = loaded ? track.name : emptyTitle
    choose.classList.toggle('pill', !loaded)
    choose.textContent = loaded ? 'Change' : 'Choose audio'
    button.classList.toggle('loaded', loaded)
    button.setAttribute('aria-label', loaded ? 'Your music controls' : 'Add music from this device')
    $('.music-label').textContent = loaded ? 'Your music' : 'Add music'
    help.textContent = loaded ? descriptions[$('#stage').dataset.work] : hint
    toggle.textContent = track?.playing ? 'Pause' : 'Play'
  }
  function remove() {
    if (!track) return
    cancelAnimationFrame(raf)
    const {audio, url, context} = track
    track = null
    audio.onended = audio.onerror = null
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    URL.revokeObjectURL(url)
    context.close().catch(() => {})
    for (const bar of bars) bar.style.removeProperty('transform')
    update()
    cleared()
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
    function band(i, low, high, floor) {
      let peak = floor
      const end = Math.min(bin(high), bins.length)
      for (let j = bin(low); j < end; j++) peak = Math.max(peak, bins[j])
      const value = Math.min(1, (peak - floor) / 46)
      const ease = 1 - Math.exp(-dt / (value > bands[i] ? 38 : 182))
      return bands[i] += (value*value - bands[i]) * ease
    }
    const bass = band(0, 35, 180, -54)
    const mid = band(1, 180, 2150, -60)
    const high = band(2, 2150, 11000, -70)
    const levels = [bass*.71, bass, mid, high, high*.58]
    bars.forEach((bar,i) => { bar.style.transform = 'scaleY(' + (.18 + levels[i]*.92) + ')' })
    pulse(bass, mid, high, track.audio.currentTime)
  }
  function sync(playing) {
    if (!track) return
    help.textContent = descriptions[$('#stage').dataset.work]
    if (track.playing === playing) return
    const current = track
    current.playing = playing
    update()
    cancelAnimationFrame(raf)
    if (!playing) {
      current.audio.pause()
      return
    }
    current.time = 0
    error.hidden = true
    Promise.all([current.context.resume(), current.audio.play()]).then(() => {
      if (track !== current || !current.playing) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(listen)
    }).catch(err => {
      if (track !== current || !current.playing || err.name === 'AbortError') return
      if (err.name === 'NotAllowedError') {
        pauseStage()
        warn('Press Play to start your track.')
      } else {
        remove()
        warn('This file won’t play here. Try an MP3 or WAV file.')
      }
    })
  }
  function load(file) {
    remove()
    error.hidden = true
    try {
      const context = new AudioEngine()
      const audio = new Audio()
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = .32
      const url = URL.createObjectURL(file)
      track = {context, audio, analyser, url, name: file.name, playing: false,
        bands: [0,0,0], bins: new Float32Array(analyser.frequencyBinCount)}
      context.createMediaElementSource(audio).connect(analyser).connect(context.destination)
      audio.onerror = () => {
        remove()
        warn('This file won’t play here. Try an MP3 or WAV file.')
      }
      audio.onended = remove
      audio.src = url
      update()
      show(false, !panel.hidden)
      playStage()
    } catch {
      remove()
      warn('Audio playback isn’t available in this browser.')
    }
  }

  button.hidden = false
  button.addEventListener('click', e => show(panel.hidden, e.detail === 0))
  $('#hide-track').addEventListener('click', () => show(false, true))
  choose.addEventListener('click', () => input.click())
  input.addEventListener('change', () => {
    if (input.files.length) load(input.files[0])
    input.value = ''
  })
  toggle.addEventListener('click', () => track?.playing ? pauseStage() : playStage())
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
    sync, remove, choose: () => input.click(), close: () => show(false, true),
    get open() { return !panel.hidden },
    get loaded() { return Boolean(track) }
  }
}
