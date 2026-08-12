const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs=require('fs'), vm=require('vm');
const W=1220,H=620;
const c=createCanvas(W,H);
c.addEventListener=()=>{}; c.getBoundingClientRect=()=>({left:0,top:0,width:W,height:H});
const els={'sc-kb':c,nav:null,kbhost:null,dgrid:null};
const stub=()=>({classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},textContent:'',
  appendChild(){},addEventListener(){},setAttribute(){},children:[],dataset:{},
  querySelector:()=>stub(),querySelectorAll:()=>[],offsetWidth:0,insertAdjacentHTML(){}});
global.document={readyState:'complete',getElementById:id=>els[id]!==undefined?els[id]:null,
  querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>stub(),
  createDocumentFragment:()=>stub(),hidden:false};
global.window={devicePixelRatio:2,addEventListener(){}};
global.addEventListener=()=>{}; global.matchMedia=()=>({matches:false});
global.requestAnimationFrame=f=>{f(1e9);return 1}; global.cancelAnimationFrame=()=>{};
global.performance={now:()=>1e9};
global.IntersectionObserver=class{observe(){}unobserve(){}};
global.HTMLElement=class{}; global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,k){this._m.set(n,k)}};
global.scrollY=0;
vm.runInThisContext(fs.readFileSync('engine.js','utf8'));
function shot(i,file){
  if(i>=0){ kbFocus=i; Object.assign(KBCAM, kbCam(i)); }
  else { kbFocus=-1; KBCAM.x=0;KBCAM.y=0;KBCAM.z=1; }
  drawKB();
  const o=createCanvas(W,H), g=o.getContext('2d');
  g.fillStyle='#f6f6f3'; g.fillRect(0,0,W,H); g.drawImage(c,0,0,W,H);
  fs.writeFileSync(file,o.toBuffer('image/png'));
  console.log('wrote',file);
}
shot(-1,'kb-wide.png');
shot(5,'kb-focus.png');
