'use strict'

// Wire the four sources to one output. The socket centres come from the DOM
// so zooming the page or stacking the graph on a phone keeps both ends pinned.
function patchCable(bench, buttons, connect, reduced) {
  const monitor = bench.querySelector('#monitor'), socket = bench.querySelector('#socket')
  const lead = bench.querySelector('#lead'), tip = lead.querySelector('circle')
  const paths = [...lead.querySelectorAll('path')]
  const stacked = matchMedia('(max-width: 567px), (max-width: 710px) and (min-height: 541px)')
  const selected = () => buttons.find(b => b.getAttribute('aria-pressed') === 'true')
  const pin = b => b.querySelector('i')
  const center = (el, rect = el.getBoundingClientRect()) => [rect.x + rect.width/2, rect.y + rect.height/2]
  let drag, current
  function draw() {
    const r = lead.getBoundingClientRect()
    const source = drag?.from || drag?.target || selected()
    const [x1,y1] = drag?.point && !drag.from ? drag.point : center(pin(source))
    const [x2,y2] = drag?.point && drag.from ? drag.point : center(socket)
    const x = x1-r.left, y = y1-r.top, u = x2-r.left, v = y2-r.top
    const dx = Math.max(24, Math.abs(u-x)*.49), dy = Math.max(20, Math.abs(v-y)*.55)
    const d = stacked.matches
      ? 'M'+x+' '+y+' C'+x+' '+(y+dy)+' '+u+' '+(v-dy)+' '+u+' '+v
      : 'M'+x+' '+y+' C'+(x+dx)+' '+(y+16)+' '+(u-dx)+' '+(v+16)+' '+u+' '+v
    paths.forEach(p => p.setAttribute('d', d))
    tip.setAttribute('cx', drag?.from ? u : x)
    tip.setAttribute('cy', drag?.from ? v : y)
  }
  function pulse(link = false) {
    if (reduced.matches || drag || bench.classList.contains('projecting')) return
    current?.cancel()
    const duration = link ? 520 : 390
    current = paths[2].animate([{strokeDashoffset: '28'}, {strokeDashoffset: '-101'}],
      {duration, easing:'cubic-bezier(.46,.03,.25,1)'})
    socket.animate([{scale:1}, {scale:1.55}, {scale:1}], {duration: 330, delay: duration*.65, easing: 'ease-out'})
  }
  const over = (target, x, y, pad) => {
    const r = target.getBoundingClientRect()
    return x >= r.left-pad && x <= r.right+pad && y >= r.top-pad && y <= r.bottom+pad
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return
    const x = e.clientX, y = e.clientY
    if (!drag.moved && Math.hypot(x-drag.x, y-drag.y)<6) return
    drag.moved = true
    drag.target = drag.from ? over(monitor,x,y,23) && monitor : buttons.find(b => over(b,x,y,10))
    drag.point = drag.target ? null : [x, y]
    bench.classList.add('wiring')
    for (const el of [...buttons,monitor]) el.classList.toggle('target', el === drag.target)
    draw()
  }
  function end(e) {
    if (drag?.id !== e.pointerId) return
    const {from, target, moved} = drag
    drag = null
    bench.classList.remove('wiring')
    for (const el of [...buttons,monitor]) el.classList.remove('target')
    if (e.type === 'pointerup' && moved && target) connect((from || target).dataset.input)
    draw()
  }
  for (const el of [...buttons,socket]) {
    let moved = false
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary || drag) return
      current?.cancel()
      moved = false
      drag = {id: e.pointerId, from: el === socket ? null : el, x: e.clientX, y: e.clientY}
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', e => {
      if (drag?.id === e.pointerId) moved = drag.moved
      end(e)
    })
    el.addEventListener('lostpointercapture', end)
    if (el !== socket) el.addEventListener('click', e => {
      if (!moved || !e.detail) connect(el.dataset.input)
    })
  }
  const observer = new ResizeObserver(draw)
  for (const el of [bench, monitor, ...buttons]) observer.observe(el)
  stacked.addEventListener('change', draw)
  return {draw, pulse}
}

