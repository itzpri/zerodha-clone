const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{randomUUID}=require('node:crypto');
const {JSDOM}=require('../dashboard/node_modules/jsdom'),{handler}=require('../server/handler.cjs');
const pause=()=>new Promise(r=>setTimeout(r,80));
const docs=new Map();let cookie='',offline=false;
const repo={async create(a){docs.set(a._id,structuredClone(a))},async get(id,now){const a=docs.get(id);return a&&a.expiresAt>now?structuredClone(a):null},async cas(id,rev,next,now){const a=docs.get(id);if(!a||a.revision!==rev||a.expiresAt<=now)return false;docs.set(id,{...a,...structuredClone(next)});return true}};
const h=handler(async()=>{if(offline)throw Error('Offline test');return repo});
function make(relative){
 const html=fs.readFileSync(path.join('dist',relative,'index.html'),'utf8');
 const dom=new JSDOM(html,{url:'https://demo.invalid/'+relative,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;w.structuredClone=global.structuredClone;Object.defineProperty(w,"crypto",{value:{randomUUID}});
 w.fetch=async(url,options={})=>{assert.equal(url,'/api/portfolio');let status=0,body;const headers={host:'demo.invalid',origin:'https://demo.invalid','content-type':'application/json',cookie};
 await h({method:options.method||'GET',headers,body:options.body},{setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},set statusCode(v){status=v},end(v){body=JSON.parse(v)}});return {ok:status<400,status,json:async()=>body}};
 for(const script of w.document.querySelectorAll('script[src]')){const src=script.getAttribute('src');assert.ok(src.startsWith('/'));w.eval(fs.readFileSync(path.join('dist',src),'utf8'));}
 return dom;
}
function button(w,name){const b=[...w.document.querySelectorAll('button')].find(b=>b.textContent===name);assert.ok(b,name);return b;}
(async()=>{
 let dom=make('');await pause();assert.ok(dom.window.document.querySelector('a[href="/dashboard/"]'));dom.window.close();
 dom=make('dashboard');let w=dom.window;await pause();assert.ok(w.document.body.textContent.includes('Start a private demo session'));
 button(w,'Start or resume private demo').click();await pause();assert.ok(w.document.body.textContent.includes('DEMO ONLY'));assert.equal(docs.size,1);
 button(w,'Simulate buy').click();await pause();assert.equal([...docs.values()][0].cashPaise,9984975);
 w.close();dom=make('dashboard');w=dom.window;await pause();assert.ok(w.document.body.textContent.includes('Average cost'));
 offline=true;button(w,'Simulate sell').click();await pause();assert.ok(w.document.body.textContent.includes('Database unavailable'));assert.equal([...docs.values()][0].cashPaise,9984975);
 offline=false;button(w,'Retry unconfirmed action').click();await pause();assert.equal([...docs.values()][0].cashPaise,10000000);
 button(w,'Simulate sell').click();await pause();assert.ok(w.document.body.textContent.includes('Not enough simulated shares'));
 button(w,'Orders').click();await pause();assert.ok(w.document.body.textContent.includes('SELL 1 ALPHA'));
 button(w,'Funds').click();await pause();assert.ok(w.document.body.textContent.includes('No real deposits or withdrawals'));
 w.confirm=()=>true;button(w,'Reset simulated data').click();await pause();assert.equal([...docs.values()][0].orders.length,0);
 assert.equal(w.localStorage.length,0);w.close();console.log('PASS: built UI + actual API handler + in-memory repo: private start, buy, reload, DB outage and same-key retry, sell, rejection, history, funds, reset; no local portfolio fallback')
})().catch(e=>{console.error(e);process.exitCode=1;});
