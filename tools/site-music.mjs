// Optional browser check for the built site. See docs/website.md.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import test from 'node:test'

const {chromium, webkit} = createRequire(import.meta.url)('playwright-core')
const root = new URL('../.build/site/', import.meta.url)
const origin = 'https://vessel.test'

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' carries the beat from the stage to the cable', {timeout: 90000}, async t => {
    const browser = await engine.launch({executablePath: process.env[engine.name().toUpperCase() + '_PATH']})
    t.after(() => browser.close())
    const page = await browser.newPage({viewport: {width: 1280, height: 835}, reducedMotion: 'no-preference'})
    const errors = []
    page.on('pageerror', err => errors.push(err.message))
    let requests = 0
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) return route.abort()
      const file = new URL(url.pathname.slice(1) || 'index.html', root)
      if (!file.href.startsWith(root.href)) return route.abort()
      if (file.pathname.endsWith('.mp3')) requests++
      return route.fulfill({path: fileURLToPath(file)})
    })
    await page.addInitScript(() => {
      // Silence the speakers downstream of the real decoder and analyser.
      const analyse = AudioContext.prototype.createAnalyser
      AudioContext.prototype.createAnalyser = function() {
        const node = analyse.call(this), output = this.createGain()
        output.gain.value = 0
        output.connect(this.destination)
        const connect = node.connect.bind(node)
        node.connect = destination => connect(destination === this.destination ? output : destination)
        window.audio = this
        return node
      }
      // Count the actual animation on the cable. A loud bass drone can
      // leave the overall level high without ever triggering a new pulse.
      window.hits = []
      const animate = Element.prototype.animate
      Element.prototype.animate = function(frames, options) {
        if (this.matches('#lead path') && window.audio) hits.push(audio.currentTime)
        return animate.call(this, frames, options)
      }
    })
    await page.goto(origin)
    await page.locator('#demo').waitFor()
    assert.equal(requests, 0)
    await page.locator('#demo').click()
    await page.waitForFunction(() => window.audio?.state === 'running' && document.querySelector('#demo.sounding'))
    await page.locator('#playground').evaluate(el => el.scrollIntoView({behavior:'instant'}))
    await page.locator('[data-input="audio"][aria-pressed="true"]').waitFor()
    await page.locator('[data-show="saver"]').click()
    assert.match(await page.locator('#destination-info a').getAttribute('href'), /#follow-music$/)
    // Skip the initial patch animation. Allow a few dropped frames on a busy machine.
    await page.waitForFunction(() => hits.length >= 2)
    const start = await page.evaluate(() => audio.currentTime)
    await page.waitForFunction(from => audio.currentTime >= from + 40, start, {timeout: 55000})
    const beats = await page.evaluate(from => hits.filter(at => at > from && at <= from + 40), start)
    const gaps = beats.slice(1).map((time, i) => time - beats[i]).sort((a,b) => a-b)
    t.diagnostic(beats.length + ' cable pulses in a 40-second loop')
    assert.ok(Math.abs(beats.length - 64) <= 4)
    assert.ok(Math.abs(gaps[Math.floor(gaps.length/2)] - 60/96) < .05)
    await page.locator('#sample').click()
    await page.waitForFunction(() => audio.state === 'suspended')
    assert.equal(requests, 1)
    assert.deepEqual(errors, [])
  })
}
