const clean=s=>s.replace(/data:[^\s)]+/gi,'').replace(/https?:\/\/[^\s)]+/gi,'').trim()
function compact(text){
 // Keep information throughout each turn, including all explicit semantic edges.
 const g=readAtlas({transcript:[{role:'assistant',parts:[{type:'text',text}]}]})
 const facts=g.edges.filter(e=>e.evidence.size).map(e=>[g.nodes.get(e.a).title,e.r,g.nodes.get(e.b).title])
 const cases=g.cases.map(c=>[g.nodes.get(c.id).title,c.kind,c.group,c.item,c.why])
 const gloss=[...g.nodes.values()].filter(n=>n.gloss).map(n=>[n.title,n.gloss.slice(0,100)])
 let prose=text.replace(/\x60{3}mermaid[\s\S]*?\x60{3}/gi,' ').replace(/\x60{3}[\s\S]*?\x60{3}/g,' ').replace(/[*#_`]/g,'').replace(/\s+/g,' ').trim()
 if(!prose&&!facts.length&&!cases.length)prose=text.replace(/\s+/g,' ')
 // Pick complete explanatory sentences before logistics and prompts. Keep
 // negations and conditions attached. Sample long turns across their full span.
 if(prose.length>90){
  const sentences=prose.match(/[^。！？!?]+[。！？!?]?/gu)||[prose]
  const anchors=[...g.nodes.values()].map(n=>n.title)
  const score=s=>Math.min(5,anchors.filter(t=>s.includes(t)).length*2)+Number(/定义|是指|属于|一种|包含|分为|组成|不同|区别|依赖|导致|条件|例如|只有|实现|意味着|指的是|表示|取决于|决定|负责|需要|通过|是|指|\bis\b|requires|means/i.test(s))*4
    +Number(/如果|当|只有|除非|不能|不等于|并非|而是|不一定|即使|因此|所以|因为|仅在|unless|only if|because/i.test(s))*3
    +Number(/[：=→]/.test(s))+Math.min(1,s.length/50)
    -Number(/^(?:你|我会|接下来|是否按|下一步|请|先不)|[？?]$|学习路径|教学简图|作答时|停下来|接下来的学习|做得好|回答正确/.test(s.trim()))*4
  const windows=Math.min(sentences.length,Math.ceil(prose.length/550),4)
  const limit=prose.length<=550?112:100
  const kept=[]
  for(let i=0;i<windows;i++){
   const section=sentences.slice(Math.floor(i*sentences.length/windows),Math.floor((i+1)*sentences.length/windows))
   const best=section.reduce((a,b)=>score(a)>=score(b)?a:b)
   kept.push(best.length>limit?best.slice(0,limit-30)+'…'+best.slice(-30):best)
  }
  prose=[...new Set(kept)].join('…')
 }
 return {摘要:prose,...(facts.length?{关系:facts}:{}),...(cases.length?{案例:cases}:{}),...(gloss.length?{定义:gloss}:{})}
}
