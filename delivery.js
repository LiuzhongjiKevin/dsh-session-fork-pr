import {createHash,randomUUID} from 'node:crypto'

export function mergeKey(pr,input){
  if(!Array.isArray(input.selected) || !input.selected.length || input.selected.length>40)throw Error('请选择待合入条目')
  const picks=input.selected.map(({item,replace})=>[item,replace||null]).sort(([a],[b])=>String(a).localeCompare(String(b)))
  return createHash('sha256').update(JSON.stringify([pr.number,input.stamp,picks])).digest('hex')
}

export function mergeSelected(state,pr,selected,key){
  const decisions=state.requests.filter(r=>r.target===pr.target).flatMap(r=>r.items)
  const seen=new Set(), replaced=new Set()
  const items=selected.map(({item,replace})=>{
    const proposal=pr.items.find(i=>i.id===item)
    if(!proposal || proposal.status!=='open' || seen.has(item))throw Error('勾选项已处理或重复，请刷新')
    seen.add(item)
    const prior=replace && decisions.find(i=>i.id===replace && i.status==='accepted' && !i.replacedBy)
    if(replace && (!prior || replaced.has(replace)))throw Error('只能替换目标会话中一条仍有效的决定，每条限一次')
    if(prior)replaced.add(prior.id)
    return {proposal,prior}
  })
  const delivery={id:randomUUID(),key,number:pr.number,source:pr.source,target:pr.target,time:Date.now(),
    items:items.map(({proposal,prior})=>({id:proposal.id,text:proposal.text,condition:proposal.condition,refs:proposal.refs,replaces:prior?.id,previousText:prior?.text}))}
  for(const {proposal,prior} of items){
    proposal.status='accepted'
    if(prior){prior.replacedBy=proposal.id;proposal.replaces=prior.id}
  }
  state.deliveries.push(delivery)
  pr.rev++
  return delivery
}

function recorded(events){
  return new Set(events.filter(e=>e.type==='user/message' && e.data.source?.kind==='conversation-pr').map(e=>e.data.id))
}
export function receipts(state,pr,events){
  const seen=recorded(events)
  return state.deliveries.filter(d=>d.number===pr.number).map(d=>({
    id:d.id,count:d.items.length,status:seen.has(d.id)?'已交付':'已入队，等待下次提问'
  }))
}
export function pendingMessages(state,target,events){
  const seen=recorded(events)
  return state.deliveries.filter(d=>d.target===target && !seen.has(d.id)).map(d=>{
    const lines=d.items.map((i,n)=>{
      const condition=i.condition?'\n适用条件：'+i.condition:''
      const previous=i.replaces?'\n替换先前决定：'+i.previousText:''
      return (n+1)+'. '+i.text+condition+previous
    })
    const text=['已采纳的对话 PR #'+d.number,'来源会话：'+d.source,...lines].join('\n')
    return {role:'user',id:d.id,source:{kind:'conversation-pr'},content:[{type:'text',text}]}
  })
}

export function registerDelivery(ctx,read){
  ctx.on('agent/pre-step',async({agent,signal},next)=>{
    const decision=await next()
    if(decision.kind!=='enter'||signal.aborted||!decision.messages.some(m=>m.source?.kind==='user'))return decision
    const state=await read()
    if(!state.deliveries.some(d=>d.target===agent.id))return decision
    const messages=pendingMessages(state,agent.id,agent.session.snapshotEvents())
    return messages.length?{...decision,messages:[...messages,...decision.messages]}:decision
  })
}
