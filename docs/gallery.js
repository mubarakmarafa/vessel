'use strict'

;(() => {
  const $ = (selector, root = document) => root.querySelector(selector)
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const saveData = Boolean(navigator.connection?.saveData)
  const auto = () => !reduced.matches && !saveData
  const numbered = n => String(n + 1).padStart(2, '0')
  const boards = all('.cards article').map(card => ({
    card, id: card.id, name: $('h3', card).textContent, image: $('img', card),
    link: $('.save', card), text: $('.credit p', card).textContent,
    idea: $('blockquote', card).textContent
  }))
  const board = id => boards.find(b => b.id === id)
  const scenes = all('[data-scene]').map(el => ({ el, work: board(el.dataset.board) }))
  const stage = $('#stage')
  const detail = $('#detail')
  const surface = $('#surface')
  const current = $('#current')
  const motion = $('#motion')
  const expand = $('#expand')
  const strip = $('.strip')
  const playDetail = $('#play-detail')
  const portrait = matchMedia('(max-aspect-ratio: 2/3)')
  const gestures = ['stir the water', 'swirl the ink', 'make it rain', 'break the crust', 'scatter the stars']
  const compact = matchMedia('(max-width: 410px)')
  const shortHints = ['stir water','swirl ink','make rain','split lava','move stars']
  const setIcon = (btn, icon, label) => {
    $('use', btn).setAttribute('href', '#' + icon)
    btn.setAttribute('aria-label', label)
  }
  const download = (el, work) => {
    el.href = work.link.href
    el.download = work.link.download
    el.setAttribute('aria-label', 'Download .vessel board for ' + work.name)
  }
  const release = video => {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  const setSource = (video, file) => {
    video.muted = true
    video.playsInline = true
    video.loop = true
    video.classList.remove('ready')
    video.onplaying = () => video.classList.add('ready')
    video.src = file
  }
  const play = (video, failed) => {
    video.play().catch(err => {
      // Rapid scene changes and pauses intentionally abort the previous play().
      if (err.name !== 'AbortError' && video.isConnected && video.hasAttribute('src')) failed?.()
    })
  }

  let active = 0
  let plate = $('.exposure')
  let playing = auto()
  let visible = true
  let selected = false
  let drawing = false
  let expanded = false
  let art = null
  let soundAfter = 0
  let advance, hideDeck, lab
  const running = () => playing && visible && !document.hidden && !detail.open && !lab?.active
  const artwork = () => art ??= window.vesselTouch?.($('.instrument'), () => plate)
  const track = window.vesselTrack?.({
    playStage() { if (lab?.hasMusic) lab.music(true); else { playing = true; syncStage() } },
    pauseStage() { if (lab?.hasMusic) lab.music(false); else { playing = false; syncStage() } },
    warn(message) {
      if (!lab?.hasMusic) return false
      lab.warn(message)
      return true
    },
    cleared() { lab?.cleared(); motion.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation') },
    pulse(bass, mid, high, time) {
      if (lab?.listening) lab.pulse(bass, mid, high)
      else if (Math.max(bass, mid, high) > .018 && performance.now() >= soundAfter && !plate.classList.contains('entering')) {
        artwork()?.music(bass, mid, high, time)
      }
    }
  })

  // Only the current work decodes video. A still is also the first frame
  // for a slow connection, a blocked autoplay or a reduced-motion visit.
  function syncStage() {
    clearTimeout(advance)
    const video = $('video', plate)
    track?.sync(running() || Boolean(lab?.listening))
    const media = track?.loaded ? 'music and animation' : 'animation'
    setIcon(motion, playing ? 'pause' : 'play', (playing ? 'Pause ' : 'Play ') + media)
    if (!running()) {
      video.pause()
      art?.stop()
      return
    }
    const file = 'stage/' + plate.dataset.art + (portrait.matches ? '-portrait' : '') + '.mp4'
    if (video.getAttribute('src') !== file) setSource(video, file)
    play(video, () => {
      if (video !== $('video', plate)) return
      playing = false
      syncStage()
    })
    if (!selected && !drawing && !expanded) {
      advance = setTimeout(() => showScene((active + 1) % scenes.length, false), 15500)
    }
  }

  function syncCaption() {
    const work = scenes[active].work
    stage.dataset.work = work.id
    $('#index').textContent = numbered(active)
    $('span', current).textContent = work.name
    current.setAttribute('aria-label', 'Preview and remix ' + work.name)
    download($('#save-current'), work)
    $('#gesture').textContent = (matchMedia('(pointer: coarse)').matches ? 'Swipe to ' : 'Drag to ') + (compact.matches ? shortHints : gestures)[active]
    surface.setAttribute('aria-label', 'Press to ' + gestures[active] + ' in ' + work.name)
    scenes.forEach(({el}, i) => {
      if (i === active) el.setAttribute('aria-current', 'true')
      else el.removeAttribute('aria-current')
    })
  }

  function showScene(index, manual = true) {
    selected = manual
    if (active === index) { syncStage(); return }
    active = index
    const old = plate
    const next = document.createElement('div')
    next.className = 'exposure entering'
    next.dataset.art = scenes[active].work.id
    const still = new Image()
    still.alt = ''
    still.draggable = false
    still.src = 'stage/' + next.dataset.art + '.webp'
    still.onerror = () => {
      still.onerror = null
      still.src = board(next.dataset.art).image.src
    }
    const movie = document.createElement('video')
    movie.disablePictureInPicture = true
    next.append(still, movie)
    $('.screens').append(next)
    plate = next
    // Keep the outgoing artwork still while the new film dissolves in.
    $('video', old).pause()
    if (reduced.matches) art?.stop()
    else art?.dissolve()
    soundAfter = performance.now() + (reduced.matches ? 0 : 560)
    surface.classList.remove('live')
    syncCaption()
    if (!reduced.matches) {
      $('.caption').animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: 530, easing: 'ease-out' })
    }
    syncStage()
    // Keep the preceding frame beneath the new one until something is ready.
    const reveal = () => {
      if (next !== plate || !next.classList.contains('entering')) return
      const underneath = all('.exposure').filter(el => el !== next)
      requestAnimationFrame(() => {
        next.classList.remove('entering')
        setTimeout(() => {
          underneath.forEach(el => {
            if (!el.isConnected) return
            release($('video', el))
            el.remove()
          })
        }, reduced.matches ? 0 : 1000)
      })
    }
    still.addEventListener('load', reveal)
    movie.addEventListener('playing', reveal)
  }

  compact.addEventListener('change', syncCaption)
  portrait.addEventListener('change', syncStage)
  function toggleMotion() {
    playing = !playing
    syncStage()
  }
  function wake() {
    clearTimeout(hideDeck)
    stage.classList.remove('quiet')
    if (expanded) hideDeck = setTimeout(() => stage.classList.add('quiet'), 2200)
  }
  function immerse(on) {
    expanded = on
    lab?.sync()
    stage.classList.toggle('immersive', on)
    expand.setAttribute('aria-pressed', String(on))
    setIcon(expand, on ? 'small' : 'full', on ? 'Exit artwork view' : 'Expand artwork')
    for (const el of all('header, .skip, #playground, #boards, #about, footer')) el.inert = on
    if (!on) {
      window.scrollTo({top: 0, behavior: 'instant'})
      expand.focus({preventScroll: true})
    }
    art?.stop()
    wake()
    syncStage()
  }
  scenes.forEach(({el}, i) => el.addEventListener('click', () => showScene(i)))
  motion.addEventListener('click', toggleMotion)
  expand.addEventListener('click', () => immerse(!expanded))
  current.addEventListener('click', () => openWork(scenes[active].work))
  stage.addEventListener('pointermove', () => { if (expanded && !drawing) wake() })
  stage.addEventListener('focusin', wake)
  stage.addEventListener('pointerdown', wake)
  // Touch browsers can retarget the synthetic click to the control that
  // just appeared under a finger. The artwork already used the pointer.
  stage.addEventListener('touchend', e => {
    if (!expanded || !e.cancelable) return
    const control = e.target.closest('button, a, input, label')
    if (!control || control === surface) e.preventDefault()
  }, {passive: false})
  $('.deck').hidden = false
  $('.instrument').hidden = false
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .01
    syncStage()
  }, { threshold: .01 }).observe(stage)
  lab = window.vesselPlayground?.({auto, reduced, track, board, setIcon, changed:syncStage,
    blocked: () => expanded || detail.open})
  syncCaption()
  syncStage()

  // Pointer coordinates always refer to the full stage. Touch scrolling
  // stays native until the visitor chooses the immersive view.
  function disturb(x, y, pressure, start) {
    clearTimeout(advance)
    artwork()?.point(x, y, pressure, start)
  }
  let stroke = null
  const cursor = $('.reticle')
  surface.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    cursor.style.transform = 'translate(' + e.offsetX + 'px,' + e.offsetY + 'px)'
    stroke = e.pointerId
    surface.setPointerCapture(stroke)
    drawing = true
    disturb(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 1.6 : 1, true)
  })
  surface.addEventListener('pointermove', e => {
    if (!e.isPrimary) return
    surface.classList.add('live')
    cursor.style.transform = 'translate(' + e.offsetX + 'px,' + e.offsetY + 'px)'
    if (drawing && stroke === e.pointerId) disturb(e.offsetX, e.offsetY, 1, false)
  })
  surface.addEventListener('lostpointercapture', () => {
    stroke = null
    drawing = false
    if (running()) syncStage()
  })
  surface.addEventListener('click', e => {
    if (e.detail !== 0) return
    disturb(surface.clientWidth * .58, surface.clientHeight * .71, 1.45, true)
    if (running()) syncStage()
  })

  // Gallery. Link images and downloads still work without JavaScript.
  const more = $('#more')
  const filters = all('[data-filter]')
  let filter = 'all'
  let unfolded = false
  let collection = boards
  const initial = 8
  const entries = $('#entries')
  let hovered = null
  function stopHover() {
    if (!hovered) return
    clearTimeout(hovered.delay)
    if (hovered.video) {
      release(hovered.video)
      hovered.video.remove()
    }
    hovered = null
  }
  const clip = b => 'boards/' + b.id + '.mp4'
  function startHover(work, anchor) {
    if (!auto() || detail.open || !matchMedia('(hover: hover)').matches) return
    stopHover()
    hovered = {anchor, delay: setTimeout(() => {
      const video = document.createElement('video')
      video.setAttribute('aria-hidden', 'true')
      hovered.video = video
      anchor.insertBefore(video, $('.preview-label', anchor))
      setSource(video, clip(work))
      play(video)
    }, 200)}
  }
  function filterBoards() {
    stopHover()
    collection = boards.filter(b => filter === 'all' || b.card.dataset.tags.split(' ').includes(filter))
    const count = filter !== 'all' || unfolded ? collection.length : initial
    const showing = collection.slice(0, count)
    for (const b of boards) b.card.hidden = !showing.includes(b)
    filters.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.filter === filter)))
    entries.classList.toggle('solo', collection.length === 1)
    entries.classList.toggle('editorial', filter === 'all')
    $('#total').textContent = (filter === 'all' ? '' : collection.length + ' of ') + boards.length
    $('#count').textContent = 'Showing ' + count + ' of ' + boards.length + ' boards'
    $('.more').hidden = filter !== 'all'
    more.setAttribute('aria-expanded', String(unfolded))
    more.firstChild.textContent = unfolded ? 'Show fewer boards ' : 'Show all ' + boards.length + ' boards '
    $('span', more).textContent = unfolded ? '−' : '+'
  }
  for (const b of boards) {
    const anchor = $('[data-open]', b.card)
    const label = document.createElement('span')
    label.className = 'preview-label'
    label.textContent = 'Preview & remix ↗'
    anchor.append(label)
    anchor.setAttribute('aria-haspopup', 'dialog')
    anchor.addEventListener('pointerenter', () => startHover(b, anchor))
    anchor.addEventListener('pointerleave', stopHover)
    anchor.addEventListener('click', e => {
      if (e.metaKey || e.shiftKey || e.altKey || e.ctrlKey) return
      e.preventDefault()
      openWork(b, collection)
    })
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'open-solo'
    button.textContent = 'Preview & remix ↗'
    button.addEventListener('click', () => openWork(b, collection))
    $('.credit div', b.card).append(button)
    $('details', b.card).hidden = true
  }
  filters.forEach(el => el.addEventListener('click', () => {
    filter = el.dataset.filter
    filterBoards()
  }))
  more.addEventListener('click', () => {
    unfolded = !unfolded
    filterBoards()
    const target = unfolded ? $('[data-open]', boards[initial].card) : $('.filters [aria-pressed="true"]')
    target.focus({preventScroll: true})
    target.scrollIntoView({block: 'center'})
  })
  if (matchMedia('(pointer: coarse)').matches) {
    $('.section-head p').textContent = 'Tap a scene to watch it, save the board or copy a remix idea.'
  }
  $('.filters').hidden = false
  filterBoards()

  // Preview the actual render and keep the original board link intact.
  let work, sequence, preview, previewOn, resetCopy
  const name = $('#work-title')
  const exhibit = $('.exhibit')
  const copy = $('#copy-idea')
  const share = $('#copy-link')
  const fragment = b => '#view/' + b.id
  const linkedWork = () => boards.find(b => fragment(b) === location.hash)
  function syncPreview() {
    if (!preview) return
    setIcon(playDetail, previewOn ? 'pause' : 'play', previewOn ? 'Pause preview' : 'Play preview')
    if (!previewOn || !detail.open || document.hidden) { preview.pause(); return }
    const film = preview
    if (!film.hasAttribute('src')) setSource(film, clip(work))
    play(film, () => {
      if (film !== preview) return
      previewOn = false
      playDetail.hidden = Boolean(film.error)
      syncPreview()
    })
  }
  function retire(film) {
    if (!film) return
    release(film)
    film.remove()
  }
  function resetLabels() {
    clearTimeout(resetCopy)
    $('span', copy).textContent = 'Copy idea'
    $('span', share).textContent = 'Copy link'
    $('#copied').textContent = ''
  }
  function openWork(b, list = boards, direction = 0) {
    clearTimeout(exitTimer)
    detail.classList.remove('leaving')
    // Reparent the running hover clip, preserving its playback position.
    const inFlight = hovered?.anchor.closest('article') === b.card && hovered.video
    if (inFlight) hovered.video = null
    stopHover()
    sequence = list
    work = b
    name.textContent = b.name
    $('#folio-index').textContent = numbered(list.indexOf(b)) + ' / ' + String(list.length).padStart(2, '0')
    $('#prev').hidden = $('#next').hidden = list.length < 2
    $('#cause').textContent = b.text
    download($('#download-board'), b)
    const playable = lab?.supports(b.id)
    $('#try').hidden = !playable && !scenes.some(s => s.work === b)
    $('#try span').textContent = playable ? 'Try a patch' : 'Try on stage'
    $('#idea').textContent = b.idea
    resetLabels()
    const pic = $('img', exhibit)
    pic.src = b.image.src
    pic.alt = b.image.alt
    retire(preview)
    preview = inFlight || document.createElement('video')
    preview.disablePictureInPicture = true
    exhibit.append(preview)
    playDetail.hidden = false
    if (direction && !reduced.matches) {
      exhibit.animate([{ opacity: .3, transform: 'translateX(' + (direction*10) + 'px)' },
        { opacity: 1, transform: 'none' }], {duration: 330, easing: 'ease-out'})
    }
    if (!detail.open) {
      returnFocus = document.activeElement
      returnY = scrollY
    }
    if (fragment(b) !== location.hash) {
      if (detail.open) history.replaceState(history.state, '', fragment(b))
      else history.pushState({viewer: true}, '', fragment(b))
    }
    if (!detail.open) {
      previewOn = auto()
      detail.showModal()
    }
    detail.scrollTop = 0
    lab?.sync()
    syncStage()
    syncPreview()
  }
  function step(n) {
    if (sequence.length > 1) openWork(sequence[(sequence.indexOf(work)+n+sequence.length)%sequence.length], sequence, n)
  }
  $('#prev').addEventListener('click', () => step(-1))
  $('#next').addEventListener('click', () => step(1))
  let exitTimer
  function dismiss() {
    if (reduced.matches) { detail.close(); return }
    if (detail.classList.contains('leaving')) return
    detail.classList.add('leaving')
    exitTimer = setTimeout(() => detail.close(), 120)
  }
  detail.addEventListener('cancel', e => { e.preventDefault(); dismiss() })
  $('#close').addEventListener('click', dismiss)
  playDetail.addEventListener('click', () => {
    previewOn = !previewOn
    syncPreview()
  })
  detail.addEventListener('click', e => {
    if (e.target === detail) dismiss()
  })
  let returnFocus, returnY, requestedScene = -1, requestedLab = null
  function returnToStage() {
    if (detail.open) return
    if (requestedLab) {
      returnFocus = null
      lab.show(requestedLab)
      requestedLab = null
      return
    }
    if (requestedScene < 0) {
      if (!returnFocus) return
      // Returning to a fragment such as #boards otherwise jumps the visitor
      // to the start of the gallery and drops keyboard focus on the page.
      if (!expanded) window.scrollTo({top: returnY, behavior: 'instant'})
      if (returnFocus.isConnected && returnFocus !== document.body) returnFocus.focus({preventScroll: true})
      returnFocus = null
      return
    }
    returnFocus = null
    showScene(requestedScene)
    requestedScene = -1
    if (!expanded) stage.scrollIntoView()
    surface.focus({preventScroll: true})
  }
  detail.addEventListener('close', () => {
    if (detail.open) return
    retire(preview)
    preview = null
    lab?.sync()
    syncStage()
    wake()
    if (linkedWork() && history.state?.viewer) history.back()
    else {
      if (linkedWork()) history.replaceState(null, '', location.pathname + location.search)
      requestAnimationFrame(returnToStage)
    }
  })
  window.addEventListener('popstate', () => {
    const b = linkedWork()
    if (b) openWork(b)
    else if (detail.open) detail.close()
    else requestAnimationFrame(returnToStage)
  })
  $('#try').addEventListener('click', () => {
    if (lab?.supports(work.id)) requestedLab = work.id
    else requestedScene = scenes.findIndex(s => s.work === work)
    dismiss()
  })
  async function write(button, text, description) {
    const b = work
    let copied = true
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (work !== b || !detail.open) return
      // The fallback lives inside the dialog so the rest of the page can stay inert.
      const field = document.createElement('textarea')
      field.value = text
      field.className = 'sr'
      detail.append(field)
      field.select()
      try { copied = document.execCommand('copy') } catch { copied = false }
      field.remove()
      button.focus({preventScroll: true})
    }
    if (work !== b || !detail.open) return
    resetLabels()
    if (copied) {
      $('span',button).textContent = 'Copied'
      $('#copied').textContent = description + ' copied'
      resetCopy = setTimeout(resetLabels, 2300)
    } else {
      window.prompt('Copy ' + description.toLowerCase(), text)
    }
  }
  copy.addEventListener('click', () => write(copy, work.idea, 'Remix idea'))
  share.addEventListener('click', () => write(share, location.href, 'Preview link'))

  if (linkedWork()) openWork(linkedWork())

  document.addEventListener('keydown', e => {
    if ($('#playground').contains(e.target)) return
    if (track?.open) {
      if (e.key === 'Escape') { track.close(); return }
      if (e.key.startsWith('Arrow')) return
    }
    if (expanded && !detail.open && e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      // Safari can leave focus on the page after a mouse click. Keep a
      // visible keyboard path through the artwork and the open controls.
      e.preventDefault()
      wake()
      const items = all('#surface, .deck :is(button:enabled, a[href])', stage)
        .filter(el => el.getClientRects().length)
      const i = items.indexOf(document.activeElement)
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length
      items[next]?.focus({preventScroll: true})
      return
    }
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (detail.open) {
      if (detail.classList.contains('leaving')) return
      if (delta) { e.preventDefault(); step(delta) }
      return
    }
    if (expanded && e.key === 'Escape') { immerse(false); return }
    if (!expanded && stage.getBoundingClientRect().bottom < innerHeight * .55) return
    if (delta) {
      e.preventDefault()
      showScene((active + delta + scenes.length) % scenes.length)
      if (strip.contains(document.activeElement)) scenes[active].el.focus()
      wake()
    }
  })
  document.addEventListener('visibilitychange', () => {
    lab?.sync()
    stopHover()
    syncStage()
    syncPreview()
  })
  reduced.addEventListener('change', () => {
    stopHover()
    playing = previewOn = auto()
    syncStage()
    syncPreview()
  })
})()
