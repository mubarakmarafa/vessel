const hero = document.querySelector('#torque')
const motionButton = document.querySelector('#motion')
const watch = document.querySelector('.watch')
const dialog = document.querySelector('dialog')
const film = dialog.querySelector('video')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let animate = !reduced.matches && !navigator.connection?.saveData

function showState() {
  motionButton.classList.toggle('running', !hero.paused)
  motionButton.setAttribute('aria-label', hero.paused ? 'Play animation' : 'Pause animation')
}

// Keep a deliberate pause across tab switches and film playback. Serve just
// the still until someone asks for motion if they prefer reduced motion.
function updateMotion() {
  if (!animate || document.hidden || dialog.open) {
    hero.pause()
    return
  }
  if (!hero.getAttribute('src')) hero.src = 'torque.mp4'
  hero.play().catch(error => {
    if (error.name !== 'AbortError') animate = false
    showState()
  })
}

if (hero.canPlayType('video/mp4; codecs="avc1.64002A"')) {
  motionButton.hidden = false
  motionButton.addEventListener('click', () => {
    animate = hero.paused
    updateMotion()
  })
  hero.addEventListener('play', showState)
  hero.addEventListener('pause', showState)
  hero.addEventListener('error', () => {
    animate = false
    motionButton.hidden = true
    hero.removeAttribute('src')
    hero.load()
  })
  document.addEventListener('visibilitychange', updateMotion)
  reduced.addEventListener('change', () => {
    animate = !reduced.matches
    updateMotion()
  })
  updateMotion()
}

// The link is also a usable direct download without scripting or <dialog>.
if (dialog.showModal && film.canPlayType('video/mp4')) {
  watch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    dialog.showModal()
    updateMotion()
    film.src = watch.href
    film.play().catch(() => { /* Native controls allow manual playback. */ })
  })
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    film.pause()
    film.removeAttribute('src')
    film.load()
    updateMotion()
    watch.focus({preventScroll: true})
  })
}
