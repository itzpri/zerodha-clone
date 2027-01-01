const quotes=Object.freeze({ALPHA:150.25,BETA:80.5,GAMMA:245.75,DELTA:110.2,EPSILON:325.1});
const initial=()=>({cash:100000,holdings:{},orders:[]});
function place(state,{symbol,quantity,side}){
 if(!Object.hasOwn(quotes,symbol)||!Number.isSafeInteger(quantity)||quantity<1||quantity>10000||!['BUY','SELL'].includes(side))throw Error('Invalid simulated order');
 const p=quotes[symbol], h=state.holdings[symbol]||{quantity:0,avg:0},cost=Math.round(p*quantity*100)/100;
 if(side==='BUY'&&cost>state.cash)throw Error('Not enough virtual balance');
 if(side==='SELL'&&quantity>h.quantity)throw Error('Not enough simulated shares');
 const next=structuredClone(state);
 if(side==='BUY'){next.cash=Math.round((state.cash-cost)*100)/100;next.holdings[symbol]={quantity:h.quantity+quantity,avg:(h.avg*h.quantity+cost)/(h.quantity+quantity)};}
 else {next.cash=Math.round((state.cash+cost)*100)/100;if(h.quantity===quantity)delete next.holdings[symbol];else next.holdings[symbol]={...h,quantity:h.quantity-quantity};}
 next.orders.push({symbol,quantity,price:p,side,at:new Date().toISOString()});return next;
}
export {quotes,initial,place};
