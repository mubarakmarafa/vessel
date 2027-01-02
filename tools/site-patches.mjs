// Prebuild the downloadable playground connections. No website, source
// board, audio file or recorded activity is needed to open a saved remix.
import {readFileSync, readdirSync, writeFileSync, mkdirSync, statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const write = process.argv[2] === '--write'
assert(write || process.argv[2] === '--check', 'Use --write or --check')
if (write) mkdirSync('docs/play', {recursive: true})

const inputs = {
  clock: {kind: 'Time of Day', value: 1440, hint: 'Drag Time of Day to scrub. Go live follows your Mac’s clock.'},
  tools: {kind: 'Tool Calls', value: 100, hint: 'Connect an agent in Agent activity or choose Try demo to send test calls.'},
  audio: {kind: 'Bass', value: 175, hint: 'Enable System audio and play music on your Mac. Adjust Bass to taste.'},
  midi: {kind: 'MIDI CC', value: 31, detail: 7, hint: 'Click Learn on MIDI CC and move a fader to map it.'}
}
const outputs = [
  ['Alpenglow', 52, 'Time of Day', 71, 'Move the sun and moon'],
  ['Cardinal', 88, 'Tool Calls', 91, 'Light up the threads'],
  ['After Hours', 1, 'Bass', 74, 'Light up the room'],
  ['Crossfade', 7, 'MIDI CC', 19, 'Mix blue and amber']
]
const slug = name => name.toLowerCase().replaceAll(' ', '-')
const patches = []
for (const [name, id, previous, note, action] of outputs) {
  const original = readFileSync('examples/' + name + '.vessel', 'utf8')
  for (const [key, {hint, ...params}] of Object.entries(inputs)) {
    const graph = JSON.parse(original)
    const at = (idx, type) => {
      const node = graph.nodes.find(n => n.id === idx)
      assert.equal(node?.kind, type, name + ' changed at node ' + idx)
      return node
    }
    const replace = (idx, type, values) => {
      const target = at(idx, type)
      delete target.detail
      Object.assign(target, values)
    }
    replace(id, previous, params)
    at(note, 'Note').note = {title: action, text: hint}
    function label(node, value) {
      const port = graph.groups.flatMap(g => g.ports).find(p => p.node === node && p.lane === 0)
      assert(port)
      port.label = value
    }
    if (name === 'Cardinal') {
      // Lower the base light and give the same input two stops of exposure.
      at(94, 'Control').value = 18
      Object.assign(at(68, 'Exposure + Gamma'), {signal: id, value: 302})
      at(90, 'Note').note.text = 'The input lights both the dust and the filaments. Use Idle glow for the quiet stretches.'
      label(89, params.kind)
    }
    if (name === 'After Hours') {
      // Music retains two independent channels. Other drivers fan out
      // to the meter and a gentler, smoothed bank of bulbs.
      if (key !== 'audio') {
        replace(2, 'Treble', {kind: 'Smooth', source: id, value: 35})
        at(4, 'Control').label = 'Response'
        label(4, params.kind)
        label(5, 'Lights')
      }
      Object.assign(at(68, 'Glare'), {value: 34, signal: id})
    }
    if (name === 'Crossfade') label(9, params.kind)
    const file = 'docs/play/' + slug(name) + '-' + key + '.vessel'
    patches.push(file)
    const data = JSON.stringify(graph, null, 2) + '\n'
    if (write) writeFileSync(file, data)
    assert.equal(readFileSync(file, 'utf8') === data, true, file + ' needs --write')
  }
}

// Check the links constructed at runtime as well as the explicit downloads.
const index = readFileSync('docs/index.html', 'utf8')
const collect = pattern => Array.from(index.matchAll(pattern), m => m[1])
const boards = collect(/<article id="([\w-]+)"/g)
const scenes = collect(/data-board="([\w-]+)"/g)
const uses = collect(/data-use="([\w-]+)"/g)
assert.equal(new Set(boards).size, boards.length)
assert.equal(Number(collect(/id="total">(\d+)</g)[0]), boards.length)
assert.deepEqual(collect(/class="save" href="boards\/([^"]+)\.vessel"/g).map(s => slug(decodeURIComponent(s))), boards)
assert.deepEqual(collect(/data-input="([\w-]+)"/g), Object.keys(inputs))
assert.deepEqual(uses, outputs.map(([name]) => slug(name)))
// The mock Mac can demonstrate three destinations. Only the two saved
// formats belong in its export sheet. The browser delivers the board.
assert.deepEqual(collect(/data-show="([\w-]+)"/g), ['wallpaper','saver','display'])
assert.deepEqual(collect(/data-dest="([\w-]+)"/g), ['wallpaper','saver'])
assert.deepEqual(collect(/data-control="([\w-]+)"/g), Object.keys(inputs))
assert.deepEqual(collect(/data-track="([^"]+)"/g), ['stage/undertow.mp3'])
assert(statSync('docs/stage/undertow.mp3').size > 0, 'Missing demo music')
assert.deepEqual(collect(/data-use="[^"]+"[^>]*>\s*<img [^>]*src="play\/([\w-]+)\.webp"/g), uses)
const [download] = collect(/id="patch-link" [^>]*href="([^"]+)"/g)
assert(patches.includes('docs/'+download), 'The initial studio download must be a .vessel board')

assert.deepEqual(readdirSync('docs/play').filter(f => f.endsWith('.vessel')).map(f => 'docs/play/'+f).sort(), patches.sort())
for (const id of [...scenes, ...uses]) assert(boards.includes(id), 'Missing gallery entry for ' + id)
for (const [folder, ids, types] of [
  ['boards', boards, ['.webp', '.mp4']],
  ['stage', scenes, ['.webp', '.mp4', '-portrait.mp4']],
  ['play', uses, ['.webp', '.mp4']]
]) {
  for (const id of ids) for (const ext of types) {
    const path = 'docs/'+folder+'/'+id+ext
    assert(statSync(path).size, 'Empty preview at ' + path)
  }
}
console.log('Verified %d playground patches, %d stage scenes and %d gallery previews.', patches.length, scenes.length, boards.length)
