// minimal DOM/canvas stub — enough to execute the engine and catch real errors
const SIZES = {
  'sc-forge':[512,288],'sc-control':[320,180],'sc-booth':[320,130],
  'sc-vault':[512,260],'sc-seal':[240,300],'sc-strip':[384,26],
  'mark':[11,11],'mark2':[11,11],
  'ico-forge':[14,14],'ico-loop':[14,14],'ico-cap':[14,14]
};
let fillCalls=0, oob=0;
function makeCanvas(id){
  const [w,h]=SIZES[id]||[10,10];
  return {id,width:w,height:h,
    getContext(){return {
      imageSmoothingEnabled:true,
      set fillStyle(v){ if(v===undefined||v===null) throw new Error('undefined fillStyle in '+id); },
      get fillStyle(){return '#000'},
      fillRect(x,y,ww,hh){
        fillCalls++;
        if([x,y,ww,hh].some(n=>typeof n!=='number'||Number.isNaN(n)))
          throw new Error('NaN fillRect in '+id+': '+[x,y,ww,hh]);
        if(x<-40||y<-40||x>w+40||y>h+40) oob++;
      }};}
  };
}
const cells=[];
const els={};
global.document={
  readyState:'complete',
  getElementById(id){ if(SIZES[id]) return els[id]||(els[id]=makeCanvas(id));
                      if(id==='dgrid') return DGRID; if(id==='nav') return NAV; return null; },
  querySelectorAll(sel){ return sel==='.meter'?METERS:[]; },
  createElement(t){ const e={tagName:t,className:'',textContent:'',children:[],
      classList:{add(...c){e.className+=' '+c.join(' ')}},appendChild(c){e.children.push(c)}};
      if(t==='div')cells.push(e); return e; },
  createDocumentFragment(){ return {children:[],appendChild(c){this.children.push(c)}}; }
};
const DGRID={appendChild(f){this._n=f.children.length},classList:{add(){}},dataset:{}};
const NAV={classList:{toggle(){}}};
const METERS=[{dataset:{on:'10',of:'16'},appendChild(){}},{dataset:{on:'6',of:'16'}, appendChild(){}}];
global.window={addEventListener(){}};
global.addEventListener=()=>{};
global.requestAnimationFrame=f=>f();
global.HTMLElement=class{};
global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,c){this._m.set(n,c)}};
let warned=[];
global.console={...console, warn:(...a)=>warned.push(a.join(' ')), log:console.log};

require('./engine.js');

console.log('fillRect calls      :', fillCalls);
console.log('out-of-bounds draws :', oob);
console.log('digest cells built  :', DGRID._n, '(expect 528 = 44x12)');
const hits=cells.filter(c=>c.className.includes('hit'));
console.log('highlighted cells   :', hits.length);
const letters=hits.map(c=>c.textContent).join('');
console.log('warnings            :', warned.length?warned:'none');
const words=['PROVENANCE','RECEIPT','ROLLBACK','EVIDENCE','ENVELOPE','IDEMPOTENT','ATTESTED','CANARY','SUBJECT','GATE'];
console.log('expected letters    :', words.join('').length);
console.log('custom element      :', customElements.get('px-tilt')?'px-tilt registered':'MISSING');
