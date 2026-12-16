// Classify the meaning without replacing the readable predicate.
const relationRules=[
 ['对比',/对比|区别|不同|相反|相比|versus|contrast|differ/i],
 ['目的',/服务于|旨在|目标|目的|为了|aims? at/i],
 ['实现',/实现|可用步幅|由.+完成|implements?|realiz/i],
 ['分类',/属于|一种|分为|类型|分类|典型架构|常见形式|kind of|subtype|type of/i],
 ['组成',/包含|包括|组成|构成|部件|基本单元|基础运算|主分支|含有|contains?|part of|consists/i],
 ['输入输出',/输入|输出|计算|生成|得到|产生|提供|传递|input|output|produces?/i],
 ['因果',/导致|引起|影响|使得|改变|决定|扩大|控制|causes?|affects?/i],
 ['应用',/用于|适用|应用|可作|applied|used for/i],
 ['依赖',/依赖|依据|需要|依靠|使用|基于|借助|requires?|depends?|uses?/i]
]
function relationType(r){return relationRules.find(([,re])=>re.test(r))?.[0]||'其他'}
const caseRelation=/^(?:正例|反例|实例|举例|示例|案例|例子|例如|如|举例为|实例为|典型实例|常见例子|examples?|instance|e\.g\.)$/i
const inverseCase=/^(?:是.+?(?:的实例|的例子)|是其?实例|实例属于|是其?反例|instance of|example of|is an? example of)$/i
const typedCase=/^(.+?)\s*[(（](能力类|能力组|业务能力|能力归口方|业务流程|业务结果)[）)]$/
function numbered(t){return t.match(/^(卷积核|特征图|样本|图像|通道)\s*[-#]?\s*[0-9一二三四五六七八九十A-Z]+$/)?.[1]}
function edgeKey(a,r,b){return JSON.stringify([norm(canonical(a)),tidy(r),norm(canonical(b))])}
function teacherParts(view){
 return (view.transcript||[]).filter(m=>m.role==='assistant').map(m=>(m.parts||[])
  .filter(p=>p.type==='text'&&typeof p.text==='string').map(p=>p.text).join('\n').trim()).filter(Boolean)
}
function reviewRule(a,r,b){
 if([a,b].includes('下采样')&&[a,b].includes('池化')&&/^(?:等于|等同于|就是|是|=|包含|equals?)$/i.test(r))
  return ['下采样','可用步幅大于 1 的','池化']
 if([a,b].includes('ResNet')&&[a,b].includes('U-Net')&&/包含|属于|组成|包括|contains?|part of/i.test(r))return []
}
