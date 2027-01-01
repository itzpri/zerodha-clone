const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
for(const dir of ['frontend','dashboard']){
 for(const args of [['ci','--ignore-scripts','--legacy-peer-deps'],['run','build']]){
  const r=spawnSync('npm',args,{cwd:dir,stdio:'inherit',env:{...process.env,CI:'false',GENERATE_SOURCEMAP:'false',PUBLIC_URL:dir==='dashboard'?'/dashboard':'/'}});
  if(r.status!==0)process.exit(r.status||1);
 }
}
fs.mkdirSync('dist',{recursive:true});
fs.copyFileSync('frontend/build/index.html','dist/index.html');
fs.cpSync('frontend/build/static','dist/static',{recursive:true});
fs.mkdirSync('dist/dashboard',{recursive:true});
fs.copyFileSync('dashboard/build/index.html','dist/dashboard/index.html');
fs.cpSync('dashboard/build/static','dist/dashboard/static',{recursive:true});
