src=open('pramaan-prototype.html',encoding='utf-8').read()
a=src.index('/* ═══════ ISOMETRIC KEYCAP RAIL')
b=src.index('function markSeal(id){')
new = r'''/* ═══════ THE LOOP MAP — a guided tour ═══════════════════════════
   Interaction model lifted from langfuse.com's #llm-engineering-loop,
   observed live rather than guessed at:

     • a persistent isometric MAP, not a diagram — a lifecycle spine on
       a rail, surrounded by a ghosted field of capabilities
     • it AUTO-ADVANCES on a timer. Not scroll-driven: I scrolled the
       whole section past and the state never changed
     • each step pans the camera, raises one capability out of the
       ghost field, draws a connector to its lifecycle stage, and
       syncs a caption card below
     • the ghost field never disappears, so you always see how much
       more there is while being walked through one piece

   Theirs is Rive on WebGL2. This is canvas, and pixel-exact: the world
   is rendered once to an offscreen buffer, then a sub-rectangle is
   blitted with imageSmoothingEnabled=false, so integer zoom is perfect
   nearest-neighbour rather than a resampled mess.
   ================================================================ */

const WORLD_W = 640, WORLD_H = 300;

/* lifecycle spine — sits on the rail */
const STAGES = [
  {t:'Define'},  {t:'Design'},  {t:'Plan'},
  {t:'Build'},   {t:'Release'}, {t:'Learn'}
];
const RAIL_X0 = 40, RAIL_Y0 = 208, RAIL_X1 = 606, STAGE_X0 = 74, STAGE_DX = 96;
const RAIL_SLOPE = -0.214;
const stageX = i => STAGE_X0 + i * STAGE_DX;
const railY  = x => Math.round(RAIL_Y0 + (x - RAIL_X0) * RAIL_SLOPE);
const stageY = i => railY(stageX(i)) - 4;

/* the capability field. `s` links a capability to its stage; those
   with s === null are texture — present, but not part of the tour. */
const CAPS = [
  {t:'Requirements graph', x: 92, y: 262, s:0},
  {t:'Journey map',        x:196, y: 240, s:1},
  {t:'Cost envelope',      x:292, y: 218, s:2},
  {t:'Gate runner',        x:392, y: 196, s:3},
  {t:'Rollback proof',     x:492, y: 174, s:4},
  {t:'Outcome ledger',     x:582, y: 152, s:5},
  {t:'Policy',             x:148, y: 292, s:null},
  {t:'Registry',           x:344, y: 268, s:null},
  {t:'Attestation',        x:246, y: 288, s:null},
  {t:'Provenance',         x:452, y: 246, s:null}
];

/* the tour. Step 0 is the wide establishing shot. */
const TOUR = [
  {cap:-1, zoom:1, title:'The delivery loop',
   body:'Six stages, each producing a contract, decision, or receipt that the next step can verify.'},
  {cap:0, zoom:2, title:'Requirements graph',
   body:'Every requirement carries an ID, an owner, and an acceptance test. Nothing enters the build without one.'},
  {cap:1, zoom:2, title:'Journey map',
   body:'Journeys map to acceptance criteria, and acceptance criteria map to bounded phases of work.'},
  {cap:2, zoom:2, title:'Cost envelope',
   body:'Each phase carries a time and cost ceiling, plus an escalation rule for what happens at the edge.'},
  {cap:3, zoom:2, title:'Gate runner',
   body:'Unit, integration, policy and performance gates run against the exact SHA the plan named.'},
  {cap:4, zoom:2, title:'Rollback proof',
   body:'Rollback is rehearsed before the deploy, and the rehearsal is part of the release receipt.'},
  {cap:5, zoom:2, title:'Outcome ledger',
   body:'Production signal settles back into the run ledger, so the next plan starts from evidence.'}
];

let WORLD = null, WCTX = null;

function ensureWorld(){
  if(WORLD) return true;
  const d = document.getElementById('sc-map'); if(!d) return false;
  WORLD = document.createElement('canvas');
  WORLD.width = WORLD_W; WORLD.height = WORLD_H;
  WCTX = WORLD.getContext('2d');
  WCTX.imageSmoothingEnabled = false;
  return true;
}

/* one keycap: extruded 2:1 rhombus, `press` sinks it, `lift` raises it */
function isoKey(g, cx, cy, RX, H, pal, lift){
  const RY = RX / 2;
  cy -= (lift || 0);
  for(let dx = -RX; dx <= RX; dx++){
    const yb = Math.round(RY * (1 - Math.abs(dx) / RX));
    const x  = Math.round(cx + dx);
    g.fillStyle = dx < 0 ? pal.left : pal.right;
    g.fillRect(x, cy + yb, 1, H + (lift || 0));
    g.fillStyle = pal.base;
    g.fillRect(x, cy + yb + H + (lift || 0) - 3, 1, 3);
  }
  for(let dy = -RY; dy <= RY; dy++){
    const hw = Math.round(RX * (1 - Math.abs(dy) / RY));
    g.fillStyle = pal.top;
    g.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
  }
  const IX = RX - 6, IY = IX / 2;
  for(let dy = -IY; dy <= IY; dy++){
    const hw = Math.round(IX * (1 - Math.abs(dy) / IY));
    g.fillStyle = pal.dish;
    g.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
  }
  for(let i = 0; i < RX; i++){
    const px = Math.round(cx - RX + i), py = Math.round(cy - i / 2);
    g.fillStyle = pal.lit; g.fillRect(px, py, 1, 1); g.fillRect(px, py - 1, 1, 1);
  }
  for(let i = 0; i < RX; i++){
    g.fillStyle = pal.shade;
    g.fillRect(Math.round(cx + i), Math.round(cy - RY + i / 2), 1, 1);
  }
}

const PAL_DONE = {top:'#55c68d',dish:'#78d6a7',left:'#2f7a56',right:'#266546',base:'#1b4c34',lit:'#9be0c0',shade:'#3d9a6d'};
const PAL_LIVE = {top:'#4a9fd8',dish:'#6fb6e4',left:'#1c5c96',right:'#154b7d',base:'#0f3a62',lit:'#8fcbec',shade:'#2f7fba'};
const PAL_IDLE = {top:'#f7f6f1',dish:'#fdfdfa',left:'#dadad3',right:'#cacbc4',base:'#b4b5ae',lit:'#ffffff',shade:'#e5e5de'};
const PAL_GHOST= {top:'#eeeee9',dish:'#f4f4ef',left:'#e2e2dc',right:'#dbdbd5',base:'#d2d2cc',lit:'#f8f8f3',shade:'#e8e8e2'};
const PAL_CAP  = {top:'#ffffff',dish:'#ffffff',left:'#dfe7ee',right:'#d2dce6',base:'#b9c6d3',lit:'#ffffff',shade:'#eef3f7'};

/* connector: down out of the stage key, then a diagonal to the
   capability. Drawn progressively so it reads as being traced. */
function connector(g, x0, y0, x1, y1, t){
  const midY = y0 + 22;
  const segA = Math.abs(midY - y0), segB = Math.hypot(x1 - x0, y1 - midY);
  const total = segA + segB, want = total * t;
  g.fillStyle = '#1c5c96';
  for(let i = 0; i < Math.min(segA, want); i++) g.fillRect(x0, y0 + i, 2, 1);
  const rest = want - segA;
  if(rest > 0){
    const n = Math.min(segB, rest);
    for(let i = 0; i < n; i++){
      const p = i / segB;
      g.fillRect(Math.round(x0 + (x1 - x0) * p), Math.round(midY + (y1 - midY) * p), 2, 2);
    }
  }
}

function renderWorld(step, rise, trace){
  if(!ensureWorld()) return;
  const g = WCTX;
  g.clearRect(0, 0, WORLD_W, WORLD_H);
  const st = TOUR[step] || TOUR[0];
  const capI = st.cap, cap = capI >= 0 ? CAPS[capI] : null;
  const activeStage = cap ? cap.s : -1;

  /* rail */
  for(let x = RAIL_X0; x <= RAIL_X1; x++){
    const y = railY(x), t = (x - RAIL_X0) / (RAIL_X1 - RAIL_X0);
    const upTo = activeStage >= 0 ? (stageX(activeStage) - RAIL_X0) / (RAIL_X1 - RAIL_X0) : 0;
    let top = '#d5d6d0', front = '#b4b5af', edge = '#9a9b95';
    if(t < upTo){ top = '#55c68d'; front = '#2f7a56'; edge = '#215c40'; }
    g.fillStyle = top;   g.fillRect(x, y - 7, 1, 14);
    g.fillStyle = front; g.fillRect(x, y + 7, 1, 8);
    g.fillStyle = edge;  g.fillRect(x, y + 13, 1, 2);
    if(x % 2 === 0){ g.fillStyle = 'rgba(255,255,255,.30)'; g.fillRect(x, y - 7, 1, 1); }
  }

  /* ghost capability field, behind everything */
  CAPS.forEach((c, i) => {
    if(i === capI) return;                    // the focused one is drawn raised, later
    isoKey(g, c.x, c.y, 24, 8, PAL_GHOST, 0);
  });

  /* connector, under the keys so it tucks beneath them */
  if(cap && cap.s != null && trace > 0)
    connector(g, stageX(cap.s), stageY(cap.s) + 14, cap.x, cap.y - 6, trace);

  /* lifecycle spine, back to front */
  for(let i = STAGES.length - 1; i >= 0; i--){
    const pal = i === activeStage ? PAL_LIVE : (activeStage >= 0 && i < activeStage) ? PAL_DONE : PAL_IDLE;
    isoKey(g, stageX(i), stageY(i), 30, 15, pal, i === activeStage ? 0 : 0);
  }

  /* the focused capability, risen out of the field with a cast shadow */
  if(cap){
    const lift = Math.round(rise * 16);
    if(lift > 2){
      g.fillStyle = 'rgba(21,23,27,.10)';
      for(let dx = -22; dx <= 22; dx++){
        const yb = Math.round(11 * (1 - Math.abs(dx) / 22));
        g.fillRect(Math.round(cap.x + dx), cap.y + yb + 4, 1, 2);
      }
    }
    isoKey(g, cap.x, cap.y, 26, 9, PAL_CAP, lift);
  }
}

/* ---- camera ---- */
const CAM = { x:0, y:0, z:1, tx:0, ty:0, tz:1 };

function camTarget(step){
  const st = TOUR[step] || TOUR[0];
  const d = document.getElementById('sc-map');
  const vw = d ? d.width : WORLD_W, vh = d ? d.height : WORLD_H;
  if(st.cap < 0) return { x:0, y:0, z:1 };
  const cap = CAPS[st.cap];
  const sx = stageX(cap.s), sy = stageY(cap.s);
  const cx = (sx + cap.x) / 2, cy = (sy + cap.y) / 2;
  const z = st.zoom;
  return {
    x: Math.max(0, Math.min(WORLD_W - vw / z, Math.round(cx - vw / z / 2))),
    y: Math.max(0, Math.min(WORLD_H - vh / z, Math.round(cy - vh / z / 2))),
    z
  };
}

function blit(){
  const d = document.getElementById('sc-map'); if(!d || !WORLD) return;
  const g = d.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, d.width, d.height);
  const sw = d.width / CAM.z, sh = d.height / CAM.z;
  g.drawImage(WORLD, CAM.x, CAM.y, sw, sh, 0, 0, d.width, d.height);
}

/* ---- tour driver ---- */
let tourStep = 0, tourTimer = null, tourRAF = null, tourPaused = false;

function gotoStep(n, instant){
  tourStep = (n + TOUR.length) % TOUR.length;
  const st = TOUR[tourStep];
  const tgt = camTarget(tourStep);
  CAM.tx = tgt.x; CAM.ty = tgt.y; CAM.tz = tgt.z;

  const capt = document.getElementById('map-caption');
  if(capt){
    capt.classList.remove('is-in'); void capt.offsetWidth;   // restart the entrance
    capt.querySelector('.mapcap__t').textContent = st.title;
    capt.querySelector('.mapcap__b').textContent = st.body;
    capt.classList.add('is-in');
  }
  document.querySelectorAll('.mapdot').forEach((el, i) =>
    el.classList.toggle('is-on', i === tourStep));

  if(instant || REDUCED){
    CAM.x = CAM.tx; CAM.y = CAM.ty; CAM.z = CAM.tz;
    renderWorld(tourStep, 1, 1); blit(); return;
  }

  const t0 = performance.now(), DUR = 900;
  const x0 = CAM.x, y0 = CAM.y, z0 = CAM.z;
  if(tourRAF) cancelAnimationFrame(tourRAF);
  const frame = now => {
    const p = Math.min(1, (now - t0) / DUR);
    const e = 1 - Math.pow(1 - p, 3);
    CAM.x = Math.round(x0 + (CAM.tx - x0) * e);
    CAM.y = Math.round(y0 + (CAM.ty - y0) * e);
    CAM.z = z0 + (CAM.tz - z0) * e;
    const rise  = Math.max(0, Math.min(1, (p - 0.30) / 0.45));
    const trace = Math.max(0, Math.min(1, (p - 0.45) / 0.45));
    renderWorld(tourStep, rise, trace);
    blit();
    if(p < 1) tourRAF = requestAnimationFrame(frame);
    else { CAM.z = CAM.tz; renderWorld(tourStep, 1, 1); blit(); }
  };
  tourRAF = requestAnimationFrame(frame);
}

function scheduleTour(){
  clearTimeout(tourTimer);
  if(REDUCED || tourPaused) return;
  tourTimer = setTimeout(() => {
    if(typeof document !== 'undefined' && document.hidden){ scheduleTour(); return; }
    gotoStep(tourStep + 1); scheduleTour();
  }, tourStep === 0 ? 3400 : 5200);
}

function seqMap(){
  if(!ensureWorld()) return;
  const host = document.getElementById('loopmap');
  const dots = document.getElementById('mapdots');
  if(dots && !dots.children.length){
    TOUR.forEach((_, i) => {
      const b = document.createElement('button');
      b.className = 'mapdot' + (i === 0 ? ' is-on' : '');
      b.type = 'button';
      b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + TOUR[i].title);
      b.addEventListener('click', () => { gotoStep(i); scheduleTour(); });
      dots.appendChild(b);
    });
  }
  const prev = document.getElementById('map-prev'), next = document.getElementById('map-next');
  if(prev) prev.addEventListener('click', () => { gotoStep(tourStep - 1); scheduleTour(); });
  if(next) next.addEventListener('click', () => { gotoStep(tourStep + 1); scheduleTour(); });
  if(host){
    host.addEventListener('pointerenter', () => { tourPaused = true;  clearTimeout(tourTimer); });
    host.addEventListener('pointerleave', () => { tourPaused = false; scheduleTour(); });
  }
  gotoStep(0, true);
  scheduleTour();
}

''' + src[b:src.index('function markSeal(id){')+len('function markSeal(id){')][:0] + 'function markSeal(id){'
src = src[:a] + new + src[b+len('function markSeal(id){'):]

# labels for the map
src = src.replace("function placeKeyLabels(){", "function placeMapLabels_UNUSED(){", 1)
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('map engine written')
