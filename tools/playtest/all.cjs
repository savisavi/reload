// Runs every playtest scenario against dist/ (build it with `npm run build:debug` first; `npm run playtest` does both).
const {execFileSync}=require('child_process'),path=require('path');
const here=__dirname,dist=path.join(here,'..','..','dist');let bad=0;
for(const s of ['goals','bosses','smoke']){process.stdout.write(`▶ ${s} … `);
  try{const out=execFileSync(process.execPath,[path.join(here,'run.cjs'),dist,path.join(here,s+'.cjs')],{encoding:'utf8',timeout:300000});console.log(out.trim().split('\n').pop())}
  catch(e){bad++;console.log('FAIL\n'+String(e.stdout||e.message).trim())}}
process.exit(bad?1:0);
