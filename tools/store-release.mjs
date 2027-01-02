// A deliberate two-step release. Never put credentials in a checkout page,
// arguments, config, logged API responses or an upload to a presigned URL.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {basename, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const filename = /^Vessel-Preview-[1-9]\d*\.dmg$/
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i
const sha = data => createHash('sha256').update(data).digest()
const mime = 'application/x-apple-diskimage'
class Failure extends Error {}
function requireOK(ok, reason) {
  if (!ok) throw new Failure(reason)
}

function installer(path) {
  const file = resolve(path)
  const name = basename(file)
  requireOK(filename.test(name), 'Expected a versioned Vessel installer.')
  const check = (exe, ...args) => {
    try { execFileSync(exe, args, {stdio: 'ignore'}) }
    catch { throw new Failure('Mac signature or notarization check failed for ' + name) }
  }
  check('/usr/bin/codesign', '--verify', '--strict', file)
  check('/usr/bin/xcrun', 'stapler', 'validate', file)
  check('/usr/sbin/spctl', '--assess', '--type', 'open', '--context', 'context:primary-signature', file)
  const bytes = readFileSync(file)
  const checksum = sha(bytes).toString('hex')
  requireOK(readFileSync(file + '.sha256', 'utf8').trim() === checksum + '  ' + name,
    'Installer does not match its release checksum.')
  return {name, size: bytes.length, checksum, bytes}
}

