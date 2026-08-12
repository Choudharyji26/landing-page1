src=open('pramaan-prototype.html',encoding='utf-8').read()
a=src.index('/* ═══════ THE LOOP MAP — hover-driven')
b=src.index('function markSeal(id){')
new = r'''/* ═══════ ISOMETRIC KEYBOARD ═════════════════════════════════════
   Design and interaction matched to langfuse.com's engineering-loop
   element. Theirs ships as a proprietary Rive binary, so this is a
   rebuild from measured geometry rather than an extracted asset.

   What was measured off the reference and reproduced:
     · axonometric basis — the key's long axis runs up-right at ~-7.7°,
       its depth axis down-right at ~54.8°. NOT a textbook 2:1 isometric.
     · keys march along the rail at ~-18°, steeper than their own long
       axis, so the row cascades and the caps overlap
     · proportions length:depth:height ≈ 6:3:1
     · rounded keycap corners, a pale band across each top face, three
       tick marks at the upper-left, one small glyph lower-centre
     · a saturated yellow rail with a darker extruded side and an
       arrowhead at the Development end
     · a scattered field of outline-only ghost capabilities
     · labels lying IN the top plane, sheared by the same basis

   Rendered smooth, with device-pixel-ratio scaling — the reference is
   vector, so pixel-snapping it would be a worse match, not a better one.
   ================================================================ */

/* axonometric basis, measured from the reference */
const EX = { x: 1.000, y: -0.135 };   /* along a key's length */
const EY = { x: 0.575, y:  0.818 };   /* along a key's depth  */
const KL = 190, KD = 96, KH = 30;     /* length : depth : height */
const STEP = { x: 132, y: -44 };      /* rail march, steeper than EX */

const KB = {
  bg:'#f6f6f3',
  top:'#ffffff', topFar:'#f4f4ef',
  band:'#f8f2c0',
  side:'#e9e9e4', sideDark:'#dcdcd6', foot:'#cfcfc9',
  line:'#2b2b28',
  railTop:'#f3ea55', railSide:'#dcd247', railFoot:'#bdb33c',
  ghost:'#dedeD8', ghostTxt:'#b6b6b0',
  label:'#33332f', tick:'#a8a8a2', glyph:'#9a9440',
  live:'#1c5c96', liveBand:'#cfe4f5', done:'#2f7a56', doneBand:'#cfe9dc'
};

const KB_STAGES = ['Define','Design','Plan','Build','Release','Learn'];
const KB_CAPS = [
  {t:'Requirements', s:0, u:-30, v:250, b:'Every requirement carries an ID, an owner and an acceptance test. Nothing enters the build without one.'},
  {t:'Policy',       s:0, u:150, v:340, b:'Scope, providers and permitted effects are declared before a worker starts, not negotiated during.'},
  {t:'Journeys',     s:1, u:120, v:236, b:'Journeys map to acceptance criteria, and acceptance criteria map to bounded phases of work.'},
  {t:'Envelopes',    s:2, u:290, v:250, b:'Each phase carries a time and cost ceiling, plus an escalation rule for what happens at the edge.'},
  {t:'Attestation',  s:2, u:430, v:336, b:'Plans, approvals and test results are signed and bound to the exact code they describe.'},
  {t:'Gates',        s:3, u:452, v:230, b:'Unit, integration, policy and performance gates run against the exact SHA the plan named.'},
  {t:'Registry',     s:3, u:610, v:318, b:'Every build lands addressed by digest, so a deploy names an artifact rather than a branch.'},
  {t:'Rollback',     s:4, u:612, v:216, b:'Rollback is rehearsed before the deploy, and the rehearsal is part of the release receipt.'},
  {t:'Provenance',   s:4, u:780, v:300, b:'Each release resolves to the commit, the plan, the gates and the approvals that produced it.'},
  {t:'Outcomes',     s:5, u:772, v:200, b:'Production signal settles back into the run ledger, so the next plan starts from evidence.'}
];

const KBW = 1220, KBH = 620;
let kbFocus = -1, kbRAF = null;
const KBCAM = { x:0, y:0, z:1 };

/* project plane coords (u,v) at height h into screen space */
function pr(u, v, h){
  return { x: u*EX.x + v*EY.x, y: u*EX.y + v*EY.y - (h||0) };
}
function stagePos(i){ return { u: 40 + i*STEP.x*0.86, v: 40 + i*STEP.y*0.46 }; }

/* rounded polygon — keycaps have soft corners in the reference */
function polyRound(ctx, pts, r){
  ctx.beginPath();
  for(let i = 0; i < pts.length; i++){
    const a = pts[i], b = pts[(i+1)%pts.length], c = pts[(i+2)%pts.length];
    if(i === 0){
      const d = Math.hypot(b.x-a.x, b.y-a.y) || 1;
      ctx.moveTo(a.x + (b.x-a.x)/d*r, a.y + (b.y-a.y)/d*r);
    }
    ctx.arcTo(b.x, b.y, c.x, c.y, r);
  }
  ctx.closePath();
}

function quad(ctx, p, fill, stroke){
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  for(let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
  ctx.closePath();
  if(fill){ ctx.fillStyle = fill; ctx.fill(); }
  if(stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
}

/* text laid IN the top plane, sheared by the same basis as the geometry */
function planeText(ctx, u, v, h, str, col, size, weight){
  ctx.save();
  ctx.transform(EX.x, EX.y, EY.x, EY.y, 0, -(h||0));
  ctx.font = (weight||500) + ' ' + size + 'px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, u, v);
  ctx.restore();
}

function keycap(ctx, ou, ov, L, D, H, pal, label, lift){
  const h = H + (lift||0);
  const T = [pr(ou,ov,h), pr(ou+L,ov,h), pr(ou+L,ov+D,h), pr(ou,ov+D,h)];
  const B = [pr(ou,ov,0), pr(ou+L,ov,0), pr(ou+L,ov+D,0), pr(ou,ov+D,0)];

  quad(ctx, [T[1],T[2],B[2],B[1]], pal.side,     pal.line);   /* right face */
  quad(ctx, [T[3],T[2],B[2],B[3]], pal.sideDark, pal.line);   /* front face */
  ctx.fillStyle = pal.foot;
  quad(ctx, [B[3],B[2],{x:B[2].x,y:B[2].y+3},{x:B[3].x,y:B[3].y+3}], pal.foot, null);

  polyRound(ctx, T, 9);
  ctx.fillStyle = pal.top; ctx.fill();
  ctx.strokeStyle = pal.line; ctx.lineWidth = 1.6; ctx.stroke();

  /* pale band across the face, a third of the way down */
  ctx.save(); polyRound(ctx, T, 9); ctx.clip();
  quad(ctx, [pr(ou,ov+D*0.34,h), pr(ou+L,ov+D*0.34,h),
             pr(ou+L,ov+D*0.50,h), pr(ou,ov+D*0.50,h)], pal.band, null);
  ctx.restore();

  /* three tick marks, upper-left */
  for(let i = 0; i < 3; i++){
    const p0 = pr(ou+14+i*6, ov+9, h), p1 = pr(ou+10+i*6, ov+22, h);
    ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(p1.x,p1.y);
    ctx.strokeStyle = pal.tick; ctx.lineWidth = 1.4; ctx.stroke();
  }
  /* small glyph, lower-centre */
  planeText(ctx, ou+18, ov+D*0.78, h, '∞', pal.glyph, 13, 400);
  if(label) planeText(ctx, ou+40, ov+D*0.40, h, label, pal.label, 17, 500);
}

function ghostCap(ctx, ou, ov, L, D, label, dim){
  const T = [pr(ou,ov,0), pr(ou+L,ov,0), pr(ou+L,ov+D,0), pr(ou,ov+D,0)];
  polyRound(ctx, T, 8);
  ctx.strokeStyle = dim ? KB.ghost : '#c8c8c2';
  ctx.lineWidth = 1.3; ctx.stroke();
  planeText(ctx, ou+16, ov+D*0.55, 0, label, KB.ghostTxt, 13, 400);
}

function railPath(ctx){
  const s0 = stagePos(0), s5 = stagePos(KB_STAGES.length-1);
  const u0 = s0.u - 86, v0 = s0.v + KD*0.5;
  const u1 = s5.u + KL + 96, v1 = s5.v + KD*0.5;
  const RW = 30;
  const T = [pr(u0,v0,0), pr(u1,v1,0), pr(u1,v1+RW,0), pr(u0,v0+RW,0)];
  const B = [pr(u0,v0,-14), pr(u1,v1,-14), pr(u1,v1+RW,-14), pr(u0,v0+RW,-14)];
  quad(ctx, [T[3],T[2],B[2],B[3]], KB.railSide, KB.line);
  quad(ctx, [T[1],T[2],B[2],B[1]], KB.railFoot, KB.line);
  polyRound(ctx, T, 4); ctx.fillStyle = KB.railTop; ctx.fill();
  ctx.strokeStyle = KB.line; ctx.lineWidth = 1.6; ctx.stroke();
  /* arrowhead at the Development end */
  const a = pr(u0-8, v0+RW*0.5, 0), b1 = pr(u0+34, v0-6, 0), b2 = pr(u0+34, v0+RW+6, 0);
  quad(ctx, [a,b1,b2], KB.railTop, KB.line);
  planeText(ctx, u0+6,  v0+RW+30, 0, 'Development', '#8a8a84', 14, 500);
  planeText(ctx, u1-96, v1-16,    0, 'Production',  '#8a8a84', 14, 500);
}

function drawKB(){
  const c = document.getElementById('sc-kb'); if(!c) return;
  const dpr = Math.min(2, (typeof window!=='undefined' && window.devicePixelRatio) || 1);
  if(c.width !== Math.round(KBW*dpr)){ c.width = Math.round(KBW*dpr); c.height = Math.round(KBH*dpr); }
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,KBW,KBH);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  ctx.save();
  ctx.translate(KBW/2, KBH/2);
  ctx.scale(KBCAM.z, KBCAM.z);
  ctx.translate(-KBW/2 - KBCAM.x, -KBH/2 - KBCAM.y);
  ctx.translate(60, 92);

  const cap = kbFocus >= 0 ? KB_CAPS[kbFocus] : null;
  const act = cap ? cap.s : -1;

  railPath(ctx);

  /* ghost field */
  KB_CAPS.forEach((cc,i)=>{ if(i !== kbFocus) ghostCap(ctx, cc.u, cc.v, 128, 52, cc.t, true); });

  /* connector, tucked under the keys */
  if(cap){
    const s = stagePos(cap.s);
    const p0 = pr(s.u + KL*0.5, s.v + KD, 0);
    const p1 = pr(cap.u + 64, cap.v, 0);
    ctx.beginPath(); ctx.moveTo(p0.x,p0.y);
    ctx.lineTo(p0.x, p1.y - 26); ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = KB.line; ctx.lineWidth = 1.4; ctx.stroke();
  }

  /* keycaps, far to near so the cascade overlaps correctly */
  for(let i = KB_STAGES.length - 1; i >= 0; i--){
    const p = stagePos(i);
    const live = i === act, done = act >= 0 && i < act;
    const pal = Object.assign({}, KB, {
      top:  live ? '#eaf3fb' : done ? '#eaf6f0' : KB.top,
      band: live ? KB.liveBand : done ? KB.doneBand : KB.band,
      label:live ? KB.live : done ? KB.done : KB.label
    });
    keycap(ctx, p.u, p.v, KL, KD, KH, pal, KB_STAGES[i], live ? 8 : 0);
  }

  /* the focused capability, solid and raised out of the field */
  if(cap){
    const pal = Object.assign({}, KB, { top:'#ffffff', band:'#eef4fa', label:KB.live });
    keycap(ctx, cap.u, cap.v, 128, 52, 16, pal, cap.t, 0);
  }
  ctx.restore();
}

function kbCam(i){
  if(i < 0) return { x:0, y:0, z:1 };
  const cap = KB_CAPS[i], s = stagePos(cap.s);
  const a = pr(s.u + KL*0.5, s.v + KD*0.5, KH);
  const b = pr(cap.u + 64,  cap.v + 26,   16);
  return { x:(a.x+b.x)/2 + 60 - KBW/2, y:(a.y+b.y)/2 + 92 - KBH/2, z:1.85 };
}

function kbSetFocus(i){
  if(i === kbFocus) return;
  kbFocus = i;
  const host = document.getElementById('kbhost');
  const T = document.getElementById('kbTitle'), B = document.getElementById('kbBody'),
        M = document.getElementById('kbMeta');
  if(T && host){
    const d = i >= 0 ? KB_CAPS[i] : null;
    host.classList.remove('is-in'); void host.offsetWidth;
    T.textContent = d ? d.t : 'The full delivery loop';
    B.textContent = d ? d.b : 'See how requirements, envelopes, gates, rollback and outcomes work together.';
    M.textContent = d ? ('Attaches to ' + KB_STAGES[d.s]) : 'Six stages';
    host.classList.add('is-in');
  }
  document.querySelectorAll('.kbkey').forEach((el,n)=>el.classList.toggle('on', n===i));

  const t = kbCam(i);
  if(REDUCED){ Object.assign(KBCAM, t); drawKB(); return; }
  const t0 = performance.now(), x0=KBCAM.x, y0=KBCAM.y, z0=KBCAM.z, D = 620;
  if(kbRAF) cancelAnimationFrame(kbRAF);
  const f = now => {
    const p = Math.min(1,(now-t0)/D), e = 1 - Math.pow(1-p, 3);
    KBCAM.x = x0+(t.x-x0)*e; KBCAM.y = y0+(t.y-y0)*e; KBCAM.z = z0+(t.z-z0)*e;
    drawKB();
    if(p < 1) kbRAF = requestAnimationFrame(f);
  };
  kbRAF = requestAnimationFrame(f);
}

function kbHit(cx, cy){
  const c = document.getElementById('sc-kb'); if(!c) return -1;
  const r = c.getBoundingClientRect(); if(!r.width) return -1;
  const px = (cx-r.left)/r.width*KBW, py = (cy-r.top)/r.height*KBH;
  /* screen -> world, then invert the axonometric basis to plane coords */
  const wx = (px - KBW/2)/KBCAM.z + KBW/2 + KBCAM.x - 60;
  const wy = (py - KBH/2)/KBCAM.z + KBH/2 + KBCAM.y - 92;
  const det = EX.x*EY.y - EY.x*EX.y;
  const u = ( wx*EY.y - wy*EY.x)/det;
  const v = (-wx*EX.y + wy*EX.x)/det;
  for(let i = 0; i < KB_CAPS.length; i++){
    const cc = KB_CAPS[i];
    if(u >= cc.u-6 && u <= cc.u+134 && v >= cc.v-6 && v <= cc.v+58) return i;
  }
  return -1;
}

function initKB(){
  const c = document.getElementById('sc-kb'); if(!c) return;
  const keys = document.getElementById('kbkeys');
  if(keys && !keys.children.length) KB_CAPS.forEach((cc,i)=>{
    const b = document.createElement('button');
    b.type='button'; b.className='kbkey'; b.textContent = cc.t;
    b.setAttribute('aria-label', cc.t + ' — attaches to ' + KB_STAGES[cc.s]);
    ['focus','click','pointerenter'].forEach(ev=>b.addEventListener(ev,()=>kbSetFocus(i)));
    keys.appendChild(b);
  });
  c.addEventListener('pointermove', e=>kbSetFocus(kbHit(e.clientX,e.clientY)));
  c.addEventListener('pointerleave', ()=>kbSetFocus(-1));
  c.addEventListener('pointerdown',  e=>kbSetFocus(kbHit(e.clientX,e.clientY)));
  drawKB();
}

'''
src = src[:a] + new + src[b:]
src = src.replace('  buildDigestGrid(); buildMeters(); nav(); choreograph(); seqMap();',
                  '  buildDigestGrid(); buildMeters(); nav(); choreograph(); initKB();')
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('keyboard engine written; old map removed:', 'seqMap' not in src)
