const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {JSDOM}=require('../dashboard/node_modules/jsdom');
const pause=()=>new Promise(r=>setTimeout(r,70));
function make(relative,restore){
 const html=fs.readFileSync(path.join('dist',relative,'index.html'),'utf8');
 const dom=new JSDOM(html,{url:'https://demo.invalid/'+relative,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;if(restore)w.localStorage.setItem('paper-portfolio-v1',restore);
 w.structuredClone=global.structuredClone;
 for(const script of w.document.querySelectorAll('script[src]')){const src=script.getAttribute('src');assert.ok(src.startsWith('/'));w.eval(fs.readFileSync(path.join('dist',src),'utf8'));}
 return dom;
}
function button(w,name){const b=[...w.document.querySelectorAll('button')].find(b=>b.textContent===name);assert.ok(b,name);return b;}
const state=w=>JSON.parse(w.localStorage.getItem('paper-portfolio-v1'));
function quantity(w,value){const input=w.document.querySelector('input[type=number]');Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(input,String(value));input.dispatchEvent(new w.Event('input',{bubbles:true}));input.dispatchEvent(new w.Event('change',{bubbles:true}));}
(async()=>{
 let dom=make('');await pause();assert.ok(dom.window.document.querySelector('a[href="/dashboard/"]'));dom.window.close();
 dom=make('dashboard');let w=dom.window;await pause();assert.ok(w.document.body.textContent.includes('DEMO ONLY'));
 button(w,'Simulate buy').click();await pause();assert.equal(state(w).cash,99849.75);assert.equal(state(w).holdings.ALPHA.quantity,1);
 const stored=w.localStorage.getItem('paper-portfolio-v1');w.close();dom=make('dashboard',stored);w=dom.window;await pause();assert.ok(w.document.body.textContent.includes('Average cost'));
 button(w,'Simulate sell').click();await pause();assert.equal(state(w).cash,100000);assert.deepEqual(Object.keys(state(w).holdings),[]);
 button(w,'Simulate sell').click();await pause();assert.ok(w.document.body.textContent.includes('Not enough simulated shares'));
 button(w,'Orders').click();await pause();assert.ok(w.document.body.textContent.includes('SELL 1 ALPHA'));
 button(w,'Funds').click();await pause();assert.ok(w.document.body.textContent.includes('No real deposits or withdrawals'));
 w.confirm=()=>true;button(w,'Reset simulated data').click();await pause();assert.equal(state(w).orders.length,0);
 w.close();console.log('PASS: generated React bundles mount and execute landing, buy, persisted reload, sell, oversell rejection, orders, funds and reset (JSDOM; not physical-browser layout).')
})().catch(e=>{console.error(e);process.exitCode=1;});
