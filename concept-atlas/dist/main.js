/* Dagre 1.1.5 (https://github.com/dagrejs/dagre/tree/v1.1.5)
Copyright (c) 2012-2014 Chris Pettitt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Graphlib 2.2.4 (https://github.com/dagrejs/graphlib/tree/v2.2.4)
Copyright (c) 2012-2014 Chris Pettitt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

 */
const dagre=(()=>{const module={exports:{}},exports=module.exports;
(function(f){if(typeof exports==="object"&&typeof module!=="undefined"){module.exports=f()}else if(typeof define==="function"&&define.amd){define([],f)}else{var g;if(typeof window!=="undefined"){g=window}else if(typeof global!=="undefined"){g=global}else if(typeof self!=="undefined"){g=self}else{g=this}g.dagre=f()}})(function(){var define,module,exports;return function(){function r(e,n,t){function o(i,f){if(!n[i]){if(!e[i]){var c="function"==typeof require&&require;if(!f&&c)return c(i,!0);if(u)return u(i,!0);var a=new Error("Cannot find module '"+i+"'");throw a.code="MODULE_NOT_FOUND",a}var p=n[i]={exports:{}};e[i][0].call(p.exports,function(r){var n=e[i][1][r];return o(n||r)},p,p.exports,r,e,n,t)}return n[i].exports}for(var u="function"==typeof require&&require,i=0;i<t.length;i++)o(t[i]);return o}return r}()({1:[function(require,module,exports){
/*
Copyright (c) 2012-2014 Chris Pettitt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
module.exports={graphlib:require("@dagrejs/graphlib"),layout:require("./lib/layout"),debug:require("./lib/debug"),util:{time:require("./lib/util").time,notime:require("./lib/util").notime},version:require("./lib/version")}},{"./lib/debug":6,"./lib/layout":8,"./lib/util":27,"./lib/version":28,"@dagrejs/graphlib":29}],2:[function(require,module,exports){"use strict";let greedyFAS=require("./greedy-fas");let uniqueId=require("./util").uniqueId;module.exports={run:run,undo:undo};function run(g){let fas=g.graph().acyclicer==="greedy"?greedyFAS(g,weightFn(g)):dfsFAS(g);fas.forEach(e=>{let label=g.edge(e);g.removeEdge(e);label.forwardName=e.name;label.reversed=true;g.setEdge(e.w,e.v,label,uniqueId("rev"))});function weightFn(g){return e=>{return g.edge(e).weight}}}function dfsFAS(g){let fas=[];let stack={};let visited={};function dfs(v){if(Object.hasOwn(visited,v)){return}visited[v]=true;stack[v]=true;g.outEdges(v).forEach(e=>{if(Object.hasOwn(stack,e.w)){fas.push(e)}else{dfs(e.w)}});delete stack[v]}g.nodes().forEach(dfs);return fas}function undo(g){g.edges().forEach(e=>{let label=g.edge(e);if(label.reversed){g.removeEdge(e);let forwardName=label.forwardName;delete label.reversed;delete label.forwardName;g.setEdge(e.w,e.v,label,forwardName)}})}},{"./greedy-fas":7,"./util":27}],3:[function(require,module,exports){let util=require("./util");module.exports=addBorderSegments;function addBorderSegments(g){function dfs(v){let children=g.children(v);let node=g.node(v);if(children.length){children.forEach(dfs)}if(Object.hasOwn(node,"minRank")){node.borderLeft=[];node.borderRight=[];for(let rank=node.minRank,maxRank=node.maxRank+1;rank<maxRank;++rank){addBorderNode(g,"borderLeft","_bl",v,node,rank);addBorderNode(g,"borderRight","_br",v,node,rank)}}}g.children().forEach(dfs)}function addBorderNode(g,prop,prefix,sg,sgNode,rank){let label={width:0,height:0,rank:rank,borderType:prop};let prev=sgNode[prop][rank-1];let curr=util.addDummyNode(g,"border",label,prefix);sgNode[prop][rank]=curr;g.setParent(curr,sg);if(prev){g.setEdge(prev,curr,{weight:1})}}},{"./util":27}],4:[function(require,module,exports){"use strict";module.exports={adjust:adjust,undo:undo};function adjust(g){let rankDir=g.graph().rankdir.toLowerCase();if(rankDir==="lr"||rankDir==="rl"){swapWidthHeight(g)}}function undo(g){let rankDir=g.graph().rankdir.toLowerCase();if(rankDir==="bt"||rankDir==="rl"){reverseY(g)}if(rankDir==="lr"||rankDir==="rl"){swapXY(g);swapWidthHeight(g)}}function swapWidthHeight(g){g.nodes().forEach(v=>swapWidthHeightOne(g.node(v)));g.edges().forEach(e=>swapWidthHeightOne(g.edge(e)))}function swapWidthHeightOne(attrs){let w=attrs.width;attrs.width=attrs.height;attrs.height=w}function reverseY(g){g.nodes().forEach(v=>reverseYOne(g.node(v)));g.edges().forEach(e=>{let edge=g.edge(e);edge.points.forEach(reverseYOne);if(Object.hasOwn(edge,"y")){reverseYOne(edge)}})}function reverseYOne(attrs){attrs.y=-attrs.y}function swapXY(g){g.nodes().forEach(v=>swapXYOne(g.node(v)));g.edges().forEach(e=>{let edge=g.edge(e);edge.points.forEach(swapXYOne);if(Object.hasOwn(edge,"x")){swapXYOne(edge)}})}function swapXYOne(attrs){let x=attrs.x;attrs.x=attrs.y;attrs.y=x}},{}],5:[function(require,module,exports){
/*
 * Simple doubly linked list implementation derived from Cormen, et al.,
 * "Introduction to Algorithms".
 */
class List{constructor(){let sentinel={};sentinel._next=sentinel._prev=sentinel;this._sentinel=sentinel}dequeue(){let sentinel=this._sentinel;let entry=sentinel._prev;if(entry!==sentinel){unlink(entry);return entry}}enqueue(entry){let sentinel=this._sentinel;if(entry._prev&&entry._next){unlink(entry)}entry._next=sentinel._next;sentinel._next._prev=entry;sentinel._next=entry;entry._prev=sentinel}toString(){let strs=[];let sentinel=this._sentinel;let curr=sentinel._prev;while(curr!==sentinel){strs.push(JSON.stringify(curr,filterOutLinks));curr=curr._prev}return"["+strs.join(", ")+"]"}}function unlink(entry){entry._prev._next=entry._next;entry._next._prev=entry._prev;delete entry._next;delete entry._prev}function filterOutLinks(k,v){if(k!=="_next"&&k!=="_prev"){return v}}module.exports=List},{}],6:[function(require,module,exports){let util=require("./util");let Graph=require("@dagrejs/graphlib").Graph;module.exports={debugOrdering:debugOrdering};
/* istanbul ignore next */function debugOrdering(g){let layerMatrix=util.buildLayerMatrix(g);let h=new Graph({compound:true,multigraph:true}).setGraph({});g.nodes().forEach(v=>{h.setNode(v,{label:v});h.setParent(v,"layer"+g.node(v).rank)});g.edges().forEach(e=>h.setEdge(e.v,e.w,{},e.name));layerMatrix.forEach((layer,i)=>{let layerV="layer"+i;h.setNode(layerV,{rank:"same"});layer.reduce((u,v)=>{h.setEdge(u,v,{style:"invis"});return v})});return h}},{"./util":27,"@dagrejs/graphlib":29}],7:[function(require,module,exports){let Graph=require("@dagrejs/graphlib").Graph;let List=require("./data/list");
/*
 * A greedy heuristic for finding a feedback arc set for a graph. A feedback
 * arc set is a set of edges that can be removed to make a graph acyclic.
 * The algorithm comes from: P. Eades, X. Lin, and W. F. Smyth, "A fast and
 * effective heuristic for the feedback arc set problem." This implementation
 * adjusts that from the paper to allow for weighted edges.
 */module.exports=greedyFAS;let DEFAULT_WEIGHT_FN=()=>1;function greedyFAS(g,weightFn){if(g.nodeCount()<=1){return[]}let state=buildState(g,weightFn||DEFAULT_WEIGHT_FN);let results=doGreedyFAS(state.graph,state.buckets,state.zeroIdx);
// Expand multi-edges
return results.flatMap(e=>g.outEdges(e.v,e.w))}function doGreedyFAS(g,buckets,zeroIdx){let results=[];let sources=buckets[buckets.length-1];let sinks=buckets[0];let entry;while(g.nodeCount()){while(entry=sinks.dequeue()){removeNode(g,buckets,zeroIdx,entry)}while(entry=sources.dequeue()){removeNode(g,buckets,zeroIdx,entry)}if(g.nodeCount()){for(let i=buckets.length-2;i>0;--i){entry=buckets[i].dequeue();if(entry){results=results.concat(removeNode(g,buckets,zeroIdx,entry,true));break}}}}return results}function removeNode(g,buckets,zeroIdx,entry,collectPredecessors){let results=collectPredecessors?[]:undefined;g.inEdges(entry.v).forEach(edge=>{let weight=g.edge(edge);let uEntry=g.node(edge.v);if(collectPredecessors){results.push({v:edge.v,w:edge.w})}uEntry.out-=weight;assignBucket(buckets,zeroIdx,uEntry)});g.outEdges(entry.v).forEach(edge=>{let weight=g.edge(edge);let w=edge.w;let wEntry=g.node(w);wEntry["in"]-=weight;assignBucket(buckets,zeroIdx,wEntry)});g.removeNode(entry.v);return results}function buildState(g,weightFn){let fasGraph=new Graph;let maxIn=0;let maxOut=0;g.nodes().forEach(v=>{fasGraph.setNode(v,{v:v,in:0,out:0})});
// Aggregate weights on nodes, but also sum the weights across multi-edges
// into a single edge for the fasGraph.
g.edges().forEach(e=>{let prevWeight=fasGraph.edge(e.v,e.w)||0;let weight=weightFn(e);let edgeWeight=prevWeight+weight;fasGraph.setEdge(e.v,e.w,edgeWeight);maxOut=Math.max(maxOut,fasGraph.node(e.v).out+=weight);maxIn=Math.max(maxIn,fasGraph.node(e.w)["in"]+=weight)});let buckets=range(maxOut+maxIn+3).map(()=>new List);let zeroIdx=maxIn+1;fasGraph.nodes().forEach(v=>{assignBucket(buckets,zeroIdx,fasGraph.node(v))});return{graph:fasGraph,buckets:buckets,zeroIdx:zeroIdx}}function assignBucket(buckets,zeroIdx,entry){if(!entry.out){buckets[0].enqueue(entry)}else if(!entry["in"]){buckets[buckets.length-1].enqueue(entry)}else{buckets[entry.out-entry["in"]+zeroIdx].enqueue(entry)}}function range(limit){const range=[];for(let i=0;i<limit;i++){range.push(i)}return range}},{"./data/list":5,"@dagrejs/graphlib":29}],8:[function(require,module,exports){"use strict";let acyclic=require("./acyclic");let normalize=require("./normalize");let rank=require("./rank");let normalizeRanks=require("./util").normalizeRanks;let parentDummyChains=require("./parent-dummy-chains");let removeEmptyRanks=require("./util").removeEmptyRanks;let nestingGraph=require("./nesting-graph");let addBorderSegments=require("./add-border-segments");let coordinateSystem=require("./coordinate-system");let order=require("./order");let position=require("./position");let util=require("./util");let Graph=require("@dagrejs/graphlib").Graph;module.exports=layout;function layout(g,opts){let time=opts&&opts.debugTiming?util.time:util.notime;time("layout",()=>{let layoutGraph=time("  buildLayoutGraph",()=>buildLayoutGraph(g));time("  runLayout",()=>runLayout(layoutGraph,time,opts));time("  updateInputGraph",()=>updateInputGraph(g,layoutGraph))})}function runLayout(g,time,opts){time("    makeSpaceForEdgeLabels",()=>makeSpaceForEdgeLabels(g));time("    removeSelfEdges",()=>removeSelfEdges(g));time("    acyclic",()=>acyclic.run(g));time("    nestingGraph.run",()=>nestingGraph.run(g));time("    rank",()=>rank(util.asNonCompoundGraph(g)));time("    injectEdgeLabelProxies",()=>injectEdgeLabelProxies(g));time("    removeEmptyRanks",()=>removeEmptyRanks(g));time("    nestingGraph.cleanup",()=>nestingGraph.cleanup(g));time("    normalizeRanks",()=>normalizeRanks(g));time("    assignRankMinMax",()=>assignRankMinMax(g));time("    removeEdgeLabelProxies",()=>removeEdgeLabelProxies(g));time("    normalize.run",()=>normalize.run(g));time("    parentDummyChains",()=>parentDummyChains(g));time("    addBorderSegments",()=>addBorderSegments(g));time("    order",()=>order(g,opts));time("    insertSelfEdges",()=>insertSelfEdges(g));time("    adjustCoordinateSystem",()=>coordinateSystem.adjust(g));time("    position",()=>position(g));time("    positionSelfEdges",()=>positionSelfEdges(g));time("    removeBorderNodes",()=>removeBorderNodes(g));time("    normalize.undo",()=>normalize.undo(g));time("    fixupEdgeLabelCoords",()=>fixupEdgeLabelCoords(g));time("    undoCoordinateSystem",()=>coordinateSystem.undo(g));time("    translateGraph",()=>translateGraph(g));time("    assignNodeIntersects",()=>assignNodeIntersects(g));time("    reversePoints",()=>reversePointsForReversedEdges(g));time("    acyclic.undo",()=>acyclic.undo(g))}
/*
 * Copies final layout information from the layout graph back to the input
 * graph. This process only copies whitelisted attributes from the layout graph
 * to the input graph, so it serves as a good place to determine what
 * attributes can influence layout.
 */function updateInputGraph(inputGraph,layoutGraph){inputGraph.nodes().forEach(v=>{let inputLabel=inputGraph.node(v);let layoutLabel=layoutGraph.node(v);if(inputLabel){inputLabel.x=layoutLabel.x;inputLabel.y=layoutLabel.y;inputLabel.rank=layoutLabel.rank;if(layoutGraph.children(v).length){inputLabel.width=layoutLabel.width;inputLabel.height=layoutLabel.height}}});inputGraph.edges().forEach(e=>{let inputLabel=inputGraph.edge(e);let layoutLabel=layoutGraph.edge(e);inputLabel.points=layoutLabel.points;if(Object.hasOwn(layoutLabel,"x")){inputLabel.x=layoutLabel.x;inputLabel.y=layoutLabel.y}});inputGraph.graph().width=layoutGraph.graph().width;inputGraph.graph().height=layoutGraph.graph().height}let graphNumAttrs=["nodesep","edgesep","ranksep","marginx","marginy"];let graphDefaults={ranksep:50,edgesep:20,nodesep:50,rankdir:"tb"};let graphAttrs=["acyclicer","ranker","rankdir","align"];let nodeNumAttrs=["width","height","rank"];let nodeDefaults={width:0,height:0};let edgeNumAttrs=["minlen","weight","width","height","labeloffset"];let edgeDefaults={minlen:1,weight:1,width:0,height:0,labeloffset:10,labelpos:"r"};let edgeAttrs=["labelpos"];
/*
 * Constructs a new graph from the input graph, which can be used for layout.
 * This process copies only whitelisted attributes from the input graph to the
 * layout graph. Thus this function serves as a good place to determine what
 * attributes can influence layout.
 */function buildLayoutGraph(inputGraph){let g=new Graph({multigraph:true,compound:true});let graph=canonicalize(inputGraph.graph());g.setGraph(Object.assign({},graphDefaults,selectNumberAttrs(graph,graphNumAttrs),util.pick(graph,graphAttrs)));inputGraph.nodes().forEach(v=>{let node=canonicalize(inputGraph.node(v));const newNode=selectNumberAttrs(node,nodeNumAttrs);Object.keys(nodeDefaults).forEach(k=>{if(newNode[k]===undefined){newNode[k]=nodeDefaults[k]}});g.setNode(v,newNode);g.setParent(v,inputGraph.parent(v))});inputGraph.edges().forEach(e=>{let edge=canonicalize(inputGraph.edge(e));g.setEdge(e,Object.assign({},edgeDefaults,selectNumberAttrs(edge,edgeNumAttrs),util.pick(edge,edgeAttrs)))});return g}
/*
 * This idea comes from the Gansner paper: to account for edge labels in our
 * layout we split each rank in half by doubling minlen and halving ranksep.
 * Then we can place labels at these mid-points between nodes.
 *
 * We also add some minimal padding to the width to push the label for the edge
 * away from the edge itself a bit.
 */function makeSpaceForEdgeLabels(g){let graph=g.graph();graph.ranksep/=2;g.edges().forEach(e=>{let edge=g.edge(e);edge.minlen*=2;if(edge.labelpos.toLowerCase()!=="c"){if(graph.rankdir==="TB"||graph.rankdir==="BT"){edge.width+=edge.labeloffset}else{edge.height+=edge.labeloffset}}})}
/*
 * Creates temporary dummy nodes that capture the rank in which each edge's
 * label is going to, if it has one of non-zero width and height. We do this
 * so that we can safely remove empty ranks while preserving balance for the
 * label's position.
 */function injectEdgeLabelProxies(g){g.edges().forEach(e=>{let edge=g.edge(e);if(edge.width&&edge.height){let v=g.node(e.v);let w=g.node(e.w);let label={rank:(w.rank-v.rank)/2+v.rank,e:e};util.addDummyNode(g,"edge-proxy",label,"_ep")}})}function assignRankMinMax(g){let maxRank=0;g.nodes().forEach(v=>{let node=g.node(v);if(node.borderTop){node.minRank=g.node(node.borderTop).rank;node.maxRank=g.node(node.borderBottom).rank;maxRank=Math.max(maxRank,node.maxRank)}});g.graph().maxRank=maxRank}function removeEdgeLabelProxies(g){g.nodes().forEach(v=>{let node=g.node(v);if(node.dummy==="edge-proxy"){g.edge(node.e).labelRank=node.rank;g.removeNode(v)}})}function translateGraph(g){let minX=Number.POSITIVE_INFINITY;let maxX=0;let minY=Number.POSITIVE_INFINITY;let maxY=0;let graphLabel=g.graph();let marginX=graphLabel.marginx||0;let marginY=graphLabel.marginy||0;function getExtremes(attrs){let x=attrs.x;let y=attrs.y;let w=attrs.width;let h=attrs.height;minX=Math.min(minX,x-w/2);maxX=Math.max(maxX,x+w/2);minY=Math.min(minY,y-h/2);maxY=Math.max(maxY,y+h/2)}g.nodes().forEach(v=>getExtremes(g.node(v)));g.edges().forEach(e=>{let edge=g.edge(e);if(Object.hasOwn(edge,"x")){getExtremes(edge)}});minX-=marginX;minY-=marginY;g.nodes().forEach(v=>{let node=g.node(v);node.x-=minX;node.y-=minY});g.edges().forEach(e=>{let edge=g.edge(e);edge.points.forEach(p=>{p.x-=minX;p.y-=minY});if(Object.hasOwn(edge,"x")){edge.x-=minX}if(Object.hasOwn(edge,"y")){edge.y-=minY}});graphLabel.width=maxX-minX+marginX;graphLabel.height=maxY-minY+marginY}function assignNodeIntersects(g){g.edges().forEach(e=>{let edge=g.edge(e);let nodeV=g.node(e.v);let nodeW=g.node(e.w);let p1,p2;if(!edge.points){edge.points=[];p1=nodeW;p2=nodeV}else{p1=edge.points[0];p2=edge.points[edge.points.length-1]}edge.points.unshift(util.intersectRect(nodeV,p1));edge.points.push(util.intersectRect(nodeW,p2))})}function fixupEdgeLabelCoords(g){g.edges().forEach(e=>{let edge=g.edge(e);if(Object.hasOwn(edge,"x")){if(edge.labelpos==="l"||edge.labelpos==="r"){edge.width-=edge.labeloffset}switch(edge.labelpos){case"l":edge.x-=edge.width/2+edge.labeloffset;break;case"r":edge.x+=edge.width/2+edge.labeloffset;break}}})}function reversePointsForReversedEdges(g){g.edges().forEach(e=>{let edge=g.edge(e);if(edge.reversed){edge.points.reverse()}})}function removeBorderNodes(g){g.nodes().forEach(v=>{if(g.children(v).length){let node=g.node(v);let t=g.node(node.borderTop);let b=g.node(node.borderBottom);let l=g.node(node.borderLeft[node.borderLeft.length-1]);let r=g.node(node.borderRight[node.borderRight.length-1]);node.width=Math.abs(r.x-l.x);node.height=Math.abs(b.y-t.y);node.x=l.x+node.width/2;node.y=t.y+node.height/2}});g.nodes().forEach(v=>{if(g.node(v).dummy==="border"){g.removeNode(v)}})}function removeSelfEdges(g){g.edges().forEach(e=>{if(e.v===e.w){var node=g.node(e.v);if(!node.selfEdges){node.selfEdges=[]}node.selfEdges.push({e:e,label:g.edge(e)});g.removeEdge(e)}})}function insertSelfEdges(g){var layers=util.buildLayerMatrix(g);layers.forEach(layer=>{var orderShift=0;layer.forEach((v,i)=>{var node=g.node(v);node.order=i+orderShift;(node.selfEdges||[]).forEach(selfEdge=>{util.addDummyNode(g,"selfedge",{width:selfEdge.label.width,height:selfEdge.label.height,rank:node.rank,order:i+ ++orderShift,e:selfEdge.e,label:selfEdge.label},"_se")});delete node.selfEdges})})}function positionSelfEdges(g){g.nodes().forEach(v=>{var node=g.node(v);if(node.dummy==="selfedge"){var selfNode=g.node(node.e.v);var x=selfNode.x+selfNode.width/2;var y=selfNode.y;var dx=node.x-x;var dy=selfNode.height/2;g.setEdge(node.e,node.label);g.removeNode(v);node.label.points=[{x:x+2*dx/3,y:y-dy},{x:x+5*dx/6,y:y-dy},{x:x+dx,y:y},{x:x+5*dx/6,y:y+dy},{x:x+2*dx/3,y:y+dy}];node.label.x=node.x;node.label.y=node.y}})}function selectNumberAttrs(obj,attrs){return util.mapValues(util.pick(obj,attrs),Number)}function canonicalize(attrs){var newAttrs={};if(attrs){Object.entries(attrs).forEach(([k,v])=>{if(typeof k==="string"){k=k.toLowerCase()}newAttrs[k]=v})}return newAttrs}},{"./acyclic":2,"./add-border-segments":3,"./coordinate-system":4,"./nesting-graph":9,"./normalize":10,"./order":15,"./parent-dummy-chains":20,"./position":22,"./rank":24,"./util":27,"@dagrejs/graphlib":29}],9:[function(require,module,exports){let util=require("./util");module.exports={run:run,cleanup:cleanup};
/*
 * A nesting graph creates dummy nodes for the tops and bottoms of subgraphs,
 * adds appropriate edges to ensure that all cluster nodes are placed between
 * these boundaries, and ensures that the graph is connected.
 *
 * In addition we ensure, through the use of the minlen property, that nodes
 * and subgraph border nodes to not end up on the same rank.
 *
 * Preconditions:
 *
 *    1. Input graph is a DAG
 *    2. Nodes in the input graph has a minlen attribute
 *
 * Postconditions:
 *
 *    1. Input graph is connected.
 *    2. Dummy nodes are added for the tops and bottoms of subgraphs.
 *    3. The minlen attribute for nodes is adjusted to ensure nodes do not
 *       get placed on the same rank as subgraph border nodes.
 *
 * The nesting graph idea comes from Sander, "Layout of Compound Directed
 * Graphs."
 */function run(g){let root=util.addDummyNode(g,"root",{},"_root");let depths=treeDepths(g);let depthsArr=Object.values(depths);let height=util.applyWithChunking(Math.max,depthsArr)-1;// Note: depths is an Object not an array
let nodeSep=2*height+1;g.graph().nestingRoot=root;
// Multiply minlen by nodeSep to align nodes on non-border ranks.
g.edges().forEach(e=>g.edge(e).minlen*=nodeSep);
// Calculate a weight that is sufficient to keep subgraphs vertically compact
let weight=sumWeights(g)+1;
// Create border nodes and link them up
g.children().forEach(child=>dfs(g,root,nodeSep,weight,height,depths,child));
// Save the multiplier for node layers for later removal of empty border
// layers.
g.graph().nodeRankFactor=nodeSep}function dfs(g,root,nodeSep,weight,height,depths,v){let children=g.children(v);if(!children.length){if(v!==root){g.setEdge(root,v,{weight:0,minlen:nodeSep})}return}let top=util.addBorderNode(g,"_bt");let bottom=util.addBorderNode(g,"_bb");let label=g.node(v);g.setParent(top,v);label.borderTop=top;g.setParent(bottom,v);label.borderBottom=bottom;children.forEach(child=>{dfs(g,root,nodeSep,weight,height,depths,child);let childNode=g.node(child);let childTop=childNode.borderTop?childNode.borderTop:child;let childBottom=childNode.borderBottom?childNode.borderBottom:child;let thisWeight=childNode.borderTop?weight:2*weight;let minlen=childTop!==childBottom?1:height-depths[v]+1;g.setEdge(top,childTop,{weight:thisWeight,minlen:minlen,nestingEdge:true});g.setEdge(childBottom,bottom,{weight:thisWeight,minlen:minlen,nestingEdge:true})});if(!g.parent(v)){g.setEdge(root,top,{weight:0,minlen:height+depths[v]})}}function treeDepths(g){var depths={};function dfs(v,depth){var children=g.children(v);if(children&&children.length){children.forEach(child=>dfs(child,depth+1))}depths[v]=depth}g.children().forEach(v=>dfs(v,1));return depths}function sumWeights(g){return g.edges().reduce((acc,e)=>acc+g.edge(e).weight,0)}function cleanup(g){var graphLabel=g.graph();g.removeNode(graphLabel.nestingRoot);delete graphLabel.nestingRoot;g.edges().forEach(e=>{var edge=g.edge(e);if(edge.nestingEdge){g.removeEdge(e)}})}},{"./util":27}],10:[function(require,module,exports){"use strict";let util=require("./util");module.exports={run:run,undo:undo};
/*
 * Breaks any long edges in the graph into short segments that span 1 layer
 * each. This operation is undoable with the denormalize function.
 *
 * Pre-conditions:
 *
 *    1. The input graph is a DAG.
 *    2. Each node in the graph has a "rank" property.
 *
 * Post-condition:
 *
 *    1. All edges in the graph have a length of 1.
 *    2. Dummy nodes are added where edges have been split into segments.
 *    3. The graph is augmented with a "dummyChains" attribute which contains
 *       the first dummy in each chain of dummy nodes produced.
 */function run(g){g.graph().dummyChains=[];g.edges().forEach(edge=>normalizeEdge(g,edge))}function normalizeEdge(g,e){let v=e.v;let vRank=g.node(v).rank;let w=e.w;let wRank=g.node(w).rank;let name=e.name;let edgeLabel=g.edge(e);let labelRank=edgeLabel.labelRank;if(wRank===vRank+1)return;g.removeEdge(e);let dummy,attrs,i;for(i=0,++vRank;vRank<wRank;++i,++vRank){edgeLabel.points=[];attrs={width:0,height:0,edgeLabel:edgeLabel,edgeObj:e,rank:vRank};dummy=util.addDummyNode(g,"edge",attrs,"_d");if(vRank===labelRank){attrs.width=edgeLabel.width;attrs.height=edgeLabel.height;attrs.dummy="edge-label";attrs.labelpos=edgeLabel.labelpos}g.setEdge(v,dummy,{weight:edgeLabel.weight},name);if(i===0){g.graph().dummyChains.push(dummy)}v=dummy}g.setEdge(v,w,{weight:edgeLabel.weight},name)}function undo(g){g.graph().dummyChains.forEach(v=>{let node=g.node(v);let origLabel=node.edgeLabel;let w;g.setEdge(node.edgeObj,origLabel);while(node.dummy){w=g.successors(v)[0];g.removeNode(v);origLabel.points.push({x:node.x,y:node.y});if(node.dummy==="edge-label"){origLabel.x=node.x;origLabel.y=node.y;origLabel.width=node.width;origLabel.height=node.height}v=w;node=g.node(v)}})}},{"./util":27}],11:[function(require,module,exports){module.exports=addSubgraphConstraints;function addSubgraphConstraints(g,cg,vs){let prev={},rootPrev;vs.forEach(v=>{let child=g.parent(v),parent,prevChild;while(child){parent=g.parent(child);if(parent){prevChild=prev[parent];prev[parent]=child}else{prevChild=rootPrev;rootPrev=child}if(prevChild&&prevChild!==child){cg.setEdge(prevChild,child);return}child=parent}});
/*
  function dfs(v) {
    var children = v ? g.children(v) : g.children();
    if (children.length) {
      var min = Number.POSITIVE_INFINITY,
          subgraphs = [];
      children.forEach(function(child) {
        var childMin = dfs(child);
        if (g.children(child).length) {
          subgraphs.push({ v: child, order: childMin });
        }
        min = Math.min(min, childMin);
      });
      _.sortBy(subgraphs, "order").reduce(function(prev, curr) {
        cg.setEdge(prev.v, curr.v);
        return curr;
      });
      return min;
    }
    return g.node(v).order;
  }
  dfs(undefined);
  */}},{}],12:[function(require,module,exports){module.exports=barycenter;function barycenter(g,movable=[]){return movable.map(v=>{let inV=g.inEdges(v);if(!inV.length){return{v:v}}else{let result=inV.reduce((acc,e)=>{let edge=g.edge(e),nodeU=g.node(e.v);return{sum:acc.sum+edge.weight*nodeU.order,weight:acc.weight+edge.weight}},{sum:0,weight:0});return{v:v,barycenter:result.sum/result.weight,weight:result.weight}}})}},{}],13:[function(require,module,exports){let Graph=require("@dagrejs/graphlib").Graph;let util=require("../util");module.exports=buildLayerGraph;
/*
 * Constructs a graph that can be used to sort a layer of nodes. The graph will
 * contain all base and subgraph nodes from the request layer in their original
 * hierarchy and any edges that are incident on these nodes and are of the type
 * requested by the "relationship" parameter.
 *
 * Nodes from the requested rank that do not have parents are assigned a root
 * node in the output graph, which is set in the root graph attribute. This
 * makes it easy to walk the hierarchy of movable nodes during ordering.
 *
 * Pre-conditions:
 *
 *    1. Input graph is a DAG
 *    2. Base nodes in the input graph have a rank attribute
 *    3. Subgraph nodes in the input graph has minRank and maxRank attributes
 *    4. Edges have an assigned weight
 *
 * Post-conditions:
 *
 *    1. Output graph has all nodes in the movable rank with preserved
 *       hierarchy.
 *    2. Root nodes in the movable layer are made children of the node
 *       indicated by the root attribute of the graph.
 *    3. Non-movable nodes incident on movable nodes, selected by the
 *       relationship parameter, are included in the graph (without hierarchy).
 *    4. Edges incident on movable nodes, selected by the relationship
 *       parameter, are added to the output graph.
 *    5. The weights for copied edges are aggregated as need, since the output
 *       graph is not a multi-graph.
 */function buildLayerGraph(g,rank,relationship){let root=createRootNode(g),result=new Graph({compound:true}).setGraph({root:root}).setDefaultNodeLabel(v=>g.node(v));g.nodes().forEach(v=>{let node=g.node(v),parent=g.parent(v);if(node.rank===rank||node.minRank<=rank&&rank<=node.maxRank){result.setNode(v);result.setParent(v,parent||root);
// This assumes we have only short edges!
g[relationship](v).forEach(e=>{let u=e.v===v?e.w:e.v,edge=result.edge(u,v),weight=edge!==undefined?edge.weight:0;result.setEdge(u,v,{weight:g.edge(e).weight+weight})});if(Object.hasOwn(node,"minRank")){result.setNode(v,{borderLeft:node.borderLeft[rank],borderRight:node.borderRight[rank]})}}});return result}function createRootNode(g){var v;while(g.hasNode(v=util.uniqueId("_root")));return v}},{"../util":27,"@dagrejs/graphlib":29}],14:[function(require,module,exports){"use strict";let zipObject=require("../util").zipObject;module.exports=crossCount;
/*
 * A function that takes a layering (an array of layers, each with an array of
 * ordererd nodes) and a graph and returns a weighted crossing count.
 *
 * Pre-conditions:
 *
 *    1. Input graph must be simple (not a multigraph), directed, and include
 *       only simple edges.
 *    2. Edges in the input graph must have assigned weights.
 *
 * Post-conditions:
 *
 *    1. The graph and layering matrix are left unchanged.
 *
 * This algorithm is derived from Barth, et al., "Bilayer Cross Counting."
 */function crossCount(g,layering){let cc=0;for(let i=1;i<layering.length;++i){cc+=twoLayerCrossCount(g,layering[i-1],layering[i])}return cc}function twoLayerCrossCount(g,northLayer,southLayer){
// Sort all of the edges between the north and south layers by their position
// in the north layer and then the south. Map these edges to the position of
// their head in the south layer.
let southPos=zipObject(southLayer,southLayer.map((v,i)=>i));let southEntries=northLayer.flatMap(v=>{return g.outEdges(v).map(e=>{return{pos:southPos[e.w],weight:g.edge(e).weight}}).sort((a,b)=>a.pos-b.pos)});
// Build the accumulator tree
let firstIndex=1;while(firstIndex<southLayer.length)firstIndex<<=1;let treeSize=2*firstIndex-1;firstIndex-=1;let tree=new Array(treeSize).fill(0);
// Calculate the weighted crossings
let cc=0;southEntries.forEach(entry=>{let index=entry.pos+firstIndex;tree[index]+=entry.weight;let weightSum=0;while(index>0){if(index%2){weightSum+=tree[index+1]}index=index-1>>1;tree[index]+=entry.weight}cc+=entry.weight*weightSum});return cc}},{"../util":27}],15:[function(require,module,exports){"use strict";let initOrder=require("./init-order");let crossCount=require("./cross-count");let sortSubgraph=require("./sort-subgraph");let buildLayerGraph=require("./build-layer-graph");let addSubgraphConstraints=require("./add-subgraph-constraints");let Graph=require("@dagrejs/graphlib").Graph;let util=require("../util");module.exports=order;
/*
 * Applies heuristics to minimize edge crossings in the graph and sets the best
 * order solution as an order attribute on each node.
 *
 * Pre-conditions:
 *
 *    1. Graph must be DAG
 *    2. Graph nodes must be objects with a "rank" attribute
 *    3. Graph edges must have the "weight" attribute
 *
 * Post-conditions:
 *
 *    1. Graph nodes will have an "order" attribute based on the results of the
 *       algorithm.
 */function order(g,opts){if(opts&&typeof opts.customOrder==="function"){opts.customOrder(g,order);return}let maxRank=util.maxRank(g),downLayerGraphs=buildLayerGraphs(g,util.range(1,maxRank+1),"inEdges"),upLayerGraphs=buildLayerGraphs(g,util.range(maxRank-1,-1,-1),"outEdges");let layering=initOrder(g);assignOrder(g,layering);if(opts&&opts.disableOptimalOrderHeuristic){return}let bestCC=Number.POSITIVE_INFINITY,best;for(let i=0,lastBest=0;lastBest<4;++i,++lastBest){sweepLayerGraphs(i%2?downLayerGraphs:upLayerGraphs,i%4>=2);layering=util.buildLayerMatrix(g);let cc=crossCount(g,layering);if(cc<bestCC){lastBest=0;best=Object.assign({},layering);bestCC=cc}}assignOrder(g,best)}function buildLayerGraphs(g,ranks,relationship){return ranks.map(function(rank){return buildLayerGraph(g,rank,relationship)})}function sweepLayerGraphs(layerGraphs,biasRight){let cg=new Graph;layerGraphs.forEach(function(lg){let root=lg.graph().root;let sorted=sortSubgraph(lg,root,cg,biasRight);sorted.vs.forEach((v,i)=>lg.node(v).order=i);addSubgraphConstraints(lg,cg,sorted.vs)})}function assignOrder(g,layering){Object.values(layering).forEach(layer=>layer.forEach((v,i)=>g.node(v).order=i))}},{"../util":27,"./add-subgraph-constraints":11,"./build-layer-graph":13,"./cross-count":14,"./init-order":16,"./sort-subgraph":18,"@dagrejs/graphlib":29}],16:[function(require,module,exports){"use strict";let util=require("../util");module.exports=initOrder;
/*
 * Assigns an initial order value for each node by performing a DFS search
 * starting from nodes in the first rank. Nodes are assigned an order in their
 * rank as they are first visited.
 *
 * This approach comes from Gansner, et al., "A Technique for Drawing Directed
 * Graphs."
 *
 * Returns a layering matrix with an array per layer and each layer sorted by
 * the order of its nodes.
 */function initOrder(g){let visited={};let simpleNodes=g.nodes().filter(v=>!g.children(v).length);let simpleNodesRanks=simpleNodes.map(v=>g.node(v).rank);let maxRank=util.applyWithChunking(Math.max,simpleNodesRanks);let layers=util.range(maxRank+1).map(()=>[]);function dfs(v){if(visited[v])return;visited[v]=true;let node=g.node(v);layers[node.rank].push(v);g.successors(v).forEach(dfs)}let orderedVs=simpleNodes.sort((a,b)=>g.node(a).rank-g.node(b).rank);orderedVs.forEach(dfs);return layers}},{"../util":27}],17:[function(require,module,exports){"use strict";let util=require("../util");module.exports=resolveConflicts;
/*
 * Given a list of entries of the form {v, barycenter, weight} and a
 * constraint graph this function will resolve any conflicts between the
 * constraint graph and the barycenters for the entries. If the barycenters for
 * an entry would violate a constraint in the constraint graph then we coalesce
 * the nodes in the conflict into a new node that respects the contraint and
 * aggregates barycenter and weight information.
 *
 * This implementation is based on the description in Forster, "A Fast and
 * Simple Hueristic for Constrained Two-Level Crossing Reduction," thought it
 * differs in some specific details.
 *
 * Pre-conditions:
 *
 *    1. Each entry has the form {v, barycenter, weight}, or if the node has
 *       no barycenter, then {v}.
 *
 * Returns:
 *
 *    A new list of entries of the form {vs, i, barycenter, weight}. The list
 *    `vs` may either be a singleton or it may be an aggregation of nodes
 *    ordered such that they do not violate constraints from the constraint
 *    graph. The property `i` is the lowest original index of any of the
 *    elements in `vs`.
 */function resolveConflicts(entries,cg){let mappedEntries={};entries.forEach((entry,i)=>{let tmp=mappedEntries[entry.v]={indegree:0,in:[],out:[],vs:[entry.v],i:i};if(entry.barycenter!==undefined){tmp.barycenter=entry.barycenter;tmp.weight=entry.weight}});cg.edges().forEach(e=>{let entryV=mappedEntries[e.v];let entryW=mappedEntries[e.w];if(entryV!==undefined&&entryW!==undefined){entryW.indegree++;entryV.out.push(mappedEntries[e.w])}});let sourceSet=Object.values(mappedEntries).filter(entry=>!entry.indegree);return doResolveConflicts(sourceSet)}function doResolveConflicts(sourceSet){let entries=[];function handleIn(vEntry){return uEntry=>{if(uEntry.merged){return}if(uEntry.barycenter===undefined||vEntry.barycenter===undefined||uEntry.barycenter>=vEntry.barycenter){mergeEntries(vEntry,uEntry)}}}function handleOut(vEntry){return wEntry=>{wEntry["in"].push(vEntry);if(--wEntry.indegree===0){sourceSet.push(wEntry)}}}while(sourceSet.length){let entry=sourceSet.pop();entries.push(entry);entry["in"].reverse().forEach(handleIn(entry));entry.out.forEach(handleOut(entry))}return entries.filter(entry=>!entry.merged).map(entry=>{return util.pick(entry,["vs","i","barycenter","weight"])})}function mergeEntries(target,source){let sum=0;let weight=0;if(target.weight){sum+=target.barycenter*target.weight;weight+=target.weight}if(source.weight){sum+=source.barycenter*source.weight;weight+=source.weight}target.vs=source.vs.concat(target.vs);target.barycenter=sum/weight;target.weight=weight;target.i=Math.min(source.i,target.i);source.merged=true}},{"../util":27}],18:[function(require,module,exports){let barycenter=require("./barycenter");let resolveConflicts=require("./resolve-conflicts");let sort=require("./sort");module.exports=sortSubgraph;function sortSubgraph(g,v,cg,biasRight){let movable=g.children(v);let node=g.node(v);let bl=node?node.borderLeft:undefined;let br=node?node.borderRight:undefined;let subgraphs={};if(bl){movable=movable.filter(w=>w!==bl&&w!==br)}let barycenters=barycenter(g,movable);barycenters.forEach(entry=>{if(g.children(entry.v).length){let subgraphResult=sortSubgraph(g,entry.v,cg,biasRight);subgraphs[entry.v]=subgraphResult;if(Object.hasOwn(subgraphResult,"barycenter")){mergeBarycenters(entry,subgraphResult)}}});let entries=resolveConflicts(barycenters,cg);expandSubgraphs(entries,subgraphs);let result=sort(entries,biasRight);if(bl){result.vs=[bl,result.vs,br].flat(true);if(g.predecessors(bl).length){let blPred=g.node(g.predecessors(bl)[0]),brPred=g.node(g.predecessors(br)[0]);if(!Object.hasOwn(result,"barycenter")){result.barycenter=0;result.weight=0}result.barycenter=(result.barycenter*result.weight+blPred.order+brPred.order)/(result.weight+2);result.weight+=2}}return result}function expandSubgraphs(entries,subgraphs){entries.forEach(entry=>{entry.vs=entry.vs.flatMap(v=>{if(subgraphs[v]){return subgraphs[v].vs}return v})})}function mergeBarycenters(target,other){if(target.barycenter!==undefined){target.barycenter=(target.barycenter*target.weight+other.barycenter*other.weight)/(target.weight+other.weight);target.weight+=other.weight}else{target.barycenter=other.barycenter;target.weight=other.weight}}},{"./barycenter":12,"./resolve-conflicts":17,"./sort":19}],19:[function(require,module,exports){let util=require("../util");module.exports=sort;function sort(entries,biasRight){let parts=util.partition(entries,entry=>{return Object.hasOwn(entry,"barycenter")});let sortable=parts.lhs,unsortable=parts.rhs.sort((a,b)=>b.i-a.i),vs=[],sum=0,weight=0,vsIndex=0;sortable.sort(compareWithBias(!!biasRight));vsIndex=consumeUnsortable(vs,unsortable,vsIndex);sortable.forEach(entry=>{vsIndex+=entry.vs.length;vs.push(entry.vs);sum+=entry.barycenter*entry.weight;weight+=entry.weight;vsIndex=consumeUnsortable(vs,unsortable,vsIndex)});let result={vs:vs.flat(true)};if(weight){result.barycenter=sum/weight;result.weight=weight}return result}function consumeUnsortable(vs,unsortable,index){let last;while(unsortable.length&&(last=unsortable[unsortable.length-1]).i<=index){unsortable.pop();vs.push(last.vs);index++}return index}function compareWithBias(bias){return(entryV,entryW)=>{if(entryV.barycenter<entryW.barycenter){return-1}else if(entryV.barycenter>entryW.barycenter){return 1}return!bias?entryV.i-entryW.i:entryW.i-entryV.i}}},{"../util":27}],20:[function(require,module,exports){module.exports=parentDummyChains;function parentDummyChains(g){let postorderNums=postorder(g);g.graph().dummyChains.forEach(v=>{let node=g.node(v);let edgeObj=node.edgeObj;let pathData=findPath(g,postorderNums,edgeObj.v,edgeObj.w);let path=pathData.path;let lca=pathData.lca;let pathIdx=0;let pathV=path[pathIdx];let ascending=true;while(v!==edgeObj.w){node=g.node(v);if(ascending){while((pathV=path[pathIdx])!==lca&&g.node(pathV).maxRank<node.rank){pathIdx++}if(pathV===lca){ascending=false}}if(!ascending){while(pathIdx<path.length-1&&g.node(pathV=path[pathIdx+1]).minRank<=node.rank){pathIdx++}pathV=path[pathIdx]}g.setParent(v,pathV);v=g.successors(v)[0]}})}
// Find a path from v to w through the lowest common ancestor (LCA). Return the
// full path and the LCA.
function findPath(g,postorderNums,v,w){let vPath=[];let wPath=[];let low=Math.min(postorderNums[v].low,postorderNums[w].low);let lim=Math.max(postorderNums[v].lim,postorderNums[w].lim);let parent;let lca;
// Traverse up from v to find the LCA
parent=v;do{parent=g.parent(parent);vPath.push(parent)}while(parent&&(postorderNums[parent].low>low||lim>postorderNums[parent].lim));lca=parent;
// Traverse from w to LCA
parent=w;while((parent=g.parent(parent))!==lca){wPath.push(parent)}return{path:vPath.concat(wPath.reverse()),lca:lca}}function postorder(g){let result={};let lim=0;function dfs(v){let low=lim;g.children(v).forEach(dfs);result[v]={low:low,lim:lim++}}g.children().forEach(dfs);return result}},{}],21:[function(require,module,exports){"use strict";let Graph=require("@dagrejs/graphlib").Graph;let util=require("../util");
/*
 * This module provides coordinate assignment based on Brandes and Köpf, "Fast
 * and Simple Horizontal Coordinate Assignment."
 */module.exports={positionX:positionX,findType1Conflicts:findType1Conflicts,findType2Conflicts:findType2Conflicts,addConflict:addConflict,hasConflict:hasConflict,verticalAlignment:verticalAlignment,horizontalCompaction:horizontalCompaction,alignCoordinates:alignCoordinates,findSmallestWidthAlignment:findSmallestWidthAlignment,balance:balance};
/*
 * Marks all edges in the graph with a type-1 conflict with the "type1Conflict"
 * property. A type-1 conflict is one where a non-inner segment crosses an
 * inner segment. An inner segment is an edge with both incident nodes marked
 * with the "dummy" property.
 *
 * This algorithm scans layer by layer, starting with the second, for type-1
 * conflicts between the current layer and the previous layer. For each layer
 * it scans the nodes from left to right until it reaches one that is incident
 * on an inner segment. It then scans predecessors to determine if they have
 * edges that cross that inner segment. At the end a final scan is done for all
 * nodes on the current rank to see if they cross the last visited inner
 * segment.
 *
 * This algorithm (safely) assumes that a dummy node will only be incident on a
 * single node in the layers being scanned.
 */function findType1Conflicts(g,layering){let conflicts={};function visitLayer(prevLayer,layer){let
// last visited node in the previous layer that is incident on an inner
// segment.
k0=0,
// Tracks the last node in this layer scanned for crossings with a type-1
// segment.
scanPos=0,prevLayerLength=prevLayer.length,lastNode=layer[layer.length-1];layer.forEach((v,i)=>{let w=findOtherInnerSegmentNode(g,v),k1=w?g.node(w).order:prevLayerLength;if(w||v===lastNode){layer.slice(scanPos,i+1).forEach(scanNode=>{g.predecessors(scanNode).forEach(u=>{let uLabel=g.node(u),uPos=uLabel.order;if((uPos<k0||k1<uPos)&&!(uLabel.dummy&&g.node(scanNode).dummy)){addConflict(conflicts,u,scanNode)}})});scanPos=i+1;k0=k1}});return layer}layering.length&&layering.reduce(visitLayer);return conflicts}function findType2Conflicts(g,layering){let conflicts={};function scan(south,southPos,southEnd,prevNorthBorder,nextNorthBorder){let v;util.range(southPos,southEnd).forEach(i=>{v=south[i];if(g.node(v).dummy){g.predecessors(v).forEach(u=>{let uNode=g.node(u);if(uNode.dummy&&(uNode.order<prevNorthBorder||uNode.order>nextNorthBorder)){addConflict(conflicts,u,v)}})}})}function visitLayer(north,south){let prevNorthPos=-1,nextNorthPos,southPos=0;south.forEach((v,southLookahead)=>{if(g.node(v).dummy==="border"){let predecessors=g.predecessors(v);if(predecessors.length){nextNorthPos=g.node(predecessors[0]).order;scan(south,southPos,southLookahead,prevNorthPos,nextNorthPos);southPos=southLookahead;prevNorthPos=nextNorthPos}}scan(south,southPos,south.length,nextNorthPos,north.length)});return south}layering.length&&layering.reduce(visitLayer);return conflicts}function findOtherInnerSegmentNode(g,v){if(g.node(v).dummy){return g.predecessors(v).find(u=>g.node(u).dummy)}}function addConflict(conflicts,v,w){if(v>w){let tmp=v;v=w;w=tmp}let conflictsV=conflicts[v];if(!conflictsV){conflicts[v]=conflictsV={}}conflictsV[w]=true}function hasConflict(conflicts,v,w){if(v>w){let tmp=v;v=w;w=tmp}return!!conflicts[v]&&Object.hasOwn(conflicts[v],w)}
/*
 * Try to align nodes into vertical "blocks" where possible. This algorithm
 * attempts to align a node with one of its median neighbors. If the edge
 * connecting a neighbor is a type-1 conflict then we ignore that possibility.
 * If a previous node has already formed a block with a node after the node
 * we're trying to form a block with, we also ignore that possibility - our
 * blocks would be split in that scenario.
 */function verticalAlignment(g,layering,conflicts,neighborFn){let root={},align={},pos={};
// We cache the position here based on the layering because the graph and
// layering may be out of sync. The layering matrix is manipulated to
// generate different extreme alignments.
layering.forEach(layer=>{layer.forEach((v,order)=>{root[v]=v;align[v]=v;pos[v]=order})});layering.forEach(layer=>{let prevIdx=-1;layer.forEach(v=>{let ws=neighborFn(v);if(ws.length){ws=ws.sort((a,b)=>pos[a]-pos[b]);let mp=(ws.length-1)/2;for(let i=Math.floor(mp),il=Math.ceil(mp);i<=il;++i){let w=ws[i];if(align[v]===v&&prevIdx<pos[w]&&!hasConflict(conflicts,v,w)){align[w]=v;align[v]=root[v]=root[w];prevIdx=pos[w]}}}})});return{root:root,align:align}}function horizontalCompaction(g,layering,root,align,reverseSep){
// This portion of the algorithm differs from BK due to a number of problems.
// Instead of their algorithm we construct a new block graph and do two
// sweeps. The first sweep places blocks with the smallest possible
// coordinates. The second sweep removes unused space by moving blocks to the
// greatest coordinates without violating separation.
let xs={},blockG=buildBlockGraph(g,layering,root,reverseSep),borderType=reverseSep?"borderLeft":"borderRight";function iterate(setXsFunc,nextNodesFunc){let stack=blockG.nodes();let elem=stack.pop();let visited={};while(elem){if(visited[elem]){setXsFunc(elem)}else{visited[elem]=true;stack.push(elem);stack=stack.concat(nextNodesFunc(elem))}elem=stack.pop()}}
// First pass, assign smallest coordinates
function pass1(elem){xs[elem]=blockG.inEdges(elem).reduce((acc,e)=>{return Math.max(acc,xs[e.v]+blockG.edge(e))},0)}
// Second pass, assign greatest coordinates
function pass2(elem){let min=blockG.outEdges(elem).reduce((acc,e)=>{return Math.min(acc,xs[e.w]-blockG.edge(e))},Number.POSITIVE_INFINITY);let node=g.node(elem);if(min!==Number.POSITIVE_INFINITY&&node.borderType!==borderType){xs[elem]=Math.max(xs[elem],min)}}iterate(pass1,blockG.predecessors.bind(blockG));iterate(pass2,blockG.successors.bind(blockG));
// Assign x coordinates to all nodes
Object.keys(align).forEach(v=>xs[v]=xs[root[v]]);return xs}function buildBlockGraph(g,layering,root,reverseSep){let blockGraph=new Graph,graphLabel=g.graph(),sepFn=sep(graphLabel.nodesep,graphLabel.edgesep,reverseSep);layering.forEach(layer=>{let u;layer.forEach(v=>{let vRoot=root[v];blockGraph.setNode(vRoot);if(u){var uRoot=root[u],prevMax=blockGraph.edge(uRoot,vRoot);blockGraph.setEdge(uRoot,vRoot,Math.max(sepFn(g,v,u),prevMax||0))}u=v})});return blockGraph}
/*
 * Returns the alignment that has the smallest width of the given alignments.
 */function findSmallestWidthAlignment(g,xss){return Object.values(xss).reduce((currentMinAndXs,xs)=>{let max=Number.NEGATIVE_INFINITY;let min=Number.POSITIVE_INFINITY;Object.entries(xs).forEach(([v,x])=>{let halfWidth=width(g,v)/2;max=Math.max(x+halfWidth,max);min=Math.min(x-halfWidth,min)});const newMin=max-min;if(newMin<currentMinAndXs[0]){currentMinAndXs=[newMin,xs]}return currentMinAndXs},[Number.POSITIVE_INFINITY,null])[1]}
/*
 * Align the coordinates of each of the layout alignments such that
 * left-biased alignments have their minimum coordinate at the same point as
 * the minimum coordinate of the smallest width alignment and right-biased
 * alignments have their maximum coordinate at the same point as the maximum
 * coordinate of the smallest width alignment.
 */function alignCoordinates(xss,alignTo){let alignToVals=Object.values(alignTo),alignToMin=util.applyWithChunking(Math.min,alignToVals),alignToMax=util.applyWithChunking(Math.max,alignToVals);["u","d"].forEach(vert=>{["l","r"].forEach(horiz=>{let alignment=vert+horiz,xs=xss[alignment];if(xs===alignTo)return;let xsVals=Object.values(xs);let delta=alignToMin-util.applyWithChunking(Math.min,xsVals);if(horiz!=="l"){delta=alignToMax-util.applyWithChunking(Math.max,xsVals)}if(delta){xss[alignment]=util.mapValues(xs,x=>x+delta)}})})}function balance(xss,align){return util.mapValues(xss.ul,(num,v)=>{if(align){return xss[align.toLowerCase()][v]}else{let xs=Object.values(xss).map(xs=>xs[v]).sort((a,b)=>a-b);return(xs[1]+xs[2])/2}})}function positionX(g){let layering=util.buildLayerMatrix(g);let conflicts=Object.assign(findType1Conflicts(g,layering),findType2Conflicts(g,layering));let xss={};let adjustedLayering;["u","d"].forEach(vert=>{adjustedLayering=vert==="u"?layering:Object.values(layering).reverse();["l","r"].forEach(horiz=>{if(horiz==="r"){adjustedLayering=adjustedLayering.map(inner=>{return Object.values(inner).reverse()})}let neighborFn=(vert==="u"?g.predecessors:g.successors).bind(g);let align=verticalAlignment(g,adjustedLayering,conflicts,neighborFn);let xs=horizontalCompaction(g,adjustedLayering,align.root,align.align,horiz==="r");if(horiz==="r"){xs=util.mapValues(xs,x=>-x)}xss[vert+horiz]=xs})});let smallestWidth=findSmallestWidthAlignment(g,xss);alignCoordinates(xss,smallestWidth);return balance(xss,g.graph().align)}function sep(nodeSep,edgeSep,reverseSep){return(g,v,w)=>{let vLabel=g.node(v);let wLabel=g.node(w);let sum=0;let delta;sum+=vLabel.width/2;if(Object.hasOwn(vLabel,"labelpos")){switch(vLabel.labelpos.toLowerCase()){case"l":delta=-vLabel.width/2;break;case"r":delta=vLabel.width/2;break}}if(delta){sum+=reverseSep?delta:-delta}delta=0;sum+=(vLabel.dummy?edgeSep:nodeSep)/2;sum+=(wLabel.dummy?edgeSep:nodeSep)/2;sum+=wLabel.width/2;if(Object.hasOwn(wLabel,"labelpos")){switch(wLabel.labelpos.toLowerCase()){case"l":delta=wLabel.width/2;break;case"r":delta=-wLabel.width/2;break}}if(delta){sum+=reverseSep?delta:-delta}delta=0;return sum}}function width(g,v){return g.node(v).width}},{"../util":27,"@dagrejs/graphlib":29}],22:[function(require,module,exports){"use strict";let util=require("../util");let positionX=require("./bk").positionX;module.exports=position;function position(g){g=util.asNonCompoundGraph(g);positionY(g);Object.entries(positionX(g)).forEach(([v,x])=>g.node(v).x=x)}function positionY(g){let layering=util.buildLayerMatrix(g);let rankSep=g.graph().ranksep;let prevY=0;layering.forEach(layer=>{const maxHeight=layer.reduce((acc,v)=>{const height=g.node(v).height;if(acc>height){return acc}else{return height}},0);layer.forEach(v=>g.node(v).y=prevY+maxHeight/2);prevY+=maxHeight+rankSep})}},{"../util":27,"./bk":21}],23:[function(require,module,exports){"use strict";var Graph=require("@dagrejs/graphlib").Graph;var slack=require("./util").slack;module.exports=feasibleTree;
/*
 * Constructs a spanning tree with tight edges and adjusted the input node's
 * ranks to achieve this. A tight edge is one that is has a length that matches
 * its "minlen" attribute.
 *
 * The basic structure for this function is derived from Gansner, et al., "A
 * Technique for Drawing Directed Graphs."
 *
 * Pre-conditions:
 *
 *    1. Graph must be a DAG.
 *    2. Graph must be connected.
 *    3. Graph must have at least one node.
 *    5. Graph nodes must have been previously assigned a "rank" property that
 *       respects the "minlen" property of incident edges.
 *    6. Graph edges must have a "minlen" property.
 *
 * Post-conditions:
 *
 *    - Graph nodes will have their rank adjusted to ensure that all edges are
 *      tight.
 *
 * Returns a tree (undirected graph) that is constructed using only "tight"
 * edges.
 */function feasibleTree(g){var t=new Graph({directed:false});
// Choose arbitrary node from which to start our tree
var start=g.nodes()[0];var size=g.nodeCount();t.setNode(start,{});var edge,delta;while(tightTree(t,g)<size){edge=findMinSlackEdge(t,g);delta=t.hasNode(edge.v)?slack(g,edge):-slack(g,edge);shiftRanks(t,g,delta)}return t}
/*
 * Finds a maximal tree of tight edges and returns the number of nodes in the
 * tree.
 */function tightTree(t,g){function dfs(v){g.nodeEdges(v).forEach(e=>{var edgeV=e.v,w=v===edgeV?e.w:edgeV;if(!t.hasNode(w)&&!slack(g,e)){t.setNode(w,{});t.setEdge(v,w,{});dfs(w)}})}t.nodes().forEach(dfs);return t.nodeCount()}
/*
 * Finds the edge with the smallest slack that is incident on tree and returns
 * it.
 */function findMinSlackEdge(t,g){const edges=g.edges();return edges.reduce((acc,edge)=>{let edgeSlack=Number.POSITIVE_INFINITY;if(t.hasNode(edge.v)!==t.hasNode(edge.w)){edgeSlack=slack(g,edge)}if(edgeSlack<acc[0]){return[edgeSlack,edge]}return acc},[Number.POSITIVE_INFINITY,null])[1]}function shiftRanks(t,g,delta){t.nodes().forEach(v=>g.node(v).rank+=delta)}},{"./util":26,"@dagrejs/graphlib":29}],24:[function(require,module,exports){"use strict";var rankUtil=require("./util");var longestPath=rankUtil.longestPath;var feasibleTree=require("./feasible-tree");var networkSimplex=require("./network-simplex");module.exports=rank;
/*
 * Assigns a rank to each node in the input graph that respects the "minlen"
 * constraint specified on edges between nodes.
 *
 * This basic structure is derived from Gansner, et al., "A Technique for
 * Drawing Directed Graphs."
 *
 * Pre-conditions:
 *
 *    1. Graph must be a connected DAG
 *    2. Graph nodes must be objects
 *    3. Graph edges must have "weight" and "minlen" attributes
 *
 * Post-conditions:
 *
 *    1. Graph nodes will have a "rank" attribute based on the results of the
 *       algorithm. Ranks can start at any index (including negative), we'll
 *       fix them up later.
 */function rank(g){var ranker=g.graph().ranker;if(ranker instanceof Function){return ranker(g)}switch(g.graph().ranker){case"network-simplex":networkSimplexRanker(g);break;case"tight-tree":tightTreeRanker(g);break;case"longest-path":longestPathRanker(g);break;case"none":break;default:networkSimplexRanker(g)}}
// A fast and simple ranker, but results are far from optimal.
var longestPathRanker=longestPath;function tightTreeRanker(g){longestPath(g);feasibleTree(g)}function networkSimplexRanker(g){networkSimplex(g)}},{"./feasible-tree":23,"./network-simplex":25,"./util":26}],25:[function(require,module,exports){"use strict";var feasibleTree=require("./feasible-tree");var slack=require("./util").slack;var initRank=require("./util").longestPath;var preorder=require("@dagrejs/graphlib").alg.preorder;var postorder=require("@dagrejs/graphlib").alg.postorder;var simplify=require("../util").simplify;module.exports=networkSimplex;
// Expose some internals for testing purposes
networkSimplex.initLowLimValues=initLowLimValues;networkSimplex.initCutValues=initCutValues;networkSimplex.calcCutValue=calcCutValue;networkSimplex.leaveEdge=leaveEdge;networkSimplex.enterEdge=enterEdge;networkSimplex.exchangeEdges=exchangeEdges;
/*
 * The network simplex algorithm assigns ranks to each node in the input graph
 * and iteratively improves the ranking to reduce the length of edges.
 *
 * Preconditions:
 *
 *    1. The input graph must be a DAG.
 *    2. All nodes in the graph must have an object value.
 *    3. All edges in the graph must have "minlen" and "weight" attributes.
 *
 * Postconditions:
 *
 *    1. All nodes in the graph will have an assigned "rank" attribute that has
 *       been optimized by the network simplex algorithm. Ranks start at 0.
 *
 *
 * A rough sketch of the algorithm is as follows:
 *
 *    1. Assign initial ranks to each node. We use the longest path algorithm,
 *       which assigns ranks to the lowest position possible. In general this
 *       leads to very wide bottom ranks and unnecessarily long edges.
 *    2. Construct a feasible tight tree. A tight tree is one such that all
 *       edges in the tree have no slack (difference between length of edge
 *       and minlen for the edge). This by itself greatly improves the assigned
 *       rankings by shorting edges.
 *    3. Iteratively find edges that have negative cut values. Generally a
 *       negative cut value indicates that the edge could be removed and a new
 *       tree edge could be added to produce a more compact graph.
 *
 * Much of the algorithms here are derived from Gansner, et al., "A Technique
 * for Drawing Directed Graphs." The structure of the file roughly follows the
 * structure of the overall algorithm.
 */function networkSimplex(g){g=simplify(g);initRank(g);var t=feasibleTree(g);initLowLimValues(t);initCutValues(t,g);var e,f;while(e=leaveEdge(t)){f=enterEdge(t,g,e);exchangeEdges(t,g,e,f)}}
/*
 * Initializes cut values for all edges in the tree.
 */function initCutValues(t,g){var vs=postorder(t,t.nodes());vs=vs.slice(0,vs.length-1);vs.forEach(v=>assignCutValue(t,g,v))}function assignCutValue(t,g,child){var childLab=t.node(child);var parent=childLab.parent;t.edge(child,parent).cutvalue=calcCutValue(t,g,child)}
/*
 * Given the tight tree, its graph, and a child in the graph calculate and
 * return the cut value for the edge between the child and its parent.
 */function calcCutValue(t,g,child){var childLab=t.node(child);var parent=childLab.parent;
// True if the child is on the tail end of the edge in the directed graph
var childIsTail=true;
// The graph's view of the tree edge we're inspecting
var graphEdge=g.edge(child,parent);
// The accumulated cut value for the edge between this node and its parent
var cutValue=0;if(!graphEdge){childIsTail=false;graphEdge=g.edge(parent,child)}cutValue=graphEdge.weight;g.nodeEdges(child).forEach(e=>{var isOutEdge=e.v===child,other=isOutEdge?e.w:e.v;if(other!==parent){var pointsToHead=isOutEdge===childIsTail,otherWeight=g.edge(e).weight;cutValue+=pointsToHead?otherWeight:-otherWeight;if(isTreeEdge(t,child,other)){var otherCutValue=t.edge(child,other).cutvalue;cutValue+=pointsToHead?-otherCutValue:otherCutValue}}});return cutValue}function initLowLimValues(tree,root){if(arguments.length<2){root=tree.nodes()[0]}dfsAssignLowLim(tree,{},1,root)}function dfsAssignLowLim(tree,visited,nextLim,v,parent){var low=nextLim;var label=tree.node(v);visited[v]=true;tree.neighbors(v).forEach(w=>{if(!Object.hasOwn(visited,w)){nextLim=dfsAssignLowLim(tree,visited,nextLim,w,v)}});label.low=low;label.lim=nextLim++;if(parent){label.parent=parent}else{
// TODO should be able to remove this when we incrementally update low lim
delete label.parent}return nextLim}function leaveEdge(tree){return tree.edges().find(e=>tree.edge(e).cutvalue<0)}function enterEdge(t,g,edge){var v=edge.v;var w=edge.w;
// For the rest of this function we assume that v is the tail and w is the
// head, so if we don't have this edge in the graph we should flip it to
// match the correct orientation.
if(!g.hasEdge(v,w)){v=edge.w;w=edge.v}var vLabel=t.node(v);var wLabel=t.node(w);var tailLabel=vLabel;var flip=false;
// If the root is in the tail of the edge then we need to flip the logic that
// checks for the head and tail nodes in the candidates function below.
if(vLabel.lim>wLabel.lim){tailLabel=wLabel;flip=true}var candidates=g.edges().filter(edge=>{return flip===isDescendant(t,t.node(edge.v),tailLabel)&&flip!==isDescendant(t,t.node(edge.w),tailLabel)});return candidates.reduce((acc,edge)=>{if(slack(g,edge)<slack(g,acc)){return edge}return acc})}function exchangeEdges(t,g,e,f){var v=e.v;var w=e.w;t.removeEdge(v,w);t.setEdge(f.v,f.w,{});initLowLimValues(t);initCutValues(t,g);updateRanks(t,g)}function updateRanks(t,g){var root=t.nodes().find(v=>!g.node(v).parent);var vs=preorder(t,root);vs=vs.slice(1);vs.forEach(v=>{var parent=t.node(v).parent,edge=g.edge(v,parent),flipped=false;if(!edge){edge=g.edge(parent,v);flipped=true}g.node(v).rank=g.node(parent).rank+(flipped?edge.minlen:-edge.minlen)})}
/*
 * Returns true if the edge is in the tree.
 */function isTreeEdge(tree,u,v){return tree.hasEdge(u,v)}
/*
 * Returns true if the specified node is descendant of the root node per the
 * assigned low and lim attributes in the tree.
 */function isDescendant(tree,vLabel,rootLabel){return rootLabel.low<=vLabel.lim&&vLabel.lim<=rootLabel.lim}},{"../util":27,"./feasible-tree":23,"./util":26,"@dagrejs/graphlib":29}],26:[function(require,module,exports){"use strict";const{applyWithChunking}=require("../util");module.exports={longestPath:longestPath,slack:slack};
/*
 * Initializes ranks for the input graph using the longest path algorithm. This
 * algorithm scales well and is fast in practice, it yields rather poor
 * solutions. Nodes are pushed to the lowest layer possible, leaving the bottom
 * ranks wide and leaving edges longer than necessary. However, due to its
 * speed, this algorithm is good for getting an initial ranking that can be fed
 * into other algorithms.
 *
 * This algorithm does not normalize layers because it will be used by other
 * algorithms in most cases. If using this algorithm directly, be sure to
 * run normalize at the end.
 *
 * Pre-conditions:
 *
 *    1. Input graph is a DAG.
 *    2. Input graph node labels can be assigned properties.
 *
 * Post-conditions:
 *
 *    1. Each node will be assign an (unnormalized) "rank" property.
 */function longestPath(g){var visited={};function dfs(v){var label=g.node(v);if(Object.hasOwn(visited,v)){return label.rank}visited[v]=true;let outEdgesMinLens=g.outEdges(v).map(e=>{if(e==null){return Number.POSITIVE_INFINITY}return dfs(e.w)-g.edge(e).minlen});var rank=applyWithChunking(Math.min,outEdgesMinLens);if(rank===Number.POSITIVE_INFINITY){rank=0}return label.rank=rank}g.sources().forEach(dfs)}
/*
 * Returns the amount of slack for the given edge. The slack is defined as the
 * difference between the length of the edge and its minimum length.
 */function slack(g,e){return g.node(e.w).rank-g.node(e.v).rank-g.edge(e).minlen}},{"../util":27}],27:[function(require,module,exports){
/* eslint "no-console": off */
"use strict";let Graph=require("@dagrejs/graphlib").Graph;module.exports={addBorderNode:addBorderNode,addDummyNode:addDummyNode,applyWithChunking:applyWithChunking,asNonCompoundGraph:asNonCompoundGraph,buildLayerMatrix:buildLayerMatrix,intersectRect:intersectRect,mapValues:mapValues,maxRank:maxRank,normalizeRanks:normalizeRanks,notime:notime,partition:partition,pick:pick,predecessorWeights:predecessorWeights,range:range,removeEmptyRanks:removeEmptyRanks,simplify:simplify,successorWeights:successorWeights,time:time,uniqueId:uniqueId,zipObject:zipObject};
/*
 * Adds a dummy node to the graph and return v.
 */function addDummyNode(g,type,attrs,name){var v=name;while(g.hasNode(v)){v=uniqueId(name)}attrs.dummy=type;g.setNode(v,attrs);return v}
/*
 * Returns a new graph with only simple edges. Handles aggregation of data
 * associated with multi-edges.
 */function simplify(g){let simplified=(new Graph).setGraph(g.graph());g.nodes().forEach(v=>simplified.setNode(v,g.node(v)));g.edges().forEach(e=>{let simpleLabel=simplified.edge(e.v,e.w)||{weight:0,minlen:1};let label=g.edge(e);simplified.setEdge(e.v,e.w,{weight:simpleLabel.weight+label.weight,minlen:Math.max(simpleLabel.minlen,label.minlen)})});return simplified}function asNonCompoundGraph(g){let simplified=new Graph({multigraph:g.isMultigraph()}).setGraph(g.graph());g.nodes().forEach(v=>{if(!g.children(v).length){simplified.setNode(v,g.node(v))}});g.edges().forEach(e=>{simplified.setEdge(e,g.edge(e))});return simplified}function successorWeights(g){let weightMap=g.nodes().map(v=>{let sucs={};g.outEdges(v).forEach(e=>{sucs[e.w]=(sucs[e.w]||0)+g.edge(e).weight});return sucs});return zipObject(g.nodes(),weightMap)}function predecessorWeights(g){let weightMap=g.nodes().map(v=>{let preds={};g.inEdges(v).forEach(e=>{preds[e.v]=(preds[e.v]||0)+g.edge(e).weight});return preds});return zipObject(g.nodes(),weightMap)}
/*
 * Finds where a line starting at point ({x, y}) would intersect a rectangle
 * ({x, y, width, height}) if it were pointing at the rectangle's center.
 */function intersectRect(rect,point){let x=rect.x;let y=rect.y;
// Rectangle intersection algorithm from:
// http://math.stackexchange.com/questions/108113/find-edge-between-two-boxes
let dx=point.x-x;let dy=point.y-y;let w=rect.width/2;let h=rect.height/2;if(!dx&&!dy){throw new Error("Not possible to find intersection inside of the rectangle")}let sx,sy;if(Math.abs(dy)*w>Math.abs(dx)*h){
// Intersection is top or bottom of rect.
if(dy<0){h=-h}sx=h*dx/dy;sy=h}else{
// Intersection is left or right of rect.
if(dx<0){w=-w}sx=w;sy=w*dy/dx}return{x:x+sx,y:y+sy}}
/*
 * Given a DAG with each node assigned "rank" and "order" properties, this
 * function will produce a matrix with the ids of each node.
 */function buildLayerMatrix(g){let layering=range(maxRank(g)+1).map(()=>[]);g.nodes().forEach(v=>{let node=g.node(v);let rank=node.rank;if(rank!==undefined){layering[rank][node.order]=v}});return layering}
/*
 * Adjusts the ranks for all nodes in the graph such that all nodes v have
 * rank(v) >= 0 and at least one node w has rank(w) = 0.
 */function normalizeRanks(g){let nodeRanks=g.nodes().map(v=>{let rank=g.node(v).rank;if(rank===undefined){return Number.MAX_VALUE}return rank});let min=applyWithChunking(Math.min,nodeRanks);g.nodes().forEach(v=>{let node=g.node(v);if(Object.hasOwn(node,"rank")){node.rank-=min}})}function removeEmptyRanks(g){
// Ranks may not start at 0, so we need to offset them
let nodeRanks=g.nodes().map(v=>g.node(v).rank);let offset=applyWithChunking(Math.min,nodeRanks);let layers=[];g.nodes().forEach(v=>{let rank=g.node(v).rank-offset;if(!layers[rank]){layers[rank]=[]}layers[rank].push(v)});let delta=0;let nodeRankFactor=g.graph().nodeRankFactor;Array.from(layers).forEach((vs,i)=>{if(vs===undefined&&i%nodeRankFactor!==0){--delta}else if(vs!==undefined&&delta){vs.forEach(v=>g.node(v).rank+=delta)}})}function addBorderNode(g,prefix,rank,order){let node={width:0,height:0};if(arguments.length>=4){node.rank=rank;node.order=order}return addDummyNode(g,"border",node,prefix)}function splitToChunks(array,chunkSize=CHUNKING_THRESHOLD){const chunks=[];for(let i=0;i<array.length;i+=chunkSize){const chunk=array.slice(i,i+chunkSize);chunks.push(chunk)}return chunks}const CHUNKING_THRESHOLD=65535;function applyWithChunking(fn,argsArray){if(argsArray.length>CHUNKING_THRESHOLD){const chunks=splitToChunks(argsArray);return fn.apply(null,chunks.map(chunk=>fn.apply(null,chunk)))}else{return fn.apply(null,argsArray)}}function maxRank(g){const nodes=g.nodes();const nodeRanks=nodes.map(v=>{let rank=g.node(v).rank;if(rank===undefined){return Number.MIN_VALUE}return rank});return applyWithChunking(Math.max,nodeRanks)}
/*
 * Partition a collection into two groups: `lhs` and `rhs`. If the supplied
 * function returns true for an entry it goes into `lhs`. Otherwise it goes
 * into `rhs.
 */function partition(collection,fn){let result={lhs:[],rhs:[]};collection.forEach(value=>{if(fn(value)){result.lhs.push(value)}else{result.rhs.push(value)}});return result}
/*
 * Returns a new function that wraps `fn` with a timer. The wrapper logs the
 * time it takes to execute the function.
 */function time(name,fn){let start=Date.now();try{return fn()}finally{console.log(name+" time: "+(Date.now()-start)+"ms")}}function notime(name,fn){return fn()}let idCounter=0;function uniqueId(prefix){var id=++idCounter;return prefix+(""+id)}function range(start,limit,step=1){if(limit==null){limit=start;start=0}let endCon=i=>i<limit;if(step<0){endCon=i=>limit<i}const range=[];for(let i=start;endCon(i);i+=step){range.push(i)}return range}function pick(source,keys){const dest={};for(const key of keys){if(source[key]!==undefined){dest[key]=source[key]}}return dest}function mapValues(obj,funcOrProp){let func=funcOrProp;if(typeof funcOrProp==="string"){func=val=>val[funcOrProp]}return Object.entries(obj).reduce((acc,[k,v])=>{acc[k]=func(v,k);return acc},{})}function zipObject(props,values){return props.reduce((acc,key,i)=>{acc[key]=values[i];return acc},{})}},{"@dagrejs/graphlib":29}],28:[function(require,module,exports){module.exports="1.1.5"},{}],29:[function(require,module,exports){
/**
 * Copyright (c) 2014, Chris Pettitt
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 * list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 * this list of conditions and the following disclaimer in the documentation
 * and/or other materials provided with the distribution.
 *
 * 3. Neither the name of the copyright holder nor the names of its contributors
 * may be used to endorse or promote products derived from this software without
 * specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
var lib=require("./lib");module.exports={Graph:lib.Graph,json:require("./lib/json"),alg:require("./lib/alg"),version:lib.version}},{"./lib":45,"./lib/alg":36,"./lib/json":46}],30:[function(require,module,exports){module.exports=components;function components(g){var visited={};var cmpts=[];var cmpt;function dfs(v){if(Object.hasOwn(visited,v))return;visited[v]=true;cmpt.push(v);g.successors(v).forEach(dfs);g.predecessors(v).forEach(dfs)}g.nodes().forEach(function(v){cmpt=[];dfs(v);if(cmpt.length){cmpts.push(cmpt)}});return cmpts}},{}],31:[function(require,module,exports){module.exports=dfs;
/*
 * A helper that preforms a pre- or post-order traversal on the input graph
 * and returns the nodes in the order they were visited. If the graph is
 * undirected then this algorithm will navigate using neighbors. If the graph
 * is directed then this algorithm will navigate using successors.
 *
 * If the order is not "post", it will be treated as "pre".
 */function dfs(g,vs,order){if(!Array.isArray(vs)){vs=[vs]}var navigation=g.isDirected()?v=>g.successors(v):v=>g.neighbors(v);var orderFunc=order==="post"?postOrderDfs:preOrderDfs;var acc=[];var visited={};vs.forEach(v=>{if(!g.hasNode(v)){throw new Error("Graph does not have node: "+v)}orderFunc(v,navigation,visited,acc)});return acc}function postOrderDfs(v,navigation,visited,acc){var stack=[[v,false]];while(stack.length>0){var curr=stack.pop();if(curr[1]){acc.push(curr[0])}else{if(!Object.hasOwn(visited,curr[0])){visited[curr[0]]=true;stack.push([curr[0],true]);forEachRight(navigation(curr[0]),w=>stack.push([w,false]))}}}}function preOrderDfs(v,navigation,visited,acc){var stack=[v];while(stack.length>0){var curr=stack.pop();if(!Object.hasOwn(visited,curr)){visited[curr]=true;acc.push(curr);forEachRight(navigation(curr),w=>stack.push(w))}}}function forEachRight(array,iteratee){var length=array.length;while(length--){iteratee(array[length],length,array)}return array}},{}],32:[function(require,module,exports){var dijkstra=require("./dijkstra");module.exports=dijkstraAll;function dijkstraAll(g,weightFunc,edgeFunc){return g.nodes().reduce(function(acc,v){acc[v]=dijkstra(g,v,weightFunc,edgeFunc);return acc},{})}},{"./dijkstra":33}],33:[function(require,module,exports){var PriorityQueue=require("../data/priority-queue");module.exports=dijkstra;var DEFAULT_WEIGHT_FUNC=()=>1;function dijkstra(g,source,weightFn,edgeFn){return runDijkstra(g,String(source),weightFn||DEFAULT_WEIGHT_FUNC,edgeFn||function(v){return g.outEdges(v)})}function runDijkstra(g,source,weightFn,edgeFn){var results={};var pq=new PriorityQueue;var v,vEntry;var updateNeighbors=function(edge){var w=edge.v!==v?edge.v:edge.w;var wEntry=results[w];var weight=weightFn(edge);var distance=vEntry.distance+weight;if(weight<0){throw new Error("dijkstra does not allow negative edge weights. "+"Bad edge: "+edge+" Weight: "+weight)}if(distance<wEntry.distance){wEntry.distance=distance;wEntry.predecessor=v;pq.decrease(w,distance)}};g.nodes().forEach(function(v){var distance=v===source?0:Number.POSITIVE_INFINITY;results[v]={distance:distance};pq.add(v,distance)});while(pq.size()>0){v=pq.removeMin();vEntry=results[v];if(vEntry.distance===Number.POSITIVE_INFINITY){break}edgeFn(v).forEach(updateNeighbors)}return results}},{"../data/priority-queue":43}],34:[function(require,module,exports){var tarjan=require("./tarjan");module.exports=findCycles;function findCycles(g){return tarjan(g).filter(function(cmpt){return cmpt.length>1||cmpt.length===1&&g.hasEdge(cmpt[0],cmpt[0])})}},{"./tarjan":41}],35:[function(require,module,exports){module.exports=floydWarshall;var DEFAULT_WEIGHT_FUNC=()=>1;function floydWarshall(g,weightFn,edgeFn){return runFloydWarshall(g,weightFn||DEFAULT_WEIGHT_FUNC,edgeFn||function(v){return g.outEdges(v)})}function runFloydWarshall(g,weightFn,edgeFn){var results={};var nodes=g.nodes();nodes.forEach(function(v){results[v]={};results[v][v]={distance:0};nodes.forEach(function(w){if(v!==w){results[v][w]={distance:Number.POSITIVE_INFINITY}}});edgeFn(v).forEach(function(edge){var w=edge.v===v?edge.w:edge.v;var d=weightFn(edge);results[v][w]={distance:d,predecessor:v}})});nodes.forEach(function(k){var rowK=results[k];nodes.forEach(function(i){var rowI=results[i];nodes.forEach(function(j){var ik=rowI[k];var kj=rowK[j];var ij=rowI[j];var altDistance=ik.distance+kj.distance;if(altDistance<ij.distance){ij.distance=altDistance;ij.predecessor=kj.predecessor}})})});return results}},{}],36:[function(require,module,exports){module.exports={components:require("./components"),dijkstra:require("./dijkstra"),dijkstraAll:require("./dijkstra-all"),findCycles:require("./find-cycles"),floydWarshall:require("./floyd-warshall"),isAcyclic:require("./is-acyclic"),postorder:require("./postorder"),preorder:require("./preorder"),prim:require("./prim"),tarjan:require("./tarjan"),topsort:require("./topsort")}},{"./components":30,"./dijkstra":33,"./dijkstra-all":32,"./find-cycles":34,"./floyd-warshall":35,"./is-acyclic":37,"./postorder":38,"./preorder":39,"./prim":40,"./tarjan":41,"./topsort":42}],37:[function(require,module,exports){var topsort=require("./topsort");module.exports=isAcyclic;function isAcyclic(g){try{topsort(g)}catch(e){if(e instanceof topsort.CycleException){return false}throw e}return true}},{"./topsort":42}],38:[function(require,module,exports){var dfs=require("./dfs");module.exports=postorder;function postorder(g,vs){return dfs(g,vs,"post")}},{"./dfs":31}],39:[function(require,module,exports){var dfs=require("./dfs");module.exports=preorder;function preorder(g,vs){return dfs(g,vs,"pre")}},{"./dfs":31}],40:[function(require,module,exports){var Graph=require("../graph");var PriorityQueue=require("../data/priority-queue");module.exports=prim;function prim(g,weightFunc){var result=new Graph;var parents={};var pq=new PriorityQueue;var v;function updateNeighbors(edge){var w=edge.v===v?edge.w:edge.v;var pri=pq.priority(w);if(pri!==undefined){var edgeWeight=weightFunc(edge);if(edgeWeight<pri){parents[w]=v;pq.decrease(w,edgeWeight)}}}if(g.nodeCount()===0){return result}g.nodes().forEach(function(v){pq.add(v,Number.POSITIVE_INFINITY);result.setNode(v)});
// Start from an arbitrary node
pq.decrease(g.nodes()[0],0);var init=false;while(pq.size()>0){v=pq.removeMin();if(Object.hasOwn(parents,v)){result.setEdge(v,parents[v])}else if(init){throw new Error("Input graph is not connected: "+g)}else{init=true}g.nodeEdges(v).forEach(updateNeighbors)}return result}},{"../data/priority-queue":43,"../graph":44}],41:[function(require,module,exports){module.exports=tarjan;function tarjan(g){var index=0;var stack=[];var visited={};// node id -> { onStack, lowlink, index }
var results=[];function dfs(v){var entry=visited[v]={onStack:true,lowlink:index,index:index++};stack.push(v);g.successors(v).forEach(function(w){if(!Object.hasOwn(visited,w)){dfs(w);entry.lowlink=Math.min(entry.lowlink,visited[w].lowlink)}else if(visited[w].onStack){entry.lowlink=Math.min(entry.lowlink,visited[w].index)}});if(entry.lowlink===entry.index){var cmpt=[];var w;do{w=stack.pop();visited[w].onStack=false;cmpt.push(w)}while(v!==w);results.push(cmpt)}}g.nodes().forEach(function(v){if(!Object.hasOwn(visited,v)){dfs(v)}});return results}},{}],42:[function(require,module,exports){function topsort(g){var visited={};var stack={};var results=[];function visit(node){if(Object.hasOwn(stack,node)){throw new CycleException}if(!Object.hasOwn(visited,node)){stack[node]=true;visited[node]=true;g.predecessors(node).forEach(visit);delete stack[node];results.push(node)}}g.sinks().forEach(visit);if(Object.keys(visited).length!==g.nodeCount()){throw new CycleException}return results}class CycleException extends Error{constructor(){super(...arguments)}}module.exports=topsort;topsort.CycleException=CycleException},{}],43:[function(require,module,exports){
/**
 * A min-priority queue data structure. This algorithm is derived from Cormen,
 * et al., "Introduction to Algorithms". The basic idea of a min-priority
 * queue is that you can efficiently (in O(1) time) get the smallest key in
 * the queue. Adding and removing elements takes O(log n) time. A key can
 * have its priority decreased in O(log n) time.
 */
class PriorityQueue{_arr=[];_keyIndices={};
/**
   * Returns the number of elements in the queue. Takes `O(1)` time.
   */size(){return this._arr.length}
/**
   * Returns the keys that are in the queue. Takes `O(n)` time.
   */keys(){return this._arr.map(function(x){return x.key})}
/**
   * Returns `true` if **key** is in the queue and `false` if not.
   */has(key){return Object.hasOwn(this._keyIndices,key)}
/**
   * Returns the priority for **key**. If **key** is not present in the queue
   * then this function returns `undefined`. Takes `O(1)` time.
   *
   * @param {Object} key
   */priority(key){var index=this._keyIndices[key];if(index!==undefined){return this._arr[index].priority}}
/**
   * Returns the key for the minimum element in this queue. If the queue is
   * empty this function throws an Error. Takes `O(1)` time.
   */min(){if(this.size()===0){throw new Error("Queue underflow")}return this._arr[0].key}
/**
   * Inserts a new key into the priority queue. If the key already exists in
   * the queue this function returns `false`; otherwise it will return `true`.
   * Takes `O(n)` time.
   *
   * @param {Object} key the key to add
   * @param {Number} priority the initial priority for the key
   */add(key,priority){var keyIndices=this._keyIndices;key=String(key);if(!Object.hasOwn(keyIndices,key)){var arr=this._arr;var index=arr.length;keyIndices[key]=index;arr.push({key:key,priority:priority});this._decrease(index);return true}return false}
/**
   * Removes and returns the smallest key in the queue. Takes `O(log n)` time.
   */removeMin(){this._swap(0,this._arr.length-1);var min=this._arr.pop();delete this._keyIndices[min.key];this._heapify(0);return min.key}
/**
   * Decreases the priority for **key** to **priority**. If the new priority is
   * greater than the previous priority, this function will throw an Error.
   *
   * @param {Object} key the key for which to raise priority
   * @param {Number} priority the new priority for the key
   */decrease(key,priority){var index=this._keyIndices[key];if(priority>this._arr[index].priority){throw new Error("New priority is greater than current priority. "+"Key: "+key+" Old: "+this._arr[index].priority+" New: "+priority)}this._arr[index].priority=priority;this._decrease(index)}_heapify(i){var arr=this._arr;var l=2*i;var r=l+1;var largest=i;if(l<arr.length){largest=arr[l].priority<arr[largest].priority?l:largest;if(r<arr.length){largest=arr[r].priority<arr[largest].priority?r:largest}if(largest!==i){this._swap(i,largest);this._heapify(largest)}}}_decrease(index){var arr=this._arr;var priority=arr[index].priority;var parent;while(index!==0){parent=index>>1;if(arr[parent].priority<priority){break}this._swap(index,parent);index=parent}}_swap(i,j){var arr=this._arr;var keyIndices=this._keyIndices;var origArrI=arr[i];var origArrJ=arr[j];arr[i]=origArrJ;arr[j]=origArrI;keyIndices[origArrJ.key]=i;keyIndices[origArrI.key]=j}}module.exports=PriorityQueue},{}],44:[function(require,module,exports){"use strict";var DEFAULT_EDGE_NAME="\0";var GRAPH_NODE="\0";var EDGE_KEY_DELIM="";
// Implementation notes:
//
//  * Node id query functions should return string ids for the nodes
//  * Edge id query functions should return an "edgeObj", edge object, that is
//    composed of enough information to uniquely identify an edge: {v, w, name}.
//  * Internally we use an "edgeId", a stringified form of the edgeObj, to
//    reference edges. This is because we need a performant way to look these
//    edges up and, object properties, which have string keys, are the closest
//    we're going to get to a performant hashtable in JavaScript.
class Graph{_isDirected=true;_isMultigraph=false;_isCompound=false;
// Label for the graph itself
_label;
// Defaults to be set when creating a new node
_defaultNodeLabelFn=()=>undefined;
// Defaults to be set when creating a new edge
_defaultEdgeLabelFn=()=>undefined;
// v -> label
_nodes={};
// v -> edgeObj
_in={};
// u -> v -> Number
_preds={};
// v -> edgeObj
_out={};
// v -> w -> Number
_sucs={};
// e -> edgeObj
_edgeObjs={};
// e -> label
_edgeLabels={};
/* Number of nodes in the graph. Should only be changed by the implementation. */_nodeCount=0;
/* Number of edges in the graph. Should only be changed by the implementation. */_edgeCount=0;_parent;_children;constructor(opts){if(opts){this._isDirected=Object.hasOwn(opts,"directed")?opts.directed:true;this._isMultigraph=Object.hasOwn(opts,"multigraph")?opts.multigraph:false;this._isCompound=Object.hasOwn(opts,"compound")?opts.compound:false}if(this._isCompound){
// v -> parent
this._parent={};
// v -> children
this._children={};this._children[GRAPH_NODE]={}}}
/* === Graph functions ========= */
/**
   * Whether graph was created with 'directed' flag set to true or not.
   */isDirected(){return this._isDirected}
/**
   * Whether graph was created with 'multigraph' flag set to true or not.
   */isMultigraph(){return this._isMultigraph}
/**
   * Whether graph was created with 'compound' flag set to true or not.
   */isCompound(){return this._isCompound}
/**
   * Sets the label of the graph.
   */setGraph(label){this._label=label;return this}
/**
   * Gets the graph label.
   */graph(){return this._label}
/* === Node functions ========== */
/**
   * Sets the default node label. If newDefault is a function, it will be
   * invoked ach time when setting a label for a node. Otherwise, this label
   * will be assigned as default label in case if no label was specified while
   * setting a node.
   * Complexity: O(1).
   */setDefaultNodeLabel(newDefault){this._defaultNodeLabelFn=newDefault;if(typeof newDefault!=="function"){this._defaultNodeLabelFn=()=>newDefault}return this}
/**
   * Gets the number of nodes in the graph.
   * Complexity: O(1).
   */nodeCount(){return this._nodeCount}
/**
   * Gets all nodes of the graph. Note, the in case of compound graph subnodes are
   * not included in list.
   * Complexity: O(1).
   */nodes(){return Object.keys(this._nodes)}
/**
   * Gets list of nodes without in-edges.
   * Complexity: O(|V|).
   */sources(){var self=this;return this.nodes().filter(v=>Object.keys(self._in[v]).length===0)}
/**
   * Gets list of nodes without out-edges.
   * Complexity: O(|V|).
   */sinks(){var self=this;return this.nodes().filter(v=>Object.keys(self._out[v]).length===0)}
/**
   * Invokes setNode method for each node in names list.
   * Complexity: O(|names|).
   */setNodes(vs,value){var args=arguments;var self=this;vs.forEach(function(v){if(args.length>1){self.setNode(v,value)}else{self.setNode(v)}});return this}
/**
   * Creates or updates the value for the node v in the graph. If label is supplied
   * it is set as the value for the node. If label is not supplied and the node was
   * created by this call then the default node label will be assigned.
   * Complexity: O(1).
   */setNode(v,value){if(Object.hasOwn(this._nodes,v)){if(arguments.length>1){this._nodes[v]=value}return this}this._nodes[v]=arguments.length>1?value:this._defaultNodeLabelFn(v);if(this._isCompound){this._parent[v]=GRAPH_NODE;this._children[v]={};this._children[GRAPH_NODE][v]=true}this._in[v]={};this._preds[v]={};this._out[v]={};this._sucs[v]={};++this._nodeCount;return this}
/**
   * Gets the label of node with specified name.
   * Complexity: O(|V|).
   */node(v){return this._nodes[v]}
/**
   * Detects whether graph has a node with specified name or not.
   */hasNode(v){return Object.hasOwn(this._nodes,v)}
/**
   * Remove the node with the name from the graph or do nothing if the node is not in
   * the graph. If the node was removed this function also removes any incident
   * edges.
   * Complexity: O(1).
   */removeNode(v){var self=this;if(Object.hasOwn(this._nodes,v)){var removeEdge=e=>self.removeEdge(self._edgeObjs[e]);delete this._nodes[v];if(this._isCompound){this._removeFromParentsChildList(v);delete this._parent[v];this.children(v).forEach(function(child){self.setParent(child)});delete this._children[v]}Object.keys(this._in[v]).forEach(removeEdge);delete this._in[v];delete this._preds[v];Object.keys(this._out[v]).forEach(removeEdge);delete this._out[v];delete this._sucs[v];--this._nodeCount}return this}
/**
   * Sets node p as a parent for node v if it is defined, or removes the
   * parent for v if p is undefined. Method throws an exception in case of
   * invoking it in context of noncompound graph.
   * Average-case complexity: O(1).
   */setParent(v,parent){if(!this._isCompound){throw new Error("Cannot set parent in a non-compound graph")}if(parent===undefined){parent=GRAPH_NODE}else{
// Coerce parent to string
parent+="";for(var ancestor=parent;ancestor!==undefined;ancestor=this.parent(ancestor)){if(ancestor===v){throw new Error("Setting "+parent+" as parent of "+v+" would create a cycle")}}this.setNode(parent)}this.setNode(v);this._removeFromParentsChildList(v);this._parent[v]=parent;this._children[parent][v]=true;return this}_removeFromParentsChildList(v){delete this._children[this._parent[v]][v]}
/**
   * Gets parent node for node v.
   * Complexity: O(1).
   */parent(v){if(this._isCompound){var parent=this._parent[v];if(parent!==GRAPH_NODE){return parent}}}
/**
   * Gets list of direct children of node v.
   * Complexity: O(1).
   */children(v=GRAPH_NODE){if(this._isCompound){var children=this._children[v];if(children){return Object.keys(children)}}else if(v===GRAPH_NODE){return this.nodes()}else if(this.hasNode(v)){return[]}}
/**
   * Return all nodes that are predecessors of the specified node or undefined if node v is not in
   * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
   * Complexity: O(|V|).
   */predecessors(v){var predsV=this._preds[v];if(predsV){return Object.keys(predsV)}}
/**
   * Return all nodes that are successors of the specified node or undefined if node v is not in
   * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
   * Complexity: O(|V|).
   */successors(v){var sucsV=this._sucs[v];if(sucsV){return Object.keys(sucsV)}}
/**
   * Return all nodes that are predecessors or successors of the specified node or undefined if
   * node v is not in the graph.
   * Complexity: O(|V|).
   */neighbors(v){var preds=this.predecessors(v);if(preds){const union=new Set(preds);for(var succ of this.successors(v)){union.add(succ)}return Array.from(union.values())}}isLeaf(v){var neighbors;if(this.isDirected()){neighbors=this.successors(v)}else{neighbors=this.neighbors(v)}return neighbors.length===0}
/**
   * Creates new graph with nodes filtered via filter. Edges incident to rejected node
   * are also removed. In case of compound graph, if parent is rejected by filter,
   * than all its children are rejected too.
   * Average-case complexity: O(|E|+|V|).
   */filterNodes(filter){var copy=new this.constructor({directed:this._isDirected,multigraph:this._isMultigraph,compound:this._isCompound});copy.setGraph(this.graph());var self=this;Object.entries(this._nodes).forEach(function([v,value]){if(filter(v)){copy.setNode(v,value)}});Object.values(this._edgeObjs).forEach(function(e){if(copy.hasNode(e.v)&&copy.hasNode(e.w)){copy.setEdge(e,self.edge(e))}});var parents={};function findParent(v){var parent=self.parent(v);if(parent===undefined||copy.hasNode(parent)){parents[v]=parent;return parent}else if(parent in parents){return parents[parent]}else{return findParent(parent)}}if(this._isCompound){copy.nodes().forEach(v=>copy.setParent(v,findParent(v)))}return copy}
/* === Edge functions ========== */
/**
   * Sets the default edge label or factory function. This label will be
   * assigned as default label in case if no label was specified while setting
   * an edge or this function will be invoked each time when setting an edge
   * with no label specified and returned value * will be used as a label for edge.
   * Complexity: O(1).
   */setDefaultEdgeLabel(newDefault){this._defaultEdgeLabelFn=newDefault;if(typeof newDefault!=="function"){this._defaultEdgeLabelFn=()=>newDefault}return this}
/**
   * Gets the number of edges in the graph.
   * Complexity: O(1).
   */edgeCount(){return this._edgeCount}
/**
   * Gets edges of the graph. In case of compound graph subgraphs are not considered.
   * Complexity: O(|E|).
   */edges(){return Object.values(this._edgeObjs)}
/**
   * Establish an edges path over the nodes in nodes list. If some edge is already
   * exists, it will update its label, otherwise it will create an edge between pair
   * of nodes with label provided or default label if no label provided.
   * Complexity: O(|nodes|).
   */setPath(vs,value){var self=this;var args=arguments;vs.reduce(function(v,w){if(args.length>1){self.setEdge(v,w,value)}else{self.setEdge(v,w)}return w});return this}
/**
   * Creates or updates the label for the edge (v, w) with the optionally supplied
   * name. If label is supplied it is set as the value for the edge. If label is not
   * supplied and the edge was created by this call then the default edge label will
   * be assigned. The name parameter is only useful with multigraphs.
   */setEdge(){var v,w,name,value;var valueSpecified=false;var arg0=arguments[0];if(typeof arg0==="object"&&arg0!==null&&"v"in arg0){v=arg0.v;w=arg0.w;name=arg0.name;if(arguments.length===2){value=arguments[1];valueSpecified=true}}else{v=arg0;w=arguments[1];name=arguments[3];if(arguments.length>2){value=arguments[2];valueSpecified=true}}v=""+v;w=""+w;if(name!==undefined){name=""+name}var e=edgeArgsToId(this._isDirected,v,w,name);if(Object.hasOwn(this._edgeLabels,e)){if(valueSpecified){this._edgeLabels[e]=value}return this}if(name!==undefined&&!this._isMultigraph){throw new Error("Cannot set a named edge when isMultigraph = false")}
// It didn't exist, so we need to create it.
// First ensure the nodes exist.
this.setNode(v);this.setNode(w);this._edgeLabels[e]=valueSpecified?value:this._defaultEdgeLabelFn(v,w,name);var edgeObj=edgeArgsToObj(this._isDirected,v,w,name);
// Ensure we add undirected edges in a consistent way.
v=edgeObj.v;w=edgeObj.w;Object.freeze(edgeObj);this._edgeObjs[e]=edgeObj;incrementOrInitEntry(this._preds[w],v);incrementOrInitEntry(this._sucs[v],w);this._in[w][e]=edgeObj;this._out[v][e]=edgeObj;this._edgeCount++;return this}
/**
   * Gets the label for the specified edge.
   * Complexity: O(1).
   */edge(v,w,name){var e=arguments.length===1?edgeObjToId(this._isDirected,arguments[0]):edgeArgsToId(this._isDirected,v,w,name);return this._edgeLabels[e]}
/**
   * Gets the label for the specified edge and converts it to an object.
   * Complexity: O(1)
   */edgeAsObj(){const edge=this.edge(...arguments);if(typeof edge!=="object"){return{label:edge}}return edge}
/**
   * Detects whether the graph contains specified edge or not. No subgraphs are considered.
   * Complexity: O(1).
   */hasEdge(v,w,name){var e=arguments.length===1?edgeObjToId(this._isDirected,arguments[0]):edgeArgsToId(this._isDirected,v,w,name);return Object.hasOwn(this._edgeLabels,e)}
/**
   * Removes the specified edge from the graph. No subgraphs are considered.
   * Complexity: O(1).
   */removeEdge(v,w,name){var e=arguments.length===1?edgeObjToId(this._isDirected,arguments[0]):edgeArgsToId(this._isDirected,v,w,name);var edge=this._edgeObjs[e];if(edge){v=edge.v;w=edge.w;delete this._edgeLabels[e];delete this._edgeObjs[e];decrementOrRemoveEntry(this._preds[w],v);decrementOrRemoveEntry(this._sucs[v],w);delete this._in[w][e];delete this._out[v][e];this._edgeCount--}return this}
/**
   * Return all edges that point to the node v. Optionally filters those edges down to just those
   * coming from node u. Behavior is undefined for undirected graphs - use nodeEdges instead.
   * Complexity: O(|E|).
   */inEdges(v,u){var inV=this._in[v];if(inV){var edges=Object.values(inV);if(!u){return edges}return edges.filter(edge=>edge.v===u)}}
/**
   * Return all edges that are pointed at by node v. Optionally filters those edges down to just
   * those point to w. Behavior is undefined for undirected graphs - use nodeEdges instead.
   * Complexity: O(|E|).
   */outEdges(v,w){var outV=this._out[v];if(outV){var edges=Object.values(outV);if(!w){return edges}return edges.filter(edge=>edge.w===w)}}
/**
   * Returns all edges to or from node v regardless of direction. Optionally filters those edges
   * down to just those between nodes v and w regardless of direction.
   * Complexity: O(|E|).
   */nodeEdges(v,w){var inEdges=this.inEdges(v,w);if(inEdges){return inEdges.concat(this.outEdges(v,w))}}}function incrementOrInitEntry(map,k){if(map[k]){map[k]++}else{map[k]=1}}function decrementOrRemoveEntry(map,k){if(!--map[k]){delete map[k]}}function edgeArgsToId(isDirected,v_,w_,name){var v=""+v_;var w=""+w_;if(!isDirected&&v>w){var tmp=v;v=w;w=tmp}return v+EDGE_KEY_DELIM+w+EDGE_KEY_DELIM+(name===undefined?DEFAULT_EDGE_NAME:name)}function edgeArgsToObj(isDirected,v_,w_,name){var v=""+v_;var w=""+w_;if(!isDirected&&v>w){var tmp=v;v=w;w=tmp}var edgeObj={v:v,w:w};if(name){edgeObj.name=name}return edgeObj}function edgeObjToId(isDirected,edgeObj){return edgeArgsToId(isDirected,edgeObj.v,edgeObj.w,edgeObj.name)}module.exports=Graph},{}],45:[function(require,module,exports){
// Includes only the "core" of graphlib
module.exports={Graph:require("./graph"),version:require("./version")}},{"./graph":44,"./version":47}],46:[function(require,module,exports){var Graph=require("./graph");module.exports={write:write,read:read};
/**
 * Creates a JSON representation of the graph that can be serialized to a string with
 * JSON.stringify. The graph can later be restored using json.read.
 */function write(g){var json={options:{directed:g.isDirected(),multigraph:g.isMultigraph(),compound:g.isCompound()},nodes:writeNodes(g),edges:writeEdges(g)};if(g.graph()!==undefined){json.value=structuredClone(g.graph())}return json}function writeNodes(g){return g.nodes().map(function(v){var nodeValue=g.node(v);var parent=g.parent(v);var node={v:v};if(nodeValue!==undefined){node.value=nodeValue}if(parent!==undefined){node.parent=parent}return node})}function writeEdges(g){return g.edges().map(function(e){var edgeValue=g.edge(e);var edge={v:e.v,w:e.w};if(e.name!==undefined){edge.name=e.name}if(edgeValue!==undefined){edge.value=edgeValue}return edge})}
/**
 * Takes JSON as input and returns the graph representation.
 *
 * @example
 * var g2 = graphlib.json.read(JSON.parse(str));
 * g2.nodes();
 * // ['a', 'b']
 * g2.edges()
 * // [ { v: 'a', w: 'b' } ]
 */function read(json){var g=new Graph(json.options).setGraph(json.value);json.nodes.forEach(function(entry){g.setNode(entry.v,entry.value);if(entry.parent){g.setParent(entry.v,entry.parent)}});json.edges.forEach(function(entry){g.setEdge({v:entry.v,w:entry.w,name:entry.name},entry.value)});return g}},{"./graph":44}],47:[function(require,module,exports){module.exports="2.2.4"},{}]},{},[1])(1)});

return module.exports})();
const STYLE=".ca5{--ink:#233852;--line:#93a4b8;--tag:#f7fbff;--tagline:#cedeea;--tagink:#486780;--sub:#667082;--border:#d7dce4;--paper:#fff;--back:#f7f9fc;--future:#edf0f4;--outline:#475265;--light:#bdc5d1;--glow:#fff1b6;--gold:#94701f;--shadow:#1b304215;--mark:#245da0;--soft:#e4edf6;position:relative;isolation:isolate;background:var(--paper);color:var(--ink);height:100%;width:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;font:14px/1.48 -apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",sans-serif}\n.ca5 *{box-sizing:border-box}\n.ca5 [hidden]{display:none!important}\n.ca5 button,.ca5 input{color:inherit;background:transparent;border:0;padding:0;font:inherit;margin:0}\n.ca5 button{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;border-radius:8px;padding:6px 10px;white-space:nowrap}\n.ca5 button:hover,.ca5 button:focus-visible{background:var(--future);color:var(--ink)}\n.ca5 button:focus-visible,.ca5 input:focus-visible{outline:2px solid var(--mark);outline-offset:2px}\n.ca5 svg{display:block;flex-shrink:0}\n.ca5 .top,.ca5 .sub,.ca5 .bottom,.ca5 .tools,.ca5 .title,.ca5 .badge{display:flex;align-items:center;gap:9px}\n.ca5 .top{min-height:62px;padding:9px 17px;gap:12px;border-bottom:1px solid var(--border);position:relative;z-index:4}\n.ca5 .title{font-size:16px;font-weight:600;letter-spacing:.04em;white-space:nowrap;flex-shrink:0}\n.ca5 .course{min-width:0;max-width:42%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--sub);font-size:13px}\n.ca5 .tools{margin-left:auto;font-size:13px;gap:5px;min-width:0}\n.ca5 .search{position:relative;min-width:70px;display:flex;align-items:center;background:var(--back);border:1px solid var(--border);border-radius:9px;padding-left:9px;color:var(--sub)}\n.ca5 .search input{min-width:0;width:clamp(112px,17vw,246px);padding:7px 10px;color:var(--ink)}\n.ca5 .search input:focus{outline:0}\n.ca5 .search:focus-within{border-color:var(--mark)}\n.ca5 .results:not(:empty){position:absolute;top:calc(100% + 6px);right:0;width:min(340px,80vw);max-height:min(45vh,380px);padding:6px;overflow:auto;box-shadow:0 6px 30px var(--shadow);border:1px solid var(--border);border-radius:10px;background:var(--paper);color:var(--ink)}\n.ca5 .results button{display:flex;flex-direction:column;align-items:flex-start;width:100%;white-space:normal;text-align:left;gap:1px;overflow-wrap:anywhere}\n.ca5 small{font-size:12px;color:var(--sub)}\n.ca5 .sub{gap:7px;border-bottom:1px solid var(--border);padding:7px 15px;font-size:13px}\n.ca5 .sub button{color:var(--sub)}\n.ca5 button.chosen{color:var(--mark);background:var(--soft);font-weight:600}\n.ca5 .stage{position:relative;min-height:0;flex:1;touch-action:none;overflow:hidden;user-select:none;background:var(--back);cursor:grab}\n.ca5 .stage:active{cursor:grabbing}\n.ca5 .scene{position:absolute;top:0;left:0;transform-origin:0 0}\n.ca5 .node .word{height:100%;width:100%;padding:0;white-space:pre;line-height:20px;text-align:center;display:block}\n.ca5 .word:hover,.ca5 .word:focus-visible{background:transparent;color:inherit;outline:none}\n.ca5 .branch:hover{color:var(--paper);background:var(--ink)}\n.ca5 .node.dim,.ca5 .edge.dim,.ca5 .relation.dim{opacity:.27}\n.ca5 .edge.lit{color:var(--mark)}\n.ca5 .edge.lit path{stroke-width:2;marker-end:var(--highlight-arrow)}\n.ca5 .bottom{min-height:42px;padding:8px 17px;justify-content:space-between;background:var(--paper);border-top:1px solid var(--border);color:var(--sub);font-size:12px}\n.ca5 .zoom{display:flex;align-items:center;gap:1px;padding:3px;border:1px solid var(--border);background:var(--paper);box-shadow:0 2px 10px var(--shadow);border-radius:9px;position:absolute;bottom:12px;right:14px;font-size:12px}\n.ca5 .zoom button{padding:6px;min-width:29px;height:28px}\n.ca5 .tip{position:absolute;pointer-events:none;z-index:3;padding:14px 16px;width:min(304px,calc(100% - 16px));background:var(--paper);border:1px solid var(--border);border-radius:10px;box-shadow:0 10px 32px #18283f1b,0 1px 5px var(--shadow);color:var(--ink);overflow-wrap:anywhere;white-space:pre-line;line-height:1.65;font-size:13px}\n.ca5 .tip strong{display:block;font-size:16px;margin:3px 0}\n.ca5 .tip .hint{margin-top:7px;color:var(--mark);font-size:12px}\n.ca5 .empty{position:absolute;inset:20%;display:grid;place-content:center;text-align:center;color:var(--sub)}\n.ca5 .title svg{color:var(--mark)}\n.ca5 .modes{display:flex;flex-shrink:0;font-size:13px;gap:3px;border-radius:10px;background:var(--future);padding:3px;margin-left:10px}\n.ca5 .modes button{color:var(--sub);padding:5px 13px}\n.ca5 .modes button[aria-pressed=true]{background:var(--paper);color:var(--ink);font-weight:600;box-shadow:0 1px 4px var(--shadow)}\n.ca5 .node{--fill:var(--paper);--stroke:#b7c6d9;--fg:var(--ink);display:flex;position:absolute;padding:0 8px;align-items:center;justify-content:center;border:1.4px solid var(--stroke);border-radius:13px;box-shadow:0 2px 3px var(--shadow);background:var(--fill);color:var(--fg);font-size:15px;line-height:21px;font-weight:550;transition:opacity .14s,border-color .14s,box-shadow .14s}\n.ca5 .node.root{--fill:#243f60;--stroke:#314d70;--fg:#fff;font-size:17px;font-weight:650}\n.ca5 .node.model,.ca5 .node.op{--fill:#eaf3ff;--stroke:#92b5de;--fg:#214d80}\n.ca5 .node.bridge{--fill:#fff1d7;--stroke:#d6a058;--fg:#81521b}\n.ca5 .node.method{--fill:#e2f5ed;--stroke:#78b59d;--fg:#1d654e}\n.ca5 .node.task{--fill:#f2edff;--stroke:#baace8;--fg:#524585}\n.ca5 .node.measure{--fill:#f0f6fe;--stroke:#a2bddc;--fg:#325884}\n.ca5 .node.active,.ca5 .node:focus-within,.ca5 .node:hover{border-color:var(--mark);box-shadow:0 0 0 4px #6093bb35,0 4px 12px var(--shadow)}\n.ca5 .node .word{line-height:21px;font-weight:inherit;border-radius:11px}\n.ca5 .branch{padding:0;width:21px;height:21px;position:absolute;right:-10.5px;top:calc(50% - 10.5px);background:var(--paper);border:1.2px solid var(--stroke);color:var(--mark);border-radius:50%;box-shadow:0 1px 2px var(--shadow)}\n.ca5 .branch svg{width:13px;height:13px;stroke-width:2}\n.ca5 .edge{color:var(--line);transition:opacity .16s}\n.ca5 .relation{cursor:help;transition:opacity .16s}\n.ca5 .relation text{fill:var(--tagink);font-size:13px;font-weight:500}\n.ca5 .relation rect{fill:var(--tag);stroke:var(--tagline);stroke-width:1}\n.ca5 .relation.lit rect,.ca5 .relation:hover rect{stroke:var(--mark);fill:var(--paper)}\n.ca5 .relation.lit text{fill:var(--mark)}\n.ca5 .counts{white-space:nowrap;font-variant-numeric:tabular-nums}\n.ca5 .source{color:var(--mark);padding:4px 6px}\n.ca5 .summary{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0;color:var(--sub);font-size:12px;margin-left:10px}\n.ca5 .sub strong{white-space:nowrap;max-width:30%;text-overflow:ellipsis;overflow:hidden}\n.ca5 .sub button{flex-shrink:0}\n.ca5 .tip{max-height:calc(100% - 16px);overflow:hidden}\n.ca5 .shade{position:absolute;inset:0;z-index:9;background:#17223844;display:grid;place-items:center}\n.ca5 .dialog{max-height:82%;width:min(545px,94%);display:flex;flex-direction:column;align-items:stretch;gap:15px;overflow:auto;border:1px solid var(--border);background:var(--paper);border-radius:15px;padding:22px;box-shadow:0 12px 60px #13223822}\n.ca5 .dialoghead,.ca5 .fact{display:flex;justify-content:space-between;align-items:center;gap:12px}\n.ca5 .dialoghead{font-size:17px}\n.ca5 .dialog p{margin:0;color:var(--sub);line-height:1.75}\n.ca5 .facts{min-height:70px;overflow:auto;flex:1 1 auto;font-size:13px}\n.ca5 .fact{padding:10px 3px;border-bottom:1px solid var(--border)}\n.ca5 .fact small{flex-shrink:0;max-width:32%}\n.ca5 .primary{background:var(--mark);color:var(--paper);padding:9px}\n.ca5 .primary:disabled{opacity:.5;cursor:wait}\n.ca5 .empty{line-height:1.8;gap:10px}\n.ca5 .empty strong{font-size:17px;color:var(--ink)}\n.ca5.night{color-scheme:dark;--ink:#e6edf7;--sub:#acb9ca;--paper:#202631;--back:#171c24;--border:#343e50;--future:#2b3443;--line:#75879d;--mark:#9bceff;--soft:#203c57;--tag:#101f30;--tagline:#34506d;--tagink:#b2d5f7;--shadow:#0003}\n.ca5.night .node{--fill:#2c3644;--stroke:#586c83}\n.ca5.night .node.root{--fill:#33455f;--stroke:#73a3ec}\n.ca5.night .node.op,.ca5.night .node.model,.ca5.night .node.measure{--fill:#103355;--stroke:#335d86;--fg:#b2d9ff}\n.ca5.night .node.method{--fill:#203e39;--stroke:#45977b;--fg:#bcf3df}\n.ca5.night .node.bridge{--fill:#413729;--stroke:#c8914a;--fg:#ffdda0}\n.ca5.night .node.task{--fill:#352e51;--stroke:#7766b3;--fg:#dfd5ff}\n@media(max-width:850px){.ca5 .tooltext,.ca5 .summary,.ca5 .help{display:none}.ca5 .tools{gap:2px}.ca5 .modes{margin-left:0}.ca5 .tools button{padding:6px}.ca5 .search input{width:126px}.ca5 .top{padding:7px 10px;gap:7px}.ca5 .sub{flex-wrap:wrap}}\n@media(max-width:610px){.ca5 .top{flex-wrap:wrap;min-height:74px}.ca5 .tools{flex:1 1 100%}.ca5 .search,.ca5 .search input{flex:1}.ca5 .title{font-size:14px}.ca5 .modes{margin-left:auto}.ca5 .results:not(:empty){left:0;right:auto}.ca5 .sub{font-size:12px;padding:4px;gap:3px}.ca5 .sub button{padding:5px}.ca5 .bottom{padding:5px 10px}}\n.ca5.hosted .top{padding-right:48px}.ca5 .footactions{display:flex;align-items:center;gap:8px}\n.ca5 .reviewbar,.ca5 .legend,.ca5 .caseNav{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n.ca5 .reviewbar{border-bottom:1px solid var(--border);padding:6px 17px;font-size:13px;gap:6px}\n.ca5 .legend{color:var(--sub);font-size:12px}\n.ca5 .legend span:first-child,.ca5 .reviewbar .global,.ca5 .reviewbar>button:first-of-type{color:var(--mark)}\n.ca5 .reviewbar .global{border:1px solid var(--tagline);padding:5px 9px}\n.ca5 .reviewbar .state{margin-left:auto;margin-right:6px}\n.ca5 .node.unseen{border-style:dashed;border-width:2px;background:var(--paper);color:var(--ink)}\n.ca5 .learningMark{position:absolute;left:9px;font-size:11px;pointer-events:none}\n.ca5 .node .caseBadge{position:absolute;bottom:-12px;left:6px;padding:1px 8px;background:var(--paper);color:var(--mark);border:1px solid var(--stroke);font-size:12px;line-height:18px;border-radius:10px;z-index:1}\n.ca5 .atlasBody{display:flex;flex:1;min-height:0;position:relative}\n.ca5 .caseSide{border-left:1px solid var(--border);padding:16px;width:min(320px,42%);overflow:auto;overflow-wrap:anywhere;background:var(--paper);z-index:3}\n.ca5 .caseItem{border-top:1px solid var(--border);margin-top:12px;padding-top:14px}\n.ca5 .caseItem strong{display:block;margin:4px 0;font-size:15px}\n.ca5 .caseItem p{line-height:1.7;margin:6px 0}\n.ca5 .caseNav{margin-top:6px;gap:4px;font-size:13px}\n.ca5 .caseSide h3{font-size:16px;margin:8px 0}\n.ca5 .dialog details{font-size:12px;overflow-wrap:anywhere;white-space:pre-line}\n.ca5 .dialog summary{color:var(--mark);cursor:pointer;margin:4px 0}\n.ca5 .dialog .log{overflow:auto;flex-shrink:0;max-height:140px}\n.ca5 .typeFilter{align-self:flex-start;background:var(--back);border:1px solid var(--border);border-radius:6px;color:var(--ink);padding:5px 10px}\n.ca5 .fact>div{min-width:0;overflow-wrap:anywhere}\n.ca5 .fact details p{max-height:170px;overflow:auto}\n.ca5 .bottom{flex-wrap:wrap}\n@media(max-width:850px){.ca5 .global .tooltext{display:inline}.ca5 .reviewbar{padding:5px 9px;gap:4px}.ca5 .reviewbar .state{max-width:150px}.ca5 .reviewbar button{padding:5px 7px}}\n@media(max-width:680px){.ca5 .caseSide{position:absolute;right:0;top:0;bottom:0;width:min(91%,310px);box-shadow:0 6px 20px var(--shadow)}.ca5 .reviewbar .state{max-width:100%;text-align:right}.ca5.hosted .top{padding-right:28px}.ca5 .legend{gap:6px}.ca5 .reviewbar .global{margin-left:auto}.ca5 .title{letter-spacing:0}.ca5 .modes button{padding:4px 8px}}\n.ca5 .caseEvidence{font-size:12px;color:var(--sub);white-space:pre-line;margin-top:5px}\n.ca5 .caseEvidence summary{color:var(--mark);cursor:pointer}\n.ca5 .caseEvidence p{max-height:190px;overflow:auto;user-select:text}\n";
// Optional, locally curated relations. Activate a family only on matching lecture terms.
// Column 4 is a short explanation. Relations are subject | predicate | object.
// * marks a strong relation to show initially. Every other relation is still in the graph.
const conceptNotes=`
CNN|root|卷积神经网络,Convolutional Neural Network|利用共享卷积核提取局部特征。多层组合让网络能表达从纹理到物体结构的模式。
卷积|op|卷积运算,convolution|用同一组权重处理不同位置的局部输入，得到各位置的响应。这里采用深度学习中常用的互相关形式。
下采样|op|降采样,downsampling|减小特征图的空间尺寸。例如把 64 × 64 降至 32 × 32，通道数由具体操作决定。
池化|op|pooling|在局部窗口内取最大值或平均值等。步幅大于 1 时，通常用于下采样。
步幅卷积|op|跨步卷积,步长卷积,strided convolution|用大于 1 的步幅移动卷积核，在计算特征的同时降低空间分辨率。
最大池化|op|max pooling,MaxPool2d|保留窗口内的最大响应。窗口为 2 × 2、步幅为 2 时，偶数边长会减半。
平均池化|op|average pooling|取窗口内的平均响应，更关注整体水平。
输入图像|base|同一张输入图像,图像像素|用像素数值表示的图像。彩色图像还包含多个颜色通道。
卷积核|base|滤波器,kernel|在不同空间位置复用的一组权重。普通卷积中，每个输出滤波器组合所有输入通道的信息。
特征图|base|feature map|某种模式在不同位置的响应。对同一个输出通道，把这些响应按空间位置排列就得到一张特征图。
感受野|base|receptive field|一个特征位置所依赖的输入区域。叠加卷积或下采样通常能扩大感受野。
步幅|base|步长,stride|窗口相邻两次计算之间移动的位置数。步幅越大，采样越稀疏。
填充|base|padding,补零|在输入边缘补充数值，影响输出大小以及边缘信息的保留。
ResNet|model|残差网络|在主分支之外保留一条捷径，让网络学习如何修正已有的特征。基本单元的关键是逐元素相加。
U-Net|model|UNet,U Net|编码器逐步提取语义，解码器恢复空间分辨率。跨层传来的细节帮助确定目标边界。
跳跃连接|bridge|跳连,跳接,skip connection,跨层连接|让较早的特征绕过中间层直接参与后面的计算。ResNet 常做逐元素相加，原始 U-Net 沿通道拼接。
残差块|model|残差单元,ResNet 单元,ResNet unit,Residual Block|输入 x 分成两路。主分支学习修正量 F(x)，捷径提供 x 或投影后的输入。两路对齐后相加。
残差|bridge|残差分支,F(x)|想得到的映射是 H(x) 时，恒等捷径让主分支去学习 F(x) = H(x) − x。比如目标为 7、输入为 5，修正量就是 2。
恒等映射|op|恒等捷径,identity mapping|输入原样传给输出。残差块中形状相同时，可以直接把 x 送到加法处。
逐元素相加|op|残差相加,元素相加|形状对齐的两组特征在对应位置相加。恒等捷径下，相加结果为 F(x) + x，通道数保持不变。
通道拼接|op|跨层特征拼接,torch.cat,concat|空间位置对齐后，把各路特征沿通道维度接在一起。例如 32 通道和 64 通道拼接得到 96 通道。
编码器|model|encoder|提取多尺度特征。较浅层保留较多空间细节，较深层通常覆盖更大的输入范围。
解码器|model|decoder|逐步恢复分辨率，融合上下文与细节，为每个像素提供预测。
上采样|op|upsampling|增加特征图的空间尺寸，常见做法有插值或转置卷积。
图像分割|task|像素级分割,语义分割|为图像中的像素分配类别或区域。输出可还原为目标轮廓或掩膜。
异常检测|task|异常定位,anomaly detection|判断输入是否明显偏离正常模式。输出异常分数时，还需要阈值才能给出判定。
PatchCore|method|Patch Core|把有代表性的正常局部特征存入记忆库。检测时查询最近邻，最相似的正常样本仍很远时，该位置就值得怀疑。
PaDiM|method||为每个位置的正常特征拟合多元高斯分布。用马氏距离衡量偏离，考虑各维度的正常波动及相关性。位置对齐很重要。
最近邻距离|measure|最近邻检索,nearest neighbor distance|从待测局部特征到记忆库里最接近样本的距离。PatchCore 用它评估局部偏离，图像分数还可进一步汇总和加权。
马氏距离|measure|Mahalanobis distance|把偏离与正常波动放在一起衡量。沿正常样本变化较小的方向，同样大小的偏离通常得到更高分。
正常特征记忆库|method|记忆库,正常特征库,memory bank|存储代表正常外观的局部特征，作为检索时的候选样本集合。
多元高斯分布|method|多变量高斯分布|用均值向量和协方差矩阵刻画特征分布。PaDiM 在每个空间位置分别拟合。
异常热力图|task|异常分数图|把各位置的异常分数映射回图像。亮区表示更可疑的位置，不直接说明缺陷类别。
局部特征|base|局部图像特征|某个图像区域的数值表示，可与正常区域的特征比较。
图像分类|task||给整张图片一个或多个类别。
目标检测|task||通常同时预测物体的位置和类别，例如返回带类别的边界框。
损失函数|base|损失,loss|给当前预测与目标的差异打分。训练过程中用它计算参数应该怎样调整。
反向传播|op|backpropagation|沿计算图反向应用链式法则，得到损失相对各个参数的梯度。
梯度|base|gradient|由各变量的偏导数组成。在通常的欧氏空间里，负梯度给出局部下降最快的方向。
梯度下降|op|gradient descent|沿负梯度调整参数。一次基本更新为 θ ← θ − η∇L，其中 η 是学习率。
学习率|base|learning rate|控制一次梯度更新的尺度，过大的更新可能造成振荡或发散。
模型参数|base|参数 w|在训练中通过优化不断调整的数值，例如卷积核权重和偏置。
激活函数|op||对神经元的输入做变换。引入非线性后，多层网络可以表达比单次线性变换更复杂的关系。
ReLU|op|修正线性单元|对每个输入取 max(0, x)。负数映射为零，非负数保持不变。
通道|base|输出通道|特征张量中的一个维度。普通卷积层的输出通道数等于输出滤波器的数量。
点积|op||把两个等长向量中对应的元素相乘后求和。局部图块和卷积核展平后可以这样计算响应。
权重共享|bridge||同一卷积核在不同空间位置使用相同的参数，让同一种模式能在不同位置被识别。
前向计算|op|前向传播|将输入带入网络，用当前参数计算预测。给出训练目标后就可以计算损失。
预测结果|task||模型根据当前输入与参数给出的输出，例如类别分数、边界框或分割掩膜。
标签|base|真实标签|监督学习中用于对照预测的目标信息，例如人工标出的缺陷位置。
链式法则|op||在复合函数里，沿每条路径把局部导数相乘，然后累加不同路径的贡献。
参数误差|base||当前参数与目标参数之间的差值。分析简单二次损失时，可以跟踪它随更新次数的变化。
带符号误差|root|有符号误差,正负误差|先约定相减的顺序。若误差等于当前数减目标数，负值就表示当前位置在目标左边。
距离|measure||数轴上两点间的距离不含方向，等于二者之差的绝对值。
绝对值|op||数在数轴上到零点的距离，例如 −0.6 和 0.6 的绝对值都为 0.6。
误差符号|base||在当前值减目标值的约定下，正为偏大，负为偏小，零表示相等。
递推式|model|差分方程的递推形式|用当前和过去的状态计算下一步。误差递推可以帮助判断长期行为。
误差收敛|task||误差随更新趋近于零，表示当前值逐渐逼近目标。
业务能力|root||组织为取得特定业务结果而具备的本领。即使执行部门或具体做法变化，能力也可能保持不变。
业务结果|task||业务希望达到的可检验状态，不能仅凭流程已经执行来判断。
能力归口方|method|能力 Owner|负责能力建设、评估和持续改进的组织角色，可能与日常执行方不同。
能力组|model||按共同业务目的聚合一组相关的业务能力。
能力类|model||把相关的能力组归入较大的业务领域。
业务流程|op|具体做法|为达成结果而组织的活动及其衔接方式，同一种能力可以由不同流程实现。
`
const families=[
 [/CNN|卷积神经网络|ResNet|U-?Net|PatchCore|PaDiM/i,`
*CNN|基础运算|卷积
卷积|作用于|输入图像
卷积|使用权重|卷积核
卷积|输出|特征图
卷积|滑动间隔|步幅
卷积|边界处理|填充
卷积|多层叠加扩大|感受野
特征图|空间位置表示|局部特征`],
 [/U[- ]?Net/i,`
*CNN|典型架构|U-Net
*U-Net|跨层特征拼接|跳跃连接
U-Net|提取多尺度特征|编码器
U-Net|恢复分辨率|解码器
U-Net|常用于|图像分割
编码器|传递细节|通道拼接
解码器|使用|上采样
上采样|对齐后参与|通道拼接
跳跃连接|U-Net 中使用|通道拼接`],
 [/ResNet|残差块|残差网络/i,`
*CNN|典型架构|ResNet
*ResNet|残差相加|跳跃连接
ResNet|基本单元|残差块
残差块|主分支学习|残差
残差块|同形捷径可用|恒等映射
残差|提供修正量|逐元素相加
恒等映射|保留输入|逐元素相加
跳跃连接|ResNet 中使用|逐元素相加`],
 [/下采样|池化|步幅卷积|downsampling/i,`
*CNN|常见操作|下采样
*下采样|可用步幅大于 1 的|池化
*下采样|实现方式之一|步幅卷积
池化|取最大值|最大池化
池化|取均值|平均池化
步幅卷积|设为大于 1 的|步幅`],
 [/Patch\s*Core/i,`
*ResNet|可作特征提取器|PatchCore
*PatchCore|局部异常评分|最近邻距离
PatchCore|保留代表样本|正常特征记忆库
正常特征记忆库|提供检索候选|最近邻距离
最近邻距离|还原局部分数|异常热力图
异常检测|基于样本检索|PatchCore
局部特征|正常样本入库|正常特征记忆库`],
 [/PaDiM/i,`
*ResNet|可作特征提取器|PaDiM
*PaDiM|局部异常评分|马氏距离
PaDiM|逐位置拟合|多元高斯分布
多元高斯分布|提供均值与协方差|马氏距离
马氏距离|还原局部分数|异常热力图
异常检测|基于分布建模|PaDiM
局部特征|同位置样本用于拟合|多元高斯分布`],
 [/图像分类|目标检测|图像分割/,`
CNN|可用于|图像分类
CNN|可用于|目标检测
CNN|可用于|图像分割`],
 [/反向传播|backpropagation|梯度下降/i,`
损失函数|求导起点|反向传播
反向传播|计算|梯度
梯度|取负后给出下降方向|梯度下降
梯度下降|更新|模型参数
学习率|控制更新幅度|梯度下降`],
 [/ReLU|激活函数/i,`
CNN|引入非线性|激活函数
激活函数|常见形式|ReLU`],
 [/卷积核|特征图/,`
卷积核|跨位置复用|权重共享
卷积核|与局部输入计算|点积
特征图|沿此维度堆叠|通道`],
 [/前向计算|前向传播/,`
前向计算|使用|模型参数
前向计算|产生|预测结果
预测结果|用于计算|损失函数
标签|提供监督目标|损失函数`],
 [/链式法则|链式相乘/,`
反向传播|依据|链式法则`],
 [/带符号误差|正负误差|误差的绝对值|数轴上的误差/,`
*带符号误差|方向信息|误差符号
*带符号误差|取模|绝对值
*绝对值|给出到目标的|距离
*带符号误差|迭代变化可用|递推式
*递推式|可分析|误差收敛`],
 [/业务能力|能力归口方/,`
*能力类|包含|能力组
*能力组|包含|业务能力
*业务能力|服务于|业务结果
*能力归口方|负责建设|业务能力
*业务能力|可通过其实现|业务流程
*业务流程|旨在达成|业务结果`]
]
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
