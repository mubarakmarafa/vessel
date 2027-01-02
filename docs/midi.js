'use strict'

// The on-screen fader is always available. Only listen to control-change
// messages after a visitor asks. Never write to a port or request SysEx.
window.vesselMidi = (button, status, fader, link) => {
  if (!navigator.requestMIDIAccess) return
  let pending, access, learned, file, notice, download
  const ports = new Set()
  const say = (text, briefly = false) => {
    clearTimeout(notice)
    status.textContent = text
    status.hidden = !text
    if (briefly) notice = setTimeout(() => { status.hidden = true }, 3300)
  }
  // Don't offer an unmodified patch in the interval between learning a
  // control and preparing its download. A scene switch cancels that work.
  function ready() {
    if (!download) return
    link.href = file || download
    link.removeAttribute('aria-busy')
    link.removeAttribute('aria-disabled')
  }
  // Save only the CC and channel, never hardware identifiers or performance data.
  async function mapFile(binding) {
    download = link.href
    const controller = 'CC '+binding.cc+' · Channel '+binding.channel
    say(controller+' · Preparing patch…')
    link.setAttribute('aria-busy','true')
    link.setAttribute('aria-disabled','true')
    link.removeAttribute('href')
    try {
      const res = await fetch(download, {signal:AbortSignal.timeout(6000)})
      if (!res.ok) throw Error()
      const patch = await res.json()
      if (binding !== learned) return
      // This is the shared input socket in all four web starter patches.
      const node = patch.nodes.find(n => n.kind === 'MIDI CC' && n.value === 31 && n.detail === 7)
      node.value = binding.cc
      node.detail = binding.channel
      file = URL.createObjectURL(new Blob([JSON.stringify(patch,null,2)+'\n'], {type:'application/octet-stream'}))
      say(controller+' · Mapped in the download', true)
    } catch {
      if (binding === learned) say(controller+' · Use Learn in Vessel to map this fader.')
    } finally {
      if (binding === learned) ready()
    }
  }
  function message(e) {
    const [code, cc, value] = e.data
    if ((code & 240) !== 176 || cc >= 120 || !(value <= 127)) return
    const channel = (code & 15)+1
    if (!learned) {
      learned = {port:e.currentTarget, cc, channel}
      mapFile(learned)
    }
    if (learned.port !== e.currentTarget || cc !== learned.cc || channel !== learned.channel) return
    fader.value = Math.round(value*100/127)
    fader.dispatchEvent(new Event('input'))
  }
  function stop() {
    if (!pending && !access) return
    pending = null
    access?.removeEventListener('statechange', scan)
    access = null
    for (const port of ports) port.removeEventListener('midimessage',message)
    ports.clear()
    if (learned) learned.port = null
    button.textContent = 'Use MIDI'
    button.setAttribute('aria-pressed','false')
    say('')
  }
  function reset() {
    stop()
    learned = null
    if (file) URL.revokeObjectURL(file)
    file = null
    ready()
    download = null
    say('')
  }
  function scan() {
    if (!access) return
    if (learned?.port.state === 'disconnected') {
      stop()
      say('Controller disconnected. You can still use the slider.',true)
      return
    }
    for (const port of access.inputs.values()) {
      if (port.state !== 'connected' || ports.has(port)) continue
      ports.add(port)
      port.addEventListener('midimessage',message)
    }
    if (!learned) say(ports.size ? 'Move a MIDI fader or knob.' : 'Waiting for a MIDI controller…')
  }
  button.hidden = false
  button.addEventListener('click', async () => {
    if (access || pending) { stop(); return }
    reset()
    const request = pending = {}
    button.setAttribute('aria-pressed','true')
    button.textContent = 'Cancel'
    try {
      const devices = await navigator.requestMIDIAccess({sysex:false})
      if (pending !== request) return
      pending = null
      access = devices
      button.textContent = 'Disconnect'
      access.addEventListener('statechange', scan)
      scan()
    } catch {
      if (pending !== request) return
      stop()
      say('MIDI unavailable. Try the on-screen fader.',true)
    }
  })
  window.addEventListener('pagehide',stop)
  return {stop, reset}
}
