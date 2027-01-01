import React from "react";
import {createRoot} from "react-dom/client";
import "./index.css";
function Demo(){return <main style={{maxWidth:900,margin:'auto',padding:'56px 24px',fontFamily:'system-ui',color:'#253344'}}><p style={{fontWeight:700,color:'#3475bd'}}>PAPER PORTFOLIO · EDUCATIONAL PROJECT</p><h1>Practice investing without real money.</h1><p>An independently created interface demo inspired by trading dashboards. Not affiliated with Zerodha or any broker. No live prices, real orders, deposits, credentials or financial advice.</p><a href="/dashboard/" style={{display:'inline-block',padding:'12px 24px',background:'#3475bd',color:'white',borderRadius:5,textDecoration:'none'}}>Open simulated dashboard</a><p style={{marginTop:30}}>Your fictional portfolio is privately persisted in a database under an anonymous session. It is not a brokerage account.</p></main>}
createRoot(document.getElementById('root')).render(<Demo/>);
