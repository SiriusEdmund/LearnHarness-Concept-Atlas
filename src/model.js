// Classroom figures are local to one teaching step. They never add vertices to Plan.
function graphModel(){
 const nodes=new Map(), edges=[],seen=new Set()
 return {nodes,edges,add(id,title,summary=''){
  if(!nodes.has(id))nodes.set(id,{id,title,summary,out:[],inc:[]})
  return nodes.get(id)
 },link(a,b,r=''){
  const key=JSON.stringify([a,b,r])
  if(a===b||!nodes.has(a)||!nodes.has(b)||seen.has(key))return
  seen.add(key);edges.push({a,b,r});nodes.get(a).out.push(b);nodes.get(b).inc.push(a)
 }}
}
function label(s){
 return s.replace(/^["']|["']$/g,'').replace(/<br\s*\/?>/gi,' ').replace(/\s+/g,' ').trim()
}
function parseDiagram(body){
 const g=graphModel(),notes=new Map(),arcs=[]
 g.cases=[];g.related=new Set();g.types=new Map()
 const token=/^([\w-]+?)(?=\s|-->|\[|$)(?:\s*\[\s*(?:"([^"]+)"|([^\]]+))\s*\])?/
 for(let raw of body.split(/\n/)){
  const meta=raw.trim().match(/^%%\s*atlas-(case|related|type)\s+(.+)$/i)
  if(meta){
   const [id,...fields]=meta[2].split('|').map(s=>s.trim())
   if(meta[1]==='case'&&fields.length===4)g.cases.push([id,...fields])
   if(meta[1]==='related')g.related.add(id)
   if(meta[1]==='type'&&relationRules.some(([name])=>name===fields[0]))g.types.set(id,fields[0])
   continue
  }
  const comment=raw.trim().match(/^%%\s*atlas\s+([\w-]+)\s*[:：]\s*(.+)$/i)
  if(comment){notes.set(comment[1],comment[2]);continue}
  if(/^\s*%%/.test(raw))continue
  for(let s of raw.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/)){
   s=s.trim().replace(/^(?:graph|flowchart)\s+(?:LR|RL|TB|TD|BT)\b\s*/i,'')
   if(!s.includes('-->')&&!/^[\w-]+\s*\[/.test(s))continue
   let prior,relation
   while(s){
    let m=s.match(token);if(!m)break
    const id=m[1],t=m[2]||m[3]
    if(t)g.add(id,label(t))
    if(prior)arcs.push([prior,id,relation])
    prior=id;s=s.slice(m[0].length).trim()
    const arrow=s.match(/^-->\s*(?:\|([^|]+)\|\s*)?/)
    if(!arrow)break
    relation=label(arrow[1]||'');s=s.slice(arrow[0].length).trim()
   }
  }
 }
 for(let [id,note] of notes)if(g.nodes.has(id))g.nodes.get(id).gloss=note.slice(0,320)
 for(const edge of arcs){
  for(let id of edge.slice(0,2))if(!g.nodes.has(id)&&id.length>1)g.add(id,id)
  g.link(...edge)
 }
 return g
}
// Concept identity is independent of Mermaid IDs, Plan topics, and chronology.
const tidy=s=>String(s||'').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').trim().replace(/\s+/g,' ')
const norm=s=>tidy(s).toLowerCase().replace(/\s/g,'')
const notes=new Map(),aliases=new Map()
for(const row of conceptNotes.trim().split('\n')){
 const [title,kind,alt,desc]=row.split('|')
 const variants=alt?alt.split(','):[]
 notes.set(title,{title,kind,variants,desc})
 for(const t of [title,...variants])aliases.set(norm(t),title)
}
function canonical(t){return aliases.get(norm(t))||tidy(t)}
const boilerplate=/^(?:下一步|上一步|学习顺序|学习路线|后续主题|前置于|先学习|先学|学完|然后学习|前置知识|前置依赖|课程|例题|练习|章节|学习目标|第[一二三四五六七八九十\d]+[课章节步轮层])/
const exampleLabel=/^(?:(?:卷积核|特征图|样本|案例|示例|例子|例题|图像|输入|输出|参数|节点|通道|步骤|方案|区域)\s*[-#]?\s*[A-Z0-9一二三四五六七八九十甲乙丙丁]+|[\d.]+|[a-z])$/i
function validTerm(t){
 return t.length>0&&t.length<=40&&!exampleLabel.test(t)&&!boilerplate.test(t)&&!/[。！？，；：\n<>|]/.test(t)
}
function readAtlas(view,extra=null){
 const turns=teacherParts(view),text=turns.join('\n'),g=graphModel(),ids=new Map(),pairs=new Map()
 const strip=t=>t.replace(/\x60{3}[\s\S]*?\x60{3}/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|\x60/g,'')
 const prose=strip(text)
 g.audit=[];g.cases=[]
 const excluded=new Set((extra?.remove||[]).map(row=>edgeKey(...row)))
 const taught=new Set(),supplement=new Set(),caseIndex=new Map()
 let evidence='',explicitType=''
 const record=(what,why)=>g.audit.push([what,why,evidence])
 const raw=text.replace(/https?:\/\/\S+/g,'').replace(/^\s*%%.*$/gm,'')
 const core=new Set(),modelCore=new Set()
 const ensure=t=>{
  const name=canonical(t),key=norm(name),card=notes.get(name)
  if(ids.has(key))return g.nodes.get(ids.get(key))
  const id='c'+ids.size;ids.set(key,id)
  const n=g.add(id,name,card?.desc||'')
  Object.assign(n,{kind:card?.kind||'base',variants:card?.variants||[],origins:new Set()})
  return n
 }
 function addCase(t,kind,group,item,why,source){
  t=canonical(t)
  if(!validTerm(t)||!['正例','反例'].includes(kind)||!item||!group||item.length>90||group.length>85||why.length>240)return
  const key=JSON.stringify([t,kind,group,item])
  if(caseIndex.has(key))return
  const n=ensure(t),row={id:n.id,kind,group,item,why,source,evidence}
  if(source.startsWith('课堂')&&!supplement.has(norm(t)))taught.add(norm(t))
  n.origins.add(source);(n.cases??=[]).push(row);caseIndex.set(key,row);g.cases.push(row)
 }
 function fact(a,r,b,source,important=false){
  if(excluded.has(edgeKey(a,r,b)))return
  if(caseRelation.test(r)||inverseCase.test(r)){
   if(inverseCase.test(r))[a,b]=[b,a]
   addCase(a,r.includes('反例')?'反例':'正例',b,b,'',source)
   record(a+' · '+b,'已移入案例');return
  }
  for(const t of [a,b])if(numbered(t)){
   addCase(numbered(t),'正例','编号示例',t,'编号只区分本例中的对象。',source)
   record(t,'已归入「'+numbered(t)+'」的案例')
  }
  a=numbered(a)||a;b=numbered(b)||b
  a=canonical(a);b=canonical(b);r=tidy(r)
  if(!validTerm(a)||!validTerm(b)||!r||r.length>24||boilerplate.test(r)||/^(?:前置|关联|相关|后续|接着|包含步骤|先后|学习|依赖顺序)$/.test(r)||norm(a)===norm(b))return
  const fix=reviewRule(a,r,b)
  if(fix){
   record([a,r,b].join(' → '),fix.length?'改写为 '+fix.join(' → '):'已过滤不成立的包含关系')
   if(!fix.length)return
   ;[a,r,b]=fix
  }
  if(excluded.has(edgeKey(a,r,b)))return
  const x=ensure(a),y=ensure(b),key=edgeKey(a,r,b)
  x.origins.add(source);y.origins.add(source)
  if(!pairs.has(key)){
   g.link(x.id,y.id,r)
   const e=g.edges.at(-1);e.source=source;e.origins=new Set();e.evidence=new Set();e.type=explicitType||relationType(r);pairs.set(key,e)
  }
  const edge=pairs.get(key);edge.origins.add(source);if(evidence)edge.evidence.add(evidence);if(explicitType)edge.type=explicitType
  if(important){const set=source==='模型提炼'?modelCore:core;set.add(x.id);set.add(y.id)}
  return edge
 }
 // Local subject packs supply verified links absent from individual classroom drawings.
 const vision=/CNN|卷积神经网络|ResNet|U[ -]?Net|Patch\s*Core|PaDiM/i.test(raw)
 for(const [trigger,rows] of families){
  if(!trigger.test(raw))continue
  if(vision&&rows.includes('带符号误差'))continue
  if(!vision&&/^\s*\*?CNN/.test(rows)&&!rows.includes('ReLU'))continue
  for(let row of rows.trim().split('\n')){
   const main=row.startsWith('*')
   const [a,r,b]=row.replace(/^\*/,'').split('|')
   fact(a,r,b,'内置知识',main)
  }
 }
 if(vision&&/反向传播|梯度下降/.test(raw)){
  fact('CNN','训练时最小化','损失函数','内置知识')
  fact('模型参数','包括可学习的','卷积核','内置知识')
 }
 if(ids.has(norm('模型参数'))&&/参数误差/.test(raw)){
  fact('梯度下降','迭代改变','参数误差','内置知识')
  fact('参数误差','变化可用','递推式','内置知识')
 }
 if(ids.has(norm('递推式'))&&ids.has(norm('梯度下降')))fact('梯度下降','更新可写为','递推式','内置知识')
 if(ids.has(norm('PatchCore'))||ids.has(norm('PaDiM')))fact('CNN','典型架构','ResNet','内置知识',true)
 // Retain only explicit semantic arrows. Procedural flowcharts are not taxonomies.
 for(const [index,turn] of turns.entries()){
 evidence='讲解 '+(index+1)
 for(const block of turn.matchAll(/\x60{3}mermaid\s*\n([\s\S]*?)\x60{3}/gi)){
  const d=parseDiagram(block[1])
  const examples=new Map(),parents=new Map(),items=new Set()
  for(const e of d.edges){
   if(caseRelation.test(e.r))items.add(e.b)
   if(inverseCase.test(e.r))items.add(e.a)
  }
  for(const n of d.nodes.values()){
   const m=tidy(n.title).match(typedCase)
   if(m){examples.set(n.id,{item:m[1].trim(),type:m[2]});continue}
   ;(d.related.has(n.id)?supplement:taught).add(norm(canonical(n.title)))
  }
  for(const e of d.edges)if(examples.has(e.a)&&examples.has(e.b))parents.set(e.b,e.a)
  for(const [id,c] of examples){
   const chain=[],seen=new Set()
   for(let k=id;examples.has(k)&&!seen.has(k);k=parents.get(k)){seen.add(k);chain.unshift(examples.get(k).item)}
   addCase(c.type,'正例',chain[0],c.item,chain.length>1?chain.join(' → '):'案例中的'+c.type,'课堂图')
  }
  for(const [id,...fields] of d.cases)if(d.nodes.has(id))addCase(d.nodes.get(id).title,...fields,'课堂图注')
  for(const e of d.edges){
   const x=d.nodes.get(e.a),y=d.nodes.get(e.b)
   if(examples.has(e.a)||examples.has(e.b)||!e.r||/^(?:前向|反向|原样传递|上采样|下采样|跳跃连接[：:])/.test(e.r))continue
   if((items.has(e.a)||items.has(e.b))&&!caseRelation.test(e.r)&&!inverseCase.test(e.r)){
    record(x.title+' → '+y.title,'该图中的案例对象不进入概念层级')
    continue
   }
   explicitType=d.types.get(e.a+' '+e.b)||''
   fact(x.title,e.r,y.title,'课堂图')
   explicitType=''
  }
  for(const n of d.nodes.values()){
   const id=ids.get(norm(canonical(n.title)))
   if(id&&n.gloss)g.nodes.get(id).gloss=n.gloss
  }
 }
 // Quoted terms and short standalone definitions, across subjects. Never use co-occurrence as an edge.
 const phrase=/^([\p{L}0-9._+\-· ]{2,18}?)(属于|是一种|是指|是|包含|包括|分为|由|依靠|产生|构成|用于|衡量|决定|依赖于|依赖|使用|通过|可分为|可用于|采用|可以分为|反映|影响|描述)([\p{L}0-9._+\-· 、]{2,42})$/u
 for(let s of strip(turn).split(/[\n。；！？]/)){
  s=s.trim().replace(/^[-*•]\s*/,'').replace(/[“”「」《》]/g,'')
  if(!s||s.length>70||/^(?:你|我|先|再|请|我们|这|那|它|但|从|如果|对于|因此|当|例如|注意|假设|只要|可以|一个|一种|这里|现在|接下来|下面|为了|如何)/.test(s))continue
  const example=s.match(/^([\p{L}\d._+\- ]{2,24}?)(?:的)?(反例|正例|实例|示例|例子)(?:为|是|包括|[:：])(.{2,50})$/u)
  if(example){for(const item of example[3].split('、'))addCase(example[1],example[2]==='反例'?'反例':'正例',item,item,'','课堂文字');continue}
  if(/举例|例如|实例|反例|正例|示例/.test(s))continue
  let parts=s.match(phrase)
  if(!parts)continue
  let [,subject,r,object]=parts
  if(/(?:的|后|时|中|也|就|并|还|不|都|会|要|能|并非|不是|是否|可能|应该|一定|只是|需要|可能性)$/.test(subject)||/^(?:一个|一种|否|不|把|让|用|在|将|怎么|什么|多|指|为了|先|还|根据|可以)/.test(object))continue
  if(r==='由'){if(!object.endsWith('组成'))continue;object=object.slice(0,-2);r='组成部分'}
  for(const item of object.split(/、|以及|和/)){
   if(item.length>14||item.length<2||/怎样|如何|为什|哪里|的|在|了|着|会|可以|自己|每个|这样|一个|它|还是|[是否]|已经|没有/.test(item))continue
   if(vision&&!aliases.has(norm(subject))&&!aliases.has(norm(item)))continue
   if(r==='是指'||r==='是'||item.endsWith('组成')&&r!=='组成部分')continue
   taught.add(norm(canonical(subject)));taught.add(norm(canonical(item)))
   fact(subject,r,item,'课堂文字')
  }
 }
 }
 evidence=''
 for(const row of extra?.remove||[])record(row.slice(0,3).join(' → '),'模型建议移除 · '+row[3])
 for(const [t,k,group,item,why,ref] of extra?.cases||[]){
  evidence=ref?'讲解 '+ref+' · 模型整理':'模型补充 · 待核对'
  addCase(t,k,group,item,why,'模型提炼')
 }
 // Optional model data is validated again here before it can enter the canvas.
 for(const row of (Array.isArray(extra?.edges)?extra.edges:[])){
  if(!Array.isArray(row)||!row.slice(0,3).every(t=>typeof t==='string')||row.length<3)continue
  evidence=row[4]?'讲解 '+row[4]+' · 模型整理':'模型补充 · 待核对'
  explicitType=row[5]||''
  fact(row[0],row[1],row[2],'模型提炼',row[3]===true)
 }
 for(const row of (Array.isArray(extra?.notes)?extra.notes:[])){
  if(!Array.isArray(row)||typeof row[1]!=='string')continue
  const n=g.nodes.get(ids.get(norm(canonical(row[0]))))
  if(n&&!n.summary)n.modelNote=row[1].slice(0,200)
 }
 const sentences=prose.split(/[\n。！？]/).map(s=>s.trim()).filter(s=>s.length>6&&s.length<=152&&!/^(?:你|我|[-|#]|这道题|请)/.test(s))
 for(const n of g.nodes.values()){
  const names=[n.title,...n.variants]
  const mentioned=names.some(t=>t&&(/^[\w -]+$/.test(t)?new RegExp('\\b'+t+'\\b','i').test(prose):prose.includes(t)))
  n.learned=taught.has(norm(n.title))||(!supplement.has(norm(n.title))&&mentioned)
  if(!n.summary&&!n.modelNote&&!n.gloss)
   n.excerpt=sentences.find(t=>t.startsWith(n.title)&&/^\s*(?:是|指|通过|用于|使用|表示|意味着|描述|[:：]|is |uses )/i.test(t.slice(n.title.length)))
 }
 const marked=modelCore.size>=3?modelCore:core
 g.ids=ids;g.key=t=>ids.get(norm(canonical(t)))
 g.main=selectMain(g,marked)
 return g
}
function selectMain(g,marked){
 if(g.nodes.size<=14&&!marked.size)return new Set(g.nodes.keys())
 const rank=[...g.nodes.values()].sort((a,b)=>b.inc.length+b.out.length-a.inc.length-a.out.length)
 if(marked.size>=3&&marked.size<=16)return new Set(marked)
 const keys=new Set(),queue=[]
 for(const n of rank){
  if(keys.size>=14)break
  if(keys.has(n.id))continue
  queue.push(n.id)
  for(const k of queue){
   if(keys.size>=14)break
   if(keys.has(k))continue
   keys.add(k)
   const x=g.nodes.get(k);queue.push(...x.out,...x.inc)
  }
  queue.length=0
 }
 return keys
}
function recall(g,n){
 if(n.gloss)return [n.gloss,'课堂图注']
 if(n.summary)return [n.summary,'内置概念卡']
 if(n.modelNote)return [n.modelNote,'模型提炼 · 请核对']
 if(n.excerpt)return [n.excerpt,'课堂原文']
 return [g.edges.filter(e=>e.a===n.id||e.b===n.id).slice(0,3).map(e=>describe(g,e)).join('\n'),'已知关系']
}
function describe(g,e){return [g.nodes.get(e.a).title,e.r,g.nodes.get(e.b).title].join('  →  ')}
function related(g,id){const n=g.nodes.get(id);return new Set([...(n?.inc||[]),...(n?.out||[])])}
function around(g,id,hops=1){
 const s=new Set([id])
 while(hops-->0)for(const k of [...s])for(const v of related(g,k))s.add(v)
 return s
}
