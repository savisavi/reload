// ================= BOSSES & THE ENDING =================
// Every zone has a guardian that seals the way down until it falls (once per account).
// The last one waits on floor 10, at the end of the mapped route: beating it wins the game.
// After the win the depths stay open (endless mode for the leaderboard).
const BOSS_DEF={
  1:{key:'ratking',name:'Крысиный король',type:'rat',hp:70,dmg:[3,6],def:1,scale:1.7,aura:'#7dff4f',summon:['rat',7],
     intro:'Крысиный король сторожит спуск',fx:'Из тьмы выбегают крысы'},
  2:{key:'scar',name:'Главарь Шрам',human:true,hp:95,dmg:[4,7],def:2,scale:1.4,aura:'#ff7a3a',escort:2,rage:true,
     intro:'Банда Шрама перекрыла проход вниз'},
  3:{key:'cerberus',name:'Цербер К-9',type:'dog',hp:130,dmg:[5,9],def:3,scale:1.8,aura:'#ff3355',rage:true,haste:.55,
     intro:'Боевой пёс корпорации охраняет люк'},
  4:{key:'argus',name:'Аргус, страж серверной',type:'sentry',hp:200,dmg:[5,9],def:4,scale:1.8,aura:'#22e6ff',summon:['drone',8],range:7,
     intro:'Аргус контролирует шлюз серверной',fx:'Аргус выпускает дронов'},
  5:{key:'sysadmin',name:'Сисадмин Ноль',human:true,hp:200,dmg:[6,10],def:5,scale:1.5,aura:'#b56bff',escort:1,summon:['sentry',10],rage:true,
     intro:'Сисадмин Ноль держит последний шлюз ядра',fx:'Сисадмин вызывает охрану'},
  10:{key:'mother',name:'Мать-Фабрика',type:'mannequin',hp:520,dmg:[8,14],def:7,scale:2.3,aura:'#ff2fa8',summon:['toybot',7],rage:true,final:true,
     intro:'Мать-Фабрика: она перезагружает тела. Это конец пути',fx:'Мать-Фабрика собирает новых солдат'}};
const BOSS_FLOORS=Object.keys(BOSS_DEF).map(Number);
const bossDone=f=>!!(ST&&ST.bosses&&ST.bosses[f]);
const curBoss=()=>G&&G.en?G.en.find(e=>e.boss&&!e.dead):null;
function nextBossFloor(){return BOSS_FLOORS.find(f=>!bossDone(f))||0}

// ---- spawning: the boss stands in the exit room; the exit stays sealed while it lives ----
function exitRoom(M){const ex=M.exit;return M.rooms.find(r=>ex.x>=r.x&&ex.x<r.x+r.w&&ex.y>=r.y&&ex.y<r.y+r.h)||null}
function spawnBoss(){
  const D=BOSS_DEF[G.floor];if(!D||bossDone(G.floor)||(typeof DEMO!=='undefined'&&DEMO))return;
  const M=G.M,r=exitRoom(M)||M.rooms[M.rooms.length-1];if(!r)return;
  const ex=M.exit,P=G.p;
  // keep the start of the floor calm: clear foes from the exit room, they become the boss's guard
  G.en=G.en.filter(e=>!(e.x>=r.x&&e.x<r.x+r.w&&e.y>=r.y&&e.y<r.y+r.h));
  let p=null;for(let k=0;k<40&&!p;k++){const q=roomTile(r);if(q&&!(q.x===ex.x&&q.y===ex.y)&&Math.abs(q.x-P.x)+Math.abs(q.y-P.y)>6)p=q}
  if(!p)p=freeTile((x,y)=>Math.abs(x-ex.x)+Math.abs(y-ex.y)<=4&&!(x===ex.x&&y===ex.y)&&Math.abs(x-P.x)+Math.abs(y-P.y)>6);if(!p)return;
  const e=makeEnemy(p.x,p.y,!!D.human);
  const lvl=Math.max(0,(P.lvl||1)-1);
  e.boss=D.key;e.bossFloor=G.floor;e.name=D.name;e.mhp=e.hp=Math.round(D.hp*(1+.025*lvl));e.def=(e.def||0)+D.def;e.dodge=0;e.stunRes=true;
  if(e.weapon){e.weapon={...e.weapon,dmg:D.dmg.slice()};if(D.range&&e.weapon.cat==='ranged')e.weapon.range=D.range;if(e.weapon.dur!=null)e.weapon.dur=e.weapon.mdur||99}
  if(D.haste)e.tempo=D.haste;e.bt=0;e.raged=false;
  G.en.push(e);
  for(let k=0;k<(D.escort||0);k++){const q=roomTile(r);if(q&&!enemyAt(q.x,q.y))G.en.push(makeEnemy(q.x,q.y,!!D.human))}
  G.sealed=true;G.bossName=D.name;
  setTimeout(()=>{if(G&&G.sealed){log(D.intro,'#ff2fa8');log('Спуск закрыт, пока босс жив','#ffb04a')}},900);
}
{const _nf=newFloor;newFloor=function(){G.sealed=false;G.bossName='';const r=_nf.apply(this,arguments);try{spawnBoss()}catch(err){console.warn(err)}bossBar();return r}}