// A day is seekable by time. The other films each carry two synchronized
// native Vessel captures (minimum above maximum). The signal blends them
// in a single canvas, without running two independent video decoders.
function patchPreview(picture, onFailure) {
  const canvas = picture.querySelector('canvas')
  let still = picture.querySelector('img')
  const ctx = canvas.getContext('2d', {alpha:false})
  let scene, video, day, target, frame, value = 0
  const posters = new Map()
  // Keep the current output on screen until the new still is decoded.
  // Only the four small posters are warmed. Films remain on demand.
  function poster(work) {
    if (!posters.has(work.id)) {
      const image = new Image()
      image.alt = work.image.alt
      image.src = 'play/'+work.id+'.webp'
      posters.set(work.id, image.decode().catch(() => {
        image.src = work.image.src
        return image.decode().catch(() => {})
      }).then(() => image))
    }
    return posters.get(work.id)
  }
  function draw() {
    if (!video || video.readyState < 2) return
    const width = video.videoWidth, height = video.videoHeight/(day ? 1 : 2)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.drawImage(video,0,0,width,height,0,0,width,height)
    if (!day && value > 0) {
      ctx.globalAlpha = value
      ctx.drawImage(video,0,height,width,height,0,0,width,height)
      ctx.globalAlpha = 1
    }
    canvas.hidden = false
  }
  function seek() {
    if (video.seeking || !Number.isFinite(video.duration) || frame === target) return
    frame = target
    video.currentTime = (frame+.25)*video.duration/288
  }
  function render(level) {
    value = Math.max(0, Math.min(1, level))
    if (day) target = Math.min(287, Math.floor(value*288))
    if (!video) return
    if (day) seek()
    else draw()
  }
  function release() {
    if (video) {
      video.onseeked = video.onloadeddata = video.onerror = null
      video.pause()
      video.removeAttribute('src')
      video.load()
      video.remove()
      video = null
    }
    picture.classList.remove('error')
    canvas.hidden = true
    frame = -1
  }
  function reset(work, next) {
    release()
    if (next && next !== still) {
      still.replaceWith(next)
      still = next
    }
    scene = work.id
    day = scene === 'alpenglow'
    target = 0
  }
  function load() {
    if (!ctx) {
      picture.classList.add('error')
      onFailure()
      return
    }
    if (video?.error) release()
    if (video) return
    const v = document.createElement('video')
    video = v
    v.playsInline = v.loop = v.muted = v.disablePictureInPicture = true
    v.preload = 'auto'
    v.onerror = () => {
      canvas.hidden = true
      picture.classList.add('error')
      onFailure()
    }
    v.onloadeddata = () => day ? seek() : draw()
    v.onseeked = () => { draw(); if (day) seek() }
    v.src = 'play/' + scene + '.mp4'
    picture.append(v)
    v.load()
  }
  function run(on) {
    if (!on) { video?.pause(); return }
    load()
    if (!video || day) return
    const v = video
    v.play().catch(err => {
      if (v === video && err.name !== 'AbortError') onFailure()
    })
  }
  return {poster, reset, load, render, run}
}

