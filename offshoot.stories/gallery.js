(()=>{
'use strict';
const q=s=>document.querySelector(s),root=document.documentElement;
const archive=JSON.parse(q('#archive-data').textContent),backstage=archive.backstage,notes=archive.notebooks;
const bar=q('#reading-tools'),langBtns=bar.querySelectorAll('[data-lang]'),nodes=[...document.querySelectorAll('[data-en]')].map(e=>[e,e.innerHTML,e.dataset.en]),labels=[...document.querySelectorAll('[data-label-en]')].map(e=>[e,e.getAttribute('aria-label'),e.dataset.labelEn]),alts=[...document.querySelectorAll('[data-alt-en]')].map(e=>[e,e.alt,e.dataset.altEn]);
let level=0,lang='el',note=0,kind='backstage',index=0,zoom=false,opener=null;
const elTitle=document.title,enTitle='The first meeting of ETHNOGRAPHY and ARTIFICIAL INTELLIGENCE in Greece | OFFshoot stories — Vangelis Evangeliou';
const viewer=q('#viewer'),stage=q('#viewer-stage'),large=q('#large');
const words=(el,en)=>lang==='en'?en:el;
const pad=n=>String(n).padStart(2,'0');
try{level=Math.max(-2,Math.min(4,Number(localStorage.getItem('ve-reading-size'))||0));if(localStorage.getItem('ve-work-language')==='en')lang='en'}catch{}
function size(){root.style.setProperty('--reading-scale',String(1+level*.1));q('#reading-value').value=Math.round((1+level*.1)*100)+'%';q('[data-size="-1"]').disabled=level<=-2;q('[data-size="1"]').disabled=level>=4;try{localStorage.setItem('ve-reading-size',String(level))}catch{}}
function language(next){lang=next;root.lang=next;document.title=next==='en'?enTitle:elTitle;nodes.forEach(([e,g,t])=>e.innerHTML=next==='en'?t:g);labels.forEach(([e,g,t])=>e.setAttribute('aria-label',next==='en'?t:g));alts.forEach(([e,g,t])=>e.alt=next==='en'?t:g);document.querySelectorAll('nav a[lang]').forEach(e=>e.lang=next);langBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===next)));try{localStorage.setItem('ve-work-language',next)}catch{}updateNote(false);if(viewer.open)updateViewer(false);size()}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lang)language(b.dataset.lang);else if(b.hasAttribute('data-size')){const d=Number(b.dataset.size);level=d?Math.max(-2,Math.min(4,level+d)):0;size()}});
function updateNote(load=true){const x=notes[note],im=q('#note-img');if(load&&im.getAttribute('src')!==x.src){im.src=x.src;im.width=x.w;im.height=x.h}im.alt=words('Χειρόγραφη σελίδα '+(note+1),'Handwritten page '+(note+1));q('#note-position').value=pad(note+1)+' / '+pad(notes.length);q('#note-prev').disabled=note===0;q('#note-next').disabled=note===notes.length-1}
function moveNote(delta){note=Math.max(0,Math.min(notes.length-1,note+delta));updateNote()}
q('#note-prev').onclick=()=>moveNote(-1);q('#note-next').onclick=()=>moveNote(1);
function currentList(){return kind==='backstage'?backstage:notes}
function setZoom(next){zoom=next;stage.classList.toggle('zoom',zoom);q('#zoom').setAttribute('aria-pressed',String(zoom));q('#zoom').textContent=zoom?words('ΣΜΙΚΡΥΝΣΗ','FIT'):words('ΜΕΓΕΘΥΝΣΗ','ZOOM');stage.scrollTop=stage.scrollLeft=0}
function updateViewer(load=true){const arr=currentList(),x=arr[index];q('#viewer-title').textContent=kind==='backstage'?words('Η ΕΚΘΕΣΗ ΩΣ ΣΥΝΑΝΤΗΣΗ','THE EXHIBITION AS AN ENCOUNTER'):words('Η ΧΕΙΡΟΓΡΑΦΗ ΕΚΘΕΣΗ','THE HANDWRITTEN EXHIBITION');if(load){large.src=x.src;large.width=x.w;large.height=x.h;setZoom(false)}large.alt=kind==='backstage'?words('Φωτογραφία έκθεσης '+(index+1),'Exhibition photograph '+(index+1)):words('Χειρόγραφη σελίδα '+(index+1),'Handwritten page '+(index+1));q('#position').value=pad(index+1)+' / '+pad(arr.length);q('#prev').disabled=index===0;q('#next').disabled=index===arr.length-1}
function open(nextKind,i,button){kind=nextKind;index=i;opener=button;updateViewer();viewer.showModal();document.body.style.overflow='hidden';q('#close-viewer').focus()}
function move(delta){const next=Math.max(0,Math.min(currentList().length-1,index+delta));if(next!==index){index=next;updateViewer()}}
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>open('backstage',Number(b.dataset.photo),b));
q('#open-note').onclick=()=>open('notebooks',note,q('#open-note'));q('#note-enlarge').onclick=()=>open('notebooks',note,q('#note-enlarge'));
q('#close-viewer').onclick=()=>viewer.close();q('#prev').onclick=()=>move(-1);q('#next').onclick=()=>move(1);q('#zoom').onclick=()=>setZoom(!zoom);
viewer.addEventListener('close',()=>{document.body.style.overflow='';if(kind==='notebooks'){note=index;updateNote()}large.removeAttribute('src');opener?.focus({preventScroll:true})});
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&!zoom){e.preventDefault();move(-1)}if(e.key==='ArrowRight'&&!zoom){e.preventDefault();move(1)}});
let touch=null;stage.addEventListener('touchstart',e=>{if(!zoom&&e.touches.length===1)touch=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});stage.addEventListener('touchend',e=>{if(!touch||zoom)return;let dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)},{passive:true});
let noteTouch=null;const notePage=q('#open-note');notePage.addEventListener('touchstart',e=>{if(e.touches.length===1)noteTouch=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});notePage.addEventListener('touchend',e=>{if(!noteTouch)return;const dx=e.changedTouches[0].clientX-noteTouch[0],dy=e.changedTouches[0].clientY-noteTouch[1];noteTouch=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();moveNote(dx<0?1:-1)}},{passive:false});
let ticking=false;addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{q('#read').style.width=100*scrollY/Math.max(1,root.scrollHeight-innerHeight)+'%';ticking=false})}},{passive:true});
language(lang);
})();
