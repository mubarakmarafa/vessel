const reel = document.querySelector('#reel')
const transport = document.querySelector('#transport')
const motion = document.querySelector('#motion')
const nameLabel = document.querySelector('#scene-name')
const numberLabel = document.querySelector('#scene-number')
const rails = transport.querySelectorAll('[data-scene]')
const portrait = matchMedia('(max-aspect-ratio: 4/5)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const scenes = ['Nebula Flight', 'Cumulus', 'Lightwell', 'Quill']
const seconds = 6

let active = -1
let playing = !reduced.matches && !navigator.connection?.saveData
let pendingTime = null
let frame = null
let inView = true

function showTime(time) {
  const index = Math.min(Math.floor(time / seconds), scenes.length - 1)
  if (index !== active) {
    active = index
    nameLabel.textContent = scenes[index]
    numberLabel.textContent = String(index + 1).padStart(2, '0')
    rails.forEach((rail, i) => {
      if (i === index) rail.setAttribute('aria-current', 'true')
      else rail.removeAttribute('aria-current')
      if (i < index) rail.dataset.fill = 'true'
      else delete rail.dataset.fill
      rail.style.removeProperty('--progress')
    })
  }
  rails[index].style.setProperty('--progress', time / seconds - index)
}

function tick(now, metadata) {
  frame = null
  if (reel.paused || reel.seeking) return
  showTime(metadata?.mediaTime ?? reel.currentTime)
  frame = reel.requestVideoFrameCallback?.(tick) ?? requestAnimationFrame(tick)
}

function stopTick() {
  if (frame === null) return
  if (reel.cancelVideoFrameCallback) reel.cancelVideoFrameCallback(frame)
  else cancelAnimationFrame(frame)
  frame = null
}

function decoded() {
  if (reel.seeking || reel.readyState < 2) return
  reel.classList.add('ready')
  if (reel.paused) showTime(reel.currentTime)
  else if (frame === null) tick()
}

function load(time = 0) {
  stopTick()
  reel.classList.remove('ready')
  pendingTime = time
  reel.preload = playing ? 'none' : 'auto'
  reel.src = portrait.matches ? reel.dataset.tall : reel.dataset.wide
}

// Keep the visitor's choice separate from temporary pauses in a hidden tab.
function setMotion(enabled) {
  playing = enabled
  transport.dataset.paused = String(!playing)
  motion.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation')
  if (!playing || document.hidden || !inView) {
    if (!reel.paused) reel.pause()
    return
  }
  if (!reel.src) load()
  reel.play().catch(error => {
    if (error.name !== 'AbortError') setMotion(false)
  })
}

if (reel.canPlayType('video/mp4; codecs="avc1.640029"')) {
  transport.hidden = false
  motion.addEventListener('click', () => setMotion(!playing))
  rails.forEach(rail => rail.addEventListener('click', () => {
    const time = Number(rail.dataset.scene) * seconds
    showTime(time)
    if (!reel.src) load(time)
    else if (reel.readyState) reel.currentTime = time
    else {
      pendingTime = time
      reel.preload = 'auto'
    }
  }))
  reel.addEventListener('loadedmetadata', () => {
    if (pendingTime) reel.currentTime = pendingTime
    pendingTime = null
  })
  reel.addEventListener('loadeddata', decoded)
  reel.addEventListener('playing', decoded)
  // Some window compositors keep decoding without reporting painted frames.
  // Keep the scene label in sync even when frame callbacks are suspended.
  reel.addEventListener('timeupdate', () => {
    if (!reel.seeking && reel.readyState >= 2) showTime(reel.currentTime)
  })
  reel.addEventListener('seeked', decoded)
  reel.addEventListener('pause', () => {
    if (!reel.paused) return
    stopTick()
    if (!document.hidden && inView && playing) setMotion(false)
  })
  reel.addEventListener('error', () => {
    setMotion(false)
    reel.classList.remove('ready')
    transport.hidden = true
  })
  portrait.addEventListener('change', () => {
    if (!reel.src || transport.hidden) return
    load(pendingTime ?? reel.currentTime)
    setMotion(playing)
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) setMotion(false)
  })
  document.addEventListener('visibilitychange', () => setMotion(playing))
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries[entries.length - 1].isIntersecting
      if (visible === inView) return
      inView = visible
      setMotion(playing)
    })
    observer.observe(document.querySelector('.hero'))
  }
  showTime(0)
  setMotion(playing)
}

// Keep the one-line idea separate from the local connection prompt that
// Vessel generates. If the browser refuses the clipboard, select the text.
const statusText = document.querySelector('#copy-status')
for (const button of document.querySelectorAll('details button')) {
  const quote = button.previousElementSibling
  const board = button.closest('article').querySelector('h4').textContent
  let reset
  button.hidden = false
  button.addEventListener('click', async () => {
    clearTimeout(reset)
    try {
      await navigator.clipboard.writeText(quote.textContent)
      button.textContent = 'Copied'
      statusText.textContent = 'Copied the remix idea for ' + board
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(quote)
      selection.removeAllRanges()
      selection.addRange(range)
      button.textContent = 'Selected · Copy manually'
      statusText.textContent = 'Text selected. Use Copy to copy the remix idea for ' + board
    }
    reset = setTimeout(() => { button.textContent = 'Copy idea' }, 2400)
  })
}
