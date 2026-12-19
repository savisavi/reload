// RELOAD headless playtest runner. Usage: node tools/playtest/run.cjs dist tools/playtest/<scenario>.cjs
const path=require('path'),fs=require('fs');
// Headless browser stand-in: jsdom for the DOM, @napi-rs/canvas for real 2D drawing.
const {JSDOM,VirtualConsole}=require('jsdom');
const NC=require('@napi-rs/canvas');
const dist=process.argv[2], scen=process.argv[3];
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8').replace('<script src="fx.js"></script>','<script>window.__loadfx()</script>');
const errs=[],failed=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>errs.push('JSDOM '+((e.cause&&e.cause.stack)||(e.detail&&e.detail.stack)||e.stack||e.message).split('\n').slice(0,6).join(' | ')));
vc.on('error',(...a)=>errs.push('ERR '+a.map(String).join(' ').slice(0,400)));
vc.on('warn',(...a)=>errs.push('WARN '+a.map(String).join(' ').slice(0,200)));
vc.on('log',(...a)=>{if(process.env.LOG)console.log('LOG',...a)});
let nowT=0;
const dom=new JSDOM(html,{url:'http://localhost:3123/',runScripts:'dangerously',pretendToBeVisual:false,virtualConsole:vc,
 beforeParse(w){
  const canv=new WeakMap();
  const getCv=(el)=>{let c=canv.get(el);if(!c){c=NC.createCanvas(Math.max(1,el.width),Math.max(1,el.height));canv.set(el,c)}return c};
  Object.defineProperty(w.HTMLCanvasElement.prototype,'width',{get(){return this._w??300},set(v){this._w=v|0;if(this._nc)this._nc.width=this._w}});
  Object.defineProperty(w.HTMLCanvasElement.prototype,'height',{get(){return this._h??150},set(v){this._h=v|0;if(this._nc)this._nc.height=this._h}});
  w.HTMLCanvasElement.prototype.getContext=function(t){if(t!=='2d')return null;if(!this._ctx){const c=getCv(this);this._nc=c;const ctx=c.getContext('2d');
     const di=ctx.drawImage.bind(ctx);ctx.drawImage=(img,...a)=>{if(img&&img._nc)img=img._nc;else if(img&&img.getContext&&img.tagName==='CANVAS'){img.getContext('2d');img=img._nc}if(!img)return;try{di(img,...a)}catch(e){}};
     const cp=ctx.createPattern.bind(ctx);ctx.createPattern=(img,r)=>{if(img&&img.tagName==='CANVAS'){img.getContext('2d');img=img._nc}return cp(img,r)};
     Object.defineProperty(ctx,'canvas',{value:this});this._ctx=ctx}return this._ctx};
  w.HTMLCanvasElement.prototype.toDataURL=function(){this.getContext('2d');return this._nc.toDataURL()};
  w.ImageData=NC.ImageData;w.CanvasRenderingContext2D=NC.createCanvas(1,1).getContext('2d').constructor;w.Path2D=NC.Path2D;
  w.performance.now=()=>nowT;
  const rafs=[];w.requestAnimationFrame=f=>{rafs.push(f);return rafs.length};w.cancelAnimationFrame=()=>{};
  w.__tick=(n=1,dt=16.7)=>{for(let i=0;i<n;i++){nowT+=dt;const q=rafs.splice(0);for(const f of q){try{f(nowT)}catch(e){errs.push('RAF '+(e.stack||e).toString().split('\n').slice(0,3).join(' | '))}}}};
  w.AudioContext=undefined;w.OfflineAudioContext=undefined;
  w.fetch=()=>Promise.reject(new Error('nofetch'));
  w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){}});
  w.innerWidth=1280;w.innerHeight=720;
  w.HTMLElement.prototype.getBoundingClientRect=function(){return{x:0,y:0,left:0,top:0,width:1280,height:720,right:1280,bottom:720}};
  w.scrollTo=()=>{};Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;Object.defineProperty(w.document,'fonts',{value:{load:()=>new Promise(r=>setTimeout(r,50)),ready:Promise.resolve()}});
  const fxsrc=fs.readFileSync(path.join(dist,'fx.js'),'utf8');w.__loadfx=()=>w.eval(fxsrc);
 }});
const w=dom.window;
w.__errs=errs;
w.__shot=(file,id='cv')=>{const el=typeof id==='string'?w.document.getElementById(id):id;el.getContext('2d');fs.writeFileSync(file,el._nc.toBuffer('image/png'))};
(async()=>{await new Promise(r=>setTimeout(r,300));
 try{await require(path.resolve(scen))(w,{errs,sleep:ms=>new Promise(r=>setTimeout(r,ms)),fail:m=>{failed.push(m);console.log('FAIL',m)}})}catch(e){failed.push('scenario threw');console.log('SCEN FAIL',e.stack)}
 const ue=[...new Set(errs)].filter(e=>!/^WARN/.test(e));console.log('ERRORS('+ue.length+')'+(ue.length?':\n'+ue.slice(0,25).join('\n'):''));const ok=!failed.length&&!ue.length;console.log(ok?'PASS':'FAIL');process.exit(ok?0:1)})();
