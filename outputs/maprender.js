const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs');
const disp = createCanvas(640,300);
disp.addEventListener=()=>{};
disp.getBoundingClientRect=()=>({left:0,top:0,width:640,height:300});
const made = {'sc-map':disp};
const els = {};
global.document = { readyState:'complete',
  getElementById(id){ return made[id] || els[id] || null; },
  querySelectorAll(){return []}, querySelector(){return null},
  createElement(t){ if(t==='canvas') return createCanvas(640,300);
    return {classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},
            appendChild(){},addEventListener(){},children:[],dataset:{},
            querySelector(){return {textContent:''}},setAttribute(){}}; },
  createDocumentFragment(){return {appendChild(){},children:[]}} };
global.window={addEventListener(){}}; global.addEventListener=()=>{};
global.requestAnimationFrame=f=>{f(1e9);return 1};
global.cancelAnimationFrame=()=>{};
global.performance={now:()=>0};
global.HTMLElement=class{};
global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,c){this._m.set(n,c)}};
global.matchMedia=()=>({matches:false});
require('vm').runInThisContext(fs.readFileSync('./engine.js','utf8'));

function shot(capI, file){
  const t = camTarget(capI);
  CAM.x=t.x; CAM.y=t.y; CAM.z=t.z;
  renderWorld(capI, 1, 1);
  blit();
  const o = createCanvas(disp.width*2, disp.height*2);
  const g = o.getContext('2d'); g.imageSmoothingEnabled=false;
  g.fillStyle='#f2f1ec'; g.fillRect(0,0,o.width,o.height);
  g.drawImage(disp,0,0,o.width,o.height);
  fs.writeFileSync(file, o.toBuffer('image/png'));
  console.log('wrote', file, 'cam', JSON.stringify(t));
}
shot(-1, 'map-overview.png');   // wide establishing shot
shot(3,  'map-focus.png');      // hovering "Gate runner" -> Build
