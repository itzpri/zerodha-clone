const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {newAccount,hashToken,mutate,SESSION_MS}=require('../server/paper.cjs');
const {handler}=require('../server/handler.cjs');
function fakeRepo(){
 const docs=new Map();return {
  docs,async create(a){docs.set(a._id,structuredClone(a))},
  async get(id,now){const a=docs.get(id);return a&&a.expiresAt>now?structuredClone(a):null},
  async cas(id,rev,next,now){const a=docs.get(id);if(!a||a.revision!==rev||a.expiresAt<=now)return false;docs.set(id,{...a,...structuredClone(next)});return true}
 };
}
async function request(h,{method='GET',cookie,origin='https://example.test',input}={}){
 const headers={host:'example.test',origin,'content-type':'application/json'};if(cookie)headers.cookie=cookie;
 const result={headers:{}};await h({method,headers,body:input},{setHeader(k,v){result.headers[k.toLowerCase()]=v},set statusCode(v){result.status=v},end(v){result.body=JSON.parse(v)}});
 return result;
}
const order=(quantity,side='BUY',key=randomUUID())=>({action:'order',symbol:'ALPHA',side,quantity,key});
test('database-backed session contract, isolation, safe cookie, no token or ID in JSON',async()=>{
 const r=fakeRepo(),h=handler(async()=>r);
 assert.equal((await request(h)).status,401);
 const a=await request(h,{method:'POST',input:{action:'start'}}),b=await request(h,{method:'POST',input:{action:'start'}});
 assert.equal(a.status,201);const c=a.headers['set-cookie'];assert.match(c,/__Host-paper_session=[0-9a-f]{64}; Path=\/; Secure; HttpOnly; SameSite=Strict/);
 assert.equal(a.body.state.cash,100000);assert.ok(!JSON.stringify(a.body).includes(c.split('=')[1].split(';')[0]));
 const changed=await request(h,{method:'POST',cookie:c,input:{...order(2),sessionTag:a.body.state.sessionTag}});assert.equal(changed.body.state.cash,99699.5);
 const isolated=await request(h,{cookie:b.headers['set-cookie']});assert.equal(isolated.body.state.cash,100000);
 const freshHandler=handler(async()=>r);assert.equal((await request(freshHandler,{cookie:c})).body.state.holdings.ALPHA.quantity,2);
 assert.equal((await request(h,{method:'POST',cookie:c,origin:'https://evil.test',input:{...order(1),sessionTag:a.body.state.sessionTag}})).status,403);
 assert.equal((await request(h,{method:'POST',cookie:c,input:{...order(1),symbol:'REAL',sessionTag:a.body.state.sessionTag}})).status,400);
 assert.equal((await request(h,{method:'POST',cookie:c,input:{...order(3,'SELL'),sessionTag:a.body.state.sessionTag}})).status,400);
});
test('idempotency, reset, exact virtual paise and duplicate conflict',async()=>{
 const r=fakeRepo(),a=newAccount();await r.create(a.doc);const i=a.doc._id,k=randomUUID();const op=(...args)=>({...order(...args),sessionTag:a.doc.sessionTag});
 assert.equal((await mutate(r,i,op(2,'BUY',k))).cash,99699.5);
 assert.equal((await mutate(r,i,op(2,'BUY',k))).orders.length,1);
 await assert.rejects(()=>mutate(r,i,op(3,'BUY',k)),e=>e.status===409);
 const reset={action:'reset',key:randomUUID(),sessionTag:a.doc.sessionTag};assert.equal((await mutate(r,i,reset)).cash,100000);
 assert.equal((await mutate(r,i,op(2,'BUY',k))).orders.length,0);
 assert.equal((await mutate(r,i,reset)).orders.length,0);
});
test('concurrent overspend and oversell protected by revision CAS',async()=>{
 const r=fakeRepo(),a=newAccount();await r.create(a.doc);const i=a.doc._id;const op=(...args)=>({...order(...args),sessionTag:a.doc.sessionTag});
 const buy=await Promise.allSettled([mutate(r,i,op(500)),mutate(r,i,op(500))]);
 assert.equal(buy.filter(x=>x.status==='fulfilled').length,1);assert.equal((await r.get(i,new Date())).cashPaise,2487500);
 const sell=await Promise.allSettled([mutate(r,i,op(400,'SELL')),mutate(r,i,op(400,'SELL'))]);
 assert.equal(sell.filter(x=>x.status==='fulfilled').length,1);assert.equal((await r.get(i,new Date())).holdings.ALPHA.quantity,100);
});
test('expired sessions and unavailable database fail closed',async()=>{
 const r=fakeRepo(),a=newAccount(Date.now()-SESSION_MS-1000);await r.create(a.doc);
 await assert.rejects(()=>mutate(r,a.doc._id,order(1)),e=>e.status===401);
 const d=handler(async()=>{throw Error('secret database URI never returned')});const v=await request(d,{method:'POST',input:{action:'start'}});
 assert.equal(v.status,503);assert.ok(!JSON.stringify(v).includes('secret database URI'));assert.equal(v.headers['set-cookie'],undefined);
});
test('duplicate simultaneous operations only mutate once',async()=>{
 const r=fakeRepo(),a=newAccount();await r.create(a.doc);const input={...order(2),sessionTag:a.doc.sessionTag};
 const results=await Promise.all([mutate(r,a.doc._id,input),mutate(r,a.doc._id,input)]);
 assert.equal(results[0].cash,99699.5);assert.equal(results[1].cash,99699.5);assert.equal((await r.get(a.doc._id,new Date())).orders.length,1);
});

test('stale operation cannot be replayed into a new private session',async()=>{const r=fakeRepo(),a=newAccount(),b=newAccount();await r.create(a.doc);await r.create(b.doc);await assert.rejects(()=>mutate(r,b.doc._id,{...order(2),sessionTag:a.doc.sessionTag}),e=>e.status===409);});
