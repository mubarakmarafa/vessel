import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash, randomUUID} from 'node:crypto'
import {release, switchFiles, uploadParts} from './store-release.mjs'

const config = {benefit: randomUUID(), organization: randomUUID()}
function installer(version) {
  const bytes = Buffer.from('Test fixture ' + version)
  return {name: 'Vessel-Preview-' + version + '.dmg', size: bytes.length, bytes,
    checksum: createHash('sha256').update(bytes).digest('hex')}
}
const current = installer(25), next = installer(26)
function uploaded(local) {
  return {id: randomUUID(), organization_id: config.organization, service: 'downloadable',
    name: local.name, mime_type: 'application/x-apple-diskimage', size: local.size,
    checksum_sha256_hex: local.checksum, flagged_malicious_at: null, is_uploaded: true}
}
const page = items => ({items, pagination: {total_count: items.length, max_page: 1}})
function fixture({includeDisabled = false} = {}) {
  const old = uploaded(installer(24)), active = uploaded(current), candidate = uploaded(next)
  const record = {id: config.benefit, type: 'downloadables', organization_id: config.organization,
    description: 'Vessel for Mac installer', properties: {files: [active.id, old.id], archived: {[old.id]: true}}}
  const files = [old, active, candidate], writes = []
  const route = 'benefits/' + config.benefit
  async function api(path, method = 'GET', data) {
    if (method !== 'GET') writes.push(method)
    if (method === 'PATCH' && path === route) {
      assert.deepEqual(Object.keys(data).sort(), ['properties', 'type'])
      assert.equal(data.type, record.type)
      record.properties = data.properties
      return record
    }
    assert.equal(method, 'GET')
    if (path === route) return structuredClone(record)
    if (path.startsWith(route + '/files?')) return page(files.filter(f => record.properties.files.includes(f.id)
      && (includeDisabled || !record.properties.archived[f.id])))
    if (path.startsWith('files/?ids=')) return page(files.filter(f => path.endsWith(f.id)))
    if (path.startsWith('files/?limit=')) return page(files)
    assert.fail('Unexpected route')
  }
  return {old, active, candidate, record, files, writes, api}
}

test('parts cover each byte exactly once, including an exact 10 MB boundary', () => {
  for (const size of [5, 10000000, 10000001, 20000000]) {
    const bytes = Buffer.alloc(size, 37)
    const parts = uploadParts(bytes)
    assert.equal(parts.length, Math.ceil(size / 10000000))
    assert.equal(parts.at(-1).chunk_end, size)
    parts.forEach((p,i) => {
      assert.equal(p.number, i + 1)
      assert.equal(p.chunk_start, i ? parts[i-1].chunk_end : 0)
      assert.ok(p.chunk_start < p.chunk_end)
      assert.equal(p.checksum_sha256_base64, createHash('sha256')
        .update(bytes.subarray(p.chunk_start,p.chunk_end)).digest('base64'))
    })
  }
})

test('status and upload readback never change a benefit, switching is reversible', async () => {
  const f = fixture()
  await release(f.api, config, 'status', current)
  await release(f.api, config, 'upload', current, next)
  assert.deepEqual(f.writes, [])
  const result = await release(f.api, config, 'activate', current, next)
  assert.equal(result.active.id, f.candidate.id)
  assert.deepEqual(f.writes, ['PATCH'])
  assert.deepEqual(result.files.map(f => f.name), [next.name,current.name,f.old.name])
  assert.deepEqual(result.properties.files, [f.candidate.id,f.active.id,f.old.id])
  const rollback = await release(f.api, config, 'activate', next, current)
  assert.equal(rollback.active.id, f.active.id)
  assert.equal(rollback.properties.archived[f.old.id], true)
  assert.equal(rollback.properties.archived[f.candidate.id], true)
  assert.deepEqual(f.writes,['PATCH','PATCH'])
})

test('status cross-checks disabled versions without treating a missing active file as archived', async () => {
  for (const includeDisabled of [true, false]) {
    const f = fixture({includeDisabled})
    const state = await release(f.api, config, 'status', current)
    assert.deepEqual(state.files.map(file => file.id), [f.active.id, f.old.id])
    assert.deepEqual(f.writes, [])
  }
  for (const change of [
    f => f.files.shift(),
    f => f.files.push({...f.old}),
    f => f.old.organization_id = randomUUID(),
    f => f.old.service = 'product_media',
    f => f.record.properties.archived[f.old.id] = 'false'
  ]) {
    const f = fixture()
    change(f)
    await assert.rejects(release(f.api, config, 'activate', current, next), /Unexpected benefit/)
    assert.deepEqual(f.writes, [])
  }
  for (const visible of [[], ['candidate'], ['active', 'active']]) {
    const f = fixture()
    const api = (...args) => args[0].includes('/files?') ? page(visible.map(name => f[name])) : f.api(...args)
    await assert.rejects(release(api, config, 'activate', current, next), /Unexpected benefit/)
    assert.deepEqual(f.writes, [])
  }
})

test('missing or ambiguous candidates, incomplete or flagged uploads, wrong checksums and stale state fail before activation', async () => {
  for (const change of [
    f => f.files.pop(), f => f.files.push(uploaded(next)), f => f.candidate.is_uploaded = false,
    f => f.candidate.flagged_malicious_at = 'flag', f => f.candidate.checksum_sha256_hex = 'wrong',
    f => f.record.organization_id = randomUUID(), f => f.record.properties.archived = {},
    f => f.active.size++, f => f.record.is_deleted = true
  ]) {
    const f = fixture()
    change(f)
    await assert.rejects(release(f.api, config, 'activate', current, next))
    assert.deepEqual(f.writes, [])
  }
  const f = fixture()
  await assert.rejects(release(async (...args) => {
    if (args[0].startsWith('files/?ids=')) f.record.modified_at = 'changed'
    return f.api(...args)
  }, config, 'activate', current, next), /Benefit changed/)
  assert.deepEqual(f.writes, [])
  assert.throws(() => switchFiles(f.record.properties, f.old.id, f.active.id))
})

test('a fresh upload sends only its corresponding bytes and storage headers and leaves the old installer active', async t => {
  const f = fixture()
  const pending = f.files.pop()
  const endpoint = 'https://test.invalid/upload'
  const headers = {'x-amz-checksum-sha256': uploadParts(next.bytes)[0].checksum_sha256_base64}
  const storage = t.mock.method(globalThis, 'fetch', async (url, req) => {
    assert.equal(url, endpoint)
    assert.equal(req.redirect, 'error')
    assert.equal(req.method, 'PUT')
    assert.deepEqual(req.body, next.bytes)
    assert.deepEqual(req.headers, headers)
    return new Response('', {headers: {etag: '"test-etag"'}})
  })
  const api = async (path, method, body) => {
    if (path === 'files/' && method === 'POST') {
      assert.equal(body.name, next.name)
      return {...pending, is_uploaded: false, upload: {id: 'upload', path: 'object',
        parts: body.upload.parts.map(part => ({...part, url: endpoint, headers}))}}
    }
    if (path === 'files/' + pending.id + '/uploaded' && method === 'POST') {
      assert.equal(body.parts[0].checksum_etag, '"test-etag"')
      assert.equal(body.parts[0].checksum_sha256_base64, headers['x-amz-checksum-sha256'])
      f.files.push(pending)
      return pending
    }
    return f.api(path, method, body)
  }
  const before = await release(api, config, 'upload', current, next)
  assert.equal(storage.mock.callCount(), 1)
  assert.equal(before.active.id, f.active.id)
  assert.deepEqual(f.writes, [])
})
