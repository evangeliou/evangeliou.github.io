(()=>{
'use strict';
const key='ve-stats-v1', age=90*86400000;
const path=location.pathname.replace(/index\.html$/,'').replace(/\/+$/,'')+'/',slug=path.slice(1,-1)||'home';
const manage=document.querySelector('#ve-manage');
const control=manage?document.createElement('button'):null;
if(control){
 control.type='button';control.className='ve-control';control.textContent='ΡΥΘΜΙΣΕΙΣ ΑΠΟΡΡΗΤΟΥ';
 manage.append(control);
}
const box=document.createElement('aside');
box.className='ve-notice';box.hidden=true;box.setAttribute('aria-labelledby','ve-head');box.lang='el';
box.innerHTML=`<div id="ve-head">ΛΙΓΑ ΛΟΓΙΑ ΓΙΑ ΤΑ COOKIES<span lang="en">A FEW WORDS ABOUT COOKIES</span></div>
<p>Να μετράμε συγκεντρωτικά τις επισκέψεις και τις ενέργειές σας με το GoatCounter χωρίς διαφημιστικά cookies; Η επιλογή σας δεν επηρεάζει την πρόσβαση στο περιεχόμενο.</p>
<div class="ve-options"><button type="button" data-choice="yes">ΑΠΟΔΟΧΗ ΟΛΩΝ</button><button type="button" data-choice="no">ΑΠΟΡΡΙΨΗ ΟΛΩΝ</button></div>
<button type="button" class="ve-settings" aria-expanded="false" aria-controls="ve-details">ΡΥΘΜΙΣΕΙΣ ↗</button>
<div id="ve-details" hidden><p>Η μόνη προαιρετική λειτουργία είναι τα στατιστικά. Με συναίνεση στέλνουμε σελίδα, πηγή επισκεψιμότητας, στοιχεία συσκευής και ενέργειες όπως πρόοδο ανάγνωσης και θέασης. Η υπηρεσία επεξεργάζεται προσωρινά τη διεύθυνση IP. Η επιλογή μένει στη συσκευή για 90 ημέρες. Η επιλογή αλλάζει από τη σελίδα απορρήτου, που θα βρείτε επίσης στην Επικοινωνία.</p><a href="/privacy/#statistics">Απόρρητο και cookies ↗</a></div>`;
document.body.append(box);
const settings=box.querySelector('.ve-settings'),details=box.querySelector('#ve-details');
function expand(on){settings.setAttribute('aria-expanded',String(on));details.hidden=!on}
settings.onclick=()=>expand(details.hidden);
if(control)control.onclick=()=>{box.hidden=false;expand(true);box.querySelector('button').focus({preventScroll:true})};
let choice=null,active=false,stop=()=>{},expiry=0;
function makeChoice(value,since=Date.now()){
 return {value,since,until:since+age}
}
function read(){
 try{
  const item=JSON.parse(localStorage.getItem(key));
  if(!item)return null;
  // Older records stored only the end of a 180-day period.
  const legacy=item.since===undefined;
  const since=legacy?item.until-180*86400000:item.since;
  const now=Date.now();
  if(['yes','no'].includes(item.value)&&Number.isFinite(since)&&since<=now&&now<since+age){
   const current=makeChoice(item.value,since);
   if(legacy){try{localStorage.setItem(key,JSON.stringify(current))}catch{}}
   return current
  }
  localStorage.removeItem(key)
 }catch{}
 return null
}
function update(item){
 choice=item?.value; expiry=item?.until||0;
 box.hidden=!!choice||slug==='privacy';
 box.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===choice)));
 if(choice!=='yes'&&active){active=false;stop()}
 if(choice==='yes'&&!active){active=true;stop=start()}
}
box.addEventListener('click',e=>{
 const value=e.target.dataset.choice;if(!value)return;
 const item=makeChoice(value);
 try{localStorage.setItem(key,JSON.stringify(item))}catch{}
 update(item);expand(false);control?.focus({preventScroll:true})
});
box.onkeydown=e=>{if(e.key==='Escape'){box.hidden=true;control?.focus({preventScroll:true})}};
window.addEventListener('storage',e=>{if(!e.key||e.key===key)update(read())});
window.addEventListener('pageshow',e=>{if(e.persisted)update(read())});
function start(){
 const ac=new AbortController(),once=new Set(),tasks=[];
 function on(target,type,fn){target.addEventListener(type,fn,{signal:ac.signal,passive:true})}
 function send(p,t,event=true){
  if(!active||Date.now()>=expiry||once.has(p))return;
  once.add(p);
  const params=new URLSearchParams({p,t,e:event?'1':'0',rnd:String(Math.random())});
  if(!event){
   try{const ref=new URL(document.referrer);if(/^https?:$/.test(ref.protocol)&&ref.origin!==location.origin)params.set('r',ref.origin+'/')}catch{}
   params.set('s',[screen.width,screen.height,window.devicePixelRatio||1].join(','))
  }
  fetch('https://evangeliou.goatcounter.com/count?'+params,{mode:'no-cors',credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'origin',signal:ac.signal}).catch(()=>{})
 }
 send(path,document.title,false);
 const tag=(id,title)=>send(id+'/'+slug,title+' · '+slug);
 on(document,'click',e=>{
  const a=e.target.closest('a,button');if(!a)return;
  if(a.dataset.floor!==undefined||a.dataset.lift!==undefined){
   const lift=a.hasAttribute('data-lift'),n=lift?a.dataset.lift:a.dataset.floor;
   const name=lift?'asanser':'katopsi',title=lift?'Ασανσέρ':'Κάτοψη';
   tag('book/use/'+name,title);tag('book/'+name+'/floor-'+n,title+' · '+(n==='0'?'Ισόγειο':'Όροφος '+n))
  }
  if(a.id.startsWith('shaft-'))tag('book/use/fotagogos','Φωταγωγός');
  if(a.dataset.lang||a.dataset.dataLang||(['el','en'].includes(a.id)&&slug==='anefeli')){
   const l=a.dataset.lang||a.dataset.dataLang||a.id;
   tag('language/'+l+(a.dataset.dataLang?'/anatomy':''),'Επιλογή γλώσσας '+l)
  }
  if(a.dataset.share)tag('share/'+a.dataset.share,'Επιλογή κοινοποίησης '+a.dataset.share);
  if(a.protocol==='mailto:')tag('contact/email','Κλικ email');
  if(a.protocol==='https:'&&a.origin!==location.origin){
    const h=a.hostname.replace(/^www\./,'');
    if(h==='kapaekdotiki.gr')tag('book/buy','Προς Κάπα Εκδοτική');
    else if(['instagram.com','facebook.com'].includes(h)&&slug==='contact')tag('contact/'+h,'Επικοινωνία '+h);
    else tag('out/'+h+(a.closest('#press')?'/'+Array.from(document.querySelectorAll('#press a')).indexOf(a):''),'Έξοδος προς '+h)
  }
 });
 on(document,'input',e=>{if(e.target.id==='shaft-range')tag('book/use/fotagogos','Φωταγωγός')});
 const names={katopsi:'Κάτοψη',asanser:'Ασανσέρ',fotagogos:'Φωταγωγός',gallery:'Φωτογραφικό αρχείο',anatomy:'Ανατομία της συνύπαρξης',press:'Δημοσιεύματα'};
 for(const id of Object.keys(names)){
  const section=document.getElementById(id);if(!section)continue;
  let time=0;
  tasks.push(dt=>{const b=section.getBoundingClientRect();if(Math.min(b.bottom,innerHeight)-Math.max(0,b.top)>.35*Math.min(innerHeight,b.height))time+=dt;if(time>=2)tag('section/'+id,names[id])})
 }
 if(slug==='chiography.project'){
  const img=document.getElementById('large');
  if(img)on(img,'load',()=>{const file=img.src.split('/').pop();if(img.closest('dialog[open]')&&/^\d+\.jpg$/i.test(file))tag('photo/'+file,'Μεγέθυνση '+file)})
 }
 const article=document.querySelector('#reading-plus')&&document.querySelector('article');
 if(article){
  let seconds=0,last=performance.now(),seen=new Set();
  for(const type of ['scroll','keydown','pointerdown','touchmove'])on(window,type,()=>last=performance.now());
  const estimate=article.innerText.trim().split(/\s+/).length/4;
  tasks.push(dt=>{
   const b=article.getBoundingClientRect();
   if(performance.now()-last>60000||b.top>=innerHeight||b.bottom<=0||!b.height)return;
   seconds+=dt;
   for(let j=0;j<100;j++){const y=b.top+b.height*(j+.5)/100;if(y>0&&y<innerHeight)seen.add(j)}
   for(const n of [25,50,75,100]){
    let count=0;for(let j=0;j<n;j++)if(seen.has(j))count++;
    if(count>=n*.92&&seen.has(n-1)&&seconds>=Math.max(3,estimate*n/200))tag('read/'+n,'Εκτίμηση ανάγνωσης '+n+'%')
   }
  })
 }
 const video=document.querySelector('video#video');
 if(video){
  let coverage=0,played=[],from=null,paused=false,started=false;
  function sample(){
   const t=video.currentTime,d=video.duration;
   if(from===null||video.seeking||!isFinite(d)||!d||t<=from)return;
   played.push([from,t]);from=t;
   const merged=[];for(const range of played.sort((a,b)=>a[0]-b[0])){
    const prev=merged[merged.length-1];if(prev&&range[0]<=prev[1])prev[1]=Math.max(prev[1],range[1]);else merged.push(range)
   }
   played=merged;
   const total=coverage=played.reduce((s,r)=>s+r[1]-r[0],0);
   for(const n of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17])if(total>=60*n)tag('film/min-'+n,'Θέαση · '+n+'′');
   for(const n of [25,50,75,90])if(total>=d*n/100)tag('film/'+n,'Θέαση '+n+'%');
   if(video.ended&&total>=d*.98)tag('film/complete','Ολοκληρωμένη θέαση')
  }
  function playing(){tag('film/start','Έναρξη ταινίας');if(paused)tag('film/resume','Συνέχεια μετά από παύση');started=true;paused=false;from=video.currentTime}
  on(video,'playing',playing);if(!video.paused&&!video.seeking&&video.readyState>=3)playing();
  on(video,'timeupdate',sample);
  on(video,'seeking',()=>{from=null});
  on(video,'seeked',()=>{if(!video.paused)from=video.currentTime});
  on(video,'pause',()=>{sample();from=null;if(started&&!video.ended){paused=true;tag('film/pause','Παύση')}});
  on(video,'ended',()=>{sample();if(coverage>=video.duration*.98)tag('film/complete','Ολοκληρωμένη θέαση');tag('film/end','Έφτασε στο τέλος')});
  on(document,'fullscreenchange',()=>{if(document.fullscreenElement?.contains(video))tag('film/fullscreen','Πλήρης οθόνη')});
  on(video,'webkitbeginfullscreen',()=>tag('film/fullscreen','Πλήρης οθόνη'))
 }
 let prev=performance.now();
 const timer=tasks.length?setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-prev)/1000);prev=now;if(!document.hidden&&document.hasFocus())tasks.forEach(f=>f(dt))},750):null;
 return ()=>{ac.abort();clearInterval(timer)}
}
update(read());
})();

