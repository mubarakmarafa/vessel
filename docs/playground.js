'use strict'

// Wire the four sources to one output. The socket centres come from the DOM
// so the cable stays pinned as the devices move or resize.
function patchCable(bench, buttons, connect, reduced) {
  const monitor = bench.querySelector('.scene-node'), screen = bench.querySelector('.glass')
  const socket = bench.querySelector('#socket')
  const lead = bench.querySelector('#lead'), tip = lead.querySelector('circle')
  const paths = [...lead.querySelectorAll('path')]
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
    const dx = Math.max(24, Math.abs(u-x)*.49)
    const d = 'M'+x+' '+y+' C'+(x+dx)+' '+(y+16)+' '+(u-dx)+' '+(v+16)+' '+u+' '+v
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
    drag.target = drag.from ? (over(monitor,x,y,16) || over(screen,x,y,0)) && monitor : buttons.find(b => over(b,x,y,10))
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

// An illustration of the Mac workflow. The real, downloadable board and
// its one signal are shared by all three display treatments.
function patchStudio(root, cable, auto, reduced) {
  const $ = name => root.querySelector(name)
  const all = name => [...root.querySelectorAll(name)]
  const bench = $('#bench'), button = $('#make-player'), sheet = $('#send-sheet')
  const save = $('#send-preview'), tour = $('#tour'), pointer = $('#guide-pointer')
  const info = $('#destination-info'), tabs = all('[data-show]')
  const screen = $('.glass'), clock = $('.system-time')
  const date = new Intl.DateTimeFormat('en', {weekday:'long', month:'long', day:'numeric'})
  let source, demo, attempted = false, transition, minute
  let output = root.dataset.output
  function setClock(time) {
    const now = new Date()
    minute = Math.floor(now.getTime()/60000)
    if (!time) time = now.toTimeString().slice(0,5)
    if (clock.textContent !== time || !$('.lock-time').textContent) {
      clock.textContent = $('.lock-time').textContent = time
      $('.lock-date').textContent = date.format(now)
      $('.calendar span').textContent = now.getDate()
    }
  }
  function caption() {
    const saver = {
      clock: 'Install your saved .saver file. The scene follows your Mac’s clock while you’re away.',
      tools: 'Enable agents in Background meters. Each local tool call lights up your saver, even with Vessel closed.',
      audio: 'Enable music in Background meters. Your saver follows the beat even with Vessel closed.',
      midi: 'Use a second display for live MIDI. Screen savers can follow music, time and agent activity.'
    }
    info.textContent = output === 'saver' ? saver[source] :
      output === 'display' ? 'Pop out your scene to a projector or second monitor. Keep editing on your Mac.' :
      'Save a wallpaper app. Open it once and your scene runs even with Vessel closed.'
    if (output === 'saver' && (source === 'audio' || source === 'tools')) {
      const guide = document.createElement('a')
      guide.href = 'https://github.com/mubarakmarafa/vessel/blob/main/docs/screen-saver.md#' +
        (source === 'audio' ? 'follow-music' : 'show-agent-activity')
      guide.textContent = 'Setup guide'
      info.append(' ', guide)
    }
  }
  function pop() {
    transition?.cancel()
    if (!auto()) return
    transition = screen.animate([{opacity:.38}, {opacity:1}], {duration:520, easing:'ease-out'})
    if (output === 'wallpaper') $('.dock').animate(
      [{translate:'0 125%'},{translate:'0 0'}], {duration:610, easing:'cubic-bezier(.22,.9,.32,1)'})
    if (output === 'saver') $('.lock-time').animate(
      [{opacity:0,translate:'0 -10%'},{opacity:1,translate:'0 0'}],{duration:620,easing:'ease-out'})
  }
  function choose(dest) {
    const saver = dest === 'saver'
    for (const el of all('[data-dest]')) el.setAttribute('aria-pressed', String(el.dataset.dest === dest))
    save.dataset.save = dest
    save.textContent = saver ? 'Save Screen Saver…' : 'Save Wallpaper App…'
    $('.route-hint').textContent = saver
      ? source === 'midi' ? 'MIDI stays in the editor. Try music or time here.' : 'Open the .saver file to install it in System Settings.'
      : 'Open the saved app to run it on your desktop.'
  }
  function menu(open) {
    if (open) choose(output)
    sheet.hidden = !open
    if (output !== 'display') button.setAttribute('aria-expanded', String(open))
    sheet.inert = Boolean(demo)
    $('#patchbay').inert = open && !demo
  }
  function destination(dest) {
    output = root.dataset.output = dest
    menu(false)
    if (dest === 'display') button.removeAttribute('aria-expanded')
    button.setAttribute('aria-controls', dest === 'display' ? 'monitor' : 'send-sheet')
    for (const el of tabs) el.setAttribute('aria-pressed', String(el.dataset.show === dest))
    button.querySelector('span').textContent = dest === 'display' ? 'Pop out' : 'Make a player'
    button.querySelector('use').setAttribute('href', dest === 'display' ? '#out' : '#right')
    button.setAttribute('aria-label', dest === 'display' ? 'Pop out · Expand this preview' : 'Make a player · Preview export options')
    caption()
    pop()
  }
  for (const el of tabs) el.addEventListener('click', () => destination(el.dataset.show))
  button.addEventListener('click', () => {
    if (output === 'display') return $('#expand-output').click()
    menu(sheet.hidden)
  })
  for (const el of all('[data-dest]')) el.addEventListener('click', () => choose(el.dataset.dest))
  save.addEventListener('click', () => {
    destination(save.dataset.save)
    button.focus({preventScroll:true})
  })
  function dismiss(e) {
    if (demo || sheet.hidden || button.contains(e.target) || sheet.contains(e.target)) return
    menu(false)
  }
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (demo) stop()
    else if (!sheet.hidden) {
      menu(false)
      button.focus({preventScroll:true})
    }
  })
  function stop() {
    if (!demo) return
    for (const animation of demo) animation.cancel()
    demo = null
    menu(false)
    pointer.hidden = true
    bench.classList.remove('connecting', 'sending')
    tour.setAttribute('aria-pressed', 'false')
    tour.querySelector('span').textContent = 'Replay walkthrough'
  }
  // Use geometry from the live graph for both the trace and the cursor.
  // Each awaiting animation is cancellable so a visitor takes over instantly.
  async function show() {
    if (demo) return stop()
    attempted = true
    if (reduced.matches || !pointer.animate) {
      if (output === 'display') $('#expand-output').click()
      else {
        button.focus({preventScroll:true})
        menu(true)
      }
      return
    }
    const run = demo = []
    const ease = 'cubic-bezier(.44,.05,.2,1)'
    const trace = $('#lead .trace')
    // Both devices move while the page scrolls to #playground. Keep
    // positions in the bench’s coordinate space at every step.
    const xy = (x,y) => 'translate(' + (x-2) + 'px,' + (y-2) + 'px)'
    const point = el => {
      const r = el.getBoundingClientRect(), bounds = bench.getBoundingClientRect()
      return xy(r.x-bounds.x+r.width*.48, r.y-bounds.y+r.height*.55)
    }
    const animate = (target, keys, duration, delay = 0) => {
      const anim = target.animate(keys,{duration,delay,fill:'both',easing:ease})
      run.push(anim)
      return anim
    }
    tour.setAttribute('aria-pressed','true')
    tour.querySelector('span').textContent = 'Stop walkthrough'
    pointer.hidden = false
    bench.classList.add('connecting','sending')
    try {
      cable.draw()
      const bounds = bench.getBoundingClientRect(), lead = $('#lead').getBoundingClientRect()
      const length = trace.getTotalLength()
      const path = Array.from({length:41}, (_,i) => {
        const p = trace.getPointAtLength(length*i/40)
        return {transform:xy(lead.x-bounds.x+p.x,lead.y-bounds.y+p.y)}
      })
      animate(trace,[{strokeDasharray:'100 100',strokeDashoffset:'100'},{strokeDasharray:'100 100',strokeDashoffset:'0'}],1060,480)
      await animate(pointer,path,1060,480).finished
      bench.classList.remove('connecting')
      cable.pulse(true)
      const open = {transform:point(button)}
      await animate(pointer,[path.at(-1),open],730,360).finished
      await animate(button,[{opacity:1},{opacity:.5},{opacity:1}],240,190).finished
      if (output !== 'display') {
        menu(true)
        const target = point(save)
        animate(sheet,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],260)
        await animate(pointer,[open,{transform:target}],650,520).finished
        await animate(save,[{opacity:1},{opacity:.5},{opacity:1}],230,320).finished
        menu(false)
      }
      bench.classList.remove('sending')
      pop()
      await animate(pointer,[{opacity:1},{opacity:0}],260).finished
    } catch (e) {
      if (e.name !== 'AbortError') throw e
    } finally {
      if (demo === run) stop()
    }
  }
  function interrupt(e) {
    attempted = true
    if (!tour.contains(e.target)) stop()
  }
  for (const type of ['pointerdown','focusin','keydown','click']) root.addEventListener(type, interrupt, true)
  tour.addEventListener('click', show)
  window.addEventListener('resize', stop)
  reduced.addEventListener('change', stop)
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop()
    else if (!attempted && entry.intersectionRatio >= .56 && auto() && !document.hidden && !root.inert) show()
  },{threshold:[0,.56]}).observe(bench)
  return {
    setClock,
    tick() { if (source !== 'clock' && Math.floor(Date.now()/60000) !== minute) setClock() },
    patch(id, key) {
      root.dataset.patch = id
      source = key
      setClock(source === 'clock' ? $('#hour').textContent : '')
      caption()
    }
  }
}

