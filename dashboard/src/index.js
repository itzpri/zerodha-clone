import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {quotes,initial,place} from './portfolio.mjs';
import './index.css';
const key='paper-portfolio-v1';
function load(){try {const r=JSON.parse(localStorage.getItem(key));if(r&&Number.isFinite(r.cash)&&r.cash>=0&&r.holdings&&typeof r.holdings==='object'&&!Array.isArray(r.holdings)&&Object.entries(r.holdings).every(([s,h])=>Object.hasOwn(quotes,s)&&h&&Number.isSafeInteger(h.quantity)&&h.quantity>0&&Number.isFinite(h.avg)&&h.avg>0)&&Array.isArray(r.orders)&&r.orders.every(o=>o&&Object.hasOwn(quotes,o.symbol)&&['BUY','SELL'].includes(o.side)&&Number.isSafeInteger(o.quantity)&&o.quantity>0&&o.price===quotes[o.symbol]))return r;}catch{}return initial();}
const money=x=>Number(x).toLocaleString('en-IN',{style:'currency',currency:'INR'});
function App(){
 const [state,setState]=useState(load),[symbol,setSymbol]=useState('ALPHA'),[qty,setQty]=useState('1'),[view,setView]=useState('Holdings'),[notice,setNotice]=useState('');
 const update=next=>{try{localStorage.setItem(key,JSON.stringify(next));setState(next);return true;}catch{setNotice('Browser storage unavailable; no change saved.');return false;}};
 const action=side=>{try{const next=place(state,{symbol,quantity:Number(qty),side});if(update(next))setNotice('Simulated '+side+' recorded. No actual transaction.');}catch(e){setNotice(e.message);}};
 const value=Object.entries(state.holdings).reduce((n,[s,h])=>n+quotes[s]*h.quantity,0);
 return <main style={{maxWidth:1050,margin:'auto',padding:24,fontFamily:'system-ui',color:'#27354b'}}>
 <header style={{borderBottom:'1px solid #ddd',paddingBottom:14}}><a href="/">Paper Portfolio</a><h2>Virtual trading dashboard</h2><p><strong>DEMO ONLY:</strong> fictional symbols and fixed example prices. No real trading, account credentials, deposits or withdrawals. Not affiliated with any broker.</p></header>
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12,margin:'20px 0'}}>{[['Virtual cash',money(state.cash)],['Holding value',money(value)],['Virtual equity',money(state.cash+value)]].map(([k,v])=><article key={k} style={{border:'1px solid #ddd',padding:14}}><p>{k}</p><h3>{v}</h3></article>)}</section>
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:22}}>
 <article><h3>Example watchlist</h3><table style={{width:'100%'}}><tbody>{Object.entries(quotes).map(([s,p])=><tr key={s}><td><button onClick={()=>setSymbol(s)}>{s}</button></td><td>{money(p)}</td></tr>)}</tbody></table></article>
 <article><h3>Simulate order</h3><label>Symbol <select value={symbol} onChange={e=>setSymbol(e.target.value)}>{Object.keys(quotes).map(s=><option key={s}>{s}</option>)}</select></label><br/><label>Quantity <input type="number" min="1" max="10000" step="1" value={qty} onChange={e=>setQty(e.target.value)}/></label><p>Example price: {money(quotes[symbol])}</p><button onClick={()=>action('BUY')}>Simulate buy</button> <button onClick={()=>action('SELL')}>Simulate sell</button><p role="status">{notice}</p></article></section>
 <nav style={{margin:'20px 0'}}>{['Holdings','Orders','Funds'].map(v=><button key={v} onClick={()=>setView(v)} disabled={v===view}>{v}</button>)}</nav>
 {view==='Holdings'&&<section><h3>Virtual holdings</h3>{Object.keys(state.holdings).length===0?<p>No holdings yet. Simulate a buy to begin.</p>:<table style={{width:'100%'}}><thead><tr><th>Symbol</th><th>Quantity</th><th>Average cost</th><th>Value</th></tr></thead><tbody>{Object.entries(state.holdings).map(([s,h])=><tr key={s}><td>{s}</td><td>{h.quantity}</td><td>{money(h.avg)}</td><td>{money(quotes[s]*h.quantity)}</td></tr>)}</tbody></table>}</section>}
 {view==='Orders'&&<section><h3>Simulated order history</h3><ul>{state.orders.map((o,i)=><li key={i}>{o.side} {o.quantity} {o.symbol} at {money(o.price)}</li>)}</ul></section>}
 {view==='Funds'&&<section><h3>Virtual funds</h3><p>{money(state.cash)} remaining. No real deposits or withdrawals.</p></section>}
 <footer style={{marginTop:30}}><button onClick={()=>{if(window.confirm('Reset only this browser’s fictional portfolio?')){if(update(initial()))setNotice('Demo reset.');}}}>Reset simulated data</button> <small>Stored locally in this browser. No external service.</small></footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