/* Shared Back to Top control; independent of analytics consent. */
(()=>{
 'use strict';
 if(document.getElementById('ve-back-to-top'))return;
 const button=document.createElement('button');
 button.id='ve-back-to-top';button.type='button';button.tabIndex=-1;
 button.setAttribute('aria-hidden','true');
 button.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
 const root=document.documentElement;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const notice=document.querySelector('aside.ve-notice');
 let shown=false,scheduled=false,offset=0;
 function label(){
  const title=root.lang.toLowerCase().startsWith('en')?'Back to top':'Επιστροφή στην κορυφή';
  button.setAttribute('aria-label',title);button.title=title;
 }
 label();document.body.append(button);
 function update(){
  scheduled=false;
  let nextOffset=0;
  if(notice&&!notice.hidden){
   const b=notice.getBoundingClientRect(),r=button.getBoundingClientRect();
   if(b.right>r.left&&b.left<r.right&&b.height>0)nextOffset=Math.max(0,Math.ceil(window.innerHeight-b.top+12));
  }
  if(nextOffset!==offset){offset=nextOffset;button.style.setProperty('--ve-top-offset',offset+'px')}
  const visible=window.scrollY>600&&offset+44+16<window.innerHeight;
  if(visible===shown)return;
  shown=visible;button.classList.toggle('ve-top-visible',visible);
  button.tabIndex=visible?0:-1;
  button.setAttribute('aria-hidden',String(!visible));
  if(!visible&&document.activeElement===button)button.blur();
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 button.addEventListener('click',()=>{
  if(document.activeElement===button){
   const target=document.body,had=target.hasAttribute('tabindex');
   if(!had)target.setAttribute('tabindex','-1');
   target.focus({preventScroll:true});
   if(!had)target.removeAttribute('tabindex');
  }
  window.scrollTo({top:0,left:0,behavior:reduced.matches?'instant':'smooth'});
 });
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',schedule);
 new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']});
 if(notice){
  new MutationObserver(schedule).observe(notice,{attributes:true,attributeFilter:['hidden']});
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(notice);
 }
 update();
})();


/* Share and copy for every article and the CHIography Project. */
(()=>{
 'use strict';
 const main=document.querySelector('main'),heading=main?.querySelector('h1'),footer=document.querySelector('footer');
 const isArticle=document.querySelector('meta[property="og:type"]')?.content==='article';
 const isChi=/^\/chiography\.project\/(?:index\.html)?$/.test(location.pathname);
 if(!main||!heading||(!isArticle&&!isChi)||main.querySelector('.ve-share-bar'))return;
 const root=document.documentElement;
 const canonical=document.querySelector('link[rel="canonical"]')?.href;
 const url=canonical||location.origin+location.pathname.replace(/index\.html$/,'');
 const story=Array.from(main.querySelectorAll('details.text-share'));
 const old=Array.from(main.querySelectorAll('div.share')).filter(el=>el.querySelector('#copy,#share'));
 const words={
  el:{group:'Κοινοποίηση άρθρου',share:'ΚΟΙΝΟΠΟΙΗΣΗ',copy:'ΑΝΤΙΓΡΑΦΗ ΣΥΝΔΕΣΜΟΥ',copied:'ΑΝΤΙΓΡΑΦΗΚΕ ✓',manual:'Επιλέξτε και αντιγράψτε τον σύνδεσμο.',email:'EMAIL',close:'Κλείσιμο επιλογών κοινοποίησης'},
  en:{group:'Share article',share:'SHARE',copy:'COPY LINK',copied:'COPIED ✓',manual:'Select and copy the link.',email:'EMAIL',close:'Close sharing options'}
 };
 const language=()=>root.lang.toLowerCase().startsWith('en')?'en':'el';
 const shareIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-3M9 14l6 3"/></svg>';
 const copyIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/></svg>';
 const groups=[];
 function make(position){
  const bar=document.createElement('div');bar.className='ve-share-bar ve-share-'+position;
  bar.setAttribute('role','group');
  const actions=document.createElement('div');actions.className='ve-share-actions';
  const panel=document.createElement('div');panel.className='ve-share-panel';panel.id='ve-share-panel-'+position;panel.hidden=true;
  const links=document.createElement('div');links.className='ve-share-panel-links';panel.append(links);
  const status=document.createElement('output');status.className='ve-share-status';status.setAttribute('aria-live','polite');
  const manual=document.createElement('input');manual.type='url';manual.className='ve-share-manual';manual.readOnly=true;manual.value=url;manual.hidden=true;manual.setAttribute('aria-label','URL');
  const share=document.createElement('button'),copy=document.createElement('button');
  for(const [b,key,icon] of [[share,'native',shareIcon],[copy,'copy',copyIcon]]){
   b.type='button';b.className='ve-share-action';b.dataset.share=key;b.innerHTML=icon+'<span></span>';actions.append(b);
  }
  share.setAttribute('aria-controls',panel.id);share.setAttribute('aria-expanded','false');
  bar.append(actions,panel,status,manual);
  let timer=0,wasCopied=false;
  function title(){return heading.innerText.trim().replace(/\s+/g,' ')||document.title}
  const linkDefs=[
   ['FACEBOOK',()=> 'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)],
   ['WHATSAPP',()=> 'https://wa.me/?text='+encodeURIComponent(title()+' '+url)],
   ['TELEGRAM',()=> 'https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(title())],
   ['X',()=> 'https://twitter.com/intent/tweet?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(title())],
   ['EMAIL',()=> 'mailto:?subject='+encodeURIComponent(title())+'&body='+encodeURIComponent(title()+'\n'+url)]
  ];
  for(const [name,href] of linkDefs){
   const a=document.createElement('a');a.className='ve-share-link';a.textContent=name;a.dataset.share=name.toLowerCase();a.href=href();
   if(name!=='EMAIL'){a.target='_blank';a.rel='noopener noreferrer'}
   links.append(a);
  }
  function labels(){
   const w=words[language()];bar.setAttribute('aria-label',w.group);share.querySelector('span').textContent=w.share;copy.querySelector('span').textContent=wasCopied?w.copied:w.copy;
   if(!manual.hidden)status.textContent=w.manual;
   Array.from(links.children).forEach((a,i)=>a.href=linkDefs[i][1]());
  }
  function close(){panel.hidden=true;share.setAttribute('aria-expanded','false')}
  function open(){groups.forEach(g=>{if(g.bar!==bar)g.close()});labels();panel.hidden=false;share.setAttribute('aria-expanded','true')}
  share.addEventListener('click',async()=>{
   if(!panel.hidden){close();return}
   if(typeof navigator.share==='function'){
    try{const data={title:title(),url};if(!navigator.canShare||navigator.canShare(data)){await navigator.share(data);return}}
    catch(e){if(e.name==='AbortError')return}
   }
   open();
  });
  copy.addEventListener('click',async()=>{
   let ok=false;
   try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);ok=true}}catch{}
   if(!ok){
    manual.hidden=false;manual.focus();manual.select();
    try{ok=document.execCommand('copy')}catch{}
   }
   clearTimeout(timer);
   if(ok){manual.hidden=true;copy.focus({preventScroll:true});wasCopied=true;labels();status.classList.add('ve-share-sr');status.textContent=words[language()].copied;timer=setTimeout(()=>{wasCopied=false;labels();status.textContent=''},2200)}
   else{wasCopied=false;status.classList.remove('ve-share-sr');manual.hidden=false;manual.focus();manual.select();labels()}
  });
  bar.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();share.focus()}});
  document.addEventListener('click',e=>{if(!bar.contains(e.target))close()});
  const group={bar,close,labels};groups.push(group);labels();return group;
 }
 const hero=heading.closest('.hero');
 const nearTitle=story[0]||null;
 // Insert immediately after the title block, without changing its layout.
 const top=make('top');
 if(nearTitle)nearTitle.before(top.bar);
 else if(isChi&&hero?.querySelector('.meta'))hero.querySelector('.meta').after(top.bar);
 else if(hero)hero.after(top.bar);
 else{
  let anchor=heading;
  while(anchor.nextElementSibling?.matches('.subtitle,.meta,.byline,.category'))anchor=anchor.nextElementSibling;
  anchor.after(top.bar);
 }
 const bottom=make('bottom');
 if(footer&&main.contains(footer))footer.before(bottom.bar);else main.append(bottom.bar);
 // The original controls remain in the DOM for existing page scripts.
 old.forEach(el=>{el.classList.add('ve-share-old');el.hidden=true});
 story.forEach((el,i)=>{
  const panel=(i===0?top:bottom).bar.querySelector('.ve-share-panel');
  el.classList.add('ve-share-story');el.open=true;panel.append(el);
 });
 new MutationObserver(()=>groups.forEach(g=>g.labels())).observe(root,{attributes:true,attributeFilter:['lang']});
})();

