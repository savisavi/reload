// shared: pass the title screen with a local account
module.exports=async(w,sleep)=>{const d=w.document,$=id=>d.getElementById(id);
  w.__tick(10);await sleep(300);w.__tick(5);$('tIn').click();await sleep(100);
  $('tL').value='playtest';$('tP').value='playtest1';$('tGo').click();
  for(let i=0;i<20;i++){await sleep(100);w.__tick(3)}w.__tick(30);await sleep(1300);w.__tick(5);
  w.__dbg.ev('hideOv()')};
