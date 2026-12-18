import { mkdir,readFile,writeFile,rename } from 'node:fs/promises'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { projectTree,ancestors } from './tree.js'
import { proposalAction } from './proposals.js'
import { mergeWhole } from './whole.js'
import { reviewAction } from './review.js'
import { registerDelivery } from './delivery.js'
import {branchMap, acceptedDetail} from './map.js'
export const inject = ['connection','sessionController','sessionQuery','workspaceRegistry','llm','agentDefaultModel']
export function apply(ctx) {
  const dir=join(process.env.DSH_HOME || join(homedir(),'.dsh'),'storages','conversation-pr')
  const file=join(dir,'state.json')
  const pendingEdges=new Map()
  let queue=Promise.resolve()
  function serialize(action) {
    const run=queue.then(action)
    queue=run.catch(()=>{})
    return run
  }
  async function read() {
    try { return JSON.parse(await readFile(file,'utf8')) }
    catch(e) { if(e.code==='ENOENT') return {edges:{},requests:[],deliveries:[]}; throw e }
  }
  async function save(state) {
    for(const [child,parent] of pendingEdges)state.edges[child]=parent
    await mkdir(dir,{recursive:true})
    const tmp=file+'.'+randomUUID()+'.tmp'
    await writeFile(tmp,JSON.stringify(state),{mode:0o600})
    await rename(tmp,file)
    pendingEdges.clear()
  }
  const controller=ctx.sessionController
  const nativeFork=controller.fork
  async function recordFork(receiver,args,state) {
    const parent=args[0].sessionId
    let child
    try {
      const result=await Reflect.apply(nativeFork,receiver,args)
      child=result.sessionId
      return result
    } catch(error) {
      if(error.code==='session/workspace-attach-failed')child=error.details?.sessionId
      throw error
    } finally {
      if(child){
        pendingEdges.set(child,parent)
        try {await save(state??await read())}
        catch(error){console.warn('[conversation-pr] 分支关系保存失败，将在下次操作时重试',error.message)}
      }
    }
  }
  // Install on this service instance so Cordis still binds the caller's
  // invocation context and the controller's dependency scope for each call.
  ctx.effect(()=>{
    const previous=Object.getOwnPropertyDescriptor(controller,'fork')
    function trackedFork(...args){return serialize(()=>recordFork(this,args))}
    Object.defineProperty(controller,'fork',{configurable:true,writable:true,value:trackedFork})
    return ()=>{
      if(Object.getOwnPropertyDescriptor(controller,'fork')?.value!==trackedFork)return
      if(previous)Object.defineProperty(controller,'fork',previous)
      else Reflect.deleteProperty(controller,'fork')
    }
  })
  async function rows(signal) {
    const {items}=await ctx.sessionController.list({},signal)
    return items.filter(row=>row.origin!=='subagent'&&row.origin!=='side')
  }
  async function execute(input,signal) {
    const state=await read()
    if(pendingEdges.size)await save(state)
    const all=await rows(signal)
    const visible=all.filter(row=>!ctx.workspaceRegistry.archivedSessionIds.includes(row.sessionId))
    if(input.op==='tree') return projectTree(visible,state.edges,new Set(input.collapsed||[]))
    if(input.op==='branchMap')return branchMap(input.id,visible,state)
    if(input.op==='acceptedDetail')return acceptedDetail(state.requests,input.id,input.number)
    if(input.op==='lineage') {
      const known=new Set(all.map(row=>row.sessionId))
      return Object.fromEntries(all.map(row=>[row.sessionId,state.edges[row.sessionId] || row.parentSessionId])
        .filter(([child,parent])=>child!==parent && known.has(parent)))
    }
    const parents=ancestors(input.id,all,state.edges)
    if(!parents) throw Error('会话不存在或来源不可验证')
    if(input.op==='fork') {
      const title=String(input.title||'').trim()
      if(!title || title.length>160) throw Error('请输入 1–160 字的分支名称')
      const child=await recordFork(controller,[{sessionId:input.id}],state)
      await ctx.sessionController.rename({sessionId:child.sessionId,title})
      return child
    }
    const context={ctx,state,save,all,parents,input,signal}
    if(input.op==='mergeWhole')return mergeWhole(context)
    if(['compose','extract','submit','replyTargets','replyPreview','mergeReply'].includes(input.op))return proposalAction(context)
    return reviewAction(context)
  }
  registerDelivery(ctx,read)
  ctx.connection.fetch.register({path:'/api/conversation-pr/action',methods:['POST'],requestBody:'buffered',async fetch(req) {
    if(!req.headers.get('content-type')?.startsWith('application/json')) return new Response(null,{status:415})
    try {
      const input=await req.json()
      return Response.json(await serialize(()=>execute(input,req.signal)))
    } catch(e) {return Response.json({error:String(e.message||e)},{status:400})}
  }})
}
