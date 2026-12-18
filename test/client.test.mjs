import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {JSDOM} from 'jsdom'
import React, {act} from 'react'

const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')

async function renderTree(t, overrides={}, {respond=()=>({}), draft, header}={}) {
  const dom = new JSDOM('<main></main>', {url:'http://localhost', runScripts:'outside-only'})
  const win = dom.window
  t.mock.method(globalThis, 'fetch', async(url,init)=>Response.json(respond(JSON.parse(init.body))))
  Object.assign(globalThis, {window:win, document:win.document, IS_REACT_ACT_ENVIRONMENT:true})
  const {createRoot}=await import('react-dom/client')
  const {createPortal}=await import('react-dom')
  win.fetch = (...args)=>globalThis.fetch(...args)
  win.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  if(draft)win.localStorage.setItem('conversation-pr.draft.child',JSON.stringify(draft))
  let Tree, ChatNavigation
  const native = {children:{'sidebar.workspaces.session.row.action':true,'conversation.session.header.utilities':true}}
  const slots = {
    inject(name, register) { if(native.children[name]) register() },
    entries:()=>[native],
    register(slot, component) {
      if(slot.name==='sidebar.workspaces') Tree=component
      if(slot.name==='conversation.session.header.utilities') ChatNavigation=component
      return ()=>{}
    }
  }
  win.__ModuleLoader__ = {load(module) {
    module.factory(name=>name==='react'?React:{createPortal}).apply({slots,uiWorkspace:{openSession:overrides.open}})
  }}
  win.eval(client)
  const props = {
    wide:true, useSessions:()=>({byId:{},projectionsBySession:{}}),
    useWorkspaces:()=>({phase:'ready',items:[],archivedSessionIds:[],pinnedSessionIds:[]}),
    useWorkspaceShortcuts:()=>({}), useStore:()=>({groupExpansion:{},sessionOrderByAccount:{}}),
    useContextMenu:()=>({getTriggerProps:()=>({})}), ...overrides
  }
  const root=createRoot(win.document.querySelector('main'))
  t.after(async()=>{
    await act(()=>root.unmount())
    dom.window.close()
    for(const key of ['window','document','IS_REACT_ACT_ENVIRONMENT']) delete globalThis[key]
  })
  await act(()=>root.render(React.createElement(React.Fragment,null,React.createElement(Tree,props),
    header&&React.createElement(ChatNavigation,header))))
  return win.document
}

test('空工作区可以输入已有目录，失败可重试，成功进入新会话',async t=>{
  const opened=[], paths=[]
  const page=await renderTree(t,{
    async createWorkspace({path}) {
      paths.push(path)
      if(paths.length===1) throw Error('目录不存在')
      return {workspaceId:'trial'}
    },
    startSession:id=>opened.push(id)
  })
  const form=page.querySelector('form')
  assert.ok(form,'空工作区应提供添加目录的表单')
  const input=form.querySelector('input')
  input.value='  /missing  '
  await act(()=>form.requestSubmit())
  assert.match(page.querySelector('[role=alert]').textContent,/目录不存在/)
  assert.deepEqual(opened,[])
  input.value='  /trial  '
  await act(()=>form.requestSubmit())
  assert.deepEqual(paths,['/missing','/trial'])
  assert.deepEqual(opened,['trial'])
})

test('编辑 PR 时合入目标和提交操作始终位于滚动内容外，空结论不能提交',async t=>{
  const page=await renderTree(t,{
    useSessions:()=>({
      byId:{child:{id:'child',title:'试用分支'}},
      projectionsBySession:{child:{values:{turnOutline:[{turn:2}]}}}
    }),
    renderFactorySlot:()=>null
  },{
    respond:({op})=>op==='lineage'?{child:'parent'}:{
      targets:['parent'],rows:[{seq:7,turn:2,role:'助手',text:'周五开始'}]
    },
    draft:{key:'trial',selected:{2:true},items:[{text:'  ',condition:'',refs:[{seq:7,quote:'周五开始'}]}]}
  })
  await act(()=>page.querySelector('button[aria-label="对话 PR"]').click())
  const dialog=page.querySelector('dialog')
  const submit=[...dialog.querySelectorAll('button')].find(b=>b.textContent==='提交 PR')
  assert.ok(submit)
  assert.ok(submit.closest('footer')?.parentElement===dialog,'提交区应固定在对话框底部')
  assert.equal(submit.disabled,true,'草稿中有空结论时应等待用户填写')
  assert.ok(dialog.querySelector('textarea[aria-invalid=true]'))
})

test('从搜索结果打开会话时，从先前的地图视图返回对话',async t=>{
  let activeView='map'
  const page=await renderTree(t,{
    useSessions:()=>({byId:{trial:{id:'trial',title:'试用计划'}},projectionsBySession:{trial:{values:{turnOutline:[]}}}}),
    actions:{setGroupExpanded(){}},renderFactorySlot:()=>null,open(){},
    searchSessions:async()=>({items:[]})
  },{header:{sourceId:()=>'trial',showChat:()=>{activeView='chat'}}})
  await act(()=>page.querySelector('[aria-label="搜索会话"]').click())
  const input=page.querySelector('[aria-label="搜索会话标题或内容"]')
  const win=page.defaultView
  await act(()=>{
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set.call(input,'试用')
    input.dispatchEvent(new win.Event('input',{bubbles:true}))
  })
  const hit=page.querySelector('[aria-label="搜索结果"] button[title="试用计划"]')
  assert.ok(hit,'可按标题找到会话')
  await act(()=>hit.click())
  assert.equal(activeView,'chat')
})

test('侧栏会话树过滤 subagent 与 side 会话',async t=>{
  const page=await renderTree(t,{
    useSessions:()=>({
      byId:{
        main:{id:'main',title:'主对话',updatedAt:3},
        sub:{id:'sub',title:'子代理',origin:'subagent',updatedAt:2},
        side:{id:'side',title:'侧边提问',origin:'side',updatedAt:1}
      },
      projectionsBySession:{main:{values:{turnOutline:[]}}}
    }),
    renderFactorySlot:()=>null
  })
  const labels=[...page.querySelectorAll('[role=treeitem]')].map(el=>el.getAttribute('aria-label'))
  assert.deepEqual(labels,['主对话'])
})
