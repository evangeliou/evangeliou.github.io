"use strict";
const gallery=document.querySelector("#gallery"), all=[...gallery.querySelectorAll(".work")], filter=document.querySelector("#author"), tally=document.querySelector("#tally");
let lastWidth=0;
function layout(){
 const width=gallery.clientWidth, gap=parseFloat(getComputedStyle(gallery).columnGap)||16, visible=all.filter(x=>!filter.value||x.dataset.author===filter.value);
 gallery.classList.add("is-layout"); const frag=document.createDocumentFragment(), mobile=matchMedia("(max-width:680px)").matches;
 const makeRow=group=>{
  const row=document.createElement("div");row.className="photo-row";const total=group.reduce((n,x)=>n+Number(x.dataset.ratio),0);
  const height=Math.min(560,(width-gap*(group.length-1))/total);
  group.forEach(x=>{x.hidden=false;x.style.width=mobile?Math.min(width, 540)+"px":Math.min(width,height*Number(x.dataset.ratio))+"px";row.append(x)});frag.append(row);
 };
 if(mobile){visible.forEach(x=>makeRow([x]))}
 else{
  // Ordered, justified rows, using the original aspect ratios rather than cropping.
  let group=[],sum=0;const target=width>1100?2.9:2.45;
  visible.forEach((x,i)=>{const ratio=Number(x.dataset.ratio);group.push(x);sum+=ratio;const left=visible.length-i-1;if((sum>=target&&left!==1)||group.length>=4||!left){makeRow(group);group=[];sum=0}});
  if(group.length)makeRow(group);
 }
 all.filter(x=>!visible.includes(x)).forEach(x=>{x.hidden=true;frag.append(x)});gallery.replaceChildren(frag);
 tally.textContent=filter.value?visible.length+" έργα":all.length+" έργα · "+new Set(all.map(x=>x.dataset.author)).size+" φωτογράφοι";
 lastWidth=width;
}
filter.addEventListener("change",layout);layout();new ResizeObserver(()=>{if(Math.abs(gallery.clientWidth-lastWidth)>1)layout()}).observe(gallery);
const strip=document.querySelector("#strip"), toggle=document.querySelector("#toggle"), reduced=matchMedia("(prefers-reduced-motion: reduce)");
let active=!reduced.matches, inView=false, pointer=false, last=0, carry=0, resume=0;
function state(){toggle.textContent=active?"Ⅱ":"▶";toggle.setAttribute("aria-label",active?"Παύση κίνησης":"Έναρξη κίνησης")}
state();toggle.onclick=()=>{active=!active;state()};
new IntersectionObserver(es=>{inView=es[0].isIntersecting},{threshold:.1}).observe(strip);
function manual(dir){resume=performance.now()+8000;strip.scrollBy({left:dir*strip.clientWidth*.8,behavior:reduced.matches?"auto":"smooth"})}
document.querySelector("#prev").onclick=()=>manual(-1);document.querySelector("#next").onclick=()=>manual(1);
strip.addEventListener("pointerenter",()=>pointer=true);strip.addEventListener("pointerleave",()=>pointer=false);
strip.addEventListener("touchstart",()=>{resume=performance.now()+10000},{passive:true});strip.addEventListener("wheel",()=>{resume=performance.now()+8000},{passive:true});
strip.addEventListener("keydown",()=>resume=performance.now()+8000);
function tick(now){let dt=Math.min(50,now-last);last=now;if(active&&inView&&!pointer&&!strip.contains(document.activeElement)&&now>resume&&!document.hidden&&!dialog.open){carry+=dt*.035;let move=Math.floor(carry);if(move){carry-=move;if(strip.scrollLeft>=strip.scrollWidth-strip.clientWidth-2)strip.scrollLeft=0;else strip.scrollLeft+=move}}requestAnimationFrame(tick)}
const dialog=document.querySelector("#lightbox"), large=document.querySelector("#large"), credit=document.querySelector("#large-credit");let collection=[],index=0,origin;
function show(){let a=collection[index];large.src=a.href;large.alt=a.querySelector("img").alt;credit.textContent=a.closest("figure")?.querySelector("figcaption")?.textContent||"";}
function step(dir){index=(index+dir+collection.length)%collection.length;show()}
document.addEventListener("click",e=>{const a=e.target.closest(".photo-open");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.showModal)return;e.preventDefault();origin=a;collection=a.closest("#strip")?[...strip.querySelectorAll(".photo-open")]:all.filter(x=>!x.hidden).map(x=>x.querySelector("a"));index=collection.indexOf(a);show();dialog.showModal();document.body.style.overflow="hidden";dialog.querySelector(".close").focus()});
dialog.querySelector(".close").onclick=()=>dialog.close();dialog.querySelector(".left").onclick=()=>step(-1);dialog.querySelector(".right").onclick=()=>step(1);
dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();step(-1)}if(e.key==="ArrowRight"){e.preventDefault();step(1)}});
dialog.addEventListener("close",()=>{document.body.style.overflow="";large.removeAttribute("src");origin?.focus({preventScroll:true})});
requestAnimationFrame(tick);
