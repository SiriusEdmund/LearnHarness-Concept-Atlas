const fs=require('fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const js=read('concept-atlas/dist/main.js').replace('export function activate','function activate')
const code=read('Atlas.html').split('<script type="module">')[1].split('</script>')[0]
new Function(code)
assert(code.includes(js))
assert.deepEqual(Buffer.from(code.match(/application\/zip;base64,([^']+)/)[1],'base64'),fs.readFileSync('Concept-Atlas.zip'))
let tick
class E{
 constructor(tag){
  this.tag=tag;this.children=[];this.style={setProperty(k,v){this[k]=v}}
  this.clientWidth=820;this.clientHeight=674;this.offsetWidth=300;this.offsetHeight=166
  this.attributes={};this.isConnected=true;this.events={}
  const classes=new Set()
  this.classList={add:(...v)=>v.forEach(c=>classes.add(c)),remove:(...v)=>v.forEach(c=>classes.delete(c)),toggle:(c,t)=>t?classes.add(c):classes.delete(c),contains:c=>classes.has(c)}
 }
 append(x){this.children.push(x)}
 remove(){this.isConnected=false}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attributes[k]=v}
 removeAttribute(k){delete this.attributes[k]}
 addEventListener(k,fn){this.events[k]=fn}
 click(){this.onclick()}
 querySelector(t){return this.children.find(x=>x.tag===t)}
 getBoundingClientRect(){return this.tag==='button'?{left:721,right:805,top:220,bottom:270}:{left:0,top:0,right:820,height:674,width:820}}
 getContext(){return {measureText:s=>({width:measure(s)})}}
}
const measure=s=>[...s].reduce((v,c)=>v+(c.charCodeAt(0)>255?15:8.6),0)
const doc={createElement:t=>new E(t),createElementNS:(_,t)=>new E(t)}
const api=new Function('document','ResizeObserver','setTimeout','clearTimeout',js+'\n'+read('src/demo.js')+';return {view,readAtlas,parseDiagram,recall,mountAtlas,layout,pathFor,activate,related,around}')(doc,class{observe(){}disconnect(){}},f=>{tick=f;return 1},()=>{tick=null})
const data=api.readAtlas(api.view)
const lecture=(text,plan)=>({transcript:[{role:'assistant',parts:[{type:'tool-plan_init',output:{ok:true,tree:plan}},{type:'text',text}]}]})
const plan={nodes:[{id:'old',title:'学习路线'},{id:'plan',title:'本课练习'}],edges:[{from:'old',to:'plan'}]}
assert.equal(api.readAtlas(lecture('',plan)).nodes.size,0)
assert.deepEqual(api.readAtlas({transcript:[...api.view.transcript,...lecture('',plan).transcript]}).edges,data.edges)
const expected=[['CNN','卷积'],['CNN','U-Net'],['CNN','ResNet'],['CNN','下采样'],['U-Net','跳跃连接'],['ResNet','跳跃连接'],['下采样','池化'],['下采样','步幅卷积'],['ResNet','PaDiM'],['ResNet','PatchCore'],['PatchCore','最近邻距离'],['PaDiM','马氏距离']]
const overview=data.edges.filter(e=>data.main.has(e.a)&&data.main.has(e.b))
assert.equal(data.main.size,12);assert.equal(overview.length,expected.length)
for(const [x,y] of expected)assert(overview.some(e=>e.a===data.key(x)&&e.b===data.key(y)&&e.r))
assert.equal(data.key('UNet'),data.key('U-Net'))
assert.notEqual(data.key('卷积核'),data.key('特征图'))
assert.equal(api.around(data,data.key('CNN'),100).size,data.nodes.size)
const mermaid=body=>'```mermaid\ngraph TD\n'+body+'\n```'
const example=api.readAtlas(lecture(mermaid('A["输入图像"] -->|使用| B["卷积核 1"] -->|输出| C["特征图 1"]')+'\n'+mermaid('A["ResNet-50"] -->|包含| B["残差块"]')))
assert(example.key('ResNet-50'));assert(!example.key('卷积核 1'));assert(!example.key('特征图 1'))
const general=api.readAtlas(lecture(mermaid('A["数据库"] -->|包含| B["数据表"]\n%% atlas B: 数据表由行与列组成。')+'\n'+mermaid('X["数据表"] -->|包含| Y["字段"]')+'\n索引依赖数据表。'))
assert.equal(general.nodes.size,4);assert.equal(general.edges.length,3);assert(api.recall(general,general.nodes.get(general.key('数据表')))[0].includes('行与列'))
const custom=api.readAtlas(lecture(''),{edges:[['光合作用','产生','氧气',true],['光合作用','利用','光能',true],['下一步','前置于','学习路线',false]],notes:[['氧气','一种气体。']]})
assert.equal(custom.nodes.size,3)
for(const g of [data,custom,general]){
 const sets=[g.main,new Set(g.nodes.keys()),...[...g.nodes.keys()].map(id=>api.around(g,id))]
 for(const set of sets){
  const {pos,edges}=api.layout(g,set,measure)
  assert.equal(pos.size,set.size);assert(edges.every(e=>e.r&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&!/NaN|undefined|Infinity/.test(api.pathFor(e.points))))
  const rects=[...pos.values(),...edges]
  for(const a of rects)for(const b of rects)if(a!==b)
   assert(Math.abs(a.x-b.x)>=(a.width+b.width)/2-.01||Math.abs(a.y-b.y)>=(a.height+b.height)/2-.01,'label overlap')
 }
}
let root=new E('root'),action,dispose
const all=x=>[x,...x.children.flatMap(all)]
const find=t=>all(root).find(x=>x.tag==='button'&&x.attributes['aria-label']===t)
const byClass=t=>all(root).find(x=>x.className===t)
const nodes=()=>all(root).filter(e=>e.className==='word')
const calls=[]
api.activate({registerAction:a=>action=a,placeAction:p=>assert.equal(p.location,'top-bar'),call:async op=>{calls.push(op);return {model:null}},ui:{openSurface:(t,p)=>{dispose=p.content(root);return {dispose}}}})
assert.equal(action.name,'Concept Atlas')
const manifest=JSON.parse(read('concept-atlas/dist/manifest.json'))
assert.equal(manifest.name,action.name)
assert.match(manifest.description,/^[A-Za-z].+\n[一-龥]/)
action.run({surface:'session',surfaceTarget:{},view:api.view})
assert.deepEqual(calls,['inspect']);assert.equal(nodes().length,12)
find('放大').click()
const scene=byClass('scene'),tip=byClass('tip'),pose=scene.style.transform
function hover(name,expected){
 const b=find(name),anchor=scene.style.transform
 b.onpointerenter({pointerType:'mouse'});assert(tip.hidden);tick();assert(!tip.hidden)
 assert(tip.children.some(x=>x.textContent.includes(expected)),name)
 assert(parseInt(tip.style.left)<=512);assert.equal(anchor,scene.style.transform)
 b.onpointerleave();assert(tip.hidden)
}
const search=term=>{let input=all(root).find(e=>e.tag==='input');input.value=term;input.oninput();input.onkeydown({key:'Enter'})}
hover('PatchCore','记忆库');hover('PaDiM','马氏距离')
find('跳跃连接').click();assert.equal(nodes().length,5)
for(const t of ['ResNet','U-Net','通道拼接','逐元素相加'])assert(find(t))
find('返回').click();assert.equal(pose,scene.style.transform)
find('展开：ResNet').click();assert(find('残差块'));find('展开：残差块').click();assert(find('恒等映射'))
find('收起：ResNet').click();assert(!find('残差块'));assert(find('跳跃连接'))
find('核心关系').click();find('展开：卷积').click()
hover('卷积核','权重');hover('特征图','响应')
search('resnet unit');assert(find('残差块'));find('延伸一层').click();assert(find('逐元素相加'))
find('全部关系').click();assert.equal(nodes().length,data.nodes.size)
find('切换明暗').click();assert(byClass('ca5').classList.contains('night'))
find('关系来源').click();assert.equal(byClass('facts').children.length,data.edges.length)
find('关闭').click();find('返回课堂').click();assert(!root.children[0].isConnected)
api.mountAtlas(new E('host'),{transcript:[]})()
console.log('PASS · Plan isolation, typed links, layout, merge, focus, zoom, expand, hover, search, theme and source list')
async function backendTest(){
 const path=require('node:path'),os=require('node:os'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-unit-'))
 const backend=require('./concept-atlas/dist/backend.cjs'),ops={},signal=new AbortController().signal
 const session={settings:{model:{provider:'fixture',id:'test'}},messages:[{role:'assistant',content:[{type:'text',text:'正文'},{type:'thinking',thinking:'private'},{type:'toolCall',name:'plan_init',arguments:{nodes:['private']}}]},{role:'user',content:'private'}]}
 let count=0
 try{
  backend.activate({signal,dataDirectory:tmp,handle:(n,f)=>{ops[n]=f},learning:{getSession:id=>id==='demo'?session:null},inference:{complete:async req=>{
   ++count;assert.equal(req.purpose,'user');assert(!JSON.stringify(req).includes('private'));assert.equal(JSON.parse(req.context.messages[0].content[0].text).讲解[0].摘要,'正文')
   return {stopReason:'stop',content:[{type:'text',text:JSON.stringify({edges:[['电流','产生','磁场',true]],notes:[['电流','电荷定向移动。']]})}]}
  }}})
  const params={sessionId:'demo'},info=ops.inspect(params)
  assert.equal(info.cached,null);assert.equal(count,0)
  await assert.rejects(ops.extract(params));assert.equal(count,0)
  const ok={...params,version:info.version,consent:true}
  const modelData=await ops.extract(ok);assert.equal(count,1)
  assert.deepEqual(ops.inspect(params).cached,modelData)
  session.messages[0].content[0].text='新正文'
  assert.equal(ops.inspect(params).cached,null)
  await assert.rejects(ops.extract(ok));assert.equal(count,1)
  console.log('PASS · mock inference, explicit confirmation, teacher-only context, version-bound cache')
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
backendTest().catch(err=>{console.error(err);process.exitCode=1})

function semanticsTest(){
 const diagrams=mermaid('A["燃料采购（能力类）"] -->|包含| B["采购计划管理（能力组）"]\nB -->|包含| C["煤炭需求预测（业务能力）"]')
 const g=api.readAtlas(lecture(diagrams))
 assert.equal(g.cases.length,3)
 assert.equal(g.cases.at(-1).group,'燃料采购')
 assert(!g.key('煤炭需求预测（业务能力）'))
 assert(!g.edges.some(e=>/实例|正例|反例/.test(e.r)))
 const marked=api.readAtlas(lecture(mermaid('A["结构图"] -->|展示| B["隐含信息"]\n%% atlas-type A B | 应用\n%% atlas-related B\n%% atlas-case A | 反例 | 建筑 | 收据 | 没有结构信息。')))
 assert.equal(marked.edges[0].type,'应用')
 assert(marked.nodes.get(marked.key('结构图')).learned)
 assert(!marked.nodes.get(marked.key('隐含信息')).learned)
 assert(!marked.key('收据'))
 const later=api.readAtlas({transcript:[...lecture(mermaid('A["结构图"] -->|展示| B["隐含信息"]\n%% atlas-related B')).transcript,...lecture(mermaid('X["隐含信息"] -->|依赖| Y["语境"]')).transcript]})
 assert(later.nodes.get(later.key('隐含信息')).learned)
 const facts=api.readAtlas(lecture(mermaid('A["ResNet"] -->|包含| B["U-Net"]\nC["池化"] -->|等于| D["下采样"]\nE["设备"] -->|实例| F["主泵一号"]')))
 assert(!facts.key('主泵一号'));assert(facts.audit.length>=3)
 assert(!facts.edges.some(e=>e.r==='等于'||e.a===facts.key('ResNet')&&e.b===facts.key('U-Net')))
 assert.equal(facts.cases[0].item,'主泵一号')
 assert.equal(data.cases.length,3)
 console.log('PASS · example isolation, mappings, provenance, status transition and rule corrections')
}
semanticsTest()
async function reviewTest(){
 const path=require('node:path'),os=require('node:os'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-review-'))
 const msg=text=>({role:'assistant',content:[{type:'text',text}]})
 const session={settings:{model:{provider:'fixture',id:'model'}},messages:[msg('旧材料。'+('数据库包含表格。'.repeat(340)))]}
 const ops={},requests=[],empty={edges:[],notes:[],remove:[],cases:[]}
 let onEvent
 let result={...empty,edges:[['数据库','存储','记录',true,9,'组成']]}
 const params={sessionId:'lesson'}
 function run(s){return ops.extract({...params,mode:s.mode,consent:true,version:s.version})}
 try{
  require('./concept-atlas/dist/backend.cjs').activate({
   dataDirectory:tmp,events:{on:f=>onEvent=f},signal:new AbortController().signal,learning:{getSession:()=>session},handle:(k,f)=>ops[k]=f,
   inference:{complete:async req=>{
    const raw=req.context.messages[0].content[0].text
    requests.push(JSON.parse(raw))
    return {stopReason:'stop',content:[{type:'text',text:typeof result==='string'?result:JSON.stringify(result)}]}
   }}
  })
  onEvent({type:'turn-settled',chatId:'unopened'})
  assert.equal(fs.readdirSync(tmp).length,0)
  const s=ops.inspect(params)
  assert.equal(s.pending,1);assert(s.size<s.raw);assert.equal(requests.length,0)
  const base=await run(s);assert.equal(base.edges[0][4],0)
  const done=ops.inspect(params);assert.equal(done.pending,0);assert.equal(done.size,0)
  await assert.rejects(run(done));assert.equal(requests.length,1)
  session.messages.push(msg('数据表包含字段。'))
  onEvent({type:'turn-settled',chatId:'lesson'})
  const digest=JSON.parse(read(path.join(tmp,fs.readdirSync(tmp).find(f=>f.endsWith('.digest.json')))))
  assert.equal(digest.digests.length,2);assert.equal(requests.length,1)
  assert.equal(ops.refresh(params).length,2)
  const next=ops.inspect(params)
  assert.equal(next.pending,1);assert.deepEqual(next.cached,base)
  await assert.rejects(run({...next,mode:'global'}))
  result={...empty,edges:[['字段','依赖','数据表',false,2,'依赖']],cases:[['字段','正例','用户表','昵称','列名',88]]}
  const m=await run(next)
  assert.equal(requests[1].讲解.length,1);assert(!JSON.stringify(requests[1]).includes('旧材料'))
  assert.equal(m.edges.length,2);assert.equal(m.edges[1][4],2);assert.equal(m.cases[0][5],0)
  const full=ops.inspect({...params,mode:'global'})
  assert(full.size>next.size);assert.equal(full.pending,0)
  result='INVALID';await assert.rejects(run(full));assert.deepEqual(ops.inspect(params).cached,m)
  result={...empty,remove:[['数据库','存储','记录','理由'],['不在图内','包含','其他','忽略']]}
  const final=await run(full)
  assert.equal(requests.at(-1).讲解.length,2);assert.equal(final.edges.length,1)
  assert.equal(final.remove.length,1)
  assert.equal(ops.inspect(params).pending,0)
  session.settings.model.id='second';assert.equal(ops.inspect(params).cached,null)
  session.settings.model.id='model';session.messages[0]=msg('旧材料已修正。')
  assert.equal(ops.inspect(params).cached,null)
  session.messages=Array.from({length:100},(_,i)=>msg('第'+i+'段。'+'长讲解。'.repeat(250)))
  const large=ops.inspect({...params,mode:'global'})
  result=empty;await run(large);assert.equal(requests.at(-1).讲解.length,100)
  assert(requests.at(-1).讲解[50].摘要.includes('第50段'))
  console.log('PASS · scope-bound consent, no-op, append, correction, model isolation, failed review rollback, long lecture',large.raw,'->',large.size)
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
reviewTest().catch(err=>{console.error(err);process.exitCode=1})
async function uiReviewTest(){
 root=new E('host')
 const requests=[]
 let refresh,closed=false
 const dispose=api.mountAtlas(root,api.view,null,null,async(op,params)=>{
  requests.push([op,params])
  if(op==='refresh')return lecture('数据库包含表格。').transcript
  return op==='inspect'?{total:3,pending:0,model:'fixture',size:180,raw:222,version:'test'}:{edges:[],notes:[],last:{mode:'global',count:3,changes:0}}
 },f=>{refresh=f;return ()=>{closed=true}})
 find('案例 · 下采样').click()
 assert(!byClass('caseSide').hidden);find('查看映射').click()
 assert.equal(all(root).filter(x=>x.className==='caseItem').length,3)
 find('关闭案例').click()
 search('填充 1');assert(!byClass('caseSide').hidden)
 find('关闭案例').click()
 await find('增量审查').onclick();assert(!find('确认发送并审查'))
 await find('全局生成 / 更新').onclick()
 assert(!requests.some(r=>r[0]==='extract'))
 await find('确认发送并审查').onclick()
 assert.deepEqual(requests.at(-1),['extract',{consent:true,mode:'global',version:'test'}])
 await refresh();assert(find('表格'));assert(!find('下采样'))
 dispose();assert(closed)
 console.log('PASS · live refresh, sidebar, case search, manual review controls and confirmation')
}
uiReviewTest().catch(err=>{console.error(err);process.exitCode=1})

function offlineTest(){
 const host=new E('main')
 host.querySelector=sel=>all(host).find(x=>x.className===sel.slice(1))
 const docPreview={...doc,querySelector:()=>host}
 new Function('document','ResizeObserver',code)(docPreview,class{observe(){}disconnect(){}})
 const press=name=>all(host).find(e=>e.isConnected&&e.tag==='button'&&e.attributes['aria-label']===name).click()
 press('全局生成 / 更新')
 assert(all(host).some(x=>x.textContent?.startsWith('离线演示仅展示')))
 press('关闭')
 press('看业务能力示例')
 assert(all(host).some(x=>x.attributes['aria-label']==='案例 · 业务能力'))
 console.log('PASS · complete standalone HTML, local digest preview and business example')
}
offlineTest()
