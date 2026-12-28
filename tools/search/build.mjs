// Build a searchable copy of published content; never rewrite the source pages.
import fs from 'node:fs/promises';
import path from 'node:path';
import {load} from 'cheerio';
import * as pagefind from 'pagefind';
const [site,chi,output]=process.argv.slice(2);
if(!site||!chi||!output)throw Error('Usage: node build.mjs SITE CHIOGRAPHY OUTPUT');
const origin='https://vangelisevangeliou.site';
const excluded=new Set(['/','/privacy/','/contact/','/books/','/cinema/','/photography/','/interviews/','/workshops/','/simiomatario/']);
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const plain=s=>clean(load(String(s||''),null,false).text());
const category=(url,$)=>{
 const kind=$('meta[property="og:type"]').attr('content')||'';
 if(kind==='book')return 'poetry';
 if(url==='/chiography.project/')return 'photo';
 if(url.includes('portfolio')||$('nav a[href="/workshops/"]').length)return 'workshop';
 if(url.includes('interview')||$('nav a[href="/interviews/"]').length)return 'interview';
 if(kind.startsWith('video')||$('nav a[href="/cinema/"]').length)return kind==='article'?'essay':'cinema';
 if(kind==='article')return 'essay';
 if($('nav a[href="/photography/"]').length)return 'photo';
 if(url==='/biography/')return 'bio';
 return 'other';
};
const textOf=($,node)=>{
 const parts=[];
 function walk(n){if(n.type==='text'){parts.push(n.data);return}if(n.type!=='tag'&&n.type!=='root')return;
  if(['script','style','svg','nav','footer','button','noscript','dialog','canvas','input','select','option'].includes(n.name))return;
  if(n.name==='img'){if(n.attribs?.alt)parts.push(' '+n.attribs.alt+' ');return}
  if(n.attribs?.['aria-hidden']==='true')return;
  const block=/^(?:p|div|section|article|h[1-6]|li|figure|figcaption|blockquote|br|tr|td|dt|dd|details|summary|header|main|body)$/.test(n.name||'');
  if(block)parts.push(' ');for(const child of n.children||[])walk(child);if(block)parts.push(' ');
 }
 walk(node);return clean(parts.join(' ')).replace(/\s+([.,;:!?»])/g,'$1').replace(/«\s+/g,'«');
};
// The interactive book has published poems in a JSON array, not all rendered at once.
function jsonValue(source,marker){
 const i=source.indexOf(marker);if(i<0)return null;const start=i+marker.length;let level=0,quoted=false,escaped=false;
 for(let j=start;j<source.length;j++){const c=source[j];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue}if(c==='"'){quoted=true;continue}if(c==='['||c==='{')level++;if(c===']'||c==='}'){level--;if(level===0){try{return JSON.parse(source.slice(start,j+1))}catch{return null}}}}
 return null;
}
const xml=await fs.readFile(path.join(site,'sitemap.xml'),'utf8');
const sitemap=load(xml,{xmlMode:true});const urls=new Set();
for(const el of sitemap('url > loc').toArray()){const u=new URL(sitemap(el).text());if(u.origin===origin)urls.add(u.pathname)}
// Also discover new canonical public HTML pages even if their sitemap entry is pending.
async function discover(dir,rel=''){
 for(const item of await fs.readdir(dir,{withFileTypes:true})){
  if(item.name.startsWith('.')||['node_modules','pagefind','_site','assets','tools'].includes(item.name))continue;
  const sub=path.join(rel,item.name),full=path.join(dir,item.name);
  if(item.isDirectory())await discover(full,sub);
  else if(item.name.endsWith('.html')){
   const $=load(await fs.readFile(full,'utf8'));const link=$('link[rel=canonical]').attr('href');
   if(link){const u=new URL(link,origin);if(u.origin===origin&&(!u.pathname.includes('index.html')))urls.add(u.pathname)}
  }
 }
}
await discover(site);
urls.add('/chiography.project/');
const {index,errors}=await pagefind.createIndex({forceLanguage:'en'});if(errors?.length||!index)throw Error(JSON.stringify(errors));
let count=0;
try{
 for(const url of [...urls].sort()){
  if(excluded.has(url))continue;
  const source=url==='/chiography.project/'?path.join(chi,'index.html'):path.join(site,url.replace(/^\/+/,''),url.endsWith('/')?'index.html':'');
  let raw;try{raw=await fs.readFile(source,'utf8')}catch(e){if(e.code==='ENOENT')throw Error('Published URL missing from source: '+url);throw e}
  const $=load(raw);
  if(($('meta[name=robots]').attr('content')||'').includes('noindex'))continue;
  const heading=$('h1').first();
  const headingCopy=heading.clone();headingCopy.find('br').replaceWith(' ');headingCopy.find('span,strong,b,em').each((_,e)=>{$(e).before(' ');$(e).after(' ')});
  const title=clean(headingCopy.text()).replace(/\s+([.,;:!?])/g,'$1')||clean($('meta[property="og:title"]').attr('content'))||clean($('title').text());
  if(!title)continue;
  const titleEn=plain(heading.attr('data-en')||$('html').attr('data-title-en')||'');
  const description=clean($('meta[name=description]').attr('content'));
  const root=$('main').first().get(0)||$('body').get(0);
  const translations=$('[data-en]').toArray().filter(el=>!['button','a'].includes(el.name)).map(el=>plain($(el).attr('data-en'))).filter(Boolean);
  const extra=[];
  if(url==='/katakorifi.geitonia/'){
   const poems=jsonValue(raw,'const poems=');if(Array.isArray(poems))for(const p of poems)if(Array.isArray(p))extra.push(...p.slice(0,2).filter(s=>typeof s==='string'));
   const floors=jsonValue(raw,'const data=');if(floors&&typeof floors==='object')for(const v of Object.values(floors))if(v&&typeof v==='object')extra.push(v.t||'',v.q||'');
  }
  if(url==='/chiography.project/'){
   const photos=JSON.parse(await fs.readFile(path.join(chi,'photos.json'),'utf8'));
   for(const p of photos)for(const k of ['title','alt','caption','description','author','location'])if(typeof p[k]==='string'&&p[k].trim())extra.push(p[k]);
  }
  const cat=category(url,$);
  const content=clean([title,titleEn,description,textOf($,root),...translations,...extra].join(' '));
  const result=await index.addCustomRecord({url,language:'en',content,meta:{title,title_en:titleEn,category:cat},filters:{category:[cat]}});
  if(result.errors?.length)throw Error(url+': '+JSON.stringify(result.errors));count++;console.log(cat,url,content.length);
 }
 if(count<10)throw Error('Too few indexed works: '+count);
 const result=await index.writeFiles({outputPath:path.resolve(output)});
 if(result.errors?.length)throw Error(JSON.stringify(result.errors));
 // The site uses its own accessible UI; retain only the engine and index.
 for(const f of ['pagefind-component-ui.css','pagefind-component-ui.js','pagefind-modular-ui.css','pagefind-modular-ui.js','pagefind-ui.css','pagefind-ui.js','pagefind-highlight.js'])await fs.rm(path.join(output,f),{force:true});
 console.log('Indexed '+count+' works');
}finally{await index.deleteIndex()}
