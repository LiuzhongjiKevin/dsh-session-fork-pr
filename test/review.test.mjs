import test from 'node:test'
import assert from 'node:assert/strict'
import {classify,revise} from '../review.js'
test('独立、相同、互斥前提与人工修订',()=>{
 const records=[{key:'A',text:'左栏默认按树形排列',condition:'',active:true}]
 assert.equal(classify({text:'增加标题搜索'},records).kind,'compatible')
 assert.equal(classify({text:'左栏默认按树形排列'},records).kind,'duplicate')
 assert.equal(classify({text:'左栏默认按时间排列'},records).kind,'check')
 const item={status:'open',text:'旧稿',condition:'',refs:[{seq:1}]}
 revise(item,'新稿','限当前工作区')
 assert.equal(item.history[0].text,'旧稿')
 assert.equal(item.refs.length,1)
})