window.vesselPlayground = ({auto, reduced, track, board, setIcon, changed, blocked}) => {
  const $ = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const presets = {
    alpenglow: {
      source: 'clock',
      clock: $('#story').textContent,
      tools: 'Give your agent a whole sky. Each tool call sends the sun racing over the peaks.',
      audio: 'The bass lifts the sun. Play the demo or choose a track to paint your own sunrise.',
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
  const studio = patchStudio($('#playground'), cable, auto, reduced)
  const preview = patchPreview($('#picture'), () => play(false))
  const midi = window.vesselMidi?.($('#midi-in'), $('#midi-status'), fader, $('#patch-link'))
  let scene, input, playing = auto(), visible = false, big = false, raf, idle
  let firstVisit = true
  let live = false, t = 0, last = 0, lastFlash = -1, beat = 0, lastBeat = 0
  // The accelerated day arrives at golden hour as the walkthrough ends.
  let hour = playing ? 748 : +time.value, event = '', firstCall = 0
  let sun = hour/1440, startingPhase = sun
  const active = () => (visible || big) && !blocked()
  const running = () => active() && playing && !document.hidden
  const flash = () => {
    if (t-lastFlash < .45) return
    lastFlash = t
    cable.pulse()
  }
  function controlVolume() {
    $('#music-status').hidden = true
    $('#band').textContent = track?.local ? 'Your music' : track?.loaded ? 'Undertow' : track ? 'Demo track' : 'Demo beat'
    $('#sample').hidden = !track
    $('#sample').textContent = track?.playing ? (track.loading ? 'Cancel' : 'Pause music') : 'Play music'
    if (track) $('#sample').setAttribute('aria-label', track.action)
    $('#unplug').hidden = !track?.loaded || track.loading
    $('#pick').textContent = track?.local ? 'Change' : 'Use file'
    $('#pick').hidden = !track
    if (input === 'audio') $('#wire-tip').textContent = 'Your music stays on this device.'
    beat = lastBeat = 0
  }
  function updateClock() {
    const n = Math.floor(hour)
    const format = x => String(x).padStart(2,'0')
    const str = format(Math.floor(n/60))+':'+format(n%60)
    if ($('#hour').textContent === str) return
    time.value = n
    $('#hour').textContent = str
    studio.setClock(str)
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
    studio.tick()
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
    setIcon(toggle, playing ? 'pause' : 'play', (playing ? 'Pause ' : 'Play ') + (input === 'audio' && track?.enabled ? 'music and preview' : 'preview'))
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
    $('#music-status').hidden = true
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
    link.title = 'Download '+link.download
    link.setAttribute('aria-label', 'Get .vessel board · '+file)
    $('#story').textContent = presets[scene][key]
    $('#mapping').textContent = key === 'audio' ? 'In Vessel, choose Audio → System audio.' : 'Open the saved board in Vessel for Mac.'
    if (key !== 'audio') $('#wire-tip').textContent = 'Pick a scene. Tap or drag an input.'
    $('#connection').textContent = file+' connected.'
    if (key === 'clock') updateClock()
    studio.patch(scene, key)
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
    // Let a visitor compare all four scenes against the same playing track.
    connect(input === 'audio' && track?.enabled ? 'audio' : presets[id].source, initial)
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
  $('#sample').addEventListener('click', () => track?.toggleMusic())
  $('#pick').addEventListener('click', () => track?.choose())
  $('#unplug').addEventListener('click', () => {
    track.remove()
    $('#pick').focus({preventScroll:true})
  })
  let timeout, restoreFocus
  function wake() {
    clearTimeout(timeout)
    bench.classList.remove('asleep')
    if (big && playing) timeout = setTimeout(() => bench.classList.add('asleep'), 2400)
  }
  function project(on) {
    big = on
    if (big) {
      const current = document.activeElement
      restoreFocus = current === $('#make-player') || current === $('#tour') ? current : expand
      bench.style.minHeight = bench.offsetHeight+'px'
    } else bench.style.minHeight = ''
    bench.classList.toggle('projecting', on)
    for (const el of all('#stage, .skip, .play-head, #destination-info, .book, .play-foot, #boards, #about, #pricing, footer')) el.inert = on
    expand.setAttribute('aria-pressed', String(on))
    setIcon(expand, on ? 'small' : 'full', on ? 'Exit projection' : 'Expand preview')
    const next = on ? expand : restoreFocus
    next.focus({preventScroll:true})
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
    // Carry music down from the stage once. Subsequent visits preserve
    // whichever input was last patched by hand.
    if (visible && firstVisit) {
      firstVisit = false
      if (track?.enabled && active()) { connect('audio'); return }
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
    music() {
      // The controls can be below the monitor on a small phone. Bring the
      // preview back into view before the visibility check resumes audio.
      if (!active()) $('#picture').scrollIntoView({block:'start', behavior:'instant'})
      if (input === 'audio') play(true)
      else connect('audio')
    },
    warn(message) {
      // Keep the error with the player, even when the preview fills the screen.
      const status = $('#music-status')
      status.textContent = message
      status.hidden = false
    },
    trackChanged() { controlVolume(); if (input === 'audio') sync() },
    pulse(low, mid, high) {
      beat = Math.min(1, scene === 'after-hours' ? low*.8 + high*.55 : low*1.28)
      if (beat > .42 && lastBeat < .42) flash()
      lastBeat = beat
    }
  }
}
