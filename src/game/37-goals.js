// ================= GOALS: a short path from the first raid to the ending =================
// One current goal is always on screen (under the HUD); a tap shows the whole path.
// Goals are checked from the save itself, so old saves pick up where they are.
const GOALS=[
  {id:'first',n:'Сходите в первый рейд и вернитесь с добычей',
   hint:'Нажмите «Сборы в рейд». Наёмник сам исследует этаж, дерётся и собирает добычу. Дойдите до зелёной стрелки эвакуации — добыча попадёт в ящик.',
   done:()=>(ST.lootSum||0)>0||(H&&H.stats&&H.stats.raids>0),cr:30},
  {id:'build',n:'Постройте улучшение в убежище',
   hint:'Кнопка «Убежище» внизу: улучшения строятся из компонентов, которые наёмник выносит из рейдов.',
   done:()=>!!ST.building||Object.entries(ST.base||{}).some(([k,v])=>v>({room:1,bed:1,crate:1}[k]||0)),cr:40},
  {id:'b1',boss:1,n:'Победите Крысиного короля в Канализации',
   hint:'Справа переключите цель наёмника на «ГЛУБЖЕ»: он пойдёт к спуску, а спуск сторожит босс. Аптечки наёмник сам не пьёт — жмите кнопку аптечки внизу, когда HP мало.',
   done:()=>bossDone(1)},
  {id:'b2',boss:2,n:'Разгоните банду Шрама в Подворотнях',
   hint:'Шрам ходит с охраной. Возьмите больше аптечек и гранату: граната бьёт по группе.',
   done:()=>bossDone(2)},
  {id:'b3',boss:3,n:'Остановите Цербера на Улицах',
   hint:'Цербер очень быстрый. Броня и уклонение важнее урона.',
   done:()=>bossDone(3)},
  {id:'b4',boss:4,n:'Отключите Аргуса в Серверной',
   hint:'Аргус стреляет издалека и выпускает дронов. Сначала убирайте дронов, потом стража.',
   done:()=>bossDone(4)},
  {id:'b5',boss:5,n:'Победите Сисадмина Ноль у ядра',
   hint:'Нужен наёмник уровня 9 и выше. Новые зоны открываются как точки старта рейда.',
   done:()=>bossDone(5)},
  {id:'b10',boss:10,n:'Доберитесь до этажа 10 и остановите Мать-Фабрику',
   hint:'Ниже ядра лежат Киберснег, Биолаборатория, Технопустыня, Туманные сектора и Цеха. В конце Цехов — Мать-Фабрика.',
   done:()=>bossDone(10)}];
function curGoal(){return GOALS.find(g=>!g.done())||null}
function goalsCheck(){if(!ST||!H||(typeof DEMO!=='undefined'&&DEMO))return;ST.goals=ST.goals||{};let fresh=null;
  for(const g of GOALS){if(!ST.goals[g.id]&&g.done()){ST.goals[g.id]=Date.now();if(g.cr){ST.credits+=g.cr}fresh=g}}
  if(fresh&&!fresh.boss){log(`Цель выполнена: ${fresh.n}${fresh.cr?` · +${fresh.cr}₵`:''}`,'#7dff4f');if(MODE==='base')banner(`ЦЕЛЬ ВЫПОЛНЕНА<small>+${fresh.cr||0}₵</small>`)}
  if(fresh)try{saveGame()}catch(_){}
  goalPill()}
{const st=document.createElement('style');st.textContent=`
#goal{pointer-events:auto;cursor:pointer;margin-top:8px;display:flex;gap:8px;align-items:flex-start;background:rgba(14,10,24,.82);border:2px solid #000;box-shadow:inset 0 0 0 2px #2b2442;border-radius:6px;padding:6px 8px;font-size:7px;line-height:1.8;color:#e6e0f2;max-width:420px}
#goal i{font-style:normal;color:#ff2fa8;white-space:nowrap}
#goal.win i{color:#7dff4f}
body.titleOn #goal,body.raid #goal{display:none!important}
.glist{display:flex;flex-direction:column;gap:6px;margin:8px 0}
.glist div{display:grid;grid-template-columns:18px 1fr;gap:6px;font-size:8px;line-height:1.8;color:#8a83ab}
.glist div.ok{color:#7dff4f}.glist div.cur{color:#f9f871}
.glist small{grid-column:2;color:#cfc8e4;font-size:7px}`;document.head.append(st);
  const hud=document.getElementById('hud');const el=document.createElement('div');el.id='goal';hud.append(el);el.onclick=()=>goalsPanel()}
function goalPill(){const el=document.getElementById('goal');if(!el||!ST)return;const g=curGoal();
  const k=g?g.id:'won'+ST.maxDepth;if(el._k===k)return;el._k=k;el.classList.toggle('win',!g);
  el.innerHTML=g?`<i>ЦЕЛЬ</i><span>${g.n}</span>`:`<i>ПОБЕДА</i><span>Игра пройдена. Рекорд глубины: ${ST.maxDepth} — глубже бесконечные сектора</span>`}
function goalsPanel(){if(typeof DEMO!=='undefined'&&DEMO)return;const g=curGoal();
  const rows=GOALS.map(x=>{const ok=x.done(),cur=x===g;return`<div class="${ok?'ok':cur?'cur':''}"><span>${ok?'✓':cur?'▶':'·'}</span><span>${x.n}${x.cr?` (+${x.cr}₵)`:''}</span>${cur?`<small>${x.hint}</small>`:''}</div>`}).join('');
  showOv(`<h2>ЦЕЛИ</h2><div class="glist">${rows}</div><div class="row"><button class="btn" id="oClose">Понятно</button></div>`);bindOv()}
{const _ut=updateHUD;updateHUD=function(){const r=_ut.apply(this,arguments);try{goalPill()}catch(_){}return r}}
{const _er=endRaid;endRaid=function(){const r=_er.apply(this,arguments);try{goalsCheck()}catch(_){}return r}}
{const _k=kill;kill=function(e){const r=_k.apply(this,arguments);if(e&&e.boss)try{goalsCheck()}catch(_){}return r}}
{const _sg=saveGame;let busy=false;saveGame=function(){const r=_sg.apply(this,arguments);if(!busy){busy=true;try{if(ST&&H&&MODE==='base'){const d=ST.goals||{};for(const g of GOALS)if(!d[g.id]&&g.done()){goalsCheck();break}}}catch(_){}busy=false}return r}}
{const _bg=bootGame;bootGame=function(){const r=_bg.apply(this,arguments);try{goalsCheck()}catch(_){}return r}}
// low-health tip: the merc never drinks medkits on their own, so say it once per raid
{const _ut=updateHUD;updateHUD=function(){const r=_ut.apply(this,arguments);
  try{if(MODE==='raid'&&G&&!G.dead&&!G._medTip&&H.hp<H.st.mhp*.35&&H.inv.meds.length&&(ST.raids||0)<12){G._medTip=1;log('Мало HP — нажмите аптечку внизу (клавиша 1)','#ff6a7a')}}catch(_){}return r}}
