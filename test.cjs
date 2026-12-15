const fs=require('fs'),assert=require('node:assert/strict')
const js=fs.readFileSync('concept-atlas/dist/main.js','utf8').replace('export function activate','function activate')
const html=fs.readFileSync('Atlas.html','utf8'),code=html.split('<script>')[1].split('</script>')[0]
new Function(code)
let tick
class E{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.clientWidth=620;this.clientHeight=600;this.offsetWidth=300;this.offsetHeight=166;this.attributes={};this.isConnected=true}
 append(x){this.children.push(x)}remove(){} replaceChildren(){this.children=[]}setAttribute(k,v){this.attributes[k]=v}removeAttribute(k){delete this.attributes[k]}addEventListener(){}get childElementCount(){return this.children.length}click(){this.onclick()}querySelector(t){return this.children.find(x=>x.tag===t)}
 getBoundingClientRect(){return this.tag==='button'?{left:520,right:600,top:220,bottom:270}:{left:0,top:0,height:600,width:620}}
}
const doc={createElement:t=>new E(t),createElementNS:(_,t)=>new E(t)}
let api=new Function('document','ResizeObserver','setTimeout','clearTimeout',js+'\n'+code.slice(code.indexOf('const tree={nodes:'),code.indexOf('const files='))+';return {anomaly,view,readAtlas,recall,mountAtlas,layout,activate}')(doc,class{observe(){}disconnect(){}},f=>{tick=f;return 1},()=>{tick=null})
let root=new E('root')
const all=x=>[x,...x.children.flatMap(all)],find=t=>all(root).find(x=>x.textContent===t&&x.tag==='button')
let action;api.activate({registerAction:a=>action=a,placeAction:p=>assert.equal(p.location,'top-bar'),ui:{openSurface:(t,p)=>{p.content(root);return {dispose(){}}}}})
action.run({surface:'session',surfaceTarget:{},view:api.anomaly})
let scene=all(root).find(e=>e.className==='scene'),tip=all(root).find(e=>e.className==='quick'),before=scene.style.transform
for(const [n,s] of [['PatchCore','记忆库'],['PaDiM','马氏距离'],['正常特征记忆库','代表性'],['局部特征','纹理']]){
 const b=find(n);b.onpointerenter({pointerType:'mouse'});assert(tip.hidden);tick();assert(!tip.hidden);assert(tip.children.some(x=>x.textContent.includes(s)));assert(parseInt(tip.style.left)<=312);assert.equal(before,scene.style.transform);b.onpointerleave();assert(tip.hidden)
}
find('PatchCore').onpointerenter({});find('PatchCore').onpointerleave();assert(!tick)
find('收至主干').click()
let input=all(root).find(e=>e.tag==='input');input.value='马氏距离';input.oninput();input.onkeydown({key:'Enter'});assert(find('马氏距离'))
for(let v of [api.view,api.anomaly]){
 const g=api.readAtlas(v);assert([...g.nodes.values()].every(n=>!api.recall(g,n)[1].startsWith('暂无')));console.log('preview',g.nodes.size,g.edges.length)
}
console.log('PASS')
