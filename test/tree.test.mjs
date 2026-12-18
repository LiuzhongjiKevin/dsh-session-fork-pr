import test from 'node:test'
import assert from 'node:assert/strict'
import { projectTree, ancestors } from '../tree.js'

const rows = ['root','chapter','cache','rate','other','missing'].map(id => ({ sessionId:id, title:'同名' }))
const edges = { chapter:'root', cache:'chapter', rate:'cache', other:'root', missing:'deleted' }

test('四层普通 fork、同名兄弟、孤立旧记录', () => {
  const tree = projectTree(rows, edges, new Set())
  assert.deepEqual(tree.map(r => [r.id,r.depth,r.hasChildren]), [
    ['root',0,true],['chapter',1,true],['cache',2,true],['rate',3,false],['other',1,false],['missing',0,false]
  ])
  assert.deepEqual(ancestors('rate',rows,edges), ['cache','chapter','root'])
  assert.equal(ancestors('missing',rows,edges), null)
})
test('收起父节点时保留兄弟，重新投影能恢复', () => {
  assert.deepEqual(projectTree(rows,edges,new Set(['chapter'])).map(r=>r.id), ['root','chapter','other','missing'])
  assert.equal(projectTree(rows,edges,new Set()).length,6)
})
test('拒绝循环谱系、子代理与 side 会话，接受有明确父记录的旧 fork', () => {
  const data = [
    {sessionId:'a',parentSessionId:'b'},
    {sessionId:'b',parentSessionId:'a'},
    {sessionId:'c',origin:'subagent'},
    {sessionId:'d',origin:'side',parentSessionId:'a'}
  ]
  assert.equal(ancestors('a',data,{}),null)
  assert.equal(ancestors('d',data,{}),null)
  assert.deepEqual(projectTree(data,{},new Set()).map(r=>r.depth),[0,0])
  assert.deepEqual(ancestors('b',[{sessionId:'a'},{sessionId:'b',parentSessionId:'a'}],{}),['a'])
})