/* Site-wide private Pagefind search. No query logging or external search requests. */
(()=>{
'use strict';
if(document.getElementById('ve-search-launch'))return;
const root=document.documentElement;
const launch=document.createElement('button');
launch.type='button';launch.id='ve-search-launch';launch.className='ve-search-launch';
launch.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5"/></svg>';
launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-controls','ve-search-dialog');
const coordinates=document.getElementById('coordinates');
const homeLink=document.querySelector('main > a.ve-home, main > a[href="/"]');
const nav=document.querySelector('nav.ve-section-nav, nav[aria-label="Πλοήγηση ενότητας"], nav[aria-label="Section navigation"]');
const header=document.querySelector('header');
if(coordinates){coordinates.before(launch);launch.classList.add('ve-search-home')}
else if(nav){nav.append(launch);nav.classList.add('ve-search-nav')}
else if(homeLink){const wrap=document.createElement('div');wrap.className='ve-search-nav ve-search-nav-wrap';homeLink.before(wrap);wrap.append(homeLink,launch)}
else if(header&&header.querySelector('a[href="/"]')){header.append(launch);header.classList.add('ve-search-nav')}
else{const wrap=document.createElement('div');wrap.className='ve-search-nav ve-search-nav-wrap';wrap.append(launch);(document.querySelector('main')||document.body).prepend(wrap)}
const dialog=document.createElement('dialog');dialog.id='ve-search-dialog';dialog.setAttribute('aria-labelledby','ve-search-title');
dialog.innerHTML='<div class="ve-search-shell"><div class="ve-search-head"><h2 id="ve-search-title"></h2><button type="button" class="ve-search-close" aria-label="Close">×</button></div><div class="ve-search-field"><label for="ve-search-query" class="ve-search-visually-hidden"></label><input id="ve-search-query" type="search" autocomplete="off" spellcheck="false" maxlength="160" placeholder=""><button type="button" class="ve-search-clear" hidden>×</button></div><div class="ve-search-tools"><label for="ve-search-category" class="ve-search-visually-hidden"></label><select id="ve-search-category"></select><output class="ve-search-status" aria-live="polite"></output></div><div class="ve-search-results"></div><button type="button" class="ve-search-more" hidden></button></div>';
document.body.append(dialog);
const q=dialog.querySelector('#ve-search-query'),category=dialog.querySelector('#ve-search-category'),results=dialog.querySelector('.ve-search-results'),status=dialog.querySelector('.ve-search-status'),more=dialog.querySelector('.ve-search-more'),clear=dialog.querySelector('.ve-search-clear'),close=dialog.querySelector('.ve-search-close');
const categories={all:['ΟΛΑ ΤΑ ΕΡΓΑ','ALL WORKS'],poetry:['ΠΟΙΗΣΗ','POETRY'],essay:['ΔΟΚΙΜΙΑ','ESSAYS'],interview:['ΣΥΝΕΝΤΕΥΞΕΙΣ','INTERVIEWS'],photo:['ΦΩΤΟΓΡΑΦΙΑ','PHOTOGRAPHY'],cinema:['ΚΙΝΗΜΑΤΟΓΡΑΦΟΣ','CINEMA'],workshop:['ΕΡΓΑΣΤΗΡΙΑ','WORKSHOPS'],bio:['ΒΙΟΓΡΑΦΙΚΟ','BIOGRAPHY'],other:['ΛΟΙΠΑ ΕΡΓΑ','OTHER WORKS']};
const translations={el:{title:'ΑΝΑΖΗΤΗΣΗ / SEARCH',open:'Αναζήτηση στον ιστότοπο',placeholder:'Τι αναζητάς;',input:'Λέξη ή φράση αναζήτησης',category:'Κατηγορία έργου',clear:'Καθαρισμός αναζήτησης',close:'Κλείσιμο αναζήτησης',hint:'Πληκτρολόγησε μια λέξη ή φράση.',loading:'Αναζήτηση…',none:'Δεν βρέθηκαν αποτελέσματα.',error:'Η αναζήτηση δεν είναι προσωρινά διαθέσιμη. Δοκίμασε ξανά.',more:'ΠΕΡΙΣΣΟΤΕΡΑ ΑΠΟΤΕΛΕΣΜΑΤΑ',count:n=>n===1?'1 ΑΠΟΤΕΛΕΣΜΑ':n+' ΑΠΟΤΕΛΕΣΜΑΤΑ'},en:{title:'SEARCH / ΑΝΑΖΗΤΗΣΗ',open:'Search the website',placeholder:'What are you looking for?',input:'Search words or phrase',category:'Work category',clear:'Clear search',close:'Close search',hint:'Type a word or phrase.',loading:'Searching…',none:'No results found.',error:'Search is temporarily unavailable. Please try again.',more:'MORE RESULTS',count:n=>n===1?'1 RESULT':n+' RESULTS'}};
const lang=()=>root.lang.toLowerCase().startsWith('en')?'en':'el';
const word=()=>translations[lang()];
const catLabel=k=>(categories[k]||categories.other)[lang()==='en'?1:0];
const normalize=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ');
let enginePromise=null,sequence=0,timer=0,current=[],shown=0,total=0,state='hint',previousFocus=null;
function labels(){
 const t=word(),selected=category.value||'all';
 launch.title=t.open+' (Ctrl/⌘ K)';launch.setAttribute('aria-label',t.open);
 dialog.querySelector('#ve-search-title').textContent=t.title;
 dialog.querySelector('label[for="ve-search-query"]').textContent=t.input;q.placeholder=t.placeholder;
 dialog.querySelector('label[for="ve-search-category"]').textContent=t.category;
 close.setAttribute('aria-label',t.close);clear.setAttribute('aria-label',t.clear);more.textContent=t.more;
 category.replaceChildren(...Object.keys(categories).map(k=>{const o=document.createElement('option');o.value=k;o.textContent=catLabel(k);return o}));category.value=selected;
 status.textContent=state==='count'?t.count(total):t[state]||'';
 for(const item of results.querySelectorAll('[data-ve-category]'))item.textContent=catLabel(item.dataset.veCategory);
}
function setStatus(s){state=s;status.textContent=s==='count'?word().count(total):word()[s]||''}
function engine(){if(!enginePromise)enginePromise=import('/pagefind/pagefind.js?v=1.6.0').then(async p=>{await p.options({basePath:'/pagefind/',baseUrl:'/',exactDiacritics:false});return p}).catch(e=>{enginePromise=null;throw e});return enginePromise}
function safeUrl(url){try{const u=new URL(url,location.origin);return u.origin===location.origin?u.pathname+u.search+u.hash:null}catch{return null}}
function addResult(d){
 const href=safeUrl(d.url);if(!href)return;
 const a=document.createElement('a');a.className='ve-search-result';a.href=href;
 const tag=document.createElement('small');tag.dataset.veCategory=d.meta?.category||'other';tag.textContent=catLabel(tag.dataset.veCategory);
 const title=document.createElement('strong');title.textContent=(lang()==='en'&&d.meta?.title_en)||d.meta?.title||href;
 const arrow=document.createElement('span');arrow.className='ve-search-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
 const desc=document.createElement('span');desc.className='ve-search-excerpt';
 // Pagefind escapes excerpt content and inserts only mark tags; render only text and marks.
 const template=document.createElement('template');template.innerHTML=d.excerpt||'';
 for(const node of template.content.childNodes){if(node.nodeType===3)desc.append(document.createTextNode(node.textContent));else if(node.nodeName==='MARK'){const mark=document.createElement('mark');mark.textContent=node.textContent;desc.append(mark)}else desc.append(document.createTextNode(node.textContent||''))}
 a.append(tag,title,arrow,desc);results.append(a);
}
async function renderMore(){const seq=sequence;more.disabled=true;const slice=current.slice(shown,shown+12);try{const data=await Promise.all(slice.map(x=>typeof x.data==='function'?x.data():x));if(seq!==sequence)return;data.forEach(addResult);shown+=slice.length;more.hidden=shown>=current.length}catch{if(seq===sequence)setStatus('error')}finally{more.disabled=false}}
async function search(){
 const seq=++sequence,term=q.value.trim(),filter=category.value;clear.hidden=!q.value;
 results.replaceChildren();more.hidden=true;current=[];shown=0;total=0;
 if(!term){setStatus('hint');return}
 setStatus('loading');
 try{
  const p=await engine();const response=await p.search(term,filter==='all'?{}:{filters:{category:filter}});
  if(seq!==sequence)return;total=response.results.length;if(!total){setStatus('none');return}
  // Promote matching titles without discarding Pagefind's relevance order for content matches.
  const first=await Promise.all(response.results.slice(0,40).map(x=>x.data()));if(seq!==sequence)return;
  const n=normalize(term);const rank=d=>{const t=normalize((d.meta?.title||'')+' '+(d.meta?.title_en||''));return t.startsWith(n)?2:t.includes(n)?1:0};
  first.sort((a,b)=>rank(b)-rank(a));current=[...first,...response.results.slice(40)];setStatus('count');await renderMore();
 }catch{if(seq===sequence)setStatus('error')}
}
function queue(){clearTimeout(timer);sequence++;clear.hidden=!q.value;timer=setTimeout(search,120)}
function openSearch(){
 if(dialog.open)return;previousFocus=document.activeElement;labels();
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.open=true;
 engine().catch(()=>{});q.focus({preventScroll:true});
}
function closeSearch(){if(!dialog.open)return;if(typeof dialog.close==='function')dialog.close();else{dialog.open=false;previousFocus?.focus?.()}}
launch.addEventListener('click',openSearch);close.addEventListener('click',closeSearch);
dialog.addEventListener('close',()=>previousFocus?.focus?.({preventScroll:true}));
dialog.addEventListener('click',e=>{if(e.target===dialog)closeSearch()});
q.addEventListener('input',queue);category.addEventListener('change',queue);more.addEventListener('click',renderMore);
clear.addEventListener('click',()=>{q.value='';queue();q.focus()});
q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){const a=results.querySelector('a');if(a){e.preventDefault();a.focus()}}});
results.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;const links=[...results.querySelectorAll('a')],i=links.indexOf(document.activeElement);if(i<0)return;e.preventDefault();if(e.key==='ArrowUp'&&i===0)q.focus();else links[Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)))].focus()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}else if(e.key==='Escape'&&dialog.open&&typeof dialog.showModal!=='function'){e.preventDefault();closeSearch()}});
new MutationObserver(()=>{labels();if(dialog.open&&q.value.trim())queue()}).observe(root,{attributes:true,attributeFilter:['lang']});
labels();
})();
