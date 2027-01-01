'use strict';
const {PaperError,newAccount,hashToken,publicState,mutate,SESSION_MS}=require('./paper.cjs');
const COOKIE='__Host-paper_session';
function readCookie(req){const value=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return typeof value==='string'&&/^[0-9a-f]{64}$/.test(value)?value:null}
const sameOrigin=req=>typeof req.headers.host==='string'&&req.headers.origin==='https://'+req.headers.host;
function response(res,status,body){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(body));}
async function body(req){
 if(req.headers['content-type']?.split(';')[0]!=='application/json')throw new PaperError(415,'JSON required');
 if(req.body!==undefined){const s=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(Buffer.byteLength(s)>4096)throw new PaperError(413,'Request too large');try{return JSON.parse(s)}catch{throw new PaperError(400,'Invalid JSON')}}
 let s='';for await(const chunk of req){s+=chunk;if(Buffer.byteLength(s)>4096)throw new PaperError(413,'Request too large')}
 try{return JSON.parse(s)}catch{throw new PaperError(400,'Invalid JSON')}
}
function handler(getRepo){return async(req,res)=>{
 res.setHeader('Cache-Control','no-store, private');
 res.setHeader('X-Content-Type-Options','nosniff');
 try{
  if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');throw new PaperError(405,'Method not allowed')}
  if(req.method==='POST'&&!sameOrigin(req))throw new PaperError(403,'Origin not allowed');
  const input=req.method==='POST'?await body(req):null;
  const token=readCookie(req),id=token?hashToken(token):null,now=Date.now();
  if(req.method==='GET'&&!id)throw new PaperError(401,'Start a private demo session');
  const repo=await getRepo();
  if(req.method==='GET'){const a=await repo.get(id,new Date(now));if(!a)throw new PaperError(401,'Start a private demo session');return response(res,200,{state:publicState(a)})}
  if(input?.action==='start'){
   const a=id?await repo.get(id,new Date(now)):null;
   if(a)return response(res,200,{state:publicState(a)});
   const session=newAccount(now);await repo.create(session.doc);
   res.setHeader('Set-Cookie',COOKIE+'='+session.token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+SESSION_MS/1000);
   return response(res,201,{state:publicState(session.doc)});
  }
  if(!id)throw new PaperError(401,'Start a private demo session');
  return response(res,200,{state:await mutate(repo,id,input,now)});
 }catch(e){if(e instanceof PaperError)return response(res,e.status,{error:e.message});return response(res,503,{error:'Database unavailable. No change was confirmed; retry the same action when connected.'})}
}}
module.exports={handler};
