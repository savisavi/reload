// floor-1 boss seals the exit, its death opens it; the final boss leads to the victory screen
module.exports=async(w,{sleep,fail})=>{const d=w.document,txt=el=>(el?el.textContent:'').replace(/\s+/g,' ').trim(),ev=s=>w.__dbg.ev(s);
  await require('./_login.cjs')(w,sleep);
  ev('RAID_FROM=1;startRaid()');w.__tick(3);
  if(!ev('!!curBoss()'))return fail('no boss on floor 1');
  if(!ev('G.sealed'))fail('exit not sealed');
  // step onto the exit while sealed: must not descend
  ev(`(()=>{const P=G.p,ex=G.M.exit;for(const[dx,dy]of DIRS){const x=ex.x+dx,y=ex.y+dy;if(TT(x,y)===1&&!enemyAt(x,y)){P.x=P.rx=x;P.y=P.ry=y;G.manual=true;return act({dx:ex.x-x,dy:ex.y-y})}}})()`);
  w.__tick(60);if(ev('G.floor')!==1||ev('G.descend>0'))fail('descended through a sealed exit');
  ev('(()=>{const b=curBoss();hurt(b,9999,G.p,false)})()');
  if(ev('G.sealed'))fail('exit still sealed after the boss died');
  if(!ev('!!ST.bosses[1]'))fail('boss kill not saved');
  // the final boss
  ev('G.manual=false;G.dead=false;endRaid(true)');for(let k=0;k<10;k++){w.__tick(3);await sleep(0)}ev('hideOv()');
  ev('ST.bosses={1:1,2:1,3:1,4:1,5:1};H.stats.deep=10;RAID_FROM=10;startRaid()');w.__tick(3);
  if(ev('G.floor')!==10||!ev('!!curBoss()&&curBoss().boss==="mother"'))return fail('no final boss on floor 10');
  ev('(()=>{const b=curBoss();hurt(b,99999,G.p,false)})()');
  if(!ev('!!ST.won'))fail('win not recorded');
  ev('G.dead=false;endRaid(true)');for(let k=0;k<5;k++){w.__tick(3);await sleep(0)}
  ev('hideOv()');await sleep(400);
  const ov=txt(d.getElementById('ov'));console.log('after final:',ov.slice(0,80));
  if(!/VICTORY|ПОБЕДА/.test(ov))fail('no victory screen');
};