// ---- the sealed exit: the merc can't descend; with the goal "deeper" he goes for the boss ----
{const _act=act;act=function(a){
  if(MODE==='raid'&&G&&G.sealed&&a&&(a.dx||a.dy)&&!a.use){const P=G.p,nx=P.x+a.dx,ny=P.y+a.dy;
    if(nx===G.M.exit.x&&ny===G.M.exit.y&&!enemyAt(nx,ny)){const n=performance.now();if(n-(G._sealT||0)>4000){G._sealT=n;log(`Спуск запечатан: сначала победите босса (${G.bossName})`,'#ffb04a')}
      return _act({wait:1})}}
  return _act(a)}}
{const _gp=goalPlan;goalPlan=function(){
  if(G&&G.sealed&&G.mode.goal==='deeper'){const b=curBoss(),P=G.p;
    if(b){const p=bfs(P.x,P.y,(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)===1,false)||bfs(P.x,P.y,(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)===1,false,true);
      if(p&&p.length)return{a:{dx:p[0][0]-P.x,dy:p[0][1]-P.y},path:p}}}
  return _gp()}}
// the stuck-rescue must not teleport the merc onto a sealed exit
{const _rs=rescueStep;rescueStep=function(){if(G&&G.sealed&&G.mode.goal==='deeper'&&curBoss())return;return _rs.apply(this,arguments)}}

// ---- boss behaviour: summons, rage at half health ----
{const _es=enemyStep;enemyStep=function(e){
  if(e.boss&&!e.dead&&!G.dead){const D=BOSS_DEF[e.bossFloor]||{};
    if(e.stunRes&&e.stun>1)e.stun=1;
    if(e.awake){e.bt=(e.bt||0)+1;
      if(D.summon&&e.bt%D.summon[1]===0&&G.en.filter(o=>!o.dead&&!o.boss&&o.minion).length<4){
        for(const[dx,dy]of DIRS){const x=e.x+dx,y=e.y+dy;if(TT(x,y)===1&&!enemyAt(x,y)&&!(x===G.p.x&&y===G.p.y)){
          const t=D.summon[0],C=CREATURE[t],f=G.eff||G.floor,hp=C.hp+C.hpF*(f-1);
          const m={id:G.uid++,human:false,type:t,name:C.name,x,y,rx:e.x,ry:e.y,hp,mhp:hp,def:C.def||0,dodge:C.dodge||0,weapon:{...C.w},slow:!!C.slow,hover:!!C.hover,tick:0,
            awake:true,flash:1,bump:null,dead:false,fade:0,face:-1,ph:Math.random()*6,stun:0,minion:true};
          G.en.push(m);if(D.fx&&(!G._sumT||G.turn-G._sumT>30)){G._sumT=G.turn;log(D.fx,'#ff7ad8')}break}}}
      if(D.rage&&!e.raged&&e.hp<=e.mhp/2){e.raged=true;e.weapon={...e.weapon,dmg:e.weapon.dmg.map(v=>Math.round(v*1.3))};e.tempo=(e.tempo||enemyTempo(e))*.8;
        float(e,'ЯРОСТЬ','#ff2fa8',-10);log(`${e.name} в ярости!`,'#ff2fa8')}}}
  return _es(e)}}

// ---- the kill: unseal, reward, remember; the final boss wins the game ----
{const _k=kill;kill=function(e){const r=_k.apply(this,arguments);
  if(e&&e.boss&&MODE==='raid'&&G&&!(typeof DEMO!=='undefined'&&DEMO)){const f=e.bossFloor,D=BOSS_DEF[f]||{};
    ST.bosses=ST.bosses||{};ST.bosses[f]=Date.now();G.sealed=false;G.bossName='';
    for(const o of G.en)if(o.minion&&!o.dead){o.dead=true;o.fade=1}
    const z=typeof zoneOf==='function'?zoneOf(f):{rar:2},rar=Math.min(4,(z.rar||2)+(D.final?1:0));
    const cats=['ranged','armor','implant','melee'];for(let k=0;k<(D.final?3:2);k++)dropItem(makeItem(rseed(),cats[(k+f)%cats.length],G.floor,{rar}),e.x,e.y);
    const cr=40+f*35+(D.final?400:0);G.pack.cr=(G.pack.cr||0)+cr;float(e,`+${cr}₵`,'#f9d030',-22);
    G.p.xp+=4+f;G.xpGain=(G.xpGain||0)+4+f;
    banner(`БОСС ПОВЕРЖЕН<small>${D.name}</small>`);log(`${D.name} повержен — спуск открыт`,'#7dff4f');
    if(typeof AUD!=='undefined'&&AUD.play)try{AUD.play('door')}catch(_){}
    if(D.final){ST.won=ST.won||Date.now();ST.winPending=1;log('ПОБЕДА! Эвакуируйтесь, чтобы увидеть итоги','#ff2fa8')}
    try{saveGame()}catch(_){}
  }
  return r}}

