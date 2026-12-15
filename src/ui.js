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
function mountAtlas(host,view,close,download,call){
 let g=readAtlas(view),visible=new Set(g.main),expanded=new Map(),mode='main',focus=null,depth=1,history=[]
 const root=el(host,'section','ca5')
 el(root,'style','',STYLE)
 const top=el(root,'div','top'),brand=el(top,'div','title')
 icon(brand,'map',22);el(brand,'span','','概念图谱')
 const modes=el(top,'div','modes')
 const main=button(modes,'核心关系',()=>reset('main')),all=button(modes,'全部关系',()=>reset('all'))
 const tools=el(top,'div','tools'),search=el(tools,'div','search')
 icon(search,'find')
 const input=el(search,'input');input.type='search';input.placeholder='搜索概念或关系';input.setAttribute('aria-label',input.placeholder)
 const results=el(search,'div','results')
 if(call)button(tools,'提炼关系',askModel,'','spark')
 if(download)button(tools,'下载插件',download,'','down')
 const theme=button(tools,'切换明暗',()=>{dark=!dark;applyTheme()},'','moon',false)
 let dark=!!(host.closest?.('.dark,[data-theme="dark"]')||globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches)
 function applyTheme(){root.classList.toggle('night',dark);theme.setAttribute('aria-pressed',String(dark))}
 applyTheme()
 if(close)root.classList.add('hosted')
 const sub=el(root,'div','sub'),stage=el(root,'div','stage'),scene=el(stage,'div','scene')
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
   tip.replaceChildren();el(tip,'small','',src);el(tip,'strong','',n.title);el(tip,'div','',desc)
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
    el(sub,'span','summary',recall(g,n)[0])
   }else el(sub,'span','summary',expanded.size?'已展开 '+[...expanded.keys()].map(k=>g.nodes.get(k).title).join('、'):'核心关系')
  }
  if(!visible.size){
   map=null;scene.style.transform='none';scene.style.width=scene.style.height='100%'
   const empty=el(scene,'div','empty')
   el(empty,'strong','','这节课还没有提取到明确的概念关系')
   el(empty,'span','',call?'可用「提炼关系」整理已有讲解，或请老师用带关系词的 Mermaid 图说明概念间的联系。':'请加入带关系词的概念图。')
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
   svg(b,'title',{},describe(g,e)+' · '+[...e.origins].join(' / '))
  }
  for(const [k,p] of pos){
   const n=g.nodes.get(k),box=el(scene,'div','node '+n.kind+(focus===k?' active':''))
   boxes.set(k,box)
   Object.assign(box.style,{left:(p.x-p.width/2)+'px',top:(p.y-p.height/2)+'px',width:p.width+'px',height:p.height+'px'})
   const word=button(box,p.lines.join('\n'),()=>center(k),'word')
   word.setAttribute('aria-label',n.title)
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
  el(d,'p','','内置知识由讲解中的术语触发，包含补充原理。课堂图和课堂文字来自本次讲解。模型提炼的关系建议对照原文核实。')
  const list=el(d,'div','facts')
  for(const e of g.edges){
   const row=el(list,'div','fact')
   el(row,'span','',describe(g,e));el(row,'small','',[...e.origins].join(' / '))
  }
  if(!g.edges.length)el(list,'p','','暂无关系')
  if(modelData)button(d,modelOn?'仅看本地关系':'加入模型提炼的关系',()=>{modal.hidden=true;use(modelOn?null:modelData)},'chosen')
 }
 function use(data){
  if(data)modelData=data
  modelOn=!!data;g=readAtlas(view,data);reset('main')
 }
 async function askModel(){
  const d=dialog('从课堂讲解提炼关系')
  const info=el(d,'p','',busy?'正在提炼，完成后将更新图谱。':'正在读取当前课堂信息…')
  if(busy)return
  try{
   const state=await call('inspect',{})
   if(disposed||!d.isConnected)return
   if(!state.size||!state.model){info.textContent='当前课堂缺少已保存的讲解或未设置模型。';return}
   info.textContent='确认后，将本次课堂的老师讲解'+(state.truncated?'节选':'')+'（约 '+state.size+' 字符）发送给课堂模型 '+state.model+'，可能消耗额度。'
   el(d,'p','','不附带你的答题记录、思考过程或 Plan 数据。提炼结果保存在本机插件目录，可在「关系来源」切换回本地关系。')
   if(state.cached)button(d,'使用已保存的图谱',()=>{use(state.cached);modal.hidden=true})
   const confirm=button(d,state.cached?'重新发送并提炼':'确认发送并提炼',async()=>{
    if(busy)return
    busy=true;confirm.disabled=true;info.textContent='正在提炼概念及其关系…'
    try{
     const data=await call('extract',{version:state.version,consent:true})
     if(disposed)return
     use(data);if(d.isConnected)modal.hidden=true
    }catch{if(!disposed)info.textContent='本次未能提炼关系。请检查课堂模型是否可用，或重新打开图谱再试。原图已保留。'}
    finally{busy=false;confirm.disabled=false}
   },'primary')
  }catch{info.textContent='无法读取课堂模型。确认插件已完整安装并重启 LearnHarness。'}
 }
 input.oninput=()=>{
  results.replaceChildren();const q=norm(input.value);if(!q)return
  const hits=[]
  for(const n of g.nodes.values()){
   const names=[n.title,...n.variants].map(norm)
   const match=g.edges.find(e=>(e.a===n.id||e.b===n.id)&&norm(e.r).includes(q))
   const score=names.includes(q)?0:names.some(t=>t.includes(q))?1:match?2:norm(recall(g,n)[0]).includes(q)?3:4
   if(score<4)hits.push({n,score,match})
  }
  for(const {n,match} of hits.sort((a,b)=>a.score-b.score).slice(0,32)){
   const b=button(results,n.title,()=>center(n.id))
   el(b,'small','',match?describe(g,match):[...related(g,n.id)].slice(0,4).map(k=>g.nodes.get(k).title).join(' · '))
  }
  if(!hits.length)el(results,'small','','未找到相关概念')
 }
 input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click()}
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if(!modal.hidden)modal.hidden=true
  else if(input.value){input.value='';results.replaceChildren()}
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
 if(call)call('inspect',{}).then(state=>{
  if(!disposed&&state?.cached){modelData=state.cached;if(!touched&&!input.value&&modal.hidden)use(modelData)}
 }).catch(()=>{})
 return ()=>{disposed=true;hide();observer.disconnect();root.remove()}
}
export function activate(ctx){
 let panel
 ctx.registerAction({id:'explore',name:'知识关联',icon:'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M12 7v4H5v5m7-5h7v5"/><circle cx="12" cy="4" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/></svg>',run(a){
 if(a.surface!=='session')return
 panel?.dispose()
 panel=ctx.ui.openSurface(a.surfaceTarget,{title:'知识关联',background:'opaque',content:host=>mountAtlas(host,a.view,()=>panel?.dispose(),null,(op,payload)=>ctx.call(op,{sessionId:a.view.sessionId,...payload}))},{signal:ctx.signal})
 }})
 ctx.placeAction({id:'atlas-top',actionId:'explore',location:'top-bar',sessions:['teaching']})
}
