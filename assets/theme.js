/* DAY / NIGHT, based exclusively on the visitor's local clock. */
(()=>{
"use strict";
const root=document.documentElement,key="ve-night-edition-v1";
let button,timer,localOverride=null;
root.dataset.vePage=location.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
function automatic(now){return now.getHours()<7?"night":"day"}
function boundary(now){const d=new Date(now);if(now.getHours()<7)d.setHours(7,0,0,0);else{d.setDate(d.getDate()+1);d.setHours(0,0,0,0)}return +d}
function saved(){try{return JSON.parse(localStorage.getItem(key))||localOverride}catch(_){return localOverride}}
const nightArtwork=new Set(["/adilos.xronos/cover.svg","/agia.misofegari/cover.svg","/masterclass.portfolio.3-12/cover.svg","/the.presidents.cake/cover.svg","/tsagieres/cover.svg","/wild.horse.nine/cover.svg","/katakorifi.geitonia/assets/lampa.svg","/katakorifi.geitonia/assets/karekla.svg"]);
function artwork(mode){for(const img of document.querySelectorAll("img[src]")){let day=img.dataset.veDaySrc;if(!day){const u=new URL(img.getAttribute("src"),location.href);if(u.origin!==location.origin||!nightArtwork.has(u.pathname))continue;day=img.getAttribute("src");img.dataset.veDaySrc=day;}const next=mode==="night"?day.replace(/\.svg(?=\?|$)/,".night.svg"):day;if(img.getAttribute("src")!==next)img.setAttribute("src",next);}}
function refresh(){const now=new Date(),end=boundary(now),choice=saved();const mode=choice&&choice.until===end&&choice.until>+now&&["day","night"].includes(choice.mode)?choice.mode:automatic(now);root.dataset.veTheme=mode;
 if(button){artwork(mode);const night=mode==="night";button.setAttribute("aria-pressed",String(night));const en=root.lang.toLowerCase().startsWith("en");button.setAttribute("aria-label",en?"Night edition":"Νυχτερινή έκδοση");button.title=night?"DAY":"NIGHT";button.innerHTML=night?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/></svg>';}
 clearTimeout(timer);timer=setTimeout(refresh,Math.min(end-+now+50,60000));
}
refresh();
function init(){const search=document.getElementById("ve-search-launch");if(!search||button)return;const wrap=document.createElement("span");wrap.className="ve-theme-tools"+(search.classList.contains("ve-search-home")?" ve-theme-home":"");search.before(wrap);wrap.append(search);button=document.createElement("button");button.id="ve-theme-toggle";button.type="button";wrap.append(button);
 button.addEventListener("click",()=>{const now=new Date();localOverride={mode:root.dataset.veTheme==="night"?"day":"night",until:boundary(now)};try{localStorage.setItem(key,JSON.stringify(localOverride))}catch(_){}refresh()});refresh();requestAnimationFrame(()=>root.classList.add("ve-theme-ready"));new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:["lang"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});window.addEventListener("pageshow",refresh);window.addEventListener("focus",refresh);window.addEventListener("storage",e=>{if(e.key===key||e.key===null){localOverride=null;refresh()}});
})();
