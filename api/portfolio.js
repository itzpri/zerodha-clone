const {handler}=require('../server/handler.cjs');
const {getRepo}=require('../server/mongo.cjs');
module.exports=handler(getRepo);
