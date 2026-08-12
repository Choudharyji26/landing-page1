const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs'), vm = require('vm');
const W=1160,H=406;
const c=createCanvas(W,H);
c.addEventListener=()=>{}; c.getBoundingClientRect=()=>({left:0,top:0,width:W,height:H});
const els={mapc:c,nav:null};
const stub=()=>({classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},
  textContent:'',appendChild(){},addEventListener(){},setAttribute(){},children:[],dataset:{},
  insertAdjacentHTML(){},querySelector(){return stub()},querySelectorAll(){return []},offsetWidth:0});
global.document={readyState:'complete',
  getElementById:id=>els[id]||null, querySelector:()=>null, querySelectorAll:()=>[],
  createElement:()=>stub(), createDocumentFragment:()=>stub(), documentElement:stub()};
global.window={devicePixelRatio:2,addEventListener(){}};
global.addEventListener=()=>{}; global.matchMedia=()=>({matches:false});
global.requestAnimationFrame=f=>{f(1e9);return 1}; global.cancelAnimationFrame=()=>{};
global.performance={now:()=>1e9};
global.IntersectionObserver=class{observe(){}unobserve(){}};
global.scrollY=0;
const src=fs.readFileSync('pramaan-prototype.html','utf8');
const js=src.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInThisContext(js);
function shot(i,file){
  if(i>=0){ const cap=CAPS[i], s=stageP(cap.s);
    CAM.x=(s.x+cap.x)/2-W/2; CAM.y=(s.y+cap.y)/2-H/2; CAM.z=1.45; focusI=i; }
  else { CAM.x=0;CAM.y=0;CAM.z=1; focusI=-1; }
  drawMap();
  const o=createCanvas(W,H), g=o.getContext('2d');
  g.fillStyle='#fbfaf8'; g.fillRect(0,0,W,H);
  g.drawImage(c,0,0,W,H);
  fs.writeFileSync(file,o.toBuffer('image/png'));
  console.log('wrote',file);
}
shot(-1,'v2-map-overview.png');
shot(3,'v2-map-focus.png');
