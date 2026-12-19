// the goal pill starts at the first raid and moves on once it is done
module.exports=async(w,{sleep,fail})=>{const d=w.document,txt=el=>(el?el.textContent:'').replace(/\s+/g,' ').trim(),ev=s=>w.__dbg.ev(s);
  await require('./_login.cjs')(w,sleep);await sleep(50);
  if(ev('curGoal().id')!=='first')fail('first goal is not the first raid');
  if(!txt(d.getElementById('goal')))fail('goal pill is empty');
  const cr=ev('ST.credits');ev('ST.lootSum=10;goalsCheck()');
  if(ev('curGoal().id')!=='build')fail('goal did not advance');
  if(ev('ST.credits')!==cr+30)fail('goal reward not paid');
  ev('goalsCheck()');if(ev('ST.credits')!==cr+30)fail('goal reward paid twice');
};
