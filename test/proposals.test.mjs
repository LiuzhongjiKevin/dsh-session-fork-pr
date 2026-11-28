import test from 'node:test'
import assert from 'node:assert/strict'
import {freezeItems,textEvents} from '../proposals.js'
test('助手原文按宿主轮次提取，只包含回复中的文本块',()=>{
 const rows=textEvents({inheritedEventCount:0,events:[
   {type:'turn/start',seq:0,data:{turn:8}},
   {type:'assistant/message',seq:1,data:{message:{content:[{type:'thinking',text:'过程'},{type:'text',text:'结论'}]}}}
 ]},true)
 assert.deepEqual(rows,[{seq:1,turn:8,role:'助手',text:'结论'}])
})
const snapshot={inheritedEventCount:1,events:[0,1,2,3,4].map(seq=>({type:'user/message',seq,data:{source:{kind:'user'},content:[{type:'text',text:'材料'+seq+'；其他内容'}]}}))}
test('多段来源只保留选中的摘录，不引入继承或未选文本',()=>{
 const rows=textEvents(snapshot,true)
 assert.equal(rows.length,4)
 const [item]=freezeItems([{text:'综合结论',condition:'限同一章',refs:[1,3,4].map(seq=>({seq,quote:'材料'+seq}))}],rows)
 assert.deepEqual(item.refs.map(r=>r.quote),['材料1','材料3','材料4'])
 assert.ok(!JSON.stringify(item).includes('其他内容'))
 assert.throws(()=>freezeItems([{text:'伪引用',refs:[{seq:2,quote:'不存在'}]}],rows))
})
