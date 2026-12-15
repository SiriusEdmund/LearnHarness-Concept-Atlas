const STYLE=".ca02{height:100%;width:100%;display:flex;flex-direction:column;color:#183454;background:#fff;font:14px/1.45 system-ui,sans-serif;overflow:hidden;color-scheme:light}.ca02 *{box-sizing:border-box}.ca02 button,.ca02 input{font:inherit;color:inherit;cursor:pointer;border:1px solid #dae4ef;border-radius:8px;background:white;padding:6px 11px}.ca02 button:hover{background:#e3efff;color:#154f9e}.ca02 .bar,.ca02 .controls,.ca02 .foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 17px}.ca02 .bar strong{font-size:19px}.ca02 small{color:#577089}.ca02 .finder{position:relative;margin-left:auto;width:min(44%,230px);z-index:5}.ca02 input{width:100%;cursor:text;background:#f4f7fb}.ca02 .results:not(:empty){background:#fff;position:absolute;left:0;right:0;top:105%;box-shadow:0 6px 24px #21335622;max-height:245px;padding:6px;border-radius:10px;overflow:auto}.ca02 .results button{display:block;border:0;text-align:left;width:100%}.ca02 .primary{background:#204d91;color:white}.ca02 .controls{padding-top:0;font-size:13px;gap:5px}.ca02 .stage{position:relative;flex:1;overflow:hidden;touch-action:none;cursor:grab;background:radial-gradient(#dce5f0 1px,transparent 1px) 0 0/19px 19px,#f6f9fc;border-block:1px solid #e4eaf1;user-select:none}.ca02 .stage:active{cursor:grabbing}.ca02 .scene{position:absolute;transform-origin:0 0}.ca02 .nd{position:absolute;display:flex;align-items:center;width:184px;height:56px;background:#ecfbf6;border:1.5px solid #69b7a7;box-shadow:0 3px 6px #1d536909;border-radius:13px;color:#165849;padding:0 7px}.ca02 .nd.plan{background:#eaf2ff;border-color:#809ed5;color:#1c437d}.ca02 .nd.selected{background:#194b96;color:white;border-color:#194b96;box-shadow:0 0 0 4px #186cee1c}.ca02 .nd .label{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;flex:1;font-weight:600;font-size:15px;border:none;background:none;color:inherit;line-height:21px;padding:0 2px}.ca02 .fold{font-size:18px;line-height:23px;width:25px;padding:0;border-radius:50%;color:#204d91}.ca02 .zooms{position:absolute;bottom:10px;right:12px;display:flex;gap:2px;background:#fff;padding:3px;border-radius:10px;box-shadow:0 2px 12px #194b961a}.ca02 .zooms button{border:none;font-size:13px}.ca02 .foot{font-size:13px;max-height:100px;overflow:auto}.ca02 .foot span{color:#4f687d;flex:1;min-width:180px}@media(max-width:550px){.ca02 .bar small{display:none}.ca02 .bar,.ca02 .controls,.ca02 .foot{padding:8px}.ca02 .controls button,.ca02 .bar button{padding:5px 7px;font-size:12px}.ca02 .bar strong{font-size:16px}}"
const atlasGlossary={
 patchcore:['用正常图像的局部特征建立记忆库，保留有代表性的样本。检测时查询最相似的正常特征，距离越远，局部越可疑。','记样本 · 找最近邻','Roth 等 · arXiv 2106.08265'],
 padim:['为每个空间位置的正常特征拟合多元高斯分布。检测时用马氏距离衡量当前特征偏离该位置正常分布的程度。','记分布 · 看同一位置的偏离','Defard 等 · arXiv 2011.08785'],
 resnet:['使用残差块的深层网络。主分支学习对输入的修正，再与捷径分支的输出相加。','关键是相加，不是通道拼接。'],
 'resnet单元':['主分支学习残差 F(x)，恒等捷径保留输入 x，两路逐元素相加。形状不一致时可用投影捷径。','恒等捷径下，加法输出是 F(x) + x。'],
 'u-net':['用于像素级分割的编码器与解码器网络。原始 U-Net 将对应尺度的编码特征裁剪后与上采样特征按通道拼接。','拼接保留定位细节。']
}
function recall(g,n){
 const title=n.title.trim(),key=title.toLowerCase().replace(/\s+/g,'')
 const entry=Object.hasOwn(atlasGlossary,key)?atlasGlossary[key]:null
 if(n.gloss)return [n.gloss,'课堂图注','']
 if(n.summary?.trim())return [n.summary.trim(),'Plan 摘要','']
 if(entry)return [entry[0],entry[2]||'内置概念卡',entry[1]]
 if(n.excerpt)return [n.excerpt,'课堂原文摘录','']
 const lines=g.edges.filter(e=>e.a===n.id||e.b===n.id).slice(0,2).map(e=>g.nodes.get(e.a).title+' → '+e.r+' → '+g.nodes.get(e.b).title)
 return [lines.join('\n')||'当前课堂尚未记录这个概念的简介。','暂无定义 · 仅显示已知关系','']
}
function readAtlas(view){
 const parts=view.transcript.filter(m=>m.role==='assistant').flatMap(m=>m.parts||[])
 const tree=parts.findLast(p=>p.type==='tool-plan_init'&&p.output?.ok&&p.output.tree)?.output.tree
 const nodes=new Map(),titles=new Map(),edges=[],seen=new Set()
 function add(id,title,plan=false,summary=''){
  if(!nodes.has(id))nodes.set(id,{id,title,plan,summary,out:[],inc:[]})
  if(!titles.has(title))titles.set(title,id)
 }
 function link(a,b,r,plan=false){
  let key=JSON.stringify([a,b,r])
  if(!nodes.has(a)||!nodes.has(b)||a===b||seen.has(key))return
  seen.add(key);edges.push({a,b,r,plan});nodes.get(a).out.push(b);nodes.get(b).inc.push(a)
 }
 for(let n of tree?.nodes||[])add(n.id,n.title,true,n.summary)
 for(let e of tree?.edges||[])link(e.from,e.to,'前置于',true)
 for(let p of parts)if(p.type==='text')for(let block of p.text.matchAll(/\x60{3}mermaid\s*\n([\s\S]*?)\x60{3}/gi)){
  const ids=new Map()
  for(let [,id,label] of block[1].matchAll(/([\w-]+)\s*\[\s*"?([^"\]]+)"?\s*\]/g)){
   const t=label.replace(/<br\s*\/?>/gi,' ').trim(),k=titles.get(t)??'@'+t
   ids.set(id,k);add(k,t)
  }
  for(let [,id,desc] of block[1].matchAll(/^\s*%%\s*atlas\s+([\w-]+)\s*[:：]\s*([^\r\n]+)/gmi)){
   const node=nodes.get(ids.get(id));if(node)node.gloss=desc.trim().slice(0,320)
  }
  for(let l of block[1].split(/[\n;]/)){
   const m=l.replace(/\[.*?\]/g,'').trim().match(/^([\w-]+?)\s*-->\s*(?:\|([^|]+)\|\s*)?([\w-]+)$/)
   if(m)link(ids.get(m[1])??m[1],ids.get(m[3])??m[3],m[2]?.trim()||'关联')
  }
 }
 const prose=parts.filter(p=>p.type==='text').map(p=>p.text.replace(/\x60{3}[\s\S]*?\x60{3}/g,'')).join('\n').replace(/\*\*/g,'').split(/[\n。！？]/).map(t=>t.trim()).filter(t=>t.length>5&&t.length<=168)
 for(let n of nodes.values())if(n.title.length>=2&&!n.gloss&&!n.summary)n.excerpt=prose.findLast(t=>t.toLowerCase().startsWith(n.title.toLowerCase())&&/^\s*(是|指|通过|用于|利用|使用|将|把|采用|表示|[:：]|is |uses )/i.test(t.slice(n.title.length)))
 // Prefer direct mentions in explanatory text, then a tagged teaching check.
 const clean=t=>t.replace(/\x60{3}[\s\S]*?\x60{3}/g,'').replace(/\*\*|^#+\s*/gm,'').trim()
 const sentences=t=>clean(t).split(/[\n。！？]/).map(s=>s.trim()).filter(s=>s.length>=10&&s.length<=155&&!/^(你选|你答|你的|上题|以下|接下来|下面|请|现在|我会|你刚)/.test(s)&&!s.includes('|'))
 const mentions=parts.filter(p=>p.type==='text').flatMap(p=>sentences(p.text))
 for(const n of nodes.values()){
  if(!n.excerpt&&n.title.length>=2)n.excerpt=mentions.find(t=>t.includes(n.title)&&/是|指|表示|意味|用于|取决于|通过|决定|描述|衡量|计算|形成|包含|负责|定义|称为|等于/.test(t))
 }
 let nearby=[]
 for(const p of parts){
  if(p.type==='text')nearby.push(...sentences(p.text))
  const input=p.pluginQuestion?.input??p.input
  if(!['tool-quiz','tool-explain'].includes(p.type)&&!p.pluginQuestion)continue
  const n=nodes.get(input?.nodeId)
  if(n&&input.type==='check'&&!n.excerpt){
   const grams=new Set(Array.from(n.title).slice(1).map((_,i)=>n.title.slice(i,i+2)))
   const score=t=>[...grams].reduce((v,x)=>v+Number(t.includes(x)),0)
   const choice=nearby.filter(t=>score(t)>0).sort((a,b)=>score(b)-score(a))[0]
   if(choice)n.excerpt=choice
  }
  nearby=[]
 }
 const current=parts.map(p=>p.pluginQuestion?.input?.nodeId??(['tool-quiz','tool-explain'].includes(p.type)?p.input?.nodeId:null)).findLast(k=>nodes.has(k))
 const roots=[],prev=new Map(),depth=new Map()
 function visit(start){
  let queue=start.slice()
  for(let k of start){roots.push(k);depth.set(k,0)}
  for(let k of queue)for(let b of nodes.get(k).out)if(!depth.has(b)){
   depth.set(b,depth.get(k)+1);prev.set(b,k);queue.push(b)
  }
 }
 visit([...nodes.keys()].filter(k=>!nodes.get(k).inc.length))
 for(let k of nodes.keys())if(!depth.has(k))visit([k])
 return {nodes,edges,current,roots,prev,depth}
}
function layout(g,closed){
 const {nodes,edges,roots}=g
 let ids=new Set(roots)
 for(let a of ids)if(!closed.has(a))for(let b of nodes.get(a).out)ids.add(b)
 const links=edges.filter(e=>ids.has(e.a)&&ids.has(e.b)&&!closed.has(e.a))
 const rank=new Map([...ids].map(k=>[k,0])),done=new Set(),degree=new Map([...ids].map(k=>[k,0]))
 for(let e of links)degree.set(e.b,degree.get(e.b)+1)
 const q=[...ids].filter(k=>!degree.get(k))
 while(done.size<ids.size){
  if(!q.length)q.push([...ids].find(k=>!done.has(k)))
  const a=q.shift();if(done.has(a))continue
  done.add(a)
  if(!closed.has(a))for(let b of nodes.get(a).out)if(!done.has(b)){
   rank.set(b,Math.max(rank.get(b),rank.get(a)+1));degree.set(b,degree.get(b)-1)
   if(!degree.get(b))q.push(b)
  }
 }
 const rows=[],pos=new Map()
 for(let k of ids)(rows[rank.get(k)]??=[]).push(k)
 let span=0
 for(let [i,row] of rows.entries()){
  const mean=k=>{let ps=nodes.get(k).inc.map(a=>pos.get(a)).filter(Boolean);return ps.reduce((n,p)=>n+p.x,0)/(ps.length||1)}
  row.sort((a,b)=>mean(a)-mean(b))
  span=Math.max(span,row.length)
  row.forEach((k,j)=>pos.set(k,{x:(j-(row.length-1)/2)*222,y:i*119+43}))
 }
 const w=span*222+30,h=Math.max(100,rows.length*119-30)
 for(let p of pos.values())p.x+=w/2
 return {pos,w,h,links}
}
function mountAtlas(host,view,close,download){
 const g=readAtlas(view),{nodes,depth,current,prev}=g
 function el(p,tag,t='',cl=''){let x=document.createElement(tag);x.className=cl;x.textContent=t;p.append(x);return x}
 function btn(p,t,fn,cl=''){let x=el(p,'button',t,cl);x.type='button';x.onclick=fn;return x}
 function svg(p,name,attrs,t){let x=document.createElementNS('http://www.w3.org/2000/svg',name);for(let [k,v] of Object.entries(attrs))x.setAttribute(k,v);if(t)x.textContent=t;p.append(x);return x}
 let root=el(host,'section','','ca02')
 el(root,'style',STYLE+".ca02 .quick{position:absolute;z-index:4;width:min(300px,calc(100% - 16px));max-height:calc(100% - 16px);overflow:hidden;padding:15px 17px;border-radius:15px;box-shadow:0 10px 34px #0c234432,0 1px 4px #0c234424;background:#112d4b;color:#f4f8ff;pointer-events:none;font:14px/1.65 system-ui;overflow-wrap:anywhere;white-space:pre-line;text-align:left}.ca02 .quick small{display:block;font-size:11px;color:#a9c4df}.ca02 .quick strong{display:block;font-size:19px;margin:3px 0 5px;color:white}.ca02 .quick b{display:block;color:#7ee4cb;border-top:1px solid #ffffff30;margin-top:9px;padding-top:8px;font-size:13px}.ca02 .quick[hidden]{display:none}.ca02 .nd:has(.label:hover),.ca02 .nd:focus-within{box-shadow:0 0 0 4px #3e7dd62e}.ca02 .foot{min-height:72px;height:72px;flex-shrink:0;align-content:flex-start}")
 const bar=el(root,'div','','bar'),brand=el(bar,'strong','知识关联'),meta=el(bar,'small')
 const finder=el(bar,'div','','finder'),input=el(finder,'input'),results=el(finder,'div','','results')
 input.placeholder='搜索知识点…';input.setAttribute('aria-label','搜索知识点')
 if(download)btn(bar,'导出插件',download,'primary')
 if(close)btn(bar,'返回课堂',close,'primary')
 let tools=el(root,'div','','controls')
 let closed=new Set(),active=current,scale=1,x=0,y=0,map,drag
 function level(n){closed=new Set([...depth].filter(([k,d])=>d>=n).map(([k])=>k));active=null;paint()}
 btn(tools,'收至主干',()=>level(1))
 btn(tools,'展开一层',()=>{for(let k of map.pos.keys())closed.delete(k);paint()})
 btn(tools,'全部展开',()=>level(Infinity))
 if(current)btn(tools,'当前知识点',()=>locate(current))
 const stage=el(root,'div','','stage'),scene=el(stage,'div','','scene')
 const zooms=el(stage,'div','','zooms')
 btn(zooms,'−',()=>zoom(.8));const ratio=btn(zooms,'',()=>fit());btn(zooms,'＋',()=>zoom(1.25));btn(zooms,'适配',()=>fit())
 const foot=el(root,'div','','foot')
 const card=el(stage,'aside','','quick')
 card.hidden=true;card.id='atlas-tip-'+Math.random().toString(36).slice(2);card.setAttribute('role','tooltip')
 let timer,owner
 function hide(){
  clearTimeout(timer);card.hidden=true
  if(owner)owner.removeAttribute('aria-describedby')
  owner=null
 }
 function reveal(button,n,delay=210){
  hide()
  if(drag)return
  owner=button
  timer=setTimeout(()=>{
   if(!button.isConnected||drag||owner!==button)return
   const [text,source,hint]=recall(g,n)
   card.replaceChildren()
   el(card,'small','概念速览   /   '+source)
   el(card,'strong',n.title)
   el(card,'div',text.length>180?text.slice(0,179)+'…':text)
   if(hint)el(card,'b',hint)
   card.hidden=false
   button.setAttribute('aria-describedby',card.id)
   const s=stage.getBoundingClientRect(),b=button.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight
   const left=b.left-s.left,right=b.right-s.left,top=b.top-s.top,bottom=b.bottom-s.top
   const clamp=(a,max)=>Math.max(8,Math.min(a,max-8))
   let px=(left+right-w)/2,py=top-h-12
   if(py<8){py=bottom+12;if(py+h>s.height-8){px=right+w+18<s.width?right+12:left-w-12;py=(top+bottom-h)/2}}
   card.style.left=clamp(px,s.width-w)+'px';card.style.top=clamp(py,s.height-h)+'px'
  },delay)
 }
 function attach(button,n){
  button.onpointerenter=e=>{if(e.pointerType!=='touch')reveal(button,n)}
  button.onpointerleave=()=>{if(owner===button)hide()}
  button.onfocus=()=>{if(button.matches(':focus-visible'))reveal(button,n,0)}
  button.onblur=()=>{if(owner===button)hide()}
  button.onkeydown=e=>{if(e.key==='Escape'&&owner===button){e.stopPropagation();hide()}}
 }
 function transform(){hide();scene.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';ratio.textContent=Math.round(scale*100)+'%'}
 function fit(){let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;scale=Math.max(.12,Math.min(1.22,(w-16)/map.w,(h-58)/map.h));x=(w-map.w*scale)/2;y=(h-48-map.h*scale)/2;transform()}
 function zoom(by,cx=stage.clientWidth/2,cy=stage.clientHeight/2){let z=Math.max(.1,Math.min(2.6,scale*by));x=cx-(cx-x)*z/scale;y=cy-(cy-y)*z/scale;scale=z;transform()}
 function locate(k){
  for(let p=prev.get(k);p!==undefined;p=prev.get(p))closed.delete(p)
  active=k;input.value='';results.replaceChildren();paint()
  let c=map.pos.get(k);scale=Math.max(scale,.94);x=stage.clientWidth/2-c.x*scale;y=(stage.clientHeight-44)/2-c.y*scale;transform()
 }
 function paint(adapt=true){hide();
  map=layout(g,closed);const {pos,w,h,links}=map
  if(!pos.has(active))active=null
  scene.replaceChildren();scene.style.width=w+'px';scene.style.height=h+'px'
  meta.textContent=pos.size+' / '+nodes.size+' 个节点'
  const lines=svg(scene,'svg',{width:w,height:h,style:'overflow:visible'})
  const labels=[]
  for(const e of links){
   const a=pos.get(e.a),b=pos.get(e.b),hot=active===e.a||active===e.b
   const color=hot?'#1268ce':e.plan?'#6482b7':'#419889'
   let top=a.y+28,bot=b.y-31,mid=(top+bot)/2
   let sx=a.x,tx=b.x,ly=mid,lx=(sx+tx)/2
   let d='M'+sx+' '+top+' C'+sx+' '+mid+' '+tx+' '+mid+' '+tx+' '+bot
   if(bot-top>90||bot<top){
    const rail=Math.min(w-8,Math.max(sx,tx)+108)
    d='M'+sx+' '+top+' Q'+sx+' '+(top+20)+' '+rail+' '+(top+20)+' L'+rail+' '+(bot-19)+' Q'+tx+' '+(bot-19)+' '+tx+' '+bot
    lx=(rail+tx)/2;ly=bot-14
   }
   const line=svg(lines,'path',{d,fill:'none',stroke:color,'stroke-width':hot?2.6:1.65,'stroke-dasharray':e.plan?'5 4':'none'})
   svg(line,'title',{},nodes.get(e.a).title+' → '+e.r+' → '+nodes.get(e.b).title)
   svg(lines,'path',{d:'M'+(tx-5)+' '+(bot-5)+' l5 9 5 -9Z',fill:color})
   labels.push({lx,ly,color,r:e.r})
  }
  for(const {lx,ly,color,r} of labels){
   let t=[...r].length>11?[...r].slice(0,10).join('')+'…':r
   let tag=svg(lines,'text',{x:lx,y:ly+4,'text-anchor':'middle',fill:color,'font-size':13,'font-weight':600,stroke:'#f6f9fc','stroke-width':7,'paint-order':'stroke','stroke-linejoin':'round'},t)
   svg(tag,'title',{},r)
  }
  for(const [k,p] of pos){
   const n=nodes.get(k),folded=closed.has(k)
   let box=el(scene,'div','','nd '+(n.plan?'plan ':'')+(active===k?'selected':''))
   box.style.left=(p.x-92)+'px';box.style.top=(p.y-28)+'px'
   function toggle(){active=k;if(folded)closed.delete(k);else closed.add(k);paint()}
   const main=btn(box,n.title,()=>{if(folded&&n.out.length)toggle();else{active=k;paint(false)}},'label')
   attach(main,n)
   if(n.out.length){
    let fold=btn(box,folded?'＋':'−',toggle,'fold')
    fold.setAttribute('aria-expanded',String(!folded));fold.setAttribute('aria-label',(folded?'展开':'收起')+n.title)
   }
  }
  foot.replaceChildren()
  if(!nodes.size)el(foot,'span','暂无 Plan 或课堂关系图。生成后重新打开。')
  else if(active){let n=nodes.get(active);el(foot,'strong',n.title);el(foot,'span',recall(g,n)[0])}
  else el(foot,'span','悬停速览 · 点击查看详情 · 蓝色虚线为前置关系，绿色实线为课堂关系。')
  if(adapt)fit()
 }
 input.oninput=()=>{results.replaceChildren();let q=input.value.toLowerCase().trim();if(!q)return
  const score=n=>n.title.toLowerCase()===q?0:n.title.toLowerCase().includes(q)?1:recall(g,n)[0].toLowerCase().includes(q)?2:3
  for(let n of [...nodes.values()].filter(n=>score(n)<3).sort((a,b)=>score(a)-score(b)))btn(results,n.title,()=>locate(n.id))
  if(!results.childElementCount)el(results,'small','没有匹配的知识点')
 }
 input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click();if(e.key==='Escape'&&input.value){e.stopPropagation();input.value='';results.replaceChildren()}}
 stage.onpointerdown=e=>{hide();results.replaceChildren();if(e.target.closest('button')||e.button!==0)return;stage.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y]}
 stage.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];transform()}}
 stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>{drag=null}
 stage.ondblclick=e=>{if(!e.target.closest('button'))fit()}
 stage.addEventListener('wheel',e=>{e.preventDefault();let r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false})
 for(let [k,d] of depth)if(d>=(download?4:3))closed.add(k)
 for(let p=prev.get(current);p!==undefined;p=prev.get(p))closed.delete(p)
 paint();let observer=new ResizeObserver(fit);observer.observe(stage)
 return ()=>{hide();observer.disconnect();root.remove()}
}
export function activate(ctx){
 let panel
 ctx.registerAction({id:'explore',name:'知识关联',icon:'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M12 7v4H5v5m7-5h7v5"/><circle cx="12" cy="4" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/></svg>',run(a){
 if(a.surface!=='session')return
 panel?.dispose()
 panel=ctx.ui.openSurface(a.surfaceTarget,{title:'知识关联',background:'opaque',content:host=>mountAtlas(host,a.view,()=>panel?.dispose())},{signal:ctx.signal})
 }})
 ctx.placeAction({id:'atlas-top',actionId:'explore',location:'top-bar',sessions:['teaching']})
}
