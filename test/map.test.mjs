import test from 'node:test'
import assert from 'node:assert/strict'
import {branchMap,acceptedDetail} from '../map.js'

test('地图只返回当前家族和有采纳记录的 PR，允许跳过直接父级',()=>{
  const rows=['root','mid','leaf','sibling','other'].map(sessionId=>({sessionId}))
  rows[1].parentSessionId='root'
  const edges={leaf:'mid',sibling:'root'}
  const pr={number:7,source:'leaf',target:'root',items:[{status:'accepted'}]}
  const requests=[pr,{...pr,number:8,items:[{status:'open'}]},{...pr,target:'other',number:9}]
  const map=branchMap('leaf',rows,{edges,requests})
  assert.deepEqual(map.nodes.map(n=>n.id),['root','mid','sibling','leaf'])
  assert.deepEqual(map.merges,[{number:7,source:'leaf',target:'root'}])
  const cut=branchMap('leaf',rows.filter(r=>r.sessionId!=='mid'),{edges,requests})
  assert.deepEqual(cut.nodes,[{id:'leaf',parent:null}])
  assert.deepEqual(cut.merges,[])
})

test('历史合入线保留被替换结论的原始出处，排除未采纳条目',()=>{
  const refs=[{turn:8,role:'助手',seq:27,quote:'原文引述'}]
  const kept={id:'one',status:'accepted',condition:'样本有效',text:'结论',refs,replacedBy:'later'}
  const requests=[{number:7,source:'leaf',target:'root',title:'指标',items:[kept,{status:'rejected'},{status:'open'}]}]
  const detail=acceptedDetail(requests,'root',7)
  assert.deepEqual(detail.items,[{id:'one',text:'结论',condition:'样本有效',refs,replacedBy:'later'}])
  assert.throws(()=>acceptedDetail(requests,'mid',7),/没有找到/)
})
