'use strict';
const {MongoClient}=require('mongodb');
let ready;
async function getRepo(){
 if(!process.env.MONGODB_URI||process.env.DB_NAME!=='zerodha_portfolio')throw new Error('Database unavailable');
 if(!ready)ready=(async()=>{
  const client=new MongoClient(process.env.MONGODB_URI,{maxPoolSize:5,minPoolSize:0,serverSelectionTimeoutMS:5000,connectTimeoutMS:5000,waitQueueTimeoutMS:5000,retryWrites:true});
  try{
   await client.connect();
   const db=client.db(process.env.DB_NAME),collection=db.collection('demo_accounts');
   await collection.createIndex({expiresAt:1},{expireAfterSeconds:0});
   return {
    async get(id,now){return collection.findOne({_id:id,expiresAt:{$gt:now}})},
    async create(doc){if(await collection.estimatedDocumentCount()>=1000)throw new Error('Demo capacity reached');await collection.insertOne(doc)},
    async cas(id,revision,next,now){const r=await collection.updateOne({_id:id,revision,expiresAt:{$gt:now}},{$set:next});return r.modifiedCount===1}
   };
  }catch(e){await client.close().catch(()=>{});throw e}
 })().catch(e=>{ready=undefined;throw e});
 return ready;
}
module.exports={getRepo};
