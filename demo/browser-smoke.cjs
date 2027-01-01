const assert=require('node:assert/strict'), {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve('dist');
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let relative=u.pathname;
  if(relative==='/')relative='/index.html';
  if(relative==='/dashboard'||relative==='/dashboard/')relative='/dashboard/index.html';
  const file=path.resolve(root,'.'+relative);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;try{browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});}catch(e){server.close();throw e;}
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[],offsite=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith(origin))offsite.push(r.url())});
 await page.goto(origin);await page.getByRole('link',{name:'Open simulated dashboard'}).click();
 await page.getByRole('heading',{name:'Virtual trading dashboard'}).waitFor();
 await page.getByLabel('Quantity').fill('2');await page.getByRole('button',{name:'Simulate buy'}).click();
 await page.getByRole('status').filter({hasText:'Simulated BUY recorded'}).waitFor();
 let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('paper-portfolio-v1')));
 assert.equal(state.cash,99699.5);assert.equal(state.holdings.ALPHA.quantity,2);
 await page.reload();await page.getByText('Average cost').waitFor();
 await page.getByLabel('Quantity').fill('3');await page.getByRole('button',{name:'Simulate sell'}).click();
 await page.getByRole('status').filter({hasText:'Not enough simulated shares'}).waitFor();
 await page.getByLabel('Quantity').fill('2');await page.getByRole('button',{name:'Simulate sell'}).click();
 await page.getByRole('status').filter({hasText:'Simulated SELL recorded'}).waitFor();
 await page.getByRole('button',{name:'Orders',exact:true}).click();await page.getByText('SELL 2 ALPHA').waitFor();
 await page.getByRole('button',{name:'Funds',exact:true}).click();await page.getByText('remaining. No real').waitFor();
 state=await page.evaluate(()=>JSON.parse(localStorage.getItem('paper-portfolio-v1')));
 assert.equal(state.cash,100000);assert.equal(state.orders.length,2);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reset simulated data'}).click();
 await page.getByRole('status').filter({hasText:'Demo reset.'}).waitFor();
 state=await page.evaluate(()=>JSON.parse(localStorage.getItem('paper-portfolio-v1')));
 assert.equal(state.orders.length,0);assert.deepEqual(offsite,[]);assert.deepEqual(errors,[]);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 console.log('PASS: mobile landing -> dashboard, buy, reload persistence, oversell rejection, sell, orders, funds, reset; zero offsite requests/errors, no horizontal overflow');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
