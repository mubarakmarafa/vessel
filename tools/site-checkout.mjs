// Keep the price and availability in the HTML, including for visitors without JS.
// Read a public link from stdin so a pasted secret never ends up in shell history.
import {readFileSync, writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'

const file = new URL('../docs/index.html', import.meta.url)
const page = readFileSync(file, 'utf8')
const pending = '<div id="checkout">Checkout opens soon</div>'
const hosted = url => {
  assert(/^https:\/\/buy\.polar\.sh\/polar_cl_[A-Za-z0-9_-]+$/.test(url),
    'Expected the public production Checkout Link, without query parameters.')
  return `<a id="checkout" class="pill" href="${url}" rel="noreferrer">Buy with Polar <svg aria-hidden="true"><use href="#out"/></svg></a>`
}

function validate(html) {
  const rows = html.split('\n').filter(line => line.includes('id="checkout"'))
  assert(rows.length === 1, 'Expected one checkout slot.')
  const row = rows[0].trim()
  if (row !== pending) assert(row === hosted(row.match(/href="([^"]+)"/)?.[1]), 'Unexpected checkout markup.')
  const rest = html.replace(row, '')
  assert(!/polar\.sh|polar_cl_|\.dmg\b/i.test(rest), 'Unexpected Polar or installer link outside the checkout slot.')
  assert(html.includes('· $19</span>') && html.includes('<span>$19</span> USD · One-time purchase'), 'Check the advertised price.')
  return row
}

const before = validate(page)
const command = process.argv[2]
assert(['--check', '--enable', '--pause'].includes(command) && process.argv.length === 3,
  'Use --check, --pause, or pipe a public checkout link to --enable.')
const after = command === '--enable' ? hosted(readFileSync(0, 'utf8').trim()) : command === '--pause' ? pending : before
const output = page.replace(before, after)
validate(output)
if (output !== page) writeFileSync(file, output)
console.log(after === pending ? 'Checkout paused.' : 'Hosted Polar link configured. Confirm the price and delivery in Polar.')