// ---- boss sprite: bigger, with a pulsing aura ----
{const _da=drawActor;drawActor=function(e,time){
  if(!e||!e.boss||e.isHero)return _da(e,time);const D=BOSS_DEF[e.bossFloor]||{},s=D.scale||1.6;
  const x=e.rx*TS+8,y=e.ry*TS+15;
  // the sealed exit: red bars over the hatch while the boss lives
  if(!e.dead&&G&&G.sealed&&G.M&&G.seen[idx(G.M.exit.x,G.M.exit.y)]){const ex=G.M.exit.x*TS,ey=G.M.exit.y*TS,p=.6+.25*Math.sin(time*5);
    ctx.save();ctx.globalAlpha=p;ctx.fillStyle='#ff2b4a';for(let i=0;i<4;i++)ctx.fillRect(ex+2+i*4,ey+1,1.5,14);ctx.fillRect(ex+1,ey+3,14,1.5);ctx.fillRect(ex+1,ey+11,14,1.5);ctx.restore()}
  if(!e.dead){ctx.save();const a=.25+.15*Math.sin(time*4);ctx.globalAlpha=a;ctx.fillStyle=D.aura||'#ff2fa8';
    ctx.beginPath();ctx.ellipse(x,y,7*s,2.6*s,0,0,Math.PI*2);ctx.fill();ctx.restore()}
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-x,-y);_da(e,time);ctx.restore()}}

// ---- boss health bar (HTML, top of the screen) ----
{const st=document.createElement('style');st.textContent=`
#bossbar{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 92px);transform:translateX(-50%);width:min(420px,80vw);pointer-events:none;z-index:6;display:none;text-align:center}
#bossbar b{display:block;font-size:8px;color:#ff2fa8;text-shadow:1px 1px 0 #000,0 0 8px rgba(255,47,168,.6);margin-bottom:4px;font-weight:normal}
#bossbar .bb{height:10px;background:#1a0f22;border:2px solid #000;box-shadow:inset 0 0 0 1px #4a2a55;border-radius:3px;overflow:hidden}
#bossbar .bb i{display:block;height:100%;background:linear-gradient(90deg,#a3125a,#ff2fa8);transition:width .2s}
#bossbar.rage .bb i{background:linear-gradient(90deg,#c21b1b,#ff6a3a)}
body.titleOn #bossbar{display:none!important}`;document.head.append(st);
  const bb=document.createElement('div');bb.id='bossbar';bb.innerHTML='<b></b><div class="bb"><i></i></div>';document.body.append(bb)}
function bossBar(){const el=document.getElementById('bossbar');if(!el)return;const b=MODE==='raid'&&G&&!G.dead?curBoss():null;
  const show=!!(b&&(b.awake||G.vis[idx(b.x,b.y)]));el.style.display=show?'block':'none';if(!show)return;
  {const hud=document.getElementById('hud'),r=hud&&hud.getBoundingClientRect();if(r&&r.bottom>0)el.style.top=Math.round(r.bottom+10)+'px'}
  const k=`${b.name}|${b.hp}|${b.raged}`;if(el._k===k)return;el._k=k;
  el.querySelector('b').textContent=b.name;el.querySelector('i').style.width=Math.max(0,b.hp/b.mhp*100)+'%';el.classList.toggle('rage',!!b.raged)}
{const _ut=updateHUD;updateHUD=function(){const r=_ut.apply(this,arguments);try{bossBar()}catch(_){}return r}}

// ---- the ending ----
function victoryScreen(){const P=H,fallen=(ST.fallen||[]).length;
  const stat=(n,l)=>`<div class="rstat"><b>${n}</b><small>${l}</small></div>`;
  showOv(`<h2 class="rhead ok">ПОБЕДА</h2>
  <p>Мать-Фабрика остановлена. Конвейер, который перезагружал тела наёмников, замолчал, и город впервые за долгое время спит без гула сервера под землёй.</p>
  <div class="rstats">${stat(ST.raids,'рейдов')}${stat(fallen,'наёмников погибло')}${stat(Object.keys(ST.bosses||{}).length,'боссов повержено')}${stat(ST.maxDepth,'рекорд глубины')}</div>
  <p>Последний удар нанёс <b style="color:#22e6ff">${P?P.name:'наёмник'}</b>${P?`, уровень ${P.lvl}`:''}.</p>
  <p class="help">Глубины не закончились: ниже лежат бесконечные сектора. Рейтинг считает рекорд глубины — продолжайте, если хочется.</p>
  <div class="row"><button class="btn go" id="oClose">Продолжить</button></div>`);bindOv()}
{const _er=endRaid;endRaid=function(success){const r=_er.apply(this,arguments);
  if(ST&&ST.winPending&&!(typeof DEMO!=='undefined'&&DEMO)){ST.winPending=0;try{saveGame()}catch(_){}
    // show the ending once the raid summary (or the tombstone) is closed
    const t=setInterval(()=>{if(!document.getElementById('ov').classList.contains('on')){clearInterval(t);victoryScreen()}},250)}
  bossBar();return r}}
