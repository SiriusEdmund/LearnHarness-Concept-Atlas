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
assert.deepEqual(api.readAtlas(lecture(api.view.transcript[0].parts[0].text,plan)).edges,data.edges)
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
   ++count;assert.equal(req.purpose,'user');assert(!JSON.stringify(req).includes('private'));assert.equal(req.context.messages[0].content[0].text,'正文')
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
