const test=require('node:test'), assert=require('node:assert/strict');
const {initial,place}=require('../dashboard/src/portfolio.mjs');
test('fictional buy/sell balances and quantities',()=>{let s=initial();s=place(s,{symbol:'ALPHA',quantity:2,side:'BUY'});assert.equal(s.cash,99699.50);assert.equal(s.holdings.ALPHA.quantity,2);s=place(s,{symbol:'ALPHA',quantity:2,side:'SELL'});assert.equal(s.cash,100000);assert.deepEqual(s.holdings,{});assert.equal(s.orders.length,2)});
test('reject invalid actions',()=>{for(const x of [{symbol:'REAL',quantity:1,side:'BUY'},{symbol:'ALPHA',quantity:-1,side:'BUY'},{symbol:'ALPHA',quantity:2000,side:'BUY'},{symbol:'ALPHA',quantity:1,side:'SELL'},{symbol:'ALPHA',quantity:1,side:'PAY'}])assert.throws(()=>place(initial(),x))});
