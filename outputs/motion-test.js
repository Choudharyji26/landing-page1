// Drives the real choreography code against a stub DOM with a fake clock,
// so every scheduled callback actually executes and errors surface.
const SIZES={'sc-forge':[512,288],'sc-control':[320,180],'sc-booth':[320,130],
 'sc-vault':[512,260],'sc-seal':[240,300],'sc-strip':[384,26],'sc-keys':[512,230],'mark':[11,11],
 'mark2':[11,11],'ico-forge':[14,14],'ico-loop':[14,14],'ico-cap':[14,14]};

let CLOCK=0; const Q=[];
global.setTimeout=(fn,ms)=>{Q.push({t:CLOCK+(ms||0),fn});return Q.length};
global.requestAnimationFrame=fn=>{Q.push({t:CLOCK+16,fn:()=>fn(CLOCK+16)});return 1};
global.performance={now:()=>CLOCK};
function runUntil(limit){
  let guard=0;
  while(guard++<200000){
    const next=Q.filter(x=>x.t<=limit).sort((a,b)=>a.t-b.t)[0];
    if(!next)break;
    Q.splice(Q.indexOf(next),1); CLOCK=next.t; next.fn();
  }
  return guard;
}

function el(tag='div'){
  const e={tagName:(tag||'div').toUpperCase(),_cls:new Set(),children:[],dataset:{},style:{
      setProperty(k,v){this[k]=v}, },textContent:'',_html:'',attrs:{}};
  e.classList={add:(...c)=>c.forEach(x=>x&&e._cls.add(x)),
               remove:(...c)=>c.forEach(x=>e._cls.delete(x)),
               contains:c=>e._cls.has(c),
               toggle:(c,on)=>{on?e._cls.add(c):e._cls.delete(c)}};
  Object.defineProperty(e,'className',{get:()=>[...e._cls].join(' '),set:v=>{e._cls=new Set(String(v).split(/\s+/).filter(Boolean))}});
  Object.defineProperty(e,'innerHTML',{get:()=>e._html,set:v=>{e._html=v}});
  e.appendChild=c=>{e.children.push(c);c.parent=e;return c};
  e.querySelector=()=>null; e.querySelectorAll=()=>[];
  e.closest=sel=>{let p=e;while(p){if(sel.includes('total')&&p._cls.has('total'))return p;p=p.parent}return null};
  return e;
}

// --- build the four panels ---
const woLog=el(), woTime=el('span'), woCost=el('span'), woStatus=el('span');
const gateRows=Array.from({length:5},()=>{const r=el();r._cls.add('gate__row');return r});
const gateStatus=el('span');
const ledCells=[3.11,0.42,0.31,0.34,4.18].map((v,i)=>{const c=el('td');c.dataset.to=String(v);
  if(i===4){c._cls.add('__istotal')} return c});
const totalRow=el('tr'); totalRow._cls.add('total');
ledCells[4].closest=()=>totalRow;
ledCells.slice(0,4).forEach(c=>c.closest=()=>el('tr'));
const railSteps=Array.from({length:6},()=>{const s=el();s._cls.add('rail__step');
  s.querySelector=()=>null; return s});

function panel(kind,q){const p=el();p.dataset.seq=kind;p.querySelector=q;p.querySelectorAll=s=>{
  if(kind==='gate'&&s==='.gate__row')return gateRows;
  if(kind==='ledger'&&s==='td[data-to]')return ledCells;
  if(kind==='rail'&&s==='.rail__step')return railSteps;
  if(s==='.anim')return [];
  return [];}; return p;}

const P={
 order:panel('order',s=>({'#wo-log':woLog,'#wo-time':woTime,'#wo-cost':woCost,'#wo-status':woStatus}[s]||null)),
 gate:panel('gate',s=>s==='#gate-status'?gateStatus:null),
 ledger:panel('ledger',s=>s==='tr.total'?totalRow:null),
 rail:panel('rail',()=>null)
};

const canvases={};
global.document={readyState:'complete',
 getElementById(id){ if(SIZES[id]){ if(!canvases[id]){const[w,h]=SIZES[id];
     canvases[id]={width:w,height:h,getContext:()=>({imageSmoothingEnabled:true,fillStyle:'',fillRect(){},clearRect(){},save(){},restore(){}})};}
   return canvases[id];} if(id==='dgrid')return DG; if(id==='nav')return NAV; return null;},
 querySelectorAll(sel){ if(sel==='.meter')return METERS;
   if(sel==='[data-seq]')return Object.values(P);
   if(sel==='canvas.scene')return SCENES; return [];},
 querySelector(sel){const m=/\[data-seq="(\w+)"\]/.exec(sel);return m?P[m[1]]:null},
 createElement:t=>el(t), createDocumentFragment(){const f=el();return f}};
const DG={appendChild(f){this._n=f.children.length},classList:{add(){}}};
const NAV={classList:{toggle(){}}};
const METERS=[{dataset:{on:'10',of:'16'},appendChild(){}},{dataset:{on:'6',of:'16'},appendChild(){}}];
const SCENES=Array.from({length:3},()=>el());

let observed=[];
global.IntersectionObserver=class{constructor(cb){this.cb=cb}observe(t){observed.push({t,cb:this.cb,o:this})}unobserve(){}};
global.window={IntersectionObserver:global.IntersectionObserver,addEventListener(){},scrollY:0};
global.addEventListener=()=>{};
global.matchMedia=()=>({matches:false});
global.HTMLElement=class{};
global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,c){this._m.set(n,c)}};

const errs=[];
process.on('uncaughtException',e=>errs.push(String(e)));
require('./engine.js');

console.log('observed targets  :', observed.length);
// fire every observer as if scrolled into view
observed.forEach(({t,cb,o})=>{ try{ cb([{isIntersecting:true,target:t}],o); }catch(e){ errs.push('IO: '+e.message); } });

const ran=runUntil(30000);
console.log('callbacks drained :', ran);
console.log('clock advanced to :', CLOCK+'ms');
console.log('');
console.log('WORK ORDER  time :', woTime.textContent, '| cost:', woCost.textContent, '| status:', woStatus.textContent);
console.log('            log rows appended :', woLog.children.length, '(expect 5)');
console.log('            all rows opened   :', woLog.children.every(r=>r._cls.has('open')));
console.log('GATE        rows lit :', gateRows.filter(r=>r._cls.has('on')).length, '/ 5');
console.log('            status   :', gateStatus.textContent);
console.log('LEDGER      amounts  :', ledCells.map(c=>c.textContent).join(' '));
console.log('            total swept :', totalRow._cls.has('lit'));
console.log('RAIL        done/live :', railSteps.map(s=>s._cls.has('is-done')?'D':s._cls.has('is-live')?'L':'.').join(''));
console.log('');
console.log('ERRORS      :', errs.length?errs:'none');
