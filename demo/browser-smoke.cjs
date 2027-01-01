const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const url=process.env.PAPER_TEST_URL;
 if(!url||!url.startsWith('https://'))throw Error('Set PAPER_TEST_URL to an approved HTTPS deployment; creates only a fictional test session');
 const origin=new URL(url).origin,browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[],offsite=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(origin))offsite.push(r.url())});
 await page.goto(origin);await page.getByRole('link',{name:'Open simulated dashboard'}).click();
 await page.getByRole('button',{name:'Start or resume private demo'}).click();
 await page.getByRole('heading',{name:'Virtual trading dashboard'}).waitFor();
 await page.getByLabel('Quantity').fill('2');await page.getByRole('button',{name:'Simulate buy'}).click();
 await page.getByRole('status').filter({hasText:'Simulated BUY recorded'}).waitFor();
 const state=()=>page.evaluate(async()=>{const r=await fetch('/api/portfolio');if(!r.ok)throw Error('API failed');return (await r.json()).state});
 assert.equal((await state()).cash,99699.5);assert.equal((await state()).holdings.ALPHA.quantity,2);
 await page.reload();await page.getByText('Average cost').waitFor();
 await page.getByLabel('Quantity').fill('3');await page.getByRole('button',{name:'Simulate sell'}).click();
 await page.getByRole('status').filter({hasText:'Not enough simulated shares'}).waitFor();
 await page.getByLabel('Quantity').fill('2');await page.getByRole('button',{name:'Simulate sell'}).click();
 await page.getByRole('status').filter({hasText:'Simulated SELL recorded'}).waitFor();
 await page.getByRole('button',{name:'Orders',exact:true}).click();await page.getByText('SELL 2 ALPHA').waitFor();
 await page.getByRole('button',{name:'Funds',exact:true}).click();await page.getByText('remaining. No real').waitFor();
 assert.equal((await state()).cash,100000);assert.equal((await state()).orders.length,2);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reset simulated data'}).click();
 await page.getByRole('status').filter({hasText:'Demo reset.'}).waitFor();assert.equal((await state()).orders.length,0);
 assert.deepEqual(offsite,[]);assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 console.log('PASS: real HTTPS browser & database session (if deployment is configured), no offsite requests or client error, mobile layout.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
