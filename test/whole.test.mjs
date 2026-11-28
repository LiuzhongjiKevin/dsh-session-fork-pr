import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeWhole} from '../whole.js'

function context(output){
  const state={requests:[],deliveries:[]}
  const snapshot={inheritedEventCount:2,events:[
    {seq:0,type:'turn/start',data:{turn:1}},
    {seq:1,type:'assistant/message',data:{message:{content:[{type:'text',text:'原有背景'}]}}},
    {seq:2,type:'turn/start',data:{turn:2}},
    {seq:3,type:'assistant/message',data:{message:{content:[{type:'text',text:'新结论'}]}}}
  ]}
  const ctx={sessionQuery:{readSession:async()=>snapshot},agentDefaultModel:{currentSelection:()=>({provider:'test',model:'test'})},
    llm:{async *stream(){
      yield {type:'text-delta',text:JSON.stringify(output)}
      yield {type:'finish',reason:{kind:'stop'}}
    }}}
  return {ctx,state,save:async()=>{},parents:['parent'],input:{id:'child',target:'parent'}}
}

test('整段模式遇到空结论或只有共同历史的引用时不创建 PR',async()=>{
  for(const output of [[],[{text:'背景',sources:[0]}]]){
    const c=context(output)
    assert.equal((await mergeWhole(c)).count,0)
    assert.equal(c.state.requests.length,0)
    assert.equal(c.state.deliveries.length,0)
  }
})
test('整段合入校验目标和引用；同一目标相同历史只投递一次',async()=>{
  const c=context([{text:'摘要',sources:[1]}])
  await assert.rejects(mergeWhole({...c,input:{id:'child',target:'unrelated'}}),/上级/)
  await assert.rejects(mergeWhole(context([{text:'摘要',sources:[50]}])),/出处/)
  await mergeWhole(c)
  assert.ok((await mergeWhole(c)).repeated)
  assert.equal(c.state.deliveries.length,1)
  assert.deepEqual(c.state.requests[0].items[0].refs,[{turn:2,role:'助手',seq:3,quote:'新结论'}])
})