function client() {
  const key = execFileSync('/usr/bin/security', ['find-generic-password', '-s', 'world.mobys.vessel.polar',
    '-a', 'Vessel-releases', '-w'], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim()
  requireOK(/^polar_oat_[\w-]+$/.test(key), 'Check the release Keychain entry.')
  return async (path, method = 'GET', body) => {
    const r = await fetch('https://api.polar.sh/v1/' + path, {
      method, redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: {Authorization: 'Bearer ' + key, 'Polar-Version': '2026-10', 'Content-Type': 'application/json'},
      body: body && JSON.stringify(body)
    })
    requireOK(r.ok, 'Polar ' + method + ' ' + path.split('/')[0] + ' failed with HTTP ' + r.status)
    return r.json()
  }
}

export function uploadParts(bytes) {
  const parts = []
  for (let start = 0; start < bytes.length; start += 10000000) {
    const end = Math.min(start + 10000000, bytes.length)
    parts.push({number: parts.length + 1, chunk_start: start, chunk_end: end,
      checksum_sha256_base64: sha(bytes.subarray(start, end)).toString('base64')})
  }
  return parts
}

function sameFile(file, local, organization) {
  return file && uuid.test(file.id) && file.organization_id === organization && file.service === 'downloadable'
    && file.is_uploaded === true && file.flagged_malicious_at === null && file.mime_type === mime
    && file.name === local.name && file.size === local.size && file.checksum_sha256_hex === local.checksum
}

async function upload(api, local, organization) {
  const parts = uploadParts(local.bytes)
  const created = await api('files/', 'POST', {
    name: local.name, service: 'downloadable', mime_type: mime, size: local.size,
    checksum_sha256_base64: sha(local.bytes).toString('base64'), upload: {parts}
  })
  const u = created.upload
  requireOK(uuid.test(created.id) && created.organization_id === organization && created.name === local.name
    && created.service === 'downloadable' && created.size === local.size && u.parts.length === parts.length,
    'Upload session does not match the requested file.')
  const completed = []
  for (const part of parts) {
    const remote = u.parts.find(p => p.number === part.number)
    requireOK(remote && Object.keys(part).every(k => remote[k] === part[k])
      && new URL(remote.url).protocol === 'https:', 'Invalid upload instructions.')
    const r = await fetch(remote.url, {
      method: 'PUT', redirect: 'error', signal: AbortSignal.timeout(120000),
      headers: remote.headers, body: local.bytes.subarray(part.chunk_start, part.chunk_end)
    })
    const etag = r.headers.get('etag')
    requireOK(r.ok && etag, 'Part ' + part.number + ' upload failed with HTTP ' + r.status)
    completed.push({number: part.number, checksum_etag: etag, checksum_sha256_base64: part.checksum_sha256_base64})
  }
  const file = await api('files/' + created.id + '/uploaded', 'POST', {id: u.id, path: u.path, parts: completed})
  requireOK(file.id === created.id && sameFile(file, local, organization), 'Completed file failed verification.')
  return file
}

async function list(api, path) {
  const result = []
  for (let page = 1; page <= 100; ++page) {
    const {items, pagination} = await api(path + '?limit=100&page=' + page)
    result.push(...items)
    if (pagination.max_page <= page) {
      requireOK(pagination.total_count === result.length, 'File list changed. Inspect status again.')
      return result
    }
  }
  throw new Failure('File list is too large for this release tool.')
}

async function snapshot(api, {benefit, organization}) {
  const route = 'benefits/' + benefit
  const b = await api(route)
  requireOK(b.id === benefit && b.organization_id === organization && !b.is_deleted
    && b.type === 'downloadables' && b.description === 'Vessel for Mac installer',
    'Expected the existing Vessel installer benefit.')
  // Polar lists enabled downloads here. The benefit also keeps IDs for
  // disabled versions, which are still available in the organization library.
  const listed = await list(api, route + '/files')
  const {files: ids, archived} = b.properties
  const unexpected = 'Unexpected benefit contents. Review before making changes.'
  const byID = new Map(listed.map(f => [f.id, f]))
  requireOK(new Set(ids).size === ids.length && ids.every(id => uuid.test(id))
    && byID.size === listed.length && listed.every(f => ids.includes(f.id))
    && Object.entries(archived).every(([id, flag]) => ids.includes(id) && typeof flag === 'boolean'), unexpected)
  const missing = ids.filter(id => !byID.has(id))
  requireOK(missing.every(id => archived[id] === true), unexpected)
  if (missing.length) {
    for (const f of await list(api, 'files/')) {
      if (!missing.includes(f.id)) continue
      requireOK(!byID.has(f.id), unexpected)
      byID.set(f.id, f)
    }
  }
  const files = ids.map(id => byID.get(id))
  requireOK(files.every(f => f && f.organization_id === organization && f.service === 'downloadable'
    && filename.test(f.name)), unexpected)
  const active = files.filter(f => !archived[f.id])
  requireOK(active.length === 1 && active[0].is_uploaded === true && active[0].flagged_malicious_at === null,
    'Expected one complete, unflagged active installer. Check Polar.')
  return {active: active[0], files, properties: b.properties, modified: b.modified_at}
}

// Keep every old upload in the benefit. Only the intended two toggles change.
export function switchFiles(properties, oldID, newID) {
  const {files, archived} = properties
  requireOK(newID !== oldID && files.includes(oldID) && !archived[oldID]
    && files.every(id => id === oldID || archived[id]), 'The current installer changed.')
  return {files: [newID, ...files.filter(id => id !== newID)], archived: {...archived, [oldID]: true, [newID]: false}}
}

export async function release(api, config, action, current, next) {
  const {organization, benefit} = config
  requireOK(uuid.test(organization) && uuid.test(benefit), 'Check the local benefit configuration.')
  const before = await snapshot(api, config)
  if (current) requireOK(sameFile(before.active, current, organization), 'Expected a different active installer.')
  if (action === 'status') return before
  requireOK(current && next && current.name !== next.name && ['upload','activate'].includes(action),
    'Supply the current and replacement installers.')
  const matches = (await list(api, 'files/')).filter(f => f.service === 'downloadable' && f.name === next.name)
  requireOK(matches.length < 2, 'More than one matching upload. Inspect Polar.')
  let file = matches[0]
  if (!file && action === 'upload') file = await upload(api, next, organization)
  requireOK(sameFile(file, next, organization), 'No complete, matching and unflagged upload found.')
  const fresh = await api('files/?ids=' + file.id)
  requireOK(fresh.items.length === 1 && fresh.items[0].id === file.id && sameFile(fresh.items[0], next, organization),
    'Upload readback failed. Current installer unchanged.')
  if (action === 'upload') return before
  const latest = await snapshot(api, config)
  requireOK(before.modified === latest.modified && latest.active.id === before.active.id
    && JSON.stringify(before.properties) === JSON.stringify(latest.properties), 'Benefit changed. Inspect status again.')
  const properties = switchFiles(latest.properties, before.active.id, file.id)
  await api('benefits/' + benefit, 'PATCH', {type: 'downloadables', properties})
  const after = await snapshot(api, config)
  requireOK(after.active.id === file.id && sameFile(after.active, next, organization)
    && after.properties.files.length === properties.files.length
    && properties.files.every(id => after.properties.files.includes(id) && !!after.properties.archived[id] === !!properties.archived[id]),
    'Unexpected benefit readback. Check the dashboard before any further action.')
  return after
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [action, configPath, from, to, ...extra] = process.argv.slice(2)
    requireOK(configPath && !extra.length && (action === 'status' ? !to :
      (['upload','activate'].includes(action) && from && to)),
      'Usage: node tools/store-release.mjs status CONFIG [CURRENT] | upload|activate CONFIG CURRENT NEXT')
    const config = JSON.parse(readFileSync(configPath, 'utf8'))
    const result = await release(client(), config, action, from && installer(from), to && installer(to))
    if (action === 'upload') console.log('Upload verified. The active installer is unchanged.')
    for (const f of result.files) console.log(f.id === result.active.id ? 'Active' : 'Disabled', f.name, f.size, f.checksum_sha256_hex)
  } catch (error) {
    // Fetch errors may include the signed URL. Never echo them to a terminal or CI log.
    console.error(error instanceof Failure ? error.message : 'Release step failed. Inspect Keychain, files and Polar status.')
    process.exitCode = 1
  }
}
