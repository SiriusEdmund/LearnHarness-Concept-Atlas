const icons={
 map:'M9 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M2 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M16 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M10 8.5 6.5 15.5 M14 8.5l3.5 7 M8 18h8',
 spark:'M12 4 14 10 20 12 14 14 12 20 10 14 4 12 10 10Z M19 2v5 M16.5 4.5h5',moon:'M21 13A9 9 0 0 1 11 3A9 9 0 1 0 21 13Z',
 find:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M15 15l6 6',
 here:'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0 M12 2v4m0 12v4M2 12h4m12 0h4 M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 close:'M6 6l12 12M6 18L18 6',back:'M20 12H4m7-7-7 7 7 7',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',down:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5'
}
function el(p,tag,cl='',text=''){
 const a=document.createElement(tag);a.className=cl;a.textContent=text;p.append(a);return a
}
function svg(p,tag,attrs,text=''){
 const a=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v)
 if(text)a.textContent=text
 p.append(a);return a
}
function icon(p,name,size=16){
 const a=svg(p,'svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true})
 svg(a,'path',{d:icons[name]})
}
function button(p,title,fn,cl='',glyph='',visible=true){
 const a=el(p,'button',cl);a.type='button';a.onclick=fn
 if(glyph)icon(a,glyph)
 if(visible)el(a,'span',glyph?'tooltext':'',title)
 else a.title=title
 a.setAttribute('aria-label',title);return a
}
function mountAtlas(host,view,close,download,call,listen,previewDigest){
 let g=readAtlas(view),visible=new Set(g.main),expanded=new Map(),mode='main',focus=null,depth=1,history=[]
 const root=el(host,'section','ca5')
 el(root,'style','',STYLE)
 const top=el(root,'div','top'),brand=el(top,'div','title')
 icon(brand,'map',22);el(brand,'span','','Concept Atlas')
 const modes=el(top,'div','modes')
 const main=button(modes,'核心关系',()=>reset('main')),all=button(modes,'全部关系',()=>reset('all'))
 const tools=el(top,'div','tools'),search=el(tools,'div','search')
 icon(search,'find')
 const input=el(search,'input');input.type='search';input.placeholder='搜索概念或关系';input.setAttribute('aria-label',input.placeholder)
 const results=el(search,'div','results')

 if(download)button(tools,'下载插件',download,'','down')
 const theme=button(tools,'切换明暗',()=>{dark=!dark;applyTheme()},'','moon',false)
 let dark=!!(host.closest?.('.dark,[data-theme="dark"]')||globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches)
 function applyTheme(){root.classList.toggle('night',dark);theme.setAttribute('aria-pressed',String(dark))}
 applyTheme()
 if(close)root.classList.add('hosted')
 const bar=el(root,'div','reviewbar')
 const legend=el(bar,'div','legend')
 el(legend,'span','','● 已学习').title='课堂讲解中出现过，不代表已掌握'
 el(legend,'span','','○ 关联知识').title='扩展或补充的知识，虚线框'
 const casesButton=button(bar,'案例',()=>openCases())
 const status=el(bar,'small','state','本地构图')
 status.setAttribute('aria-live','polite')
 if(!call)status.textContent='离线预览'
 if(call||previewDigest){
  button(bar,'增量审查',()=>askModel('incremental'),'chosen')
  button(bar,'全局生成 / 更新',()=>askModel('global'),'global','spark')
 }
 const sub=el(root,'div','sub'),body=el(root,'div','atlasBody'),stage=el(body,'div','stage'),scene=el(stage,'div','scene')
 const side=el(body,'aside','caseSide');side.hidden=true
 function openCases(node=null,group=null){
  hide();side.replaceChildren();side.hidden=false
  const head=el(side,'div','dialoghead')
  el(head,'strong','',group?'案例映射':node?node.title+' · 案例':'全部案例')
  button(head,'关闭案例',()=>{side.hidden=true},'','close',false)
  if(node||group)button(side,'全部案例',()=>openCases(),'source','back')
  if(group)el(side,'h3','',group)
  const rows=g.cases.filter(c=>(!node||node.id===c.id)&&(!group||c.group===group))
  if(!rows.length)el(side,'p','','本课暂无案例。老师可以用具体场景说明正例与反例。')
  for(const c of rows){
   const n=g.nodes.get(c.id),card=el(side,'article','caseItem')
   el(card,'small','',c.kind+' · '+n.title)
   el(card,'strong','',c.item)
   if(c.why)el(card,'p','',c.why)
   el(card,'small','',[c.source,c.evidence].filter(Boolean).join(' · '))
   const ref=Number(c.evidence.match(/^讲解 (\d+)/)?.[1])
   if(ref){
    const original=teacherParts(view)[ref-1]
    if(original){
     const detail=el(card,'details','caseEvidence')
     el(detail,'summary','','对照原文')
     el(detail,'p','',original)
    }
   }
   const nav=el(card,'div','caseNav')
   if(!group)button(nav,'查看映射',()=>openCases(null,c.group),'source')
   button(nav,'定位概念',()=>{center(c.id);if(stage.clientWidth<550)side.hidden=true},'source','here')
  }
 }
 const zooms=el(stage,'div','zoom')
 button(zooms,'缩小',()=>zoom(.82),'','minus',false)
 const percent=button(zooms,'原始大小',()=>zoom(1/z))
 button(zooms,'放大',()=>zoom(1.22),'','plus',false)
 button(zooms,'适配画布',fit,'','fit',false)
 const foot=el(root,'div','bottom'),stats=el(foot,'div','counts'),help=el(foot,'span','help')
 const actions=el(foot,'div','footactions'),sources=button(actions,'关系来源',showSources,'source')
 if(close)button(actions,'返回课堂',close,'source')
 const tip=el(stage,'aside','tip');tip.hidden=true;tip.id='ca-note-'+Math.random().toString(36).slice(2);tip.setAttribute('role','tooltip')
 const modal=el(root,'div','shade');modal.hidden=true
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.font='500 15px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif'
 const measure=s=>ctx.measureText(s).width
 let map,z=1,x=0,y=0,drag,owner,timer,lastW,lastH,disposed=false,modelData=null,modelOn=false,busy=false,touched=false
 const boxes=new Map(),edges=[]
 const uid='arrow'+Math.random().toString(36).slice(2)
 function hide(){
  clearTimeout(timer);tip.hidden=true
  if(owner)owner.removeAttribute('aria-describedby')
  owner=null
  for(const b of boxes.values())b.classList.remove('dim')
  for(const [line,label] of edges){line.classList.remove('dim','lit');label.classList.remove('dim','lit')}
 }
 function preview(word,n,wait){
  hide();if(drag)return
  owner=word
  timer=setTimeout(()=>{
   if(!word.isConnected||owner!==word||drag)return
   const near=related(g,n.id)
   for(const [k,b] of boxes)b.classList.toggle('dim',k!==n.id&&!near.has(k))
   for(const [line,label,e] of edges){
    const cl=e.a===n.id||e.b===n.id?'lit':'dim'
    line.classList.add(cl);label.classList.add(cl)
   }
   const [desc,src]=recall(g,n)
   tip.replaceChildren();el(tip,'small','',(n.learned?'● 已学习':'○ 关联知识')+' · '+src);el(tip,'strong','',n.title);el(tip,'div','',desc)
   if(n.cases?.length)el(tip,'div','hint',n.cases[0].kind+' · '+n.cases[0].item+'（共 '+n.cases.length+' 条）')
   el(tip,'div','hint','直接相连 '+near.size+' 个概念 · 点击聚焦')
   tip.hidden=false;word.setAttribute('aria-describedby',tip.id)
   const b=word.getBoundingClientRect(),s=stage.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
   let px=(b.left+b.right-w)/2-s.left,py=b.top-s.top-h-13
   if(py<8){py=b.bottom-s.top+13;if(py+h>s.height-8){px=b.right+w+20<s.right?b.right+16-s.left:b.left-w-16-s.left;py=(b.top+b.bottom-h)/2-s.top}}
   tip.style.left=Math.max(8,Math.min(px,s.width-w-8))+'px';tip.style.top=Math.max(8,Math.min(py,s.height-h-8))+'px'
  },wait)
 }
 function transform(){
  hide();scene.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
  percent.textContent=Math.round(z*100)+'%'
 }
 function fit(){
  if(!map||!stage.clientWidth||!stage.clientHeight)return
  const w=stage.clientWidth,h=stage.clientHeight;lastW=w;lastH=h
  z=Math.max(.02,Math.min(1.35,(w-28)/map.w,(h-42)/map.h));x=(w-map.w*z)/2;y=(h-map.h*z)/2-6;transform()
 }
 function zoom(f,u=stage.clientWidth/2,v=stage.clientHeight/2){
  if(!map)return
  const next=Math.max(.02,Math.min(3,z*f));x=u-(u-x)*next/z;y=v-(v-y)*next/z;z=next;transform()
 }
 function remember(){
  touched=true
  history.push({mode,visible:new Set(visible),focus,depth,expanded:new Map(expanded),x,y,z,lastW,lastH})
  if(history.length>40)history.shift()
 }
 function back(){
  if(!history.length)return
  const prev=history.pop()
  ;({mode,visible,focus,depth,expanded}=prev)
  draw()
  if(prev.lastW===lastW&&prev.lastH===lastH){({x,y,z}=prev);transform()}
 }
 function reset(which){
  touched=true;focus=null;history=[];depth=1;expanded.clear();mode=which
  visible=which==='all'?new Set(g.nodes.keys()):new Set(g.main);draw()
 }
 function center(id,d=1){
  if(!g.nodes.has(id))return
  remember();focus=id;depth=d;mode='focus';expanded.clear();visible=around(g,id,d);draw()
 }
 function toggle(id){
  remember()
  if(expanded.has(id))expanded.delete(id);else expanded.set(id,related(g,id))
  visible=mode==='focus'?around(g,focus,depth):new Set(g.main)
  // Grow only from visible anchors, keeping shared descendants reachable.
  const seen=new Set()
  for(const k of visible)if(expanded.has(k)){
   seen.add(k);for(const p of expanded.get(k))visible.add(p)
  }
  for(const k of expanded.keys())if(!seen.has(k))expanded.delete(k)
  draw()
 }
 function draw(){
  casesButton.textContent='案例 '+g.cases.length
  hide();boxes.clear();edges.length=0;scene.replaceChildren();sub.replaceChildren()
  results.replaceChildren();input.value=''
  main.setAttribute('aria-pressed',String(mode==='main'));all.setAttribute('aria-pressed',String(mode==='all'))
  sub.hidden=!history.length
  if(history.length){
   button(sub,'返回',back,'','back')
   if(focus){
    const n=g.nodes.get(focus)
    el(sub,'strong','',n.title)
    for(const [d,t] of [[1,'直接关系'],[2,'延伸一层'],[3,'延伸两层']])button(sub,t,()=>center(focus,d),depth===d?'chosen':'')
    if(n.cases)button(sub,'查看案例',()=>openCases(n),'chosen')
    el(sub,'span','summary',recall(g,n)[0])
   }else el(sub,'span','summary',expanded.size?'已展开 '+[...expanded.keys()].map(k=>g.nodes.get(k).title).join('、'):'核心关系')
  }
  if(!visible.size){
   map=null;scene.style.transform='none';scene.style.width=scene.style.height='100%'
   const empty=el(scene,'div','empty')
   el(empty,'strong','','这节课还没有提取到明确的概念关系')
   el(empty,'span','',call?'可用「增量审查」整理已有讲解，或请老师用带关系词的 Mermaid 图说明概念间的联系。':'请加入带关系词的概念图。')
   stats.textContent='0 个概念';help.textContent='';return
  }
  map=layout(g,visible,measure)
  const {pos,w,h,edges:links}=map
  stats.textContent=pos.size+' / '+g.nodes.size+' 个概念  ·  '+links.length+' / '+g.edges.length+' 条关系'
  help.textContent=mode==='all'?'滚轮缩放 · 拖动平移 · 点击概念聚焦':'悬停速览 · 点击概念聚焦 · 用 ＋ 展开关联'
  sources.title=modelOn?'含模型提炼的关系':'当前为本地构图'
  scene.style.width=w+'px';scene.style.height=h+'px'
  const lines=svg(scene,'svg',{width:w,height:h,style:'overflow:visible'})
  const defs=svg(lines,'defs',{})
  for(const color of ['line','mark']){
   const mk=svg(defs,'marker',{id:uid+color,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:10,markerHeight:10,orient:'auto',markerUnits:'userSpaceOnUse'})
   svg(mk,'path',{d:'M1 1 L9 5 1 9',fill:'none',stroke:'var(--'+color+')','stroke-width':1.55})
  }
  lines.style.setProperty('--highlight-arrow','url(#'+uid+'mark)')
  for(const e of links){
   const group=svg(lines,'g',{class:'edge'})
   svg(group,'path',{d:pathFor(e.points),fill:'none',stroke:'currentColor','stroke-width':1.48,'marker-end':'url(#'+uid+'line)'})
   edges.push([group,null,e])
  }
  for(const row of edges){
   const e=row[2],b=svg(lines,'g',{class:'relation',transform:'translate('+e.x+' '+e.y+')'})
   row[1]=b
   svg(b,'rect',{x:-e.width/2,y:-13,width:e.width,height:26,rx:13})
   svg(b,'text',{x:0,y:4.5,'text-anchor':'middle'},e.label)
   svg(b,'title',{},e.type+' · '+describe(g,e)+' · '+[...e.origins].join(' / '))
  }
  for(const [k,p] of pos){
   const n=g.nodes.get(k),box=el(scene,'div','node '+n.kind+(focus===k?' active':''))
   if(!n.learned)box.classList.add('unseen')
   el(box,'span','learningMark',n.learned?'●':'○').title=n.learned?'已学习 · 课堂出现过':'关联知识'
   if(n.cases){
    const badge=button(box,'案例 · '+n.title,()=>openCases(n),'caseBadge')
    badge.textContent='例 '+n.cases.length
   }
   boxes.set(k,box)
   Object.assign(box.style,{left:(p.x-p.width/2)+'px',top:(p.y-p.height/2)+'px',width:p.width+'px',height:p.height+'px'})
   const word=button(box,p.lines.join('\n'),()=>center(k),'word')
   word.setAttribute('aria-label',n.title)
   word.setAttribute('aria-description',n.learned?'已学习，课堂出现过':'关联知识')
   word.onpointerenter=e=>{if(e.pointerType!=='touch')preview(word,n,175)}
   word.onfocus=()=>{if(word.matches(':focus-visible'))preview(word,n,0)}
   word.onpointerleave=word.onblur=()=>{if(owner===word)hide()}
   const hidden=[...related(g,k)].filter(t=>!visible.has(t))
   if(hidden.length||expanded.has(k)){
    const collapse=expanded.has(k)
    const b=button(box,(collapse?'收起：':'展开：')+n.title,()=>toggle(k),'branch',collapse?'minus':'plus',false)
    b.setAttribute('aria-expanded',String(collapse))
    b.title=collapse?'收起此处展开的概念':'展开 '+hidden.map(t=>g.nodes.get(t).title).join('、')
   }
  }
  fit()
 }
 function dialog(title){
  hide();modal.replaceChildren();modal.hidden=false
  const card=el(modal,'section','dialog');card.setAttribute('role','dialog');card.setAttribute('aria-label',title)
  const head=el(card,'div','dialoghead');el(head,'strong','',title)
  button(head,'关闭',()=>{modal.hidden=true},'','close',false)
  return card
 }
 function showSources(){
  const d=dialog('关系来源')
  el(d,'p','','已学习表示课堂中出现过，不代表掌握。讲解编号按老师的文字消息计算。模型补充待核对，来源标注不代表外部验证。')
  if(g.audit.length){
   const log=el(d,'details','log')
   el(log,'summary','','审查记录 · '+g.audit.length)
   for(const row of g.audit)el(log,'p','',row.filter(Boolean).join(' · '))
  }
  const turns=teacherParts(view)
  const filter=el(d,'select','typeFilter');filter.setAttribute('aria-label','按关系类型查看')
  for(const t of ['全部类型',...new Set(g.edges.map(e=>e.type))])el(filter,'option','',t).value=t
  const list=el(d,'div','facts')
  for(const e of g.edges){
   const row=el(list,'div','fact')
   row.edgeType=e.type
   const left=el(row,'div')
   el(left,'span','',e.type+' · '+describe(g,e))
   for(const ref of e.evidence){
    const index=Number(ref.match(/^讲解 (\d+)/)?.[1])
    if(!index||!turns[index-1])continue
    const detail=el(left,'details')
    el(detail,'summary','',ref+' · 对照原文')
    el(detail,'p','',turns[index-1])
   }
   el(row,'small','',[...e.origins].join(' / ')+([...e.evidence].some(x=>x.includes('待核对'))?' · 待核对':''))
  }
  filter.onchange=()=>{for(const row of list.children)row.hidden=filter.value!=='全部类型'&&filter.value!==row.edgeType}
  if(!g.edges.length)el(list,'p','','暂无关系')
  if(modelData)button(d,modelOn?'仅看本地关系':'加入模型提炼的关系',()=>{modal.hidden=true;use(modelOn?null:modelData)},'chosen')
 }
 function use(data){
  if(data)modelData=data
  modelOn=!!data;side.hidden=true;g=readAtlas(view,data);reset('main')
  status.textContent=data?.last?(data.last.mode==='global'?'全局':'增量')+'已审查 '+data.last.count+' 段 · '+data.last.changes+' 项变动':'本地构图'
 }
 async function askModel(scope){
  const full=scope==='global'
  const d=dialog(full?'全局生成 / 更新':'增量审查')
  if(!call&&previewDigest){
   const turns=teacherParts(view)
   el(d,'p','',full?'安装插件后，这里可以检查全课概念和跨主题关系。':'安装插件后，这里只检查未审查的讲解和相邻关系。首次使用会包括现有讲解。')
   el(d,'p','','离线演示仅展示本地摘要，不连接模型。正式发送前会显示模型、字符数和确认按钮。')
   const list=el(d,'div','facts')
   for(const [i,t] of turns.entries()){
    const digest=previewDigest(t)
    el(list,'strong','','讲解 '+(i+1))
    el(list,'p','',digest.摘要||'已提取图中关系')
    for(const row of digest.关系||[])el(list,'p','',row.join(' → '))
    for(const row of digest.案例||[])el(list,'p','',row.slice(0,4).join(' · '))
   }
   return
  }
  const info=el(d,'p','',busy?'正在审查，完成后将更新图谱。':'正在读取本地摘要…')
  if(busy)return
  try{
   const state=await call('inspect',{mode:scope})
   if(disposed||!d.isConnected)return
   if(!full&&state.total&&!state.pending){info.textContent='没有新增讲解，已沿用上次审查结果。本次不会调用模型。';return}
   if(!state.size||!state.model){info.textContent='当前课堂缺少已保存的讲解或未设置模型。';return}
   if(state.tooLarge){info.textContent='压缩后的资料仍超过 54,000 字符，未发送。可先尝试增量审查。';return}
   info.textContent=(full?'复查全部 '+state.total+' 段讲解摘要、已有关系和跨主题联系。':'审查 '+state.pending+' 段未审查的讲解摘要及相邻关系。')+'老师原文 '+state.raw+' 字符，发送资料约 '+state.size+' 字符（含结构信息，不含审查指令）。'
   el(d,'p','','确认后发送至 '+state.model+'，可能消耗额度。仅使用老师的文字和图谱资料，可能包含老师引用的内容。可在「关系来源」切回本地图。')
   const confirm=button(d,'确认发送并审查',async()=>{
    if(busy)return
    busy=true;confirm.disabled=true;info.textContent=status.textContent='正在审查…'
    try{
     const data=await call('extract',{mode:scope,version:state.version,consent:true})
     if(disposed)return
     use(data);if(d.isConnected)modal.hidden=true
    }catch{
     if(!disposed){info.textContent='未能完成审查，原图已保留。请重新打开图谱，检查课堂模型及返回格式。';status.textContent='审查失败 · 已保留原图'}
    }finally{busy=false;confirm.disabled=false}
   },'primary')
  }catch{info.textContent='无法读取课堂信息。请检查插件安装并重启 LearnHarness。'}
 }
 input.oninput=()=>{
  results.replaceChildren();const q=norm(input.value);if(!q)return
  const hits=[]
  for(const n of g.nodes.values()){
   const names=[n.title,...n.variants].map(norm)
   const match=g.edges.find(e=>(e.a===n.id||e.b===n.id)&&norm(e.r).includes(q))
   const hit=n.cases?.find(c=>norm(c.group+' '+c.item+' '+c.why).includes(q))
   const score=names.includes(q)?0:names.some(t=>t.includes(q))?1:hit||match?2:norm(recall(g,n)[0]).includes(q)?3:4
   if(score<4)hits.push({n,score,match,hit})
  }
  for(const {n,match,hit} of hits.sort((a,b)=>a.score-b.score).slice(0,32)){
   const b=button(results,n.title,()=>{center(n.id);if(hit)openCases(null,hit.group)})
   el(b,'small','',hit?'案例 · '+hit.item:match?describe(g,match):[...related(g,n.id)].slice(0,4).map(k=>g.nodes.get(k).title).join(' · '))
  }
  if(!hits.length)el(results,'small','','未找到相关概念')
 }
 input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click()}
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if(!modal.hidden)modal.hidden=true
  else if(input.value){input.value='';results.replaceChildren()}
  else if(!side.hidden)side.hidden=true
  else if(owner)hide()
  else if(history.length)back()
  else return
  e.stopPropagation()
 })
 root.addEventListener('pointerdown',e=>{if(!search.contains(e.target))results.replaceChildren();if(e.target===modal)modal.hidden=true})
 stage.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return
  touched=true;hide();stage.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y]
 }
 stage.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];transform()}}
 stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>{drag=null}
 stage.ondblclick=e=>{if(!e.target.closest('button'))fit()}
 stage.addEventListener('wheel',e=>{e.preventDefault();touched=true;let r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false})
 draw()
 const observer=new ResizeObserver(()=>{if(stage.clientWidth!==lastW||stage.clientHeight!==lastH)fit()})
 observer.observe(stage)
 let generation=0
 async function sync(refresh){
  const ticket=++generation
  try{
   const transcript=refresh?await call('refresh',{}):null
   const state=await call('inspect',{})
   if(disposed||ticket!==generation)return
   if(refresh){
    const current=focus&&g.nodes.get(focus)?.title,previous=mode
    view={...view,transcript}
    modelData=state.cached
    modal.hidden=true
    use(modelData)
    if(previous==='all')reset('all')
    if(current&&g.key(current))center(g.key(current))
   }else if(!busy&&!modelOn&&state?.cached){
    modelData=state.cached
    if(!touched&&!input.value&&modal.hidden&&side.hidden)use(modelData)
   }
   if(state?.pending)status.textContent='待审查 '+state.pending+' 段'
  }catch{if(!disposed)status.textContent='本地构图 · 摘要未同步'}
 }
 if(call)sync(false)
 const unsubscribe=listen?.(()=>sync(true))
 return ()=>{disposed=true;unsubscribe?.();hide();observer.disconnect();root.remove()}
}
export function activate(ctx){
 let panel
 ctx.registerAction({id:'explore',name:'Concept Atlas',icon:'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M12 7v4H5v5m7-5h7v5"/><circle cx="12" cy="4" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/></svg>',run(a){
 if(a.surface!=='session')return
 panel?.dispose()
 panel=ctx.ui.openSurface(a.surfaceTarget,{title:'Concept Atlas',background:'opaque',content:host=>mountAtlas(host,a.view,()=>panel?.dispose(),null,(op,payload)=>ctx.call(op,{sessionId:a.view.sessionId,...payload}),refresh=>{
  const off=ctx.onAppEvent?.(e=>{if(e.type==='turn-settled'&&e.chatId===a.view.sessionId)refresh()})
  const resync=ctx.onResync?.(refresh)
  return ()=>{off?.();resync?.()}
 })},{signal:ctx.signal})
 }})
 ctx.placeAction({id:'atlas-top',actionId:'explore',location:'top-bar',sessions:['teaching']})
}
