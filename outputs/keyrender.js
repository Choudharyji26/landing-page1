const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs');
const made = {};
const SIZES = {'sc-keys':[512,230]};
global.document = { readyState:'complete',
  getElementById(id){ if(!SIZES[id]) return null;
    if(!made[id]){ const [w,h]=SIZES[id]; made[id]=createCanvas(w,h); }
    return made[id]; },
  querySelectorAll(){return []}, querySelector(){return null},
  createElement(){return {classList:{add(){},toggle(){}},style:{setProperty(){}},appendChild(){},children:[],dataset:{}}},
  createDocumentFragment(){return {appendChild(){},children:[]}} };
global.window={addEventListener(){}}; global.addEventListener=()=>{};
global.requestAnimationFrame=f=>f(); global.HTMLElement=class{};
global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,c){this._m.set(n,c)}};
global.matchMedia=()=>({matches:false});
require('vm').runInThisContext(require('fs').readFileSync('./engine.js','utf8'));
// draw a mid-sequence state: stages 0-2 done, stage 3 live
drawKeyboard(3, 3);
const src = made['sc-keys'];
const o = createCanvas(src.width*2, src.height*2);
const g = o.getContext('2d'); g.imageSmoothingEnabled=false;
g.fillStyle='#f2f1ec'; g.fillRect(0,0,o.width,o.height);
g.drawImage(src,0,0,o.width,o.height);
fs.writeFileSync('sc-keys.png', o.toBuffer('image/png'));
console.log('wrote sc-keys.png');
