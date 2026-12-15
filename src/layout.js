// One graph, filtered by visibility. Every link keeps its predicate.
function layout(g,visible,measure){
 const out=new Map()
 const d=new dagre.graphlib.Graph({multigraph:true})
 d.setGraph({rankdir:'TB',nodesep:44,ranksep:84,edgesep:24,marginx:26,marginy:25})
 const key=k=>'node:'+k
 for(const k of visible){
  const n=g.nodes.get(k),lines=[]
  let line=''
  for(const token of n.title.match(/[a-zA-Z0-9._+-]+|./gu)||[]){
   if(line&&measure(line+token)>224){lines.push(line.trim());line=''}
   line+=token
  }
  if(line.trim())lines.push(line.trim())
  const width=Math.max(124,Math.ceil(Math.max(0,...lines.map(measure)))+52),height=Math.max(54,lines.length*20+22)
  d.setNode(key(k),{width,height,lines})
 }
 const edges=[]
 for(const e of g.edges){
  if(!visible.has(e.a)||!visible.has(e.b))continue
  const label=e.r
  const ref={v:key(e.a),w:key(e.b),name:'e'+edges.length}
  d.setEdge(ref,{width:label?Math.ceil(measure(label)*.91)+28:0,height:label?28:0,labelpos:'c'})
  edges.push({...e,ref,label})
 }
 if(visible.size)dagre.layout(d)
 for(const k of visible)out.set(k,d.node(key(k)))
 for(const e of edges)Object.assign(e,d.edge(e.ref))
 // Short links have a clear band above and below their relation label.
 // Separate ports keep links distinct at fan-outs and at shared concepts.
 for(const [id,p] of out){
  for(const from of [true,false]){
   const links=edges.filter(e=>(from?e.a:e.b)===id&&e.points.length===3&&out.get(e.a).y<out.get(e.b).y).sort((a,b)=>a.x-b.x)
   for(const [i,e] of links.entries()){
    const offset=links.length===1?0:(i-(links.length-1)/2)*Math.min(28,(p.width-38)/(links.length-1))
    const x=p.x+offset,y=p.y+(from?1:-1)*p.height/2
    const far=e.x<x?i:links.length-i-1
    const bend=y+(from?1:-1)*(16+Math.min(3,far)*6)
    const points=Math.abs(e.x-x)<1?[{x,y}]:[{x,y},{x,y:bend},{x:e.x,y:bend}]
    if(from)e.exit=points;else e.entry=points.reverse()
   }
  }
 }
 for(const e of edges)if(e.exit&&e.entry)e.points=[...e.exit,{x:e.x,y:e.y},...e.entry]
 return {pos:out,edges,w:d.graph().width||1,h:d.graph().height||1}
}
function pathFor(points){
 // Keep long routes in their own lanes, smoothing corners at bend points.
 const fmt=p=>p.x.toFixed(2)+' '+p.y.toFixed(2)
 let path='M '+fmt(points[0])
 for(let i=1;i<points.length-1;i++){
  const p=points[i]
  const toward=q=>{
   const dx=q.x-p.x,dy=q.y-p.y,t=Math.min(.5,12/(Math.hypot(dx,dy)||1))
   return {x:p.x+dx*t,y:p.y+dy*t}
  }
  path+=' L '+fmt(toward(points[i-1]))+' Q '+fmt(p)+' '+fmt(toward(points[i+1]))
 }
 return path+' L '+fmt(points.at(-1))
}
