import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../index.js'

test('注册 /api/conversation-pr/action 时声明 buffered 请求体并过滤 side/subagent 会话', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fork-pr-test-'))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = dir
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    await rm(dir, { recursive: true, force: true })
  })

  let route
  const cleanups = []
  const ctx = {
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') cleanups.push(dispose)
    },
    on() {},
    sessionController: {
      async fork({ sessionId }) { return { sessionId: sessionId + '-child' } },
      async list() {
        return {
          items: [
            { sessionId: 'root', title: '主会话' },
            { sessionId: 'child', parentSessionId: 'root', title: '子分支' },
            { sessionId: 'sub', parentSessionId: 'root', origin: 'subagent', title: '子代理' },
            { sessionId: 'side-1', parentSessionId: 'root', origin: 'side', title: '侧边会话' },
          ],
        }
      },
      async rename() {},
    },
    workspaceRegistry: { archivedSessionIds: [] },
    connection: {
      fetch: {
        register(entry) { route = entry },
      },
    },
  }
  t.after(() => { for (const fn of cleanups) fn() })

  apply(ctx)

  assert.ok(route, '应注册 HTTP 路由')
  assert.equal(route.path, '/api/conversation-pr/action')
  assert.deepEqual(route.methods, ['POST'])
  assert.equal(route.requestBody, 'buffered')

  const req = new Request('http://localhost/api/conversation-pr/action', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ op: 'tree' }),
  })
  const res = await route.fetch(req)
  assert.equal(res.status, 200)
  const tree = await res.json()
  assert.deepEqual(tree.map(row => row.id), ['root', 'child'])

  const lineageRes = await route.fetch(new Request('http://localhost/api/conversation-pr/action', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ op: 'lineage' }),
  }))
  assert.equal(lineageRes.status, 200)
  assert.deepEqual(await lineageRes.json(), { child: 'root' })
})
