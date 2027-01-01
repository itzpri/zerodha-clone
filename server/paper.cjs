'use strict';
const {randomBytes, createHash, randomUUID}=require('node:crypto');
const QUOTES=Object.freeze({ALPHA:15025,BETA:8050,GAMMA:24575,DELTA:11020,EPSILON:32510});
const MAX_OPERATIONS=500,MAX_ORDERS=200,SESSION_MS=30*86400000;
class PaperError extends Error{constructor(status,message){super(message);this.status=status}}
const err=(status,message)=>{throw new PaperError(status,message)};
const fresh=()=>({cashPaise:10000000,holdings:{},orders:[]});
const hashToken=token=>createHash('sha256').update(token).digest('hex');
function newAccount(now=Date.now()){const token=randomBytes(32).toString('hex');return {token,doc:{_id:hashToken(token),sessionTag:randomUUID(),revision:0,...fresh(),operations:[],expiresAt:new Date(now+SESSION_MS)}}}
function validKey(key){return typeof key==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)}
function operation(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||!validKey(input.key))err(400,'Invalid operation key');
 if(input.action==='reset')return {key:input.key,signature:'reset',action:'reset'};
 if(input.action!=='order'||!Object.hasOwn(QUOTES,input.symbol)||!['BUY','SELL'].includes(input.side)||!Number.isSafeInteger(input.quantity)||input.quantity<1||input.quantity>10000)err(400,'Invalid simulated order');
 return {key:input.key,signature:JSON.stringify([input.action,input.symbol,input.side,input.quantity]),action:'order',symbol:input.symbol,side:input.side,quantity:input.quantity};
}
function apply(account,op,now=Date.now()){
 const prior=account.operations.find(x=>x.key===op.key);
 if(prior){if(prior.signature!==op.signature)err(409,'Operation key was reused for a different request');return {duplicate:true};}
 if(account.operations.length>=MAX_OPERATIONS)err(409,'Demo operation limit reached; start a new private session after expiry');
 let next={cashPaise:account.cashPaise,holdings:structuredClone(account.holdings),orders:structuredClone(account.orders)};
 if(op.action==='reset')next=fresh();
 else {
  if(next.orders.length>=MAX_ORDERS)err(409,'Order history limit reached; reset your demo portfolio to continue');
  const {symbol,side,quantity}=op, pricePaise=QUOTES[symbol],cost=pricePaise*quantity;
  const h=next.holdings[symbol]||{quantity:0,costPaise:0};
  if(side==='BUY'){
   if(cost>next.cashPaise)err(400,'Not enough virtual balance');
   next.cashPaise-=cost;next.holdings[symbol]={quantity:h.quantity+quantity,costPaise:h.costPaise+cost};
  }else{
   if(quantity>h.quantity)err(400,'Not enough simulated shares');
   next.cashPaise+=cost;
   if(quantity===h.quantity)delete next.holdings[symbol];
   else next.holdings[symbol]={quantity:h.quantity-quantity,costPaise:h.costPaise-Math.round(h.costPaise*quantity/h.quantity)};
  }
  next.orders.push({key:op.key,symbol,side,quantity,pricePaise,at:new Date(now).toISOString()});
 }
 return {duplicate:false,next:{...next,operations:[...account.operations,{key:op.key,signature:op.signature}],revision:account.revision+1}};
}
function publicState(a){return {cash:a.cashPaise/100,holdings:Object.fromEntries(Object.entries(a.holdings).map(([s,h])=>[s,{quantity:h.quantity,avg:h.costPaise/h.quantity/100}])),orders:a.orders.map(({symbol,side,quantity,pricePaise,at})=>({symbol,side,quantity,price:pricePaise/100,at})),revision:a.revision,sessionTag:a.sessionTag,quotes:Object.fromEntries(Object.entries(QUOTES).map(([s,p])=>[s,p/100]))};}
async function mutate(repo,id,input,now=Date.now()){
 const op=operation(input);
 for(let i=0;i<8;i++){
  const current=await repo.get(id,new Date(now));
  if(!current)err(401,'Private demo session expired');
  if(input.sessionTag!==current.sessionTag)err(409,'Action belongs to a different or expired demo session');
  const result=apply(current,op,now);
  if(result.duplicate)return publicState(current);
  if(await repo.cas(id,current.revision,result.next,new Date(now)))return publicState({...current,...result.next});
 }
 err(503,'Portfolio changed concurrently; retry the same action');
}
module.exports={QUOTES,MAX_OPERATIONS,MAX_ORDERS,SESSION_MS,PaperError,fresh,newAccount,hashToken,operation,apply,publicState,mutate};