window.vesselPlayground = ({auto, reduced, track, board, setIcon, changed, blocked}) => {
  const $ = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const presets = {
    alpenglow: {
      source: 'clock',
      clock: $('#story').textContent,
      tools: 'Give your agent a whole sky. Each tool call sends the sun racing over the peaks.',
      audio: 'Make the sun dance to the bass. Play a local track to see your sky move with the music.',
      midi: 'Ride the fader from midnight to noon and back. Stop anywhere to hold the light.'
    },
    cardinal: {
      source: 'tools',
      tools: 'Each tool call from Codex or Claude Code sends a flare through the threads.',
      clock: 'Let a fine red thread grow brighter as your day unfolds. Drag the clock to skip ahead.',
      audio: 'Turn the kick drum into a pulse of light. Try a track with a deep bass line.',
      midi: 'Fade the threads to a whisper between tracks. Push the fader up to bring them back.'
    },
    'after-hours': {
      source: 'audio',
      audio: 'Point a projector at a blank wall. Put on a track and watch the room light up with the beat.',
      clock: 'Let the room grow warmer through the day. Drag the clock to turn up the lights.',
      tools: 'Keep this record spinning while you code. Your agent’s tool calls light the lamps and flick the needles.',
      midi: 'Take the lights into your own hands. One fader drives the lamps and both meters.'
    },
    crossfade: {
      source: 'midi',
      midi: navigator.requestMIDIAccess
        ? 'Play the visuals with your DJ set. Mix blue and amber with the slider or connect a MIDI fader.'
        : 'Play the visuals with your DJ set. Try the slider here, then map it to a MIDI deck in Vessel.',
      clock: 'Fade from cool blue to amber as the day goes by. Try it as a living clock on a second display.',
      tools: 'Give each tool call a flash of amber. Watch the colour settle back to blue as your agent waits.',
      audio: 'Let the bass mix two looks for you. Try it on a projector and watch the colours change with the kick.'
    }
  }
  const names = {clock:'Time of day', tools:'Tool calls', audio:'Music', midi:'MIDI fader'}
  const bench = $('#bench'), time = $('#time'), fader = $('#fade'), now = $('#now')
  const toggle = $('#play-output'), expand = $('#expand-output')
  const buttons = all('[data-input]'), uses = all('[data-use]')
  const cable = patchCable(bench, buttons, connect, reduced)
  const preview = patchPreview($('#picture'), () => play(false))
  const midi = window.vesselMidi?.($('#midi-in'), $('#midi-status'), fader, $('#patch-link'))
  let scene, input, playing = auto(), visible = false, big = false, raf, idle
  let live = false, t = 0, last = 0, lastFlash = -1, beat = 0, lastBeat = 0
  let hour = +time.value, event = '', firstCall = 0
  let sun = hour/1440, startingPhase = sun
  const active = () => (visible || big) && !blocked()
  const running = () => active() && playing && !document.hidden
  const flash = () => {
    if (t-lastFlash < .45) return
    lastFlash = t
    cable.pulse()
  }
  function controlVolume() {
    $('#band').title = ''
    $('#band').textContent = track?.loaded ? 'Your music' : 'Demo beat'
    $('#unplug').hidden = !track?.loaded
    $('#pick').textContent = track?.loaded ? 'Change' : 'Add music'
    $('#pick').hidden = !track
    beat = lastBeat = 0
  }
  function updateClock() {
    const n = Math.floor(hour)
    const format = x => String(x).padStart(2,'0')
    const str = format(Math.floor(n/60))+':'+format(n%60)
    if ($('#hour').textContent === str) return
    time.value = n
    $('#hour').textContent = str
    time.setAttribute('aria-valuetext', str)
    time.style.setProperty('--f', n/1439*100+'%')
  }
  function signal(dt) {
    if (input === 'clock') {
      if (live) {
        const d = new Date()
        hour = d.getHours()*60 + d.getMinutes() + d.getSeconds()/60
      } else hour = (hour + dt*55) % 1440
      updateClock()
      return hour/1440
    }
    if (input === 'midi') return +fader.value / 100
    if (input === 'tools') {
      // A short, repeating set of sample events, never an actual agent connection.
      const calls = ['Search', 'Read file', 'Edit file', 'Run tests']
      const delay = t%2.05, call = delay < 1.2 ? calls[(firstCall+Math.floor(t/2.05))%calls.length] : ''
      if (event !== call) {
        event = call
        $('#event').textContent = call ? 'Demo · '+call : 'Sample tool calls'
        if (call) flash()
      }
      // A burst envelope would send a cyclic sky past noon twice in a
      // fraction of a second. One eased day per call starts where we left off.
      if (scene === 'alpenglow') {
        const phase = Math.min(1,delay/1.75)
        return (startingPhase + .5 - .5*Math.cos(Math.PI*phase))%1
      }
      return (1-Math.exp(-delay*19))*Math.exp(-delay*2.9)*1.55
    }
    if (track?.loaded) return beat
    const off = Math.min(t%.78, (t+.40)%1.56+.095)
    if (off < .06) flash()
    return .05 + .95*Math.exp(-off*4)
  }
  function paint(dt) {
    let level = signal(dt)
    if (scene === 'alpenglow') {
      if (input === 'audio') {
        // Protect the room from a strobing sunrise on every hi-hat.
        const elevation = .18 + .46*level
        level = sun + (elevation-sun)*(1-Math.exp(-dt*5))
      }
      sun = level
    }
    preview.render(level)
  }
  function tick(stamp) {
    raf = 0
    if (!running()) return
    const dt = Math.min(.08, (stamp-last)/1000)
    const holding = input === 'clock' && live && scene === 'alpenglow'
    if (dt >= .03 || !last) {
      t += dt
      last = stamp
      paint(dt)
    }
    if (holding) {
      idle = setTimeout(() => { raf = requestAnimationFrame(tick) }, 1000)
    } else raf = requestAnimationFrame(tick)
  }
  function sync() {
    clearTimeout(idle)
    cancelAnimationFrame(raf)
    last = performance.now()
    if (document.hidden || !active()) midi?.stop()
    preview.run(running())
    if (running()) raf = requestAnimationFrame(tick)
    setIcon(toggle, playing ? 'pause' : 'play', (playing ? 'Pause ' : 'Play ') + 'preview')
  }
  function play(on) {
    playing = on
    sync()
    changed()
  }
  function setTime(useNow) {
    live = useNow
    now.setAttribute('aria-pressed', String(live))
    hour = +time.value
    play(live)
    preview.load()
    paint(0)
  }
  function connect(key, initial = false) {
    midi?.reset()
    input = key
    t = 0
    firstCall = 0
    startingPhase = sun
    lastFlash = 0
    event = ''
    for (const el of buttons) el.setAttribute('aria-pressed', String(el.dataset.input === key))
    for (const el of all('[data-control]')) el.hidden = el.dataset.control !== key
    const work = board(scene)
    const file = work.name + ' — ' + names[key]
    const link = $('#patch-link')
    link.href = 'play/'+scene+'-'+key+'.vessel'
    link.download = file+'.vessel'
    link.setAttribute('aria-label', 'Save patch for Vessel · '+file)
    $('#story').textContent = presets[scene][key]
    $('#mapping').textContent = key === 'audio' ? 'Audio stays on this device.' : 'Open your patch in Vessel for Mac.'
    $('#connection').textContent = file+' connected.'
    if (key === 'clock') updateClock()
    if (key === 'audio') controlVolume()
    if (key === 'tools') $('#event').textContent = 'Sample tool calls'
    cable.draw()
    paint(0)
    if (!initial) {
      cable.pulse(true)
      if (auto() || track?.loaded && key === 'audio') playing = true
      if (active()) preview.load()
    }
    sync()
    if (!initial) changed()
  }
  let selection = 0
  async function use(id, initial = false) {
    const ticket = ++selection
    const work = board(id)
    const next = initial ? null : await preview.poster(work)
    if (ticket !== selection) return
    scene = id
    for (const el of uses) el.setAttribute('aria-pressed', String(el.dataset.use === scene))
    $('#scene-title').textContent = work.name
    preview.reset(work, next)
    connect(presets[id].source, initial)
  }
  uses.forEach(btn => btn.addEventListener('click', () => use(btn.dataset.use)))
  fader.addEventListener('input', () => {
    $('#percent').textContent = fader.value+'%'
    fader.style.setProperty('--f', fader.value+'%')
    preview.load()
    paint(0)
    flash()
  })
  time.addEventListener('input', () => setTime(false))
  now.addEventListener('click', () => setTime(!live))
  $('#ping').addEventListener('click', () => {
    firstCall += Math.floor(t/2.05)+1
    t = 0
    startingPhase = sun
    event = ''
    lastFlash = -1
    play(true)
  })
  toggle.addEventListener('click', () => {
    if (input === 'clock' && live && !playing) {
      live = false
      now.setAttribute('aria-pressed', 'false')
    }
    play(!playing)
  })
  $('#pick').addEventListener('click', () => track?.choose())
  $('#unplug').addEventListener('click', () => {
    track.remove()
    $('#pick').focus({preventScroll:true})
  })
  let timeout
  function wake() {
    clearTimeout(timeout)
    bench.classList.remove('asleep')
    if (big && playing) timeout = setTimeout(() => bench.classList.add('asleep'), 2400)
  }
  function project(on) {
    big = on
    if (big) bench.style.minHeight = bench.offsetHeight+'px'
    else bench.style.minHeight = ''
    bench.classList.toggle('projecting', on)
    for (const el of all('#stage, .skip, .play-head, #story, .inlets, .play-foot, #boards, #about, footer')) el.inert = on
    expand.setAttribute('aria-pressed', String(on))
    setIcon(expand, on ? 'small' : 'full', on ? 'Exit projection' : 'Expand preview')
    expand.focus({preventScroll:true})
    wake()
    sync()
    changed()
  }
  expand.addEventListener('click', () => project(!big))
  for (const name of ['pointermove','pointerdown','focusin']) bench.addEventListener(name, wake)
  document.addEventListener('keydown', e => {
    if (!big) return
    wake()
    if (e.key === 'Escape') project(false)
    if (e.key === 'Tab') {
      const actions = all('#monitor :is(button,input)').filter(el => el.getClientRects().length)
      const target = e.shiftKey ? actions.at(-1) : actions[0]
      if (document.activeElement === (e.shiftKey ? actions[0] : actions.at(-1))) {
        e.preventDefault()
        target.focus({preventScroll:true})
      }
    }
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .1
    if (visible && !navigator.connection?.saveData) {
      for (const id of Object.keys(presets)) preview.poster(board(id))
    }
    sync()
    changed()
  }, {threshold: .1}).observe($('#picture'))
  reduced.addEventListener('change', () => play(auto()))
  $('#playground .uses').hidden = $('.adjust').hidden = toggle.hidden = expand.hidden = false
  use('alpenglow', true)
  return {
    sync,
    supports(id) { return Object.hasOwn(presets, id) },
    show(id) {
      use(id)
      $('#playground').scrollIntoView()
      uses.find(b => b.dataset.use === id).focus({preventScroll:true})
    },
    get active() { return active() },
    get listening() { return running() && input === 'audio' },
    get hasMusic() { return active() && input === 'audio' },
    music(on) { controlVolume(); play(on) },
    warn(message) { $('#band').textContent = message; $('#band').title = message },
    cleared: controlVolume,
    pulse(low, mid, high) {
      beat = Math.min(1, scene === 'after-hours' ? low*.8 + high*.55 : low*1.28)
      if (beat > .42 && lastBeat < .42) flash()
      lastBeat = beat
    }
  }
}
