const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs');
const SIZES = {'sc-forge':[512,288],'sc-control':[320,180],'sc-booth':[320,130],
  'sc-vault':[512,260],'sc-seal':[240,300],'sc-strip':[384,26],'sc-keys':[512,230],
  'mark':[11,11],'mark2':[11,11],'ico-forge':[14,14],'ico-loop':[14,14],'ico-cap':[14,14]};
const made={};
global.document={readyState:'complete',
  getElementById(id){ if(!SIZES[id])return null;
    if(!made[id]){const [w,h]=SIZES[id];made[id]=createCanvas(w,h);made[id].id=id;}
    return made[id]; },
  querySelectorAll(){return []},
  querySelector(){return null},
  createElement(){return {classList:{add(){}},appendChild(){},children:[]}},
  createDocumentFragment(){return {appendChild(){},children:[]}}};
global.window={addEventListener(){}}; global.addEventListener=()=>{};
global.requestAnimationFrame=f=>f(); global.HTMLElement=class{};
global.customElements={_m:new Map(),get(n){return this._m.get(n)},define(n,c){this._m.set(n,c)}};
require('./engine.js');

// upscale with nearest-neighbour, exactly as image-rendering:pixelated does
function up(src, scale){
  const o=createCanvas(src.width*scale, src.height*scale);
  const g=o.getContext('2d'); g.imageSmoothingEnabled=false;
  g.drawImage(src,0,0,o.width,o.height);
  return o;
}
// contact sheet of the four main scenes
const order=['sc-forge','sc-control','sc-booth','sc-vault','sc-seal','sc-strip'];
for(const id of order){
  const c=made[id]; if(!c){console.log('missing',id);continue;}
  const s= id==='sc-seal'?2 : id==='sc-forge'?2 : id==='sc-strip'?3 : 3;
  fs.writeFileSync(id+'.png', up(c,s).toBuffer('image/png'));
  console.log('wrote', id+'.png', c.width+'x'+c.height, '@'+s+'x');
}
// icons strip
const strip=createCanvas(14*4*6, 14*4);
const sg=strip.getContext('2d'); sg.imageSmoothingEnabled=false;
sg.fillStyle='#f2f1ec'; sg.fillRect(0,0,strip.width,strip.height);
['mark','ico-forge','ico-loop','ico-cap'].forEach((id,i)=>{
  if(made[id]) sg.drawImage(made[id], i*14*4+8, 4, 14*4-8, 14*4-8);
});
fs.writeFileSync('icons.png', strip.toBuffer('image/png'));
console.log('wrote icons.png');
