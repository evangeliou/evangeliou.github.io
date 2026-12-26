"use strict";
const base="https://vangelisevangeliou.site", artworks=window.ART.art.filter(x=>x[3]!=="/contact/");
const q=s=>document.querySelector(s), stage=q("#space"), body=q("#art-body"), anchor=q("#artwork"), caption=q("#work-caption"), workLink=q("#work-link"), menu=q("#index"), menuBtn=q("#coordinates");
const links=[["ΒΙΒΛΙΑ","BOOKS","/books/"],["ΦΩΤΟΓΡΑΦΙΑ","PHOTOGRAPHY","/photography/"],["ΚΙΝΗΜΑΤΟΓΡΑΦΟΣ","CINEMA","/cinema/"],["ΣΗΜΕΙΩΜΑΤΑΡΙΟ","NOTEBOOK","/simiomatario/"],["ΣΥΝΕΝΤΕΥΞΕΙΣ","INTERVIEWS","/interviews/"],["ΕΡΓΑΣΤΗΡΙΑ","WORKSHOPS","/workshops/"],["ΒΙΟΓΡΑΦΙΚΟ","BIOGRAPHY","/biography/"],["ΕΠΙΚΟΙΝΩΝΙΑ","CONTACT","/contact/"]];
function menuLink(gr,en,url){const a=document.createElement("a");a.href=base+url;a.textContent=gr;const span=document.createElement("span");span.lang="en";span.textContent=en;a.append(span);return a}
if(!q("#categories").children.length)links.forEach(x=>q("#categories").append(menuLink(...x)));if(!q("#allworks").children.length)artworks.forEach(x=>q("#allworks").append(menuLink(x[1],x[2],x[3])));
const NS="http://www.w3.org/2000/svg";
function svg(name,attrs={},parent){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}, clamp=t=>Math.max(0,Math.min(1,t));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");const DURATION=15;
let bag=[],current=null,elapsed=0,last=null,keyboard=false,keyboardMode=false,scene=null;
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function refill(){bag=shuffle(artworks);if(current&&bag[0]===current&&bag.length>1)[bag[0],bag[1]]=[bag[1],bag[0]]}
function groupSource(original,defs){const g=svg("g",{id:"original-form",class:"source-art "+(original.getAttribute("class")||"")},defs);for(const attr of ["fill","stroke","stroke-width","stroke-linecap","stroke-linejoin"])if(original.hasAttribute(attr))g.setAttribute(attr,original.getAttribute(attr));while(original.firstChild)g.append(original.firstChild);return g}
function clipRect(x,y,w,h){return {type:"rect",x,y,w,h}}
function clipPoly(points){return {type:"polygon",points}}
// Each blueprint is a distinct assembly: horizontal floors, spinal segments,
// triangular island fragments, radial Omega arcs, vertical slices and interlocking blocks.
function partitions(kind,v){
 const {x,y,w,h}=v, parts=[], rect=(a,b,c,d)=>clipRect(x+a*w,y+b*h,c*w,d*h), pt=(a,b)=>[x+a*w,y+b*h];
 const strips=(n,horizontal)=>Array.from({length:n},(_,i)=>horizontal?rect(0,i/n,1,1/n):rect(i/n,0,1/n,1));
 if(kind==="omega"||kind==="vice"||kind==="moon") {
  const edges=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]];
  for(let i=0;i<edges.length;i++)parts.push(clipPoly([pt(.5,.5),pt(...edges[i]),pt(...edges[(i+1)%edges.length])]));
  return parts;
 }
 if(kind==="photo"||kind==="notebook"){
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const a=i/3,b=j/2;parts.push(rect(a,b,1/3,1/2))}return parts;
 }
 if(kind==="cake"||kind==="cello")return strips(5,true);
 if(kind==="cassette")return strips(6,false);
 if(kind==="horse"||kind==="moai"){for(let i=0;i<2;i++)for(let j=0;j<3;j++)parts.push(rect(i/2,j/3,1/2,1/3));return parts;}
 if(kind==="anefeli")return strips(6,false);
 if(kind.startsWith("new-"))return strips(5,kind.endsWith("h"));
 if(kind==="elc")return strips(5,true);
 return strips(4,false);
}
function getVector(kind,i,n,v,fragment){
 const w=v.w,h=v.h,k=i/(Math.max(1,n-1)),alt=i%2?1:-1;
 if(kind==="building")return [alt*w*(.37+k*.13),h*(.05+k*.13),0,1,alt*w*.43,-h*.13,0];
 if(kind==="dog")return [alt*w*.32,h*(.18*(2*k-1)),alt*11,1,-alt*w*.45,h*.16,alt*10];
 if(kind==="chios")return [Math.cos(i*2.1)*w*.45,Math.sin(i*2.1)*h*.29,alt*18,.92,-Math.cos(i*2.1)*w*.4,-Math.sin(i*2.1)*h*.28,-alt*14];
 if(kind==="omega")return [Math.cos((i+.5)*Math.PI/4)*w*.36,Math.sin((i+.5)*Math.PI/4)*h*.36,alt*26,.9,Math.sin(i*Math.PI/4)*w*.38,-Math.cos(i*Math.PI/4)*h*.38,alt*26];
 if(kind==="anefeli")return [w*(k-.5)*.8,alt*h*.22,0,1,w*(k-.5)*.9,-alt*h*.26,0];
 if(kind==="notebook")return [w*(k-.5)*.7,alt*h*.27,alt*12,.85,alt*w*.34,h*(k-.5)*.68,-alt*16];
 if(kind==="vice")return [Math.cos(i*1.1)*w*.38,Math.sin(i*1.1)*h*.3,alt*20,.88,Math.cos(i*1.1)*w*.42,Math.sin(i*1.1)*h*.36,alt*24];
 if(kind==="elc")return [i%2?w*.36:-w*.36,-h*.18,0,1,i%2?-w*.4:w*.4,h*.19,0];
 if(kind==="photo")return [alt*w*.34,h*(k-.5)*.46,alt*8,.94,-alt*w*.4,h*(.5-k)*.4,alt*8];
 if(kind==="moon")return [Math.cos(i*Math.PI/4)*w*.36,Math.sin(i*Math.PI/4)*h*.33,alt*20,.95,-Math.sin(i*Math.PI/4)*w*.4,Math.cos(i*Math.PI/4)*h*.38,alt*24];
 if(kind==="cake")return [alt*w*.35,h*(.45-k*.75),0,1,-alt*w*.25,h*(.3-k*.6),alt*4];
 if(kind==="moai")return [w*(i<3?-.38:.38),alt*h*.12,alt*8,1,alt*w*.4,-h*.23,alt*7];
 if(kind==="cello")return [alt*w*.24,-h*.32+k*h*.4,alt*13,.94,alt*w*.22,h*.3,alt*14];
 if(kind==="horse")return [w*(i<3?-.4:.4),h*(k-.5)*.4,alt*14,.94,-alt*w*.4,h*(.5-k)*.4,-alt*14];
 if(kind==="cassette")return [w*(k-.5)*.6,alt*h*.25,alt*9,1,w*(k-.5)*.9,-alt*h*.25,0];
 if(kind==="workshop")return [alt*w*.36,(i-1)*h*.2,alt*16,.9,alt*w*.35,-alt*h*.25,-alt*18];
 return [alt*w*.34,-alt*h*.21,alt*12,.8,alt*w*.35,alt*h*.24,0];
}
function buildScene(item){
 body.replaceChildren();body.className="";
 const template=document.createElement("template");template.innerHTML=item[4];
 const original=template.content.querySelector("svg");const [x,y,w,h]=original.getAttribute("viewBox").trim().split(/\s+/).map(Number);const v={x,y,w,h,cx:x+w/2,cy:y+h/2};
 const outer=svg("svg",{viewBox:[x-w*.54,y-h*.28,w*2.08,h*1.56].join(" "),preserveAspectRatio:"xMidYMid meet","aria-hidden":"true",focusable:"false"},body);
 const defs=svg("defs",{},outer),guide=svg("g",{class:"construction-guides",fill:"none",stroke:"#bdbdbd","stroke-width":Math.max(w,h)*.0016},outer);
 // Fine registration marks, visible only while pieces are being positioned.
 const m=Math.min(w,h)*.09;
 for(const [a,b,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]])svg("path",{d:"M "+(a+sx*m)+" "+b+" H "+a+" V "+(b+sy*m),"vector-effect":"non-scaling-stroke"},guide);
 svg("line",{x1:v.cx,y1:y-m,x2:v.cx,y2:y+h+m,stroke:"#ddd","stroke-dasharray":"2 8","vector-effect":"non-scaling-stroke"},guide);
 svg("line",{x1:x-m,y1:v.cy,x2:x+w+m,y2:v.cy,stroke:"#ddd","stroke-dasharray":"2 8","vector-effect":"non-scaling-stroke"},guide);
 const laser=svg("line",{x1:x,y1:y,x2:x+w,y2:y,stroke:"#FFF44F","stroke-width":1.8,"vector-effect":"non-scaling-stroke"},guide);
 const source=groupSource(original,defs), piecesGroup=svg("g",{},outer), full=svg("use",{href:"#original-form",class:"finished-art"},outer), parts=[];
 const semantic=["building","dog","chios","workshop","contact"].includes(item[0]);
 if(semantic){
  const drawable=[...source.children].filter(n=>!["defs","style","title","desc"].includes(n.localName));
  const grouped=item[0]==="dog"?[[drawable[0],drawable[1]],...drawable.slice(2).map(p=>[p])]:drawable.map(p=>[p]);
  grouped.forEach((els,i)=>{const unit=svg("g",{id:"source-component-"+i},source);for(const el of els)if(el)unit.append(el);const part=svg("g",{class:"part"},piecesGroup);svg("use",{href:"#source-component-"+i},part);parts.push({part,vector:getVector(item[0],i,grouped.length,v)})});
 }else{
  const clips=partitions(item[0],v);
  clips.forEach((c,i)=>{const cp=svg("clipPath",{id:"construction-clip-"+i,clipPathUnits:"userSpaceOnUse"},defs);if(c.type==="rect")svg("rect",{x:c.x,y:c.y,width:c.w,height:c.h},cp);else svg("polygon",{points:c.points.map(p=>p.join(",")).join(" ")},cp);const part=svg("g",{class:"part"},piecesGroup),clipped=svg("g",{"clip-path":"url(#construction-clip-"+i+")"},part);svg("use",{href:"#original-form"},clipped);parts.push({part,vector:getVector(item[0],i,clips.length,v)})});
 }
 return {v,guide,laser,piecesGroup,full,parts};
}
function next(){if(!bag.length)refill();current=bag.shift();elapsed=0;last=null;scene=buildScene(current);anchor.href=workLink.href=base+current[3];anchor.setAttribute("aria-label",current[1]);workLink.replaceChildren(document.createTextNode(current[1]));const e=document.createElement("span");e.lang="en";e.textContent=current[2];if(current[2])workLink.append(e);render()}
function pose(t,i,n,vector,v){
 const [dx,dy,r,s,ex,ey,er]=vector;
 // Assemble with staggered starts (1.0–3.3s), all aligned exactly at 7s.
 const order=i/(Math.max(n-1,1));const start=1.0+order*2.1,end=5.1+order*1.9;
 const a=ease((t-start)/(end-start));const emergence=ease((t-(start-.45))/.9);
 // Reverse stagger during 11–15s. Never overlap the next artwork.
 const outStart=11+(1-order)*1.25, o=ease((t-outStart)/(15-outStart));
 const opacity=emergence*(1-ease((t-13.25)/1.75));
 const ox=dx*(1-a)+ex*o,oy=dy*(1-a)+ey*o,rotation=r*(1-a)+er*o,scale=1+(s-1)*(1-a)-.10*o;
 return {transform:"translate("+ox+" "+oy+") translate("+v.cx+" "+v.cy+") rotate("+rotation+") scale("+scale+") translate("+(-v.cx)+" "+(-v.cy)+")",opacity};
}
function isPaused(){return keyboard||menu.open}
function render(){
 if(!scene)return;const t=reduced.matches?9:elapsed,assemble=t>=7&&t<11;const {v,guide,laser,piecesGroup,full,parts}=scene;
 body.classList.toggle("assembled",assemble);
 // The exact original is shown as one connected image during the finished interval.
 piecesGroup.setAttribute("display",assemble?"none":"inline");
 full.setAttribute("display",assemble?"inline":"none");
 for(let i=0;i<parts.length;i++){const p=pose(t,i,parts.length,parts[i].vector,v);parts[i].part.setAttribute("transform",p.transform);parts[i].part.setAttribute("opacity",p.opacity)}
 const guideOpacity=assemble?0:Math.min(ease(t/.8),1-ease((t-6.3)/.7)+ease((t-11)/.5),1-ease((t-14.4)/.6))*.68;
 guide.setAttribute("opacity",String(Math.max(0,guideOpacity)));
 const scanY=v.y+v.h*(t<7?clamp((t-1)/6):1-clamp((t-11)/4));laser.setAttribute("y1",scanY);laser.setAttribute("y2",scanY);
 const showCaption=reduced.matches||(t>=7.4&&t<11.15);caption.classList.toggle("visible",showCaption);workLink.tabIndex=showCaption?0:-1;anchor.tabIndex=0;
 document.body.classList.toggle("paused",isPaused());
}
function tick(now){if(last===null)last=now;const delta=(now-last)/1000;last=now;if(!isPaused()&&!document.hidden){elapsed+=delta;if(elapsed>=DURATION){const remainder=elapsed%DURATION;next();elapsed=remainder}}render();requestAnimationFrame(tick)}
// Keep the sequence autonomous; only keyboard focus or the open index temporarily
// suspend the changing link so navigation remains accessible.
document.addEventListener("pointerdown",()=>{keyboardMode=false;keyboard=false;render()});
document.addEventListener("keydown",e=>{if(e.key==="Tab")keyboardMode=true;if(e.key==="Escape"&&!menu.open){keyboard=false;render()}});
for(const target of [anchor,workLink]){target.addEventListener("focus",()=>{if(keyboardMode){keyboard=true;render()}});target.addEventListener("blur",e=>{if(e.relatedTarget!==anchor&&e.relatedTarget!==workLink){keyboard=false;render()}})}
menuBtn.onclick=()=>{menu.showModal();menuBtn.setAttribute("aria-expanded","true");keyboard=false;render()};
q("#close").onclick=()=>menu.close();menu.addEventListener("close",()=>{menuBtn.setAttribute("aria-expanded","false");menuBtn.focus();render()});
menu.addEventListener("click",e=>{if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)menu.close()});
reduced.addEventListener("change",()=>{elapsed=0;last=null;render()});document.addEventListener("visibilitychange",()=>{last=null});window.addEventListener("pageshow",()=>{last=null;keyboard=false;render()});
// New public repository entries join the current random bag without repeating.
window.addHomeArtwork=item=>{
 if(!item||!item[1]||item[3]==="/contact/"||artworks.some(x=>x[3]===item[3]))return false;
 artworks.push(item);bag.splice(Math.floor(Math.random()*(bag.length+1)),0,item);
 q("#allworks").append(menuLink(item[1],item[2],item[3]));return true;
};
next();requestAnimationFrame(tick);
