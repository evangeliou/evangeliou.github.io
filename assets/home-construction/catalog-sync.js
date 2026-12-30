"use strict";
// The published same-origin catalog is the source of truth for newly added work.
// These read-only requests never modify the live files. The bundled art collection
// stays available even if a network, CORS or hosting policy blocks refresh.
(()=>{
 const raw="/";
 const site="https://vangelisevangeliou.site/";
 const known=new Set(window.ART.art.map(a=>a[3]));known.add("/contact/");
 const categories=[["books","BOOKS"],["photography","PHOTOGRAPHY"],["cinema","CINEMA"],["interviews","INTERVIEWS"],["on.the.work","ON THE WORK"],["workshops","WORKSHOPS"]];
 const parser=new DOMParser();
 const validPath=p=>typeof p==="string"&&/^\/[a-zA-Z0-9._/-]+\/$/.test(p)&&!p.includes("..")&&!/^\/(?:contact|epikoinonia)\//i.test(p);
 const assetPath=p=>typeof p==="string"&&/^\/[a-zA-Z0-9._/-]+\.(?:svg|png|webp|jpe?g)$/i.test(p)&&!p.includes("..");
 async function read(path){
   const response=await fetch(raw+path.replace(/^\//,""),{signal:AbortSignal.timeout(9000),credentials:"same-origin",cache:"no-cache"});
   if(!response.ok)throw Error("Catalog unavailable");return response;
 }
 function loadImage(url){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url})}
 function wrapper(url,w,h){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><image href="'+url+'" width="'+w+'" height="'+h+'"/></svg>'}
 function serialSvg(svg){
   if(!svg||svg.localName!=="svg")throw Error("No authored silhouette");
   // The retrieved document is never inserted as HTML. SVG is rendered as an
   // isolated image, where scripting and external resources are disabled.
   svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
   const v=(svg.getAttribute("viewBox")||"").trim().split(/[ ,]+/).map(Number);
   if(v.length!==4||v.some(x=>!Number.isFinite(x))||v[2]<=0||v[3]<=0)throw Error("Missing viewBox");
   for(const node of svg.querySelectorAll("script,foreignObject,iframe,object,embed"))node.remove();
   for(const node of [svg,...svg.querySelectorAll("*")])for(const attr of [...node.attributes])if(/^on/i.test(attr.name))node.removeAttribute(attr.name);
   // Remove only an opaque white canvas backplate, including legacy cropped viewBoxes.
   // Preserve the artwork's internal white details, strokes, masks and animation.
   const white=s=>/^(?:white|#fff(?:fff)?|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))$/i.test((s||"").trim());
   const coordinate=(el,name,origin,size,fallback)=>{const a=el.getAttribute(name);if(a===null)return fallback;if(a.endsWith("%"))return (name==="x"||name==="y"?origin:0)+parseFloat(a)*size/100;return Number(a)};
   for(const r of [...svg.children].filter(e=>e.localName==="rect")){
     const f=r.getAttribute("fill")||r.style.fill;
     const x=coordinate(r,"x",v[0],v[2],0),y=coordinate(r,"y",v[1],v[3],0);
     const w=coordinate(r,"width",0,v[2],0),h=coordinate(r,"height",0,v[3],0);
     if(white(f)&&!r.hasAttribute("transform")&&!r.hasAttribute("rx")&&!r.hasAttribute("ry")&&x<=v[0]&&y<=v[1]&&x+w>=v[0]+v[2]&&y+h>=v[1]+v[3])r.remove();
   }
   if(white(svg.style.backgroundColor))svg.style.backgroundColor="transparent";
   svg.setAttribute("width",String(v[2]));svg.setAttribute("height",String(v[3]));
   const src=new XMLSerializer().serializeToString(svg);
   return {svg,v,src};
 }
 async function cropImage(url, rasterize){
   const img=await loadImage(url),scale=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight));
   const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
   const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;let left=w,top=h,right=-1,bottom=-1;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);if(data[i+3]<8||Math.min(data[i],data[i+1],data[i+2])>249){data[i+3]=0;continue}left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}
   if(right<left)throw Error("Empty artwork");
   const pad=Math.ceil(Math.max(w,h)*.025);left=Math.max(0,left-pad);top=Math.max(0,top-pad);right=Math.min(w-1,right+pad);bottom=Math.min(h-1,bottom+pad);
   const cw=right-left+1,ch=bottom-top+1;
   if(!rasterize)return {left,top,cw,ch,w,h};
   const result=document.createElement("canvas");result.width=cw;result.height=ch;result.getContext("2d").putImageData(pixels,-left,-top);
   return wrapper(result.toDataURL("image/png"),cw,ch);
 }
 async function wrapSvg(node,crop=false){
   const {svg,v,src}=serialSvg(node);
   let url=URL.createObjectURL(new Blob([src],{type:"image/svg+xml"}));
   if(crop){
     // Preserve the animated original with a tighter viewBox; no raster tracing.
     try{const b=await cropImage(url,false);const view=[v[0]+v[2]*b.left/b.w,v[1]+v[3]*b.top/b.h,v[2]*b.cw/b.w,v[3]*b.ch/b.h];svg.setAttribute("viewBox",view.join(" "));svg.setAttribute("width",view[2]);svg.setAttribute("height",view[3]);const newer=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}));URL.revokeObjectURL(url);url=newer;await loadImage(url);return wrapper(url,view[2],view[3])}catch{}
   }
   await loadImage(url);return wrapper(url,v[2],v[3]);
 }
 async function asset(path){
   if(!assetPath(path))throw Error("Not an image path");
   const res=await read(path);
   if(path.endsWith(".svg"))return wrapSvg(parser.parseFromString(await res.text(),"image/svg+xml").documentElement,true);
   const type=path.endsWith(".png")?"image/png":path.endsWith(".webp")?"image/webp":"image/jpeg";
   const url=URL.createObjectURL(new Blob([await res.arrayBuffer()],{type}));
   try{return await cropImage(url,true)}finally{URL.revokeObjectURL(url)}
 }
 function add(path,title,en,art){
   if(!validPath(path)||known.has(path)||typeof title!=="string"||!title.trim()||!art)return;
   const kind="new-"+([...path].reduce((n,c)=>n+c.charCodeAt(0),0)%2?"h":"v");
   if(window.addHomeArtwork([kind,title.trim(),typeof en==="string"?en:"",path,art]))known.add(path);
 }
 async function posts(){
   const data=await (await read("simiomatario/posts.json")).json();if(!Array.isArray(data))return;
   for(const p of data){if(!validPath(p.url)||known.has(p.url)||!assetPath(p.image))continue;try{add(p.url,p.title,p.titleEn||"NOTEBOOK",await asset(p.image))}catch{}}
 }
 async function category(folder,label){
   const doc=parser.parseFromString(await (await read(folder+"/index.html")).text(),"text/html");
   for(const a of doc.querySelectorAll("section a[href], main a[href]")){
     let path;try{const u=new URL(a.getAttribute("href"),site+folder+"/");if(u.origin!==new URL(site).origin)continue;path=u.pathname}catch{continue}
     if(!validPath(path)||known.has(path))continue;
     const heading=a.querySelector("h2,h3");const title=(heading?.textContent||a.getAttribute("aria-label")||"").replace(/↗|→/g,"").trim();
     if(!title)continue;
     try{const own=a.querySelector("svg");const image=a.querySelector("img[src]");let art;
       if(own)art=await wrapSvg(own);
       else if(image){const u=new URL(image.getAttribute("src"),site+folder+"/");if(u.origin===new URL(site).origin)art=await asset(u.pathname)}
       if(art)add(path,title,label,art);
     }catch{}
   }
 }
 Promise.allSettled([posts(),...categories.map(c=>category(...c))]);
})();
