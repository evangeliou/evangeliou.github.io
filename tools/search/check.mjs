// Exercise the actual browser engine in Node with local generated files.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=path.resolve(process.argv[2]||'pagefind');
globalThis.fetch=async input=>{
 const raw=typeof input==='string'?input:input.url||String(input);
 const url=new URL(raw,'https://index.test/');
 if(url.origin!=='https://index.test'||!url.pathname.startsWith('/pagefind/'))throw Error('Unexpected nonlocal request '+raw);
 const rel=url.pathname.slice('/pagefind/'.length);
 if(rel.includes('..'))throw Error('Unsafe request');
 try{return new Response(await fs.readFile(path.join(dir,rel)),{status:200})}catch{return new Response('',{status:404})}
};
const pf=await import(pathToFileURL(path.join(dir,'pagefind.js')).href);
await pf.options({basePath:'https://index.test/pagefind/',baseUrl:'/',exactDiacritics:false});
for(const [term,expected] of [['Χίος','/chiography.project/'],['χιος','/chiography.project/'],['σκυλί','/ta.skylia.gavgizoun.syllavista/'],['Athens','/masterclass.portfolio.3-12/'],['ΜΙΚΡΟ ΑΣΑΝΣΕΡ','/katakorifi.geitonia/']]){
 const r=await pf.search(term);
 const loaded=await Promise.all(r.results.map(x=>x.data()));
 assert(loaded.some(x=>x.url===expected),term+' did not find '+expected);
}
assert((await pf.search('α')).results.length>0,'Single-character query failed');
const filtered=await pf.search('χιο',{filters:{category:'photo'}});
assert(filtered.results.length>0,'Category filter failed');
console.log('Pagefind Greek, accent-insensitive, English, prefix and category tests passed.');
