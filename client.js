window.__ModuleLoader__.load({id:'dsh-session-fork-pr',factory(require){
  const React=require('react'), h=React.createElement
  const {createPortal}=require('react-dom')
  async function api(op,id,params={}) {
    const response=await fetch('/api/conversation-pr/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,id,...params})})
    const data=await response.json()
    if(!response.ok) throw Error(data.error || 'DSH 请求失败')
    if(['fork','merge','mergeReply','mergeWhole'].includes(op))window.dispatchEvent(new Event('conversation-pr:changed'))
    return data
  }
  function ForkMark(){
    return h('svg',{width:'1em',height:'1em',viewBox:'0 0 16 16',fill:'none',stroke:'#58a6ff',strokeWidth:2,strokeLinejoin:'round','aria-label':'已有子分支',style:{flexShrink:0}},h('path',{d:'M3.5 4v2q0 2 4.5 3 4.5-1 4.5-3V4M8 9v3'}),...[[3.5,3],[12.5,3],[8,13]].map(([cx,cy])=>h('circle',{key:cx,cx,cy,r:1.6})))
  }
  function FirstWorkspace({createWorkspace,startSession}){
    const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('')
    async function submit(event){
      event.preventDefault()
      const path=event.currentTarget.elements.path.value.trim()
      if(busy)return
      if(!path){setError('请输入文件夹的完整路径。');return}
      setBusy(true);setError('')
      try{
        const workspace=await createWorkspace({path})
        startSession(workspace.workspaceId,{clearPreviousDraft:false})
      }catch(e){setError(/workspace\/invalid-path|ENOENT/.test(e.message)?'找不到可用的文件夹，请检查路径后重试。':'无法打开工作区：'+e.message)}
      finally{setBusy(false)}
    }
    return h('form',{className:'workspace-start',onSubmit:submit},
      h('label',{},'工作区文件夹',h('input',{className:'box',name:'path',required:true,disabled:busy,placeholder:'输入已有文件夹的完整路径'})),
      error&&h('small',{role:'alert'},error),
      h('button',{type:'submit',disabled:busy},busy?'正在打开…':'添加工作区'))
  }
  function TurnCount({id,projection,sessions}){
    const outline=projection?.values.turnOutline
    const turns=Array.isArray(outline)?(outline.at(-1)?.turn??0):projection?.values.sessionStats?.turns
    React.useEffect(()=>{
      if(turns==null)sessions.refreshProjections(id).catch(()=>{})
    },[id,sessions,turns])
    return h('span',{className:'turn-count',title:turns==null?'DSH 暂无轮次数据':'当前会话轮次（含继承历史）'},turns==null?'—':'第'+turns+'轮')
  }
  function ForkForm({name,depth,busy,onSubmit,onCancel}){
    const [title,setTitle]=React.useState(()=>('分支 · '+name).slice(0,160).replace(/[\uD800-\uDBFF]$/u,''))
    const input=React.useRef(null)
    React.useLayoutEffect(()=>{input.current.focus();input.current.select()},[])
    return h('form',{className:'fork-form','aria-label':'新建子分支',style:{marginLeft:12+Math.min(depth+1,12)*14},
      onSubmit:e=>{e.preventDefault();if(title.trim()&&!busy)onSubmit(title.trim())},
      onKeyDown:e=>{if(e.nativeEvent.isComposing||e.keyCode===229){if(e.key==='Enter')e.preventDefault();return}if(e.key==='Escape'&&!busy){e.preventDefault();onCancel()}}},
      h('input',{ref:input,className:'box','aria-label':'新分支名称',value:title,onChange:e=>setTitle(e.target.value),required:true,maxLength:160,disabled:busy}),
      h('div',{},h('button',{type:'submit',disabled:busy||!title.trim()},'创建分支'),h('button',{type:'button',disabled:busy,onClick:onCancel},'取消')))
  }
  function QuoteText({row,choose}){
    const body=React.useRef(null),[pick,setPick]=React.useState(null)
    React.useEffect(()=>{
      function changed(){
        const selection=window.getSelection()
        if(!selection?.rangeCount||selection.isCollapsed)return setPick(null)
        const range=selection.getRangeAt(0)
        if(!body.current?.contains(range.commonAncestorContainer))return setPick(null)
        const rect=range.getBoundingClientRect()
        setPick({quote:selection.toString(),x:Math.max(8,Math.min(rect.left,window.innerWidth-168)),y:Math.max(6,rect.top-40)})
      }
      const dismiss=()=>setPick(null)
      document.addEventListener('selectionchange',changed)
      window.addEventListener('scroll',dismiss,true)
      return()=>{document.removeEventListener('selectionchange',changed);window.removeEventListener('scroll',dismiss,true)}
    },[])
    return h('div',{className:'pr-quote'},h('small',{},row.role==='助手'?'DSH 回答':'用户提问'),h('p',{ref:body,className:'pr-text',tabIndex:0},row.text),
      pick&&h('button',{type:'button',className:'pr-float',style:{left:pick.x,top:pick.y},onMouseDown:e=>e.preventDefault(),
        onClick:()=>{choose({seq:row.seq,quote:pick.quote});window.getSelection()?.removeAllRanges();setPick(null)}},'＋ 引用所选文字'))
  }
  function rawItems(turns,selected){
    const items=[]
    for(const [turn,rows] of turns){
      const choice=selected[turn]
      if(!choice)continue
      const refs=choice===true?rows.filter(r=>r.role==='助手').map(r=>({seq:r.seq,quote:r.text})):[choice]
      for(const ref of refs){
        for(let i=0;i<ref.quote.length;i+=12000){
          const quote=ref.quote.slice(i,i+12000)
          if(quote.trim())items.push({text:quote,condition:'',refs:[{seq:ref.seq,quote}]})
        }
      }
    }
    return items
  }
  const emptyDraft=()=>({key:crypto.randomUUID(),title:'',target:'',selected:{},items:null})
  function TargetPicker({targets,name,busy,run,onSelect,onSubmit}){
    const [selected,select]=React.useState(null)
    function choose(id){select(id);onSelect()}
    function confirm(){
      if(!targets.includes(selected))return
      return run(async()=>{await onSubmit(selected);select(null)})
    }
    return h(React.Fragment,{},
      ...targets.map((id,i)=>h('button',{type:'button',key:id,className:'pr-entry','aria-pressed':selected===id,disabled:busy,onClick:()=>choose(id)},
        h('strong',{},name(id)),h('small',{},i===0?'直接父会话':i===targets.length-1?'根会话 · 向上 '+(i+1)+' 级':'向上 '+(i+1)+' 级'))),
      targets.includes(selected)&&h('div',{className:'pr-actions'},h('span',{},'合入至「'+name(selected)+'」'),
        h('button',{type:'button',disabled:busy,onClick:()=>choose(null)},'取消'),
        h('div',{className:'pr-submit'},h('button',{type:'button',disabled:busy,onClick:confirm},busy?'提交中…':'确认提交'))))
  }
  function WholeTarget(props){
    const {busy}=props
    return h('section',{className:'pr-pane'},h('h3',{},'选择合入目标'),
      h('p',{className:'pr-meta'},'选择上级会话并确认提交后，DSH 会阅读全部轮次，提取有新增依据的明确结论并合入。'),
      h(TargetPicker,props),
      busy&&h('p',{role:'status'},'DSH 正在整理对话…'))
  }
  function Workspace({id,close,titles,root}){
    const dialog=React.useRef(null),lock=React.useRef(false)
    const [tab,setTab]=React.useState(root?'review':'compose'),[data,setData]=React.useState(null)
    const [err,fail]=React.useState(''),[busy,wait]=React.useState(false),[notice,setNotice]=React.useState('')
    const [review,setReview]=React.useState(null),[query,setQuery]=React.useState(''),[expanded,expand]=React.useState({})
    const [mode,setMode]=React.useState('custom')
    const key='conversation-pr.draft.'+id
    const [draft,setDraft]=React.useState(()=>{try{const d=JSON.parse(localStorage.getItem(key));if(d?.key)return {...emptyDraft(),...d}}catch{}return emptyDraft()})
    React.useEffect(()=>{dialog.current.showModal()},[])
    React.useEffect(()=>{if(root)return;let live=true;api('compose',id).then(d=>live&&setData(d)).catch(e=>live&&fail(e.message));return()=>{live=false}},[id,root])
    function update(change){const next={...draft,...change};setDraft(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{fail('本地草稿空间不足，仍可在当前窗口提交。')}}
    const name=s=>titles[s]?.title||titles[s]?.displayTitle||s
    const turns=React.useMemo(()=>{
      const groups=new Map()
      for(const r of data?.rows||[]){if(!groups.has(r.turn))groups.set(r.turn,[]);groups.get(r.turn).push(r)}
      return [...groups]
    },[data])
    const selected=draft.selected||{},raw=React.useMemo(()=>rawItems(turns,selected),[turns,selected])
    const items=draft.items??raw, target=data?.targets.includes(draft.target)?draft.target:data?.targets[0]
    const canSubmit=!!target&&items.length>0&&items.length<=40&&items.every(item=>item.text.trim()&&item.text.length<=12000&&(item.condition||'').length<=3000)
    const phrase=query.trim().toLowerCase()
    const visible=turns.filter(([turn,rows])=>('第'+turn+'轮').includes(phrase)||rows.some(r=>r.text.toLowerCase().includes(phrase)))
    const eligible=visible.filter(([,rows])=>rows.some(r=>r.role==='助手'))
    const some=eligible.some(([n])=>selected[n]),all=eligible.length>0&&eligible.every(([n])=>selected[n])
    const count=Object.keys(selected).length
    function changeSelection(next){
      if(draft.items?.length&&!window.confirm('更改引用会重新生成原文草稿，替换当前编辑的结论。继续吗？'))return
      update({selected:next,items:null})
    }
    function setTurn(turn,value){const next={...selected};if(value)next[turn]=value;else delete next[turn];changeSelection(next)}
    async function run(fn){if(lock.current)return;lock.current=true;wait(true);fail('');setNotice('');try{await fn()}catch(e){fail(e.message)}finally{lock.current=false;wait(false)}}
    function edit(i,change){update({items:items.map((x,n)=>n===i?{...x,...change}:x)})}
    const button=(label,fn,disabled=false)=>h('button',{type:'button',onClick:fn,disabled:busy||disabled},label)
    const generate=single=>run(async()=>update({items:await api('extract',id,{items:raw,single})}))
    function submit(inspect){return run(async()=>{
      const title=draft.title.trim()||items[0].text.trim().split('\n')[0].slice(0,80)
      const pr=await api('submit',id,{...draft,items,target,title})
      localStorage.removeItem(key);setDraft(emptyDraft())
      if(inspect)setReview({number:pr.number,target:pr.target,fromSource:true})
      else setNotice('已提交 PR #'+pr.number+' 至 '+name(pr.target))
    })}
    function back(){if(review){setReview(null);return}if(tab!==(root?'review':'compose')){setTab(root?'review':'compose');return}close()}
    const compose=!data?h('p',{},'正在读取对话…'):h(React.Fragment,{},
      h('div',{className:'pr-columns'},h('section',{className:'pr-pane'},h('h3',{},'选择对话'),
        h('input',{type:'search','aria-label':'搜索轮次或对话内容',placeholder:'搜索轮次或对话内容',value:query,onChange:e=>setQuery(e.target.value)}),
        h('div',{className:'pr-bar'},h('label',{},h('input',{type:'checkbox',disabled:busy||!eligible.length,checked:all,ref:el=>{if(el)el.indeterminate=some&&!all},
          onChange:()=>{const next={...selected};for(const [n] of eligible){if(all)delete next[n];else next[n]??=true}changeSelection(next)}}),'全选'),h('small',{},'已选 '+count+' 轮')),
        !visible.length&&h('p',{className:'pr-meta'},phrase?'没有匹配的轮次。':'分叉后新增的对话会显示在这里。'),
        ...visible.map(([n,rows])=>h('section',{className:'pr-turn',key:n},h('div',{className:'pr-turn-head'},
          h('input',{type:'checkbox','aria-label':'选择第'+n+'轮',disabled:busy||(!selected[n]&&!rows.some(r=>r.role==='助手')),checked:!!selected[n],onChange:()=>setTurn(n,!selected[n])}),
          h('button',{type:'button','aria-expanded':!!expanded[n],onClick:()=>expand({...expanded,[n]:!expanded[n]})},(expanded[n]?'▾ ':'▸ ')+'第'+n+'轮　'+(rows.find(r=>r.role==='用户')?.text||'DSH 回答').slice(0,55))),
          expanded[n]&&h('div',{className:'pr-turn-content'},h('small',{},'勾选本轮引用 DSH 回答；拖动选中文字，可以只引用这一段。'),
            ...rows.map(row=>h(QuoteText,{key:row.seq,row,choose:ref=>setTurn(n,ref)})),
            selected[n]?.quote&&h('p',{className:'pr-meta'},'已选段：'+selected[n].quote.slice(0,120),button('恢复整轮回答',()=>setTurn(n,true),!rows.some(r=>r.role==='助手'))))))),
      h('section',{className:'pr-pane'},h('div',{className:'pr-generation'},button('生成结论',()=>generate(false),!raw.length),count>1&&button('总结为一条结论',()=>generate(true),!raw.length)),
        h('h3',{},'PR 草稿'),!items.length&&h('p',{className:'pr-meta'},'勾选左侧轮次即可引用回答，也可先让 DSH 生成结论。'),
        items.length>40&&h('p',{role:'alert'},'每次最多提交 40 项结论，请减少所选内容。'),
        ...items.map((item,i)=>h('fieldset',{key:i},h('legend',{},'结论 '+(i+1)),h('textarea',{'aria-label':'结论 '+(i+1),'aria-invalid':!item.text.trim(),maxLength:12000,disabled:busy,value:item.text,onChange:e=>edit(i,{text:e.target.value})}),
          !item.text.trim()&&h('small',{},'请填写结论，或删除本项。'),
          h('input',{'aria-label':'结论 '+(i+1)+' 的适用条件',placeholder:'适用条件',maxLength:3000,disabled:busy,value:item.condition,onChange:e=>edit(i,{condition:e.target.value})}),
          h('details',{},h('summary',{},'核对来源'),...item.refs.map((ref,j)=>{const r=data.rows.find(r=>r.seq===ref.seq);return h('blockquote',{key:j},'第'+(r?.turn??ref.turn)+'轮 · '+(r?.role==='助手'?'DSH 回答':'用户提问')+'　'+ref.quote)})),
          button('删除本项',()=>update({items:items.filter((_,j)=>j!==i)})))),
        h('label',{className:'pr-field'},'PR 标题',h('input',{disabled:busy,maxLength:160,placeholder:'可选，默认使用第一条结论',value:draft.title,onChange:e=>update({title:e.target.value})})))))
    const footer=!review&&tab==='compose'&&mode==='custom'&&data&&h('footer',{className:'pr-actions'},
      h('label',{},'合入目标 ',h('select',{'aria-label':'合入目标',disabled:busy,value:target||'',onChange:e=>update({target:e.target.value})},...data.targets.map(t=>h('option',{key:t,value:t},name(t))))),
      button('提交 PR',()=>submit(false),!canSubmit),h('div',{className:'pr-submit'},button('审阅并合入',()=>submit(true),!canSubmit)))
    const tabs=root?[['review','合入请求'],['history','审阅历史']]:[['compose','对话 PR'],['review','合入请求']]
    return h('dialog',{ref:dialog,className:'dsh-conv-pr','aria-labelledby':'conv-pr-heading',onCancel:e=>{if(busy)e.preventDefault();else close()}},
      h('style',{},prStyles),h('header',{className:'pr-header'},h('button',{className:'pr-icon','aria-label':'返回',disabled:busy,onClick:back},'←'),
        h('div',{},h('h2',{id:'conv-pr-heading'},root?'合入请求':'对话 PR'),h('small',{},name(id)+(review?.fromSource?' → '+name(review.target):''))),
        h('button',{className:'pr-icon','aria-label':'关闭',disabled:busy,onClick:close},'×')),
      h('nav',{'aria-label':'对话 PR 导航'},...tabs.map(([k,label])=>h('button',{key:k,disabled:busy,'aria-pressed':k===tab,onClick:()=>{setTab(k);setReview(null)}},label))),
      h('div',{className:'pr-body'},err&&h('p',{role:'alert'},err),notice&&h('p',{role:'status'},notice),
        review||tab!=='compose'?h(Review,{key:(review?.target||id)+'/'+(review?.number??tab),id:review?.target||id,name,number:review?.number,
          historyOnly:tab==='history',pendingOnly:root&&tab==='review',preselect:review?.fromSource,selectPR:n=>setReview({target:id,number:n})}):
        h(React.Fragment,{},h('div',{className:'pr-modes',role:'group','aria-label':'PR 方式'},
          ...[['custom','自定义 PR'],['whole','整段交给 DSH']].map(([k,label])=>h('button',{key:k,disabled:busy,'aria-pressed':mode===k,onClick:()=>{setMode(k);setNotice('');fail('')}},label))),
          mode==='custom'?compose:h(WholeTarget,{targets:data?.targets||[],name,busy,run,
            onSelect:()=>{setNotice('');fail('')},onSubmit:async parent=>{
              const result=await api('mergeWhole',id,{target:parent})
              setNotice(result.count?(result.repeated?'此前已合入':'已合入')+'「'+name(parent)+'」 · PR #'+result.number+' · '+result.count+' 条结论':'没有可合入的新结论。')
            }}))),footer)
  }
  function Review({id,name,number,selectPR,preselect,historyOnly,pendingOnly}){
    const [list,setList]=React.useState([]),[current,setCurrent]=React.useState(null),[checked,check]=React.useState({}),[choice,setChoice]=React.useState({}),[ai,setAI]=React.useState([]),[error,fail]=React.useState(''),[busy,wait]=React.useState(false),[editing,setEditing]=React.useState(null)
    const [replacing,setReplacing]=React.useState({})
    async function load(number){setList(await api('inbox',id));if(number)setCurrent(await api('review',id,{number}));check({});setChoice({});setReplacing({});setAI([]);setEditing(null)}
    React.useEffect(()=>{
      let live=true
      setCurrent(null);check({});setChoice({});setReplacing({});setAI([]);setEditing(null);fail('')
      const request=number==null?api('inbox',id):api('review',id,{number})
      request.then(value=>{
        if(!live)return
        if(number==null)setList(value)
        else {setCurrent(value);if(preselect)check(Object.fromEntries(value.pr.items.filter(i=>i.status==='open').map(i=>[i.id,true])))}
      }).catch(e=>{if(live)fail(e.message)})
      return()=>{live=false}
    },[id,number])
    async function run(fn){wait(true);fail('');try{await fn()}catch(e){fail(e.message)}finally{wait(false)}}
    const b=(label,fn,disabled=false)=>h('button',{type:'button',onClick:()=>run(fn),disabled:busy||disabled},label)
    const act=(op,data)=>api(op,id,{number:current.pr.number,stamp:current.stamp,...data})
    async function mutate(op,data){await act(op,data);await load(current.pr.number)}
    const status={open:'待审',accepted:'已采纳',rejected:'已拒绝',linked:'已关联'}
    const pending=current?.pr.items.some(i=>i.status==='open')
    return h('section',{className:'pr-pane pr-review'},error&&h('p',{role:'alert'},error),
      h('div',{className:'pr-bar'},h('h3',{},number==null?'合入请求':'PR #'+number),b('刷新审阅',()=>load(number))),
      number==null&&!list.some(p=>historyOnly?p.pending===0:pendingOnly?p.pending>0:true)&&h('p',{className:'pr-meta'},historyOnly?'暂无已处理的合入请求。':'暂无待审的合入请求。'),
      number==null&&[true,false].map(active=>{
        if((active&&historyOnly)||(!active&&pendingOnly))return null
        const group=list.filter(p=>(p.pending>0)===active).slice().reverse()
        return group.length>0&&h('section',{key:String(active)},h('h4',{},active?'待审阅':'审阅历史'),...group.map(p=>h('button',{className:'pr-entry',key:p.number,onClick:()=>selectPR(p.number)},h('small',{},'#'+p.number),h('strong',{},p.title),h('small',{},active?p.pending+' 项待审':'已处理'),' ›')))
      }),
      current&&current.pr.number===number&&h('article',{},h('h3',{},current.pr.title),h('p',{className:'pr-meta'},name(current.pr.source)+' → '+name(id)),
        pending&&b('用 DSH 模型对照最新决定',async()=>setAI(await act('analyze',{}))),
        ...current.pr.items.map(item=>{
          const open=item.status==='open',result=current.checks[item.id],advice=ai.find(a=>a.id===item.id)
          const keys=[...new Set([...result.evidence,...(advice?.evidence||[])])]
          const note={compatible:'未找到相似记录 · 待确认',duplicate:'发现相同内容',check:'可能冲突或前提相关'}
          const record=key=>current.records.find(r=>r.key===key)
          const options=current.records.filter(r=>r.number||keys.includes(r.key))
          return h('fieldset',{key:item.id,'data-state':item.status},h('legend',{},open?note[result.kind]:status[item.status]),
            open?h('label',{className:'pr-text'},h('input',{type:'checkbox',checked:!!checked[item.id],onChange:e=>check({...checked,[item.id]:e.target.checked})}),item.text):h('p',{className:'pr-text'},item.text),
            item.condition&&h('p',{},'适用条件：'+item.condition),item.replacedBy&&h('p',{},'已被后续决定替换'),
            item.link&&h('p',{},'已关联：'+(record(item.link)?.text||item.link)),item.replaces&&h('p',{},'替换决定编号：'+item.replaces),
            item.history?.length>0&&h('details',{},h('summary',{},'修订历史'),...item.history.map((v,n)=>h('p',{key:n},v.text+(v.condition?' · '+v.condition:'')))),
            h('details',{},h('summary',{},'查看来源 · '+name(current.pr.source)),...item.refs.map((r,n)=>h('blockquote',{key:n},'第 '+r.turn+' 轮 · '+r.role+' #'+r.seq+'　'+r.quote))),
            open&&keys.map(k=>h('blockquote',{key:k},(record(k)?.number?'父会话已采纳 · PR #'+record(k).number:'父会话原文')+'　'+record(k)?.text)),
            advice&&h('p',{},'模型建议：'+advice.reason),
            open&&h('div',{},options.length>0&&h('label',{},'对照依据 ',h('select',{value:choice[item.id]||'',onChange:e=>{setChoice({...choice,[item.id]:e.target.value});setReplacing({...replacing,[item.id]:false})}},h('option',{value:''},'选择依据'),...options.map(r=>h('option',{key:r.key,value:r.key},r.text.slice(0,75))))),
            record(choice[item.id])?.number&&h('label',{},h('input',{type:'checkbox',checked:!!replacing[item.id],onChange:e=>setReplacing({...replacing,[item.id]:e.target.checked})}),'合入时替换这条决定'),
            b('关联已有',()=>mutate('link',{item:item.id,link:choice[item.id]}),!choice[item.id]),
            b('修订',async()=>setEditing({...item})),b('拒绝',()=>mutate('reject',{item:item.id}))),
            editing?.id===item.id&&h('div',{},h('textarea',{value:editing.text,onChange:e=>setEditing({...editing,text:e.target.value})}),h('input',{value:editing.condition,onChange:e=>setEditing({...editing,condition:e.target.value})}),b('保存修订',()=>mutate('edit',{item:item.id,text:editing.text,condition:editing.condition}))))
        }),
        pending&&h('div',{className:'pr-submit'},b('合入所选结论',()=>mutate('merge',{selected:Object.keys(checked).filter(k=>checked[k]).map(item=>({item,replace:replacing[item]?choice[item]:null}))}),!Object.values(checked).some(Boolean))),
        current.receipts?.map(d=>h('p',{key:d.id,className:'pr-meta'},'合入记录 · '+d.status+' · '+d.count+' 条'))))
  }
  function QuickMerge({sessionId,messageId,lookup,getTitles}){
    const [info,setInfo]=React.useState(null),[open,show]=React.useState(false),[busy,wait]=React.useState(false)
    const [preview,setPreview]=React.useState(null),[attempt,retry]=React.useState(0)
    const [notice,setNotice]=React.useState(''),[error,fail]=React.useState(''),dialog=React.useRef(null),lock=React.useRef(false)
    React.useEffect(()=>{
      let live=true
      lookup(sessionId).then(d=>{if(live)setInfo(d)}).catch(()=>{})
      return()=>{live=false}
    },[sessionId,messageId,lookup])
    React.useEffect(()=>{if(open)dialog.current?.showModal()},[open])
    React.useEffect(()=>{
      if(!open)return
      let live=true
      api('replyPreview',sessionId,{messageId}).then(data=>{if(live)setPreview(data)}).catch(e=>{if(live)fail(e.message)})
      return()=>{live=false}
    },[open,sessionId,messageId,attempt])
    const titles=getTitles(),name=id=>titles[id]?.title||titles[id]?.displayTitle||id
    async function run(task){
      if(lock.current)return
      lock.current=true;wait(true);fail('');setNotice('')
      try{await task()}catch(e){fail(e.message)}finally{lock.current=false;wait(false)}
    }
    async function merge(target){
      const result=await api('mergeReply',sessionId,{messageId,target})
      setNotice('已合入「'+name(target)+'」 · PR #'+result.number);show(false)
    }
    if(!info?.messages.includes(messageId))return null
    return h(React.Fragment,{},h('button',{type:'button','aria-label':'合入上级会话',title:'将这条回答总结后合入上级会话',onClick:()=>{fail('');setPreview(null);show(true)},
      style:{display:'inline-flex',alignItems:'center',justifyContent:'center',border:0,borderRadius:5,background:'transparent',color:'inherit',cursor:'pointer',padding:4}},
      h('svg',{width:16,height:16,viewBox:'0 0 18 18',fill:'none',stroke:'currentColor',strokeWidth:1.55,'aria-hidden':true},
        h('circle',{cx:5,cy:3,r:1.7}),h('circle',{cx:5,cy:15,r:1.7}),h('circle',{cx:14,cy:14,r:1.7}),
        h('path',{d:'M5 5v8m9-1c0-4-9-3-9-7'}))),
      notice&&h('small',{role:'status'},notice),
      open&&createPortal(h('dialog',{ref:dialog,className:'dsh-conv-pr pr-quick','aria-label':'选择合入目标',onCancel:e=>{if(busy)e.preventDefault();else show(false)}},
        h('style',{},prStyles),h('header',{className:'pr-header'},h('div',{},h('h2',{},'选择合入目标'),h('p',{className:'pr-meta'},'确认提交后，DSH 会从这条回答提炼一条结论，合入所选会话。')),h('button',{className:'pr-icon','aria-label':'关闭',disabled:busy,onClick:()=>show(false)},'×')),
        h('div',{className:'pr-body'},preview?h(React.Fragment,{},
          h('details',{className:'pr-source'},h('summary',{},'来源 · '+name(sessionId)+' · 第'+preview.turn+'轮'),
            h('div',{className:'pr-turn-content'},h('strong',{},'用户提问'),
              ...(preview.questions.length?preview.questions:['本轮未记录文字提问']).map((q,i)=>h('p',{className:'pr-text',key:i},q)),
              h('strong',{},'DSH 回答'),h('p',{className:'pr-text'},preview.answer))),
          h(TargetPicker,{targets:info.targets,name,busy,run,onSelect:()=>fail(''),onSubmit:merge})):
          error?h('button',{type:'button',onClick:()=>{fail('');retry(attempt+1)}},'重新加载原文'):h('p',{role:'status'},'正在读取本轮对话…'),
          busy&&h('p',{role:'status'},'DSH 正在生成结论并合入…'),error&&h('p',{role:'alert'},error))),document.body))
  }
  const cardWidth=204,cardHeight=68,columnStep=284,rowStep=112
  function placeMap({nodes,merges}){
    const rows=nodes.map(node=>({...node,children:[],depth:0}))
    const byId=new Map(rows.map(node=>[node.id,node]))
    for(const node of rows){
      if(!node.parent)continue
      const parent=byId.get(node.parent)
      parent.children.push(node)
      node.depth=parent.depth+1
    }
    const top=40+merges.length*34
    let leaves=0,maxDepth=0
    // Assign leaves in tree order so siblings stay together at every depth.
    const stack=[rows[0]]
    while(stack.length){
      const node=stack.pop()
      if(!node.children.length)node.y=top+rowStep*leaves++
      else for(let i=node.children.length-1;i>=0;i--)stack.push(node.children[i])
    }
    for(let i=rows.length-1;i>=0;i--){
      const node=rows[i]
      if(node.children.length)node.y=(node.children[0].y+node.children.at(-1).y)/2
      node.x=40+node.depth*columnStep
      maxDepth=Math.max(maxDepth,node.depth)
    }
    return {rows,byId,width:80+maxDepth*columnStep+cardWidth,height:top+leaves*rowStep+16}
  }
  function MergeDetail({edge,name,close}){
    const modal=React.useRef(null),[detail,setDetail]=React.useState(null),[error,fail]=React.useState('')
    React.useEffect(()=>{modal.current.showModal()},[])
    React.useEffect(()=>{
      let live=true
      api('acceptedDetail',edge.target,{number:edge.number}).then(data=>{if(live)setDetail(data)}).catch(e=>{if(live)fail(e.message)})
      return()=>{live=false}
    },[edge])
    return createPortal(h('dialog',{className:'dsh-conv-pr pr-map-detail',ref:modal,'aria-label':'PR #'+edge.number+' 合入详情',onCancel:close},
      h('style',{},prStyles),h('header',{className:'pr-header'},h('div',{},h('h2',{},'PR #'+edge.number+' · 已合入'),
        h('p',{className:'pr-meta'},name(edge.source)+' → '+name(edge.target))),h('button',{className:'pr-icon','aria-label':'关闭',onClick:close},'×')),
      h('div',{className:'pr-body'},error?h('p',{role:'alert'},error):!detail?h('p',{role:'status'},'正在读取合入记录…'):
        h(React.Fragment,{},h('h3',{},detail.title),...detail.items.map(item=>h('section',{className:'pr-pane',key:item.id},
          h('strong',{},item.replacedBy?'已采纳 · 后续已替换':'已采纳的结论'),h('p',{className:'pr-text'},item.text),
          item.condition&&h('p',{},'适用条件：'+item.condition),h('details',{},h('summary',{},'原文出处（'+item.refs.length+'）'),
            ...item.refs.map((ref,i)=>h('blockquote',{key:i},h('small',{},name(edge.source)+' · 第'+ref.turn+'轮 · '+(ref.role==='助手'?'DSH 回答':'用户提问')),h('p',{className:'pr-text'},ref.quote))))))))),document.body)
  }
  const mapStyles=`
    .conv-map{color:var(--dsw-alias-label-primary,CanvasText);--map-line:var(--dsw-alias-border-l2,#84848e66);--map-bg:var(--dsw-alias-bg-base,Canvas);--map-card:var(--dsw-alias-bg-layer-1,Canvas);--map-blue:#529cf3;--map-purple:#bc82e7;background:var(--map-bg);border:1px solid var(--map-line);border-radius:10px;margin:8px 0;font:inherit;min-width:0}
    .conv-map-scroll{display:flex;height:clamp(260px,53vh,660px);overflow:auto;overscroll-behavior:contain;background-image:radial-gradient(var(--map-line) .7px,transparent .8px);background-size:21px 21px}
    .conv-map-stage{position:relative;transform-origin:top left}.conv-map-extent{flex:none;overflow:hidden;margin:auto;position:relative}.conv-map-stage svg{position:absolute;inset:0}
    .conv-map-node{position:absolute;display:flex;flex-direction:column;justify-content:center;gap:4px;text-align:left;padding:8px 14px;border-radius:9px;color:inherit;background:var(--map-card);border:1px solid var(--map-line);cursor:pointer;box-sizing:border-box;font:inherit}
    .conv-map-node strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.conv-map-node small{opacity:.8;display:flex;gap:10px;align-items:center}.conv-map-node[aria-current=true]{border:2px solid var(--map-blue)}.conv-map-node b{color:var(--map-blue)}
    .conv-map .merge-path{stroke:var(--map-purple);stroke-dasharray:7 5;stroke-width:2;fill:none;pointer-events:none}.conv-map .hit-path{fill:none;stroke:transparent;stroke-width:16;pointer-events:stroke;cursor:pointer}.conv-map .pr-edge{cursor:pointer}.conv-map .pr-edge:focus .merge-path,.conv-map .pr-edge:hover .merge-path{stroke-width:4}
    .conv-map footer{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:8px 12px;border-top:1px solid var(--map-line);font-size:12px}
    .conv-map footer span:last-of-type{margin-right:auto}.conv-map footer button{font:inherit;color:inherit;background:transparent;border:1px solid var(--map-line);border-radius:5px;cursor:pointer;padding:3px 8px}
    .dsh-conv-pr.pr-map-detail{width:min(620px,94vw)}.dsh-conv-pr.pr-map-detail .pr-header{grid-template-columns:1fr auto}.pr-map-detail .pr-pane+.pr-pane{margin-top:10px}
  `
  function BranchMap({sourceId,sessions,goToChat}){
    const id=sourceId(),list=React.useSyncExternalStore(sessions.list.subscribe,sessions.list.getSnapshot)
    const [data,setData]=React.useState(null),[error,fail]=React.useState(''),[edge,inspect]=React.useState(null),[zoom,scale]=React.useState(1)
    const [revision,refresh]=React.useReducer(n=>n+1,0)
    const viewport=React.useRef(null),centered=React.useRef(null)
    const nodeIds=Object.keys(list.byId).sort().join('|')
    React.useEffect(()=>{
      const changed=()=>refresh()
      window.addEventListener('focus',changed)
      window.addEventListener('conversation-pr:changed',changed)
      return()=>{window.removeEventListener('focus',changed);window.removeEventListener('conversation-pr:changed',changed)}
    },[])
    React.useEffect(()=>{
      let live=true
      api('branchMap',id).then(d=>{if(live){setData(d);fail('')}}).catch(e=>{if(live)fail(e.message)})
      return()=>{live=false}
    },[id,nodeIds,revision])
    const layout=React.useMemo(()=>data&&placeMap(data),[data])
    React.useLayoutEffect(()=>{
      const canvas=viewport.current,node=layout?.byId.get(id)
      if(!canvas||!node||centered.current===id)return
      centered.current=id
      if(node.x+cardWidth>canvas.clientWidth)canvas.scrollLeft=node.x-(canvas.clientWidth-cardWidth)/2
      if(node.y+cardHeight>canvas.clientHeight)canvas.scrollTop=node.y-(canvas.clientHeight-cardHeight)/2
    },[layout,id])
    const name=n=>list.byId[n]?.title||list.byId[n]?.displayTitle||n
    if(error)return h('div',{role:'alert'},error,' ',h('button',{onClick:refresh},'重试'))
    if(!layout)return h('p',{role:'status'},'正在读取分支地图…')
    const {rows,byId,width,height}=layout
    const path=new Set()
    for(let node=byId.get(id);node;node=byId.get(node.parent))path.add(node.id)
    const arrows=data.merges.map((pr,index)=>{
      const a=byId.get(pr.source),b=byId.get(pr.target),lane=20+index*34
      // Enter side gutters before climbing, so long return lines never cut through a card.
      const sx=a.x+12,tx=b.x+cardWidth-12
      const d='M'+sx+' '+a.y+' v-10 H'+(a.x-14)+' V'+lane+' H'+(b.x+cardWidth+14)+' V'+(b.y-10)+' H'+tx+' V'+(b.y-1)
      const labelX=(sx+tx)/2
      return h('g',{key:pr.number,className:'pr-edge',onClick:()=>inspect(pr)},
        h('path',{d,className:'hit-path'}),h('path',{d,className:'merge-path',markerEnd:'url(#conv-map-arrow)'}),
        h('g',{role:'button',tabIndex:0,'aria-label':'查看 PR #'+pr.number+' 合入详情',
          onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(pr)}}},
          h('rect',{x:labelX-57,y:lane-12,width:114,height:24,rx:6,fill:'var(--map-bg)'}),
          h('text',{x:labelX,y:lane+4,textAnchor:'middle',fill:'var(--map-purple)',fontSize:12},'PR #'+pr.number+' · 已合入')))
    })
    return h('section',{className:'conv-map','aria-label':'分支地图'},h('style',{},mapStyles),
      h('div',{className:'conv-map-scroll',ref:viewport},h('div',{className:'conv-map-extent',style:{width:width*zoom,height:height*zoom}},
        h('div',{className:'conv-map-stage',style:{width,height,transform:'scale('+zoom+')'}},
          h('svg',{width,height},h('defs',{},h('marker',{id:'conv-map-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'},h('path',{d:'M0 0 10 5 0 10z',fill:'var(--map-purple)'}))),
            ...rows.filter(n=>n.parent).map(n=>{
              const p=byId.get(n.parent),x=p.x+cardWidth,y=p.y+cardHeight/2,end=n.y+cardHeight/2,mid=(x+n.x)/2
              return h('path',{key:n.id,d:'M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+end+' '+n.x+' '+end,fill:'none',stroke:path.has(n.id)?'var(--map-blue)':'var(--map-line)',strokeWidth:2.5})
            }),...arrows),
          ...rows.map(n=>h('button',{key:n.id,type:'button',className:'conv-map-node',style:{left:n.x,top:n.y,width:cardWidth,height:cardHeight},title:name(n.id),
            'aria-label':'打开对话 '+name(n.id),'aria-current':n.id===id,onClick:()=>goToChat(n.id)},h('strong',{},name(n.id)),h('small',{},
              n.parent?h(TurnCount,{id:n.id,projection:list.projectionsBySession[n.id],sessions}):'主会话',n.id===id&&h('b',{},'● 当前会话'))))))),
      h('footer',{},h('span',{style:{color:'var(--map-blue)'}},'▢ 当前会话'),h('span',{},'━ 分支'),h('span',{style:{color:'var(--map-purple)'}},'┄▶ PR 合入'),
        h('button',{'aria-label':'缩小',disabled:zoom<=0.4,onClick:()=>scale(v=>Math.max(.4,Math.round((v-.2)*10)/10))},'−'),Math.round(zoom*100)+'%',
        h('button',{'aria-label':'放大',disabled:zoom>=1.8,onClick:()=>scale(v=>Math.min(1.8,Math.round((v+.2)*10)/10))},'+')),
      edge&&h(MergeDetail,{edge,name,close:()=>inspect(null)}))
  }
  function readFolds(){
    try{return new Set(JSON.parse(localStorage.getItem('conversation-pr.expanded.v2')||'[]'))}catch{return new Set()}
  }
  function glyph(kind){
    const paths={
      folder:'M2 5h5l1.5 2H18v9.5H2z',
      search:'M13 13l4.2 4.2M14.5 8.5a6 6 0 1 0-12 0 6 6 0 1 0 12 0',
      filter:'M2 6h7m4 0h5M2 14h3m4 0h9M13 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M9 14a2 2 0 1 0-4 0 2 2 0 1 0 4 0'
    }
    return h('svg',{width:'1em',height:'1em',viewBox:'0 0 20 20',fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true},h('path',{d:paths[kind]}))
  }
  function layoutRows(ids,edges,expanded){
    const members=new Set(ids), children=new Map(), roots=[]
    for(const id of ids){
      const parent=edges[id]
      if(!members.has(parent)){roots.push(id);continue}
      if(!children.has(parent))children.set(parent,[])
      children.get(parent).push(id)
    }
    const rows=[],visited=new Set()
    function walk(root){
      const stack=[{id:root,depth:0,visible:true}]
      while(stack.length){
        const {id,depth,visible}=stack.pop()
        if(visited.has(id))continue
        visited.add(id)
        const kids=children.get(id)||[]
        if(visible)rows.push({id,depth,parent:kids.length>0})
        for(let i=kids.length-1;i>=0;i--)stack.push({id:kids[i],depth:depth+1,visible:visible&&expanded.has(id)})
      }
    }
    roots.forEach(walk)
    for(const id of ids)if(!visited.has(id))walk(id)
    return rows
  }
  const prStyles=`
    .dsh-conv-pr .pr-entry[aria-pressed=true]{border-color:var(--pr-accent);background:var(--dsw-alias-interactive-bg-hover,#8882)}
    .dsh-conv-pr .pr-modes{display:flex;gap:4px;margin-bottom:12px}.dsh-conv-pr .pr-modes button[aria-pressed=true]{border-color:var(--pr-accent);color:var(--pr-accent)}
    .dsh-conv-pr.pr-quick{width:min(460px,94vw)}.dsh-conv-pr.pr-quick .pr-header{grid-template-columns:1fr auto}
    .dsh-conv-pr .pr-source{border:1px solid var(--pr-line);border-radius:8px;margin-bottom:12px}.dsh-conv-pr .pr-source summary{padding:9px 12px;cursor:pointer}.dsh-conv-pr .pr-source .pr-turn-content{max-height:32vh;overflow:auto}
    .dsh-conv-pr .pr-turn{border:1px solid var(--pr-line);border-radius:8px;margin:8px 0;overflow:hidden}
    .dsh-conv-pr .pr-turn-head{display:flex;align-items:center;padding:5px 9px}
    .dsh-conv-pr .pr-turn-head button{flex:1;text-align:left;background:none;border:none;min-width:0}
    .dsh-conv-pr .pr-turn-content{border-top:1px solid var(--pr-line);padding:10px}.dsh-conv-pr .pr-turn-content small{color:var(--pr-muted)}
    .dsh-conv-pr .pr-quote{margin-top:12px}.dsh-conv-pr .pr-quote .pr-text{user-select:text}
    .dsh-conv-pr button.pr-float{position:fixed;z-index:2;background:var(--pr-card);border:1px solid var(--pr-accent);box-shadow:0 3px 12px #0003}
    .dsh-conv-pr .pr-actions,.dsh-conv-pr .pr-generation{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 0;border-top:1px solid var(--pr-line)}
    .dsh-conv-pr .pr-generation{border-top:0;border-bottom:1px solid var(--pr-line);padding-top:0;margin-bottom:14px}
    .dsh-conv-pr .pr-actions label{flex:1;min-width:130px}.dsh-conv-pr .pr-actions .pr-submit{margin:0}.dsh-conv-pr input[type=search]{margin:10px 0}
    .dsh-conv-pr{--pr-bg:var(--dsw-alias-bg-base,Canvas);--pr-card:var(--dsw-alias-bg-layer-1,Canvas);--pr-line:var(--dsw-alias-border-l2,#8885);--pr-muted:var(--dsw-alias-label-secondary,GrayText);--pr-accent:var(--dsw-alias-link,LinkText);box-sizing:border-box;width:min(960px,94vw);max-width:94vw;max-height:88vh;margin:auto;padding:0;overflow:hidden;color:var(--dsw-alias-label-primary,CanvasText);background:var(--pr-bg);border:1px solid var(--pr-line);border-radius:14px;box-shadow:0 18px 64px #0004;font:inherit;font-size:14px;line-height:1.55;overflow-wrap:anywhere}
    .dsh-conv-pr[open]{display:flex;flex-direction:column}
    .dsh-conv-pr::backdrop{background:#10131980}
    .dsh-conv-pr *{box-sizing:border-box}
    .dsh-conv-pr :is(button,input,select,textarea){font:inherit;color:inherit}
    .dsh-conv-pr button{cursor:pointer;border:1px solid var(--pr-line);background:var(--pr-card);border-radius:7px;padding:5px 10px;margin:2px}
    .dsh-conv-pr button:hover:enabled{background:var(--dsw-alias-interactive-bg-hover,#8882)}
    .dsh-conv-pr button:disabled{opacity:.48;cursor:default}
    .dsh-conv-pr :focus-visible{outline:2px solid var(--pr-accent);outline-offset:2px}
    .dsh-conv-pr .pr-header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;padding:15px 20px 8px}
    .dsh-conv-pr .pr-header p{margin:2px 0 0}.dsh-conv-pr .pr-icon{font-size:22px;line-height:1;width:34px;height:34px;padding:0;border:0;background:transparent}
    .dsh-conv-pr h2,.dsh-conv-pr h3,.dsh-conv-pr h4{margin:0;line-height:1.4}.dsh-conv-pr h2{font-size:19px}.dsh-conv-pr h3{font-size:16px}.dsh-conv-pr h4{font-size:13px;margin:16px 0 6px;color:var(--pr-muted)}
    .dsh-conv-pr nav{display:flex;gap:16px;padding:0 22px;border-bottom:1px solid var(--pr-line)}
    .dsh-conv-pr nav button{background:none;border:0;border-bottom:2px solid transparent;border-radius:0;margin:0;padding:9px 1px;color:var(--pr-muted)}
    .dsh-conv-pr nav button[aria-pressed=true]{color:var(--pr-accent);border-bottom-color:currentColor}
    .dsh-conv-pr .pr-body{overflow:auto;min-height:0;padding:18px 20px 22px;overscroll-behavior:contain}
    .dsh-conv-pr>footer.pr-actions{flex:none;margin:0;padding:8px 20px;background:var(--pr-bg)}
    .dsh-conv-pr>footer.pr-actions label{display:flex;align-items:center;gap:8px;white-space:nowrap}
    .dsh-conv-pr textarea[aria-invalid=true]{border-color:var(--dsw-alias-state-error-primary,#ad4949)}
    .dsh-conv-pr .pr-columns{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:16px;align-items:start}
    .dsh-conv-pr .pr-pane{min-width:0;padding:16px;border:1px solid var(--pr-line);border-radius:10px;background:var(--pr-card)}
    .dsh-conv-pr .pr-meta,.dsh-conv-pr small{font-size:13px;color:var(--pr-muted)}.dsh-conv-pr p{margin:8px 0}
    .dsh-conv-pr .pr-field{display:grid;gap:4px;margin:12px 0;font-weight:550}
    .dsh-conv-pr :is(input:not([type=checkbox]),textarea,select){width:100%;min-width:0;background:var(--pr-bg);border:1px solid var(--pr-line);border-radius:7px;padding:7px 9px;font-weight:normal}
    .dsh-conv-pr textarea{resize:vertical;min-height:5em;margin-bottom:6px}.dsh-conv-pr input[type=checkbox]{vertical-align:middle;margin-right:8px}
    .dsh-conv-pr .pr-message,.dsh-conv-pr fieldset{min-width:0;margin:12px 0;padding:10px 12px;border:1px solid var(--pr-line);border-radius:8px}
    .dsh-conv-pr summary{cursor:pointer;font-size:13px;color:var(--pr-muted)}.dsh-conv-pr .pr-text,.dsh-conv-pr blockquote{white-space:pre-wrap;line-height:1.7}
    .dsh-conv-pr fieldset legend{font-weight:600;padding:0 5px;font-size:13px}.dsh-conv-pr [data-state=accepted] legend{color:var(--dsw-alias-state-success-primary,var(--pr-accent))}
    .dsh-conv-pr blockquote{margin:8px 0;padding:5px 12px;border-left:2px solid var(--pr-line);color:var(--pr-muted)}
    .dsh-conv-pr .pr-picks{display:flex;flex-wrap:wrap}.dsh-conv-pr .pr-picks button{max-width:100%;overflow-wrap:anywhere}
    .dsh-conv-pr .pr-bar,.dsh-conv-pr .pr-entry{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .dsh-conv-pr .pr-entry{width:100%;margin:4px 0;text-align:left;padding:10px 12px}.dsh-conv-pr .pr-entry strong{flex:1}.dsh-conv-pr .pr-entry small{flex:none}
    .dsh-conv-pr .pr-submit{margin-top:14px}.dsh-conv-pr .pr-submit button{background:var(--dsw-alias-brand-primary,#365b98);color:var(--dsw-alias-label-primary-foreground,white);border:0}
    .dsh-conv-pr [role=status],.dsh-conv-pr [role=alert]{padding:8px 12px;border-left:3px solid var(--pr-accent)}.dsh-conv-pr [role=alert]{border-color:var(--dsw-alias-state-error-primary,#ad4949)}
    @media(min-width:801px){.dsh-conv-pr .pr-columns>.pr-pane{max-height:calc(88vh - 180px);overflow:auto}}
    @media(max-width:800px){.dsh-conv-pr .pr-columns{grid-template-columns:1fr}.dsh-conv-pr .pr-body{padding:12px}.dsh-conv-pr .pr-pane{padding:12px}}
    @media(max-width:520px){.dsh-conv-pr>footer.pr-actions{padding:8px 12px;gap:4px;justify-content:flex-end}.dsh-conv-pr>footer.pr-actions label{flex-basis:100%}}
  `
  const styles=`
    .conv-tree{padding:4px 0;color:inherit;font:inherit;min-width:0;container-type:inline-size}
    .conv-tree button,.conv-return{font:inherit;color:inherit;background:transparent;border:0;cursor:pointer}
    .conv-tree .toolbar,.conv-tree .group,.conv-tree .row{display:flex;align-items:center;min-width:0;gap:4px}
    .conv-tree .toolbar{padding:4px 8px;color:inherit;opacity:.82}
    .conv-tree .toolbar strong{font-weight:500;flex:1}
    .conv-tree .tool{padding:3px 6px;font-size:12px}
    .conv-tree .group{width:100%;text-align:left;padding:7px 8px;font-weight:550}
    .conv-tree .row{--indent:calc(var(--depth)*min(14px,3cqi));position:relative;min-height:30px;border-radius:7px;padding-left:calc(8px + var(--indent));padding-right:6px}
    .conv-tree .row:hover,.conv-tree .row:focus-within,.conv-tree .group:hover{background:color-mix(in srgb,currentColor 7%,transparent)}
    .conv-tree .row[aria-selected=true]{background:color-mix(in srgb,currentColor 12%,transparent)}
    .conv-tree .toggle,.conv-tree .spacer{width:19px;flex:0 0 19px;text-align:center;padding:0}
    .conv-tree .title{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;padding:4px 0}
    .conv-tree .tools{display:flex;align-items:center;flex:none;gap:2px;color:var(--dsw-alias-label-secondary,inherit)}
    .conv-tree .tools button:hover,.conv-tree .tools button:focus-visible{background:var(--dsw-alias-interactive-bg-hover,#80808022);color:var(--dsw-alias-label-primary,inherit)}
    .conv-tree .branch-line{position:absolute;left:calc(3px + var(--indent));width:8px;height:15px;top:0;border-left:1px solid GrayText;border-bottom:1px solid GrayText;opacity:.45;pointer-events:none}
    .conv-tree .tools button{flex:none;white-space:nowrap;min-width:22px;min-height:24px;padding:1px 3px;border-radius:4px;font-size:12px}
    .conv-tree .box{width:100%;box-sizing:border-box;color:inherit;background:transparent;border:1px solid GrayText;border-radius:5px;padding:4px}
    .conv-tree .workspace-start{display:grid;gap:8px;margin:8px;font-size:13px}
    .conv-tree .workspace-start input{margin-top:5px;padding:7px}
    .conv-tree .workspace-start button{justify-self:start;border:1px solid var(--dsw-alias-border-l2,GrayText);border-radius:6px;padding:5px 10px}
    .conv-tree .workspace-start [role=alert]{overflow-wrap:anywhere}
    .conv-tree .archived{opacity:.65}.conv-tree .folder{color:#68aaff}
    .conv-tree .turn-count{flex:none;font-size:.8em;color:var(--dsw-alias-label-secondary,GrayText);font-variant-numeric:tabular-nums;white-space:nowrap}
    .conv-tree .fork-form{padding:5px 8px 7px;margin-right:6px;border-left:1px solid var(--dsw-alias-border-primary,GrayText)}
    .conv-tree .fork-form .box{padding:5px 8px;font:inherit}
    .conv-tree .fork-form div{display:flex;gap:4px;margin-top:4px}
    .conv-tree .fork-form button{padding:4px 8px;font-size:.85em;border-radius:5px}
    .conv-tree .fork-form button[type=submit]{background:var(--dsw-alias-interactive-bg-hover,#80808022)}
    .conv-tree .snippet{margin:0 0 4px 22px;opacity:.72;font-size:.88em;overflow-wrap:anywhere}
    @container(max-width:360px){
      .conv-tree .row[data-deep]{display:grid;grid-template-columns:19px minmax(0,1fr) auto auto;column-gap:4px;row-gap:0}
      .conv-tree .row[data-deep] .tools{grid-column:2/-1;grid-row:2;justify-self:end;width:auto;opacity:1;overflow:visible}
      .conv-tree .row[data-deep] .turn-count{grid-column:3;grid-row:1}
      .conv-tree .row[data-deep] svg[aria-label="已有子分支"]{grid-column:4;grid-row:1}
    }
  `
  return {inject:['slots','sessions','uiWorkspace','uiConversation','workspaces'],apply(ctx){
    const sessions=ctx.sessions
    const chatViews=new Map()
    let requestedChat=null
    ctx.slots.inject('conversation.session.header.utilities',()=>{
      const header=ctx.slots.entries('conversation.session.header').find(entry=>entry.children?.['conversation.session.header.utilities'])
      return ctx.slots.register({name:'conversation.session.header.utilities',id:'conversation-pr.chat-navigation',store:header.store,
        inject:(id,actions)=>({sourceId:()=>id,showChat:()=>{ctx.uiConversation.binding(id).activate('chat');actions.setView('chat')}})},
        function ChatNavigation({sourceId,showChat}){
          const id=sourceId()
          React.useLayoutEffect(()=>{
            chatViews.set(id,showChat)
            if(requestedChat===id){requestedChat=null;showChat()}
            return()=>{chatViews.delete(id)}
          },[id,showChat])
          return null
        })
    })
    function goToChat(target){
      requestedChat=target
      ctx.uiWorkspace.openSession(target)
      const show=chatViews.get(target)
      if(show){requestedChat=null;show()}
    }
    ctx.slots.inject('conversation.view',()=>ctx.slots.register({name:'conversation.view',id:'conversation-pr.map',order:20,
      label:()=>'分支地图',inject:id=>({sourceId:()=>id})},props=>
      h(BranchMap,{key:props.sourceId(),sourceId:props.sourceId,sessions,goToChat})))
    const fetching=new Map()
    function lookup(sessionId){
      if(!fetching.has(sessionId))fetching.set(sessionId,api('replyTargets',sessionId).finally(()=>fetching.delete(sessionId)))
      return fetching.get(sessionId)
    }
    ctx.slots.inject('conversation.chat.assistant-actions',()=>ctx.slots.register({
      name:'conversation.chat.assistant-actions',id:'conversation-pr.merge-reply',order:20,
      inject:sessionId=>({sourceId:()=>sessionId,lookup,getTitles:()=>sessions.list.getSnapshot().byId})
    },props=>h(QuickMerge,{sessionId:props.sourceId(),messageId:props.messageId,lookup:props.lookup,getTitles:props.getTitles})))
    // The native workspace keeps owning its menu, archive confirmation and shortcut services.
    ctx.slots.inject('sidebar.workspaces.session.row.action',()=>{
      const native=ctx.slots.entries('sidebar.workspaces').find(entry=>entry.children?.['sidebar.workspaces.session.row.action'])
      if(!native)return
      let mount, disposed=false, returnButton
      function install(){
        if(disposed||mount)return
        returnButton?.();returnButton=null
        mount=ctx.slots.register({name:'sidebar.workspaces',priority:-100,store:native.store,locale:native.locale,inject:native.inject},Tree)
      }
      function manage(){
        if(!mount)return
        const release=mount;mount=null;release()
        returnButton=ctx.slots.register({name:'sidebar.session.action',id:'conversation-pr.return'},({children,wide})=>
          h(React.Fragment,{},children,wide&&h('button',{className:'conv-return',onClick:install},'返回分支树')))
      }
      function Tree(props){
        const {wide,expandSidebar,useSessions,useWorkspaces,useWorkspaceShortcuts,useContextMenu,renderFactorySlot,t,actions,useStore}=props
        const list=useSessions(s=>s), accounts=useWorkspaces(s=>s)
        const view=useStore(s=>s), shortcuts=useWorkspaceShortcuts(s=>s)
        const {getTriggerProps}=useContextMenu()
        const [edges,setEdges]=React.useState({}),[revision,refresh]=React.useReducer(n=>n+1,0)
        const [opened,setOpened]=React.useState(readFolds),[panel,setPanel]=React.useState(''),[creating,setCreating]=React.useState('')
        const [busy,setBusy]=React.useState(false),[error,fail]=React.useState('')
        const [search,setSearch]=React.useState(false),[query,setQuery]=React.useState(''),[hits,setHits]=React.useState({items:[]})
        const input=React.useRef(null),lastSearch=React.useRef(shortcuts.searchRequest)
        const ids=Object.keys(list.byId).sort().join('|')
        const previousLineage=React.useRef(null)
        React.useEffect(()=>{
          let live=true
          api('lineage').then(value=>{
            if(!live)return
            const previous=previousLineage.current
            previousLineage.current=value
            setEdges(value)
            if(!previous)return
            const ancestors=new Set()
            for(const [child,parent] of Object.entries(value)){
              if(previous[child]===parent)continue
              let id=parent
              while(id&&!ancestors.has(id)){ancestors.add(id);id=value[id]}
            }
            if(ancestors.size)setOpened(current=>new Set([...current,...ancestors]))
          }).catch(e=>{if(live)fail(e.message)})
          return()=>{live=false}
        },[ids,revision])
        React.useEffect(()=>{localStorage.setItem('conversation-pr.expanded.v2',JSON.stringify([...opened]))},[opened])
        React.useEffect(()=>{
          if(lastSearch.current!==shortcuts.searchRequest){lastSearch.current=shortcuts.searchRequest;expandSidebar();setSearch(true);input.current?.focus()}
          if(shortcuts.addRequested)manage()
        },[shortcuts.searchRequest,shortcuts.addRequested])
        React.useEffect(()=>{if(search)input.current?.focus()},[search,wide])
        const phrase=query.trim(),term=phrase.toLowerCase()
        React.useEffect(()=>{
          setHits({items:[]})
          if(!term)return
          const controller=new AbortController()
          const timer=setTimeout(()=>props.searchSessions(phrase,controller.signal).then(value=>{
            if(!controller.signal.aborted)setHits(value)
          }).catch(e=>{if(!controller.signal.aborted)setHits({items:[],note:e.message.includes('openAt')?'DSH 尚未启用正文索引，可按标题、工作区或会话 ID 搜索。':e.message})}),140)
          return()=>{clearTimeout(timer);controller.abort()}
        },[phrase,props.searchSessions])
        function remember(next){setOpened(next)}
        function toggle(id){const next=new Set(opened);if(next.has(id))next.delete(id);else next.add(id);remember(next)}
        const archived=new Set(accounts.archivedSessionIds),pinned=new Set(accounts.pinnedSessionIds)
        const owned=new Map()
        const groups=accounts.items.map(w=>{
          for(const id of w.sessionIds)owned.set(id,w.workspaceId)
          return {key:w.workspaceId,name:w.title==='default-workspace'?t('workspace.defaultName'):w.title,ids:[]}
        })
        const ungrouped={key:'',name:'未分组',ids:[]}
        const groupMap=new Map(groups.map(g=>[g.key,g]));groups.push(ungrouped);groupMap.set('',ungrouped)
        const rows=Object.values(list.byId).filter(s=>s.origin!=='subagent'&&s.origin!=='side'&&(!s.blank||s.retainedBy?.mainView>0||edges[s.id]))
        for(const row of rows)groupMap.get(owned.get(row.id)||'').ids.push(row.id)
        const label=id=>list.byId[id]?.title||list.byId[id]?.displayTitle||'新会话'
        const filter=view.archivedFilter||'default'
        function show(id){return filter==='show'||(filter==='only'?archived.has(id):!archived.has(id))}
        function open(id){
          if(archived.has(id)){props.notifyArchivedNotOpenable();return}
          const next=new Set(opened),seen=new Set([id]);let ancestor=edges[id]
          while(ancestor&&!seen.has(ancestor)){next.add(ancestor);seen.add(ancestor);ancestor=edges[ancestor]}
          remember(next);actions.setGroupExpanded(owned.get(id)||'',true)
          setSearch(false);setQuery('')
          if(search&&term)goToChat(id)
          else props.open(id)
        }
        async function fork(title){
          if(busy)return;setBusy(true);fail('')
          try{const child=await api('fork',creating,{title});const next=new Set(opened),seen=new Set()
            for(let id=creating;id&&!seen.has(id);id=edges[id]){seen.add(id);next.add(id)}
            remember(next);actions.setGroupExpanded(owned.get(creating)||'',true)
            setEdges(old=>({...old,[child.sessionId]:creating}));refresh();setCreating('');setSearch(false);setQuery('');props.open(child.sessionId)
          }catch(e){fail(e.message)}finally{setBusy(false)}
        }
        function tool(text,onClick,name=text){return h('button',{type:'button',className:'tool',onClick,title:name,'aria-label':name},text)}
        function session({id,depth,parent}){
          const name=label(id),target={kind:'session',value:{sessionId:id,displayTitle:name}}
          return h(React.Fragment,{key:id},h('div',{className:'row'+(archived.has(id)?' archived':''),role:'treeitem','aria-label':name,
            'aria-level':depth+1,'aria-selected':!!list.byId[id]?.retainedBy?.mainView,'aria-expanded':parent?opened.has(id):undefined,
            'data-deep':depth>=5?'':undefined,style:{'--depth':Math.min(depth,12)},...getTriggerProps(target)},
            depth>0&&h('span',{className:'branch-line','aria-hidden':true}),
            parent?h('button',{className:'toggle','aria-label':(opened.has(id)?'收起 ':'展开 ')+name,onClick:()=>toggle(id)},opened.has(id)?'−':'+'):h('span',{className:'spacer'}),
            h('button',{className:'title',title:name,onClick:()=>open(id)},name),
            h('span',{className:'tools'},!archived.has(id)&&(edges[id]?tool('PR',()=>setPanel(id),'对话 PR'):tool('审阅',()=>setPanel(id),'合入请求与审阅历史')),!archived.has(id)&&tool('分支',()=>{if(!busy)setCreating(id)},'创建分支'),
              renderFactorySlot('contextMenu.button',{target,label:'会话操作 '+name})),
            h(TurnCount,{id,projection:list.projectionsBySession[id],sessions}),parent&&h(ForkMark)),
            creating===id&&h(ForkForm,{name,depth,busy,onSubmit:fork,onCancel:()=>setCreating('')}))
        }
        const prPanel=panel&&createPortal(h(Workspace,{key:panel,id:panel,root:!edges[panel],close:()=>setPanel(''),titles:list.byId}),document.body)
        if(!wide)return h(React.Fragment,{},tool('▸',expandSidebar,'展开工作区'),prPanel)
        const found=new Map(hits.items.map(r=>[r.sessionId,r.snippet]))
        const matches=rows.filter(r=>{
          const fields=[label(r.id),r.id,groupMap.get(owned.get(r.id)||'')?.name||'']
          return show(r.id)&&(found.has(r.id)||fields.some(v=>v.toLowerCase().includes(term)))
        })
        return h('section',{className:'conv-tree','aria-label':'工作区会话树'},h('style',{},styles),
          h('div',{className:'toolbar'},h('strong',{},'工作区'),tool(glyph('search'),()=>setSearch(v=>!v),'搜索会话'),
            tool(glyph('filter'),()=>actions.setArchivedFilter(filter==='only'?'default':'only'),filter==='only'?'显示活动会话':'显示已归档会话'),
            tool('⋯',manage,'原生工作区管理')),
          accounts.phase==='ready'&&!accounts.items.length&&!search&&filter==='default'&&h(FirstWorkspace,{createWorkspace:props.createWorkspace,startSession:props.startSession}),
          filter!=='default'&&tool(filter==='only'?'已归档 · 返回活动会话':'正在显示已归档会话',()=>actions.setArchivedFilter('default')),
          search&&h('input',{className:'box',ref:input,value:query,placeholder:'搜索会话标题或内容','aria-label':'搜索会话标题或内容',onChange:e=>setQuery(e.target.value),onKeyDown:e=>{if(e.key==='Escape'){setQuery('');setSearch(false)}}}),
          error&&h('p',{role:'alert'},error),
          search&&term&&hits.note&&h('small',{role:'status'},hits.note),
          h('div',{role:'tree','aria-label':search&&term?'搜索结果':'分支会话'},search&&term?
            h(React.Fragment,{},matches.map(r=>h(React.Fragment,{key:r.id},session({id:r.id,depth:0,parent:false}),found.get(r.id)&&h('p',{className:'snippet'},found.get(r.id)))),!matches.length&&h('small',{},'没有匹配的会话'),hits.hasMore&&h('small',{},'请缩小搜索范围')):
            groups.filter(g=>g.key||g.ids.length).map(g=>{
              const expanded=view.groupExpansion[g.key]!==false
              const manual=view.sessionOrderByAccount[g.key]||[]
              const rank=new Map(manual.map((id,n)=>[id,n]))
              const ids=g.ids.filter(show).sort((a,b)=>Number(pinned.has(b))-Number(pinned.has(a))||
                (view.orderBy==='manual'?((rank.get(a)??Infinity)-(rank.get(b)??Infinity)):0)||list.byId[b].updatedAt-list.byId[a].updatedAt)
              return h('div',{key:g.key,role:'group','aria-label':g.name},
                h('button',{className:'group','aria-expanded':expanded,onClick:()=>actions.setGroupExpanded(g.key,!expanded)},
                  h('span',{className:'folder','aria-hidden':true},glyph('folder')),g.name),
                expanded&&layoutRows(ids,edges,opened).map(session))
            })),
          prPanel)
      }
      install()
      return ()=>{disposed=true;mount?.();returnButton?.()}
    })
  }}
}})
