import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeSelected, pendingMessages, receipts} from '../delivery.js'
test('部分采纳、稳定回执、仅替换同一目标的有效决定',()=>{
 const old={number:1,target:'root',items:[{id:'old',status:'accepted',text:'旧决定'}]}
 const pr={number:2,source:'child',target:'root',rev:1,items:['a','b'].map(id=>({id,text:id,condition:'',refs:[],status:'open'}))}
 const state={requests:[old,pr],deliveries:[]}
 assert.throws(()=>mergeSelected(state,pr,[{item:'a',replace:'msg:42'}],'wrong'))
 assert.equal(pr.items[0].status,'open')
 const delivery=mergeSelected(state,pr,[{item:'a',replace:'old'}],'proof')
 assert.equal(old.items[0].replacedBy,'a')
 assert.equal(pr.items[1].status,'open')
 const [msg]=pendingMessages(state,'root',[])
 assert.equal(msg.id,delivery.id)
 const events=[{type:'user/message',data:msg}]
 assert.deepEqual(pendingMessages(state,'root',events),[])
 assert.equal(receipts(state,pr,events)[0].status,'已交付')
})
