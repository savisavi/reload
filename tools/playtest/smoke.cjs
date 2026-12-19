// one full raid: base -> raid -> evac -> results; the player heals below 35% HP
module.exports=async(w,{sleep,fail})=>{const d=w.document,txt=el=>(el?el.textContent:'').replace(/\s+/g,' ').trim(),ev=s=>w.__dbg.ev(s);
  await require('./_login.cjs')(w,sleep);
  if(ev('MODE')!=='base')fail('not in base after login');
  ev('startRaid()');w.__tick(3);if(ev('MODE')!=='raid')return fail('raid did not start');
  for(let s=0;s<600&&ev('MODE')==='raid';s++){for(let k=0;k<10;k++){w.__tick(10);await sleep(0)}
    if(ev("!G.dead&&H.hp<H.st.mhp*.35&&H.inv.meds.length>0&&!G.buf"))ev("G.buf={use:'med'}")}
  for(let k=0;k<30;k++){w.__tick(5);await sleep(0)}
  const ov=txt(d.getElementById('ov'));console.log('result:',ov.slice(0,120));
  if(ev('MODE')!=='base')fail('raid never ended');
  if(!/RAID|MERC|РЕЙД|НАЁМНИК/i.test(ov))fail('no raid result screen');
};
