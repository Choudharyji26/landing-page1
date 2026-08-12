
/* ============================================================
   PIXEL ENGINE
   Every scene is drawn at low resolution (one canvas pixel = one
   art pixel) and upscaled by CSS with image-rendering:pixelated.
   That is the only way to get true pixel art on the web — never
   scale an image down, always author small and blow it up.

   These scenes are PLACEHOLDERS standing in for commissioned art.
   They exist so you can judge composition, palette, dither and
   the text-over-sky relationship before paying an illustrator.
   ============================================================ */

/* ---- ordered dither -------------------------------------------------
   4x4 Bayer matrix. This is the single detail that separates
   "authored pixel art" from "a theme". Cofounder's grass and clouds
   dissolve into scattered squares — they never fade with a gradient.
   Coverage runs 0..1 across the band; a pixel is painted when the
   coverage exceeds that pixel's threshold in the matrix.
   ------------------------------------------------------------------ */
const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const thr = (x,y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

/* paint `color` over rows y0..y1 with coverage ramping 0->1 (dir=1)
   or 1->0 (dir=-1). Used to dissolve a scene into the page canvas. */
function ditherBand(g, w, y0, y1, color, dir){
  const span = Math.max(1, y1 - y0 - 1);
  const r = rng(0xD1DDE2);
  g.fillStyle = color;
  for(let y = y0; y < y1; y++){
    let t = (y - y0) / span;
    if(dir < 0) t = 1 - t;
    t = t * t * (3 - 2 * t);              // smoothstep — softer ramp
    for(let x = 0; x < w; x++){
      // jitter breaks up the Bayer regularity. Without it the 50%
      // zone renders as a perfect checkerboard, which reads as a
      // woven band rather than a dissolve.
      if(t + (r() - .5) * .22 > thr(x, y)) g.fillRect(x, y, 1, 1);
    }
  }
}

/* dithered blend between two flat colours across rows y0..y1 */
function ditherMix(g, w, y0, y1, from, to){
  g.fillStyle = from; g.fillRect(0, y0, w, y1 - y0);
  ditherBand(g, w, y0, y1, to, 1);
}

/* deterministic PRNG so scenes are identical on every load */
function rng(seed){ let s = seed >>> 0;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; };
}

function surface(id){
  const c = document.getElementById(id);
  if(!c) return null;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return { c, g, w: c.width, h: c.height };
}

/* banded sky with dithered seams — the 16-bit sky recipe */
function sky(g, w, top, bottom, bands){
  const n = bands.length, span = bottom - top, h = span / n;
  for(let i = 0; i < n; i++){
    const y0 = Math.round(top + i * h), y1 = Math.round(top + (i + 1) * h);
    g.fillStyle = bands[i]; g.fillRect(0, y0, w, y1 - y0);
  }
  for(let i = 0; i < n - 1; i++){          // dissolve each seam
    const seam = Math.round(top + (i + 1) * h);
    const b = Math.max(3, Math.round(h * 0.55));
    ditherBand(g, w, seam - b, seam, bands[i + 1], 1);
  }
}

/* ── organic mass renderer ───────────────────────────────────────
   Builds a union of circular lobes into a bitmask, then shades each
   pixel by how deep it sits inside its own column. That vertical
   depth is what turns a blob into a lit FORM — the single thing my
   first pass was missing. Band boundaries are Bayer-dithered so the
   shading reads as pixel art rather than posterisation.
   ---------------------------------------------------------------- */
function mass(g, lobes, ramp, stops, seed){
  let x0=1e9, x1=-1e9, y0=1e9, y1=-1e9;
  for(const [lx,ly,lr] of lobes){
    x0=Math.min(x0,lx-lr); x1=Math.max(x1,lx+lr);
    y0=Math.min(y0,ly-lr); y1=Math.max(y1,ly+lr);
  }
  x0=Math.floor(x0); x1=Math.ceil(x1); y0=Math.floor(y0); y1=Math.ceil(y1);
  const W=x1-x0, H=y1-y0;
  if(W<=0||H<=0||W>2000||H>2000) return;
  const mask=new Uint8Array(W*H);
  for(const [lx,ly,lr] of lobes){
    const r2=lr*lr;
    for(let y=Math.floor(ly-lr); y<=Math.ceil(ly+lr); y++){
      const dy=y-ly, hw=Math.sqrt(Math.max(0,r2-dy*dy));
      for(let x=Math.floor(lx-hw); x<=Math.ceil(lx+hw); x++){
        const mx=x-x0, my=y-y0;
        if(mx>=0&&mx<W&&my>=0&&my<H) mask[my*W+mx]=1;
      }
    }
  }
  // column extents, so depth is measured within each column's own run
  const top=new Int16Array(W).fill(-1), bot=new Int16Array(W).fill(-1);
  for(let mx=0; mx<W; mx++){
    for(let my=0; my<H; my++) if(mask[my*W+mx]){ top[mx]=my; break; }
    for(let my=H-1; my>=0; my--) if(mask[my*W+mx]){ bot[mx]=my; break; }
  }
  for(let my=0; my<H; my++){
    for(let mx=0; mx<W; mx++){
      if(!mask[my*W+mx]) continue;
      const t=top[mx], b=bot[mx];
      let d=(my-t)/Math.max(1,b-t);
      d += (thr(mx,my)-.5)*.14;                 // dithered band edges
      let ci=stops.length;
      for(let i=0;i<stops.length;i++) if(d<stops[i]){ ci=i; break; }
      g.fillStyle = ramp[Math.min(ci, ramp.length-1)];
      g.fillRect(x0+mx, y0+my, 1, 1);
    }
  }
}

/* big pixel cumulus — the signature element of this whole register */
function cumulus(g, cx, cy, s, seed, ramp){
  const r=rng(seed), lobes=[], n=6+Math.floor(r()*3);
  for(let i=0;i<n;i++){
    const t=n===1?.5:i/(n-1);
    lobes.push([ cx+(t-.5)*s*2.5,
                 cy-Math.sin(t*Math.PI)*s*.52-r()*s*.22,
                 s*(.30+Math.sin(t*Math.PI)*.48+r()*.16) ]);
  }
  lobes.push([cx, cy+s*.14, s*.95]);            // the body that unifies them
  lobes.push([cx-s*.9, cy+s*.2, s*.55]);
  lobes.push([cx+s*.9, cy+s*.18, s*.6]);
  mass(g, lobes, ramp||['#ffffff','#eef7fe','#cfe6f7','#a8cfe9'], [.44,.68,.87], seed);
}

/* tree canopy — same renderer, greener ramp, rougher silhouette */
function canopy(g, cx, cy, s, seed, ramp){
  const r=rng(seed), lobes=[], n=9+Math.floor(r()*5);
  for(let i=0;i<n;i++){
    const a=r()*Math.PI*2, rad=r();
    lobes.push([ cx+Math.cos(a)*s*rad*1.15,
                 cy+Math.sin(a)*s*rad*.72,
                 s*(.26+r()*.30) ]);
  }
  mass(g, lobes, ramp||['#8ed36a','#63b449','#448f34','#2e6d26','#1f4f1c'], [.20,.42,.64,.84], seed);
}

function stars(g, w, h, n, seed){
  const r = rng(seed);
  for(let i = 0; i < n; i++){
    const x = Math.floor(r() * w), y = Math.floor(r() * h);
    const v = r();
    g.fillStyle = v > .8 ? '#fff8e6' : v > .5 ? '#cdd4f0' : '#8f96bd';
    g.fillRect(x, y, 1, 1);
  }
}

const CANVAS_COL = '#f2f1ec';

/* ═══════ SCENE 01 — "THE SIGNAL STATION" (hero) ══════════════════
   A lighthouse on a coastal headland, bright midday.

   Deliberately NOT a park meadow. The first version of this scene was
   the reference site's composition with the props swapped — same lawn,
   same skyline, same tree framing the right, same laptop in the grass.
   That is a reskin, not a different landscape.

   A lighthouse is infrastructure whose entire purpose is proving
   position and safe passage. Different geometry (sea horizon, vertical
   tower, cliff), different palette (teal ocean, ochre rock, white
   masonry), same 16-bit anime daylight craft.
   ================================================================ */
function sceneHeadland(){
  const s = surface('sc-forge'); if(!s) return;
  const { g, w, h } = s;
  const HZ = 132;

  /* coastline: a promontory bulging seaward around x=400, where the
     lighthouse stands. A straight coast would read as a flat band. */
  const coastY = x => Math.round(
    204 - 44 * Math.exp(-Math.pow((x - 400) / 100, 2)) - (x / w) * 9 + Math.sin(x / 57) * 2
  );

  /* ---- sky ---- */
  sky(g, w, 0, HZ + 4,
      ['#1f7fcc','#2c8cd6','#3b9ae0','#4fabe8','#68baee','#84cbf3','#a2daf7','#bfe6fa']);

  cumulus(g,  74, 52, 29, 1201);
  cumulus(g, 196, 32, 23, 3307);
  cumulus(g, 330, 60, 31, 5501);
  cumulus(g, 452, 30, 25, 7717);
  cumulus(g, 128, 98, 15, 9109, ['#ffffff','#eaf5fe','#d3e9f8','#b6d9ee']);
  cumulus(g, 268, 106, 13, 4241, ['#ffffff','#eaf5fe','#d3e9f8','#b6d9ee']);

  /* gulls — three, different sizes, never in a row */
  [[96,74,2],[118,64,1],[212,88,2],[356,46,1]].forEach(([gx,gy,gs])=>{
    g.fillStyle = '#f4f8fb';
    g.fillRect(gx, gy, gs, gs); g.fillRect(gx+gs, gy-gs, gs, gs);
    g.fillRect(gx+gs*2, gy, gs, gs); g.fillRect(gx-gs, gy-gs, gs, gs);
  });

  /* ---- sea: horizontal depth bands, hazy at the horizon ---- */
  const seaBands = [['#8cc2de',HZ],['#5ea6cc',HZ+7],['#4491bc',HZ+17],
                    ['#357da8',HZ+29],['#2a6b93',HZ+44],['#215a7e',HZ+62]];
  seaBands.forEach(([c,y])=>{ g.fillStyle=c; g.fillRect(0,y,w,h-y); });
  for(let i=1;i<seaBands.length;i++)
    ditherBand(g, w, seaBands[i][1]-7, seaBands[i][1], seaBands[i][0], 1);

  /* whitecaps — denser and longer nearer the viewer */
  const sr = rng(2468);
  for(let i=0;i<340;i++){
    const cy = HZ + 3 + Math.floor(Math.pow(sr(), .7) * 108);
    const cx = Math.floor(sr()*w);
    if(cy >= coastY(cx) - 2) continue;
    const dep = (cy-HZ)/108, len = 2 + Math.floor(dep*4);
    g.fillStyle = sr() > .45 ? '#ffffff' : '#cfe9f7';
    g.fillRect(cx, cy, len, 1);
  }

  /* a small boat with a wake, and a green cleared pennant */
  const OX = 148, OY = 176;
  g.fillStyle = 'rgba(255,255,255,.55)';
  for(let i=0;i<26;i++) g.fillRect(OX-4-i, OY+5+Math.round(i*.16), 3, 1);
  g.fillStyle = '#f4efe2'; g.fillRect(OX, OY+2, 19, 4);
  g.fillStyle = '#c9c2b0'; g.fillRect(OX+2, OY+6, 15, 2);
  g.fillStyle = '#6b4a2c'; g.fillRect(OX+9, OY-9, 2, 11);
  g.fillStyle = '#2f7a56'; g.fillRect(OX+11, OY-9, 7, 4);

  /* ---- land: cliff rock, then grass ---- */
  const CLIFF = 26;                        // deep enough to read as a cliff,
  for(let x=0; x<w; x++){                  // not a brown stripe
    const cy = coastY(x), jag = Math.round(Math.sin(x/13)*1.6 + Math.sin(x/31)*2.2);
    g.fillStyle = '#ffffff'; g.fillRect(x, cy-2, 1, 3);            // surf line
    g.fillStyle = '#cfe9f7'; g.fillRect(x, cy+1, 1, 2);
    g.fillStyle = '#b8a68c'; g.fillRect(x, cy+2, 1, 7 + jag);      // lit rock
    g.fillStyle = '#9c8a70'; g.fillRect(x, cy+8 + jag, 1, 8);
    g.fillStyle = '#7d6c55'; g.fillRect(x, cy+15 + jag, 1, 7);
    g.fillStyle = '#5e4f3c'; g.fillRect(x, cy+20 + jag, 1, 5);     // shaded base
    g.fillStyle = '#67b046'; g.fillRect(x, cy + CLIFF + jag, 1, h - cy - CLIFF - jag);
  }
  /* strata: horizontal bedding lines are what say "cliff" rather than "wall" */
  const rr = rng(1357);
  for(let band = 0; band < 4; band++){
    const off = 5 + band * 5;
    for(let x = 0; x < w; x++){
      if(rr() > .82) continue;
      const cy = coastY(x), jag = Math.round(Math.sin(x/13)*1.6 + Math.sin(x/31)*2.2);
      g.fillStyle = band % 2 ? '#6e5f49' : '#c4b295';
      g.fillRect(x, cy + off + jag + Math.round(Math.sin(x/41 + band)*1.5), 1, 1);
    }
  }
  for(let i=0;i<1300;i++){
    const x=Math.floor(rr()*w), cy=coastY(x);
    const jag=Math.round(Math.sin(x/13)*1.6+Math.sin(x/31)*2.2);
    const y=cy+2+Math.floor(rr()*(CLIFF-3))+jag, v=rr();
    g.fillStyle = v>.74?'#c4b295' : v>.42?'#8a7860' : '#544634';
    g.fillRect(x,y,1,1+(v>.9?1:0));
  }
  /* grass bands receding to the foreground */
  const gb=[['#67b046',16],['#559a3a',34],['#45882e',56],['#358024',80],['#2b6a1e',104]];
  gb.forEach(([c,off],bi)=>{
    g.fillStyle=c;
    for(let x=0;x<w;x++){
      const y=coastY(x)+off+Math.round(Math.sin(x/48+bi)*3);
      if(y<h) g.fillRect(x,y,1,h-y);
    }
  });
  const gr = rng(6060);
  for(let i=0;i<2400;i++){
    const gx=Math.floor(gr()*w), base=coastY(gx)+14;
    const gy=base+Math.floor(gr()*(h-base));
    if(gy>=h) continue;
    const dep=Math.min(.99,(gy-base)/Math.max(1,h-base)), v=gr();
    const lite=['#8fcf62','#67b046','#559a3a','#45882e'][Math.floor(dep*4)]||'#358024';
    const dark=['#559a3a','#45882e','#358024','#2b6a1e'][Math.floor(dep*4)]||'#215516';
    g.fillStyle = v>.6?lite:dark;
    g.fillRect(gx,gy,1,v>.92?2:1);
  }
  for(let i=0;i<54;i++){
    const fx=Math.floor(gr()*w), base=coastY(fx)+20;
    const fy=base+Math.floor(gr()*(h-base-26)), v=gr();
    if(fy>=h-20) continue;
    g.fillStyle = v>.7?'#ffffff' : v>.4?'#ffe066' : '#e58fc0';
    g.fillRect(fx,fy,2,2);
  }

  /* ---- THE LIGHTHOUSE ------------------------------------------- */
  const TX = 400, TB = coastY(TX) + 16, TT = 58;

  g.fillStyle = 'rgba(30,60,25,.20)';                              // cast shadow
  for(let i=0;i<10;i++) g.fillRect(TX-30-i*4, TB+i*2, 40+i*6, 3);

  /* tapered tower — white masonry with two green bands */
  for(let y=TT; y<TB; y++){
    const t=(y-TT)/(TB-TT), hw=Math.round(8+t*8);
    const band = (t>.30&&t<.44)||(t>.66&&t<.80);
    g.fillStyle = band ? '#2f7a56' : '#f4f1e8';                    // body
    g.fillRect(TX-hw, y, hw*2, 1);
    g.fillStyle = band ? '#55c68d' : '#ffffff';                    // lit edge
    g.fillRect(TX-hw, y, 4, 1);
    g.fillStyle = band ? '#215c40' : '#c9c2b0';                    // shaded edge
    g.fillRect(TX+hw-4, y, 4, 1);
    if(!band && y%13===0){ g.fillStyle='#ded8c8'; g.fillRect(TX-hw+1,y,hw*2-2,1); }
  }
  /* gallery */
  g.fillStyle = '#5e5548'; g.fillRect(TX-16, TT-6, 32, 6);
  g.fillStyle = '#7a6f5e'; g.fillRect(TX-16, TT-6, 32, 2);
  for(let i=0;i<7;i++){ g.fillStyle='#4a4238'; g.fillRect(TX-14+i*5, TT-12, 2, 6); }
  g.fillStyle = '#4a4238'; g.fillRect(TX-16, TT-13, 32, 2);
  /* lamp room */
  g.fillStyle = '#3f4750'; g.fillRect(TX-11, TT-30, 22, 18);
  g.fillStyle = '#cfe6f7'; g.fillRect(TX-9, TT-28, 18, 14);
  g.fillStyle = '#a8cfe9'; g.fillRect(TX-9, TT-28, 18, 3);
  g.fillStyle = '#ffe9a8'; g.fillRect(TX-6, TT-25, 12, 9);
  g.fillStyle = '#ffd94a'; g.fillRect(TX-4, TT-23, 8, 6);
  g.fillStyle = '#ffffff'; g.fillRect(TX-2, TT-21, 4, 3);
  /* cap + finial */
  g.fillStyle = '#2f7a56';
  for(let i=0;i<7;i++) g.fillRect(TX-12+i, TT-37+i, 24-i*2, 2);
  g.fillStyle = '#4a4238'; g.fillRect(TX-1, TT-42, 2, 6);
  /* No beam. At midday a lighthouse beam is invisible, and the faint
     wedge just read as a smudge. The lit lamp carries it instead. */
  g.fillStyle = 'rgba(255,233,168,.30)';                  // halo on the glass
  g.fillRect(TX-13, TT-27, 26, 12);

  /* keeper's hut at the tower base */
  g.fillStyle = '#e8e3d6'; g.fillRect(TX+22, TB-20, 34, 20);
  g.fillStyle = '#c9c2b0'; g.fillRect(TX+22, TB-20, 34, 2);
  g.fillStyle = '#2f7a56'; g.fillRect(TX+19, TB-26, 40, 7);
  g.fillStyle = '#55c68d'; g.fillRect(TX+19, TB-26, 40, 2);
  g.fillStyle = '#6b4a2c'; g.fillRect(TX+35, TB-11, 8, 11);
  g.fillStyle = '#cfe6f7'; g.fillRect(TX+26, TB-15, 6, 6); g.fillRect(TX+47, TB-15, 6, 6);

  /* ---- signal pennants strung between two posts on the turf ----
     Previously run from the lighthouse gallery down to a post, which
     cut a hard diagonal across the whole frame and read as a zip-line. */
  const PY = coastY(300) + 46;
  g.fillStyle = '#6b4a2c'; g.fillRect(236, PY - 30, 4, 42); g.fillRect(366, PY - 26, 4, 38);
  g.fillStyle = '#4a331e'; g.fillRect(236, PY - 30, 2, 42); g.fillRect(366, PY - 26, 2, 38);
  g.fillStyle = 'rgba(60,44,26,.55)';
  for(let i = 0; i <= 130; i++){
    const t = i / 130, sag = Math.sin(t * Math.PI) * 11;
    g.fillRect(236 + i, Math.round(PY - 29 + t * 4 + sag), 1, 1);
  }
  for(let i = 1; i < 8; i++){
    const t = i / 8, sag = Math.sin(t * Math.PI) * 11;
    const px = Math.round(236 + t * 130), py = Math.round(PY - 29 + t * 4 + sag);
    g.fillStyle = 'rgba(40,70,35,.16)'; g.fillRect(px + 1, py + 2, 10, 13);
    g.fillStyle = '#fbf7ec'; g.fillRect(px, py + 1, 10, 13);
    g.fillStyle = '#ded5c0'; g.fillRect(px, py + 1, 10, 2);
    g.fillStyle = '#b3ab96';
    for(let ln = 0; ln < 3; ln++) g.fillRect(px + 2, py + 5 + ln * 3, 6, 1);
    g.fillStyle = '#2f7a56'; g.fillRect(px + 7, py + 10, 3, 3);
  }

  /* ---- foreground: survey marker with a wax seal ---- */
  const MX=118, MY=h-78;
  g.fillStyle='rgba(30,60,25,.22)'; g.fillRect(MX-4, MY+40, 34, 5);
  g.fillStyle='#8a7860'; g.fillRect(MX, MY, 24, 42);
  g.fillStyle='#b8a68c'; g.fillRect(MX, MY, 7, 42);
  g.fillStyle='#5e4f3c'; g.fillRect(MX+19, MY, 5, 42);
  g.fillStyle='#a89f88'; g.fillRect(MX-3, MY-5, 30, 6);
  g.fillStyle='#c9c2b0'; g.fillRect(MX-3, MY-5, 30, 2);
  g.fillStyle='#7a2723'; g.fillRect(MX+6, MY+13, 13, 13);
  g.fillStyle='#b23b34'; g.fillRect(MX+7, MY+14, 11, 11);
  g.fillStyle='#d1524a'; g.fillRect(MX+8, MY+15, 8, 8);
  g.fillStyle='#f7e4c8';
  g.fillRect(MX+10, MY+19, 2, 2); g.fillRect(MX+12, MY+17, 2, 2); g.fillRect(MX+14, MY+15, 2, 2);

  /* windswept coastal scrub across the bottom, partly dissolved */
  const sh = rng(9393);
  for(let i=0;i<20;i++){
    canopy(g, -12 + i*28 + Math.round(sh()*14), h-22+Math.round(sh()*14),
           12+Math.round(sh()*15), 2200+i,
           ['#45882e','#358024','#2b6a1e','#1d4a14','#13320e']);
  }

  ditherBand(g, w, h-34, h, CANVAS_COL, 1);
}

/* ═══════ SCENE 02 — CONTROL ROOM (Loop) ════════════════════════ */
function sceneControl(){
  const s = surface('sc-control'); if(!s) return;
  const { g, w, h } = s;
  g.fillStyle = '#0e1117'; g.fillRect(0, 0, w, h);
  ditherMix(g, w, 0, 26, '#0a0c11', '#0e1117');

  // back wall panelling
  g.fillStyle = '#141821';
  for(let x = 0; x < w; x += 16) g.fillRect(x, 20, 14, 74);

  // bank of CRTs — six, one per Loop stage
  const stages = [['#2f7a56','#55c68d'],['#2f7a56','#55c68d'],['#2f7a56','#55c68d'],
                  ['#1c5c96','#4a9fd8'],['#3a3f4a','#6a7180'],['#3a3f4a','#6a7180']];
  for(let i = 0; i < 6; i++){
    const cx = 24 + (i % 3) * 94, cy = 30 + Math.floor(i / 3) * 44;
    g.fillStyle = '#20252f'; g.fillRect(cx, cy, 72, 36);          // bezel
    g.fillStyle = '#0b0d12'; g.fillRect(cx + 4, cy + 4, 64, 26);  // tube
    const [dim, lit] = stages[i];
    g.fillStyle = dim; g.fillRect(cx + 6, cy + 6, 60, 22);
    g.fillStyle = lit;
    for(let ln = 0; ln < 5; ln++){                                // scanline content
      const lw = 12 + ((i * 7 + ln * 13) % 42);
      g.fillRect(cx + 8, cy + 8 + ln * 4, lw, 2);
    }
    g.fillStyle = 'rgba(0,0,0,.25)';                              // CRT scanlines
    for(let sy = cy + 4; sy < cy + 30; sy += 2) g.fillRect(cx + 4, sy, 64, 1);
    g.fillStyle = '#161a22'; g.fillRect(cx + 30, cy + 36, 12, 4);
  }

  // No operator figure. The silhouette read as a blob against the
  // screens, and an unattended room is truer to the section anyway —
  // the kernel governs, it does not sit at a desk.

  // desk
  g.fillStyle = '#1a1f28'; g.fillRect(0, 122, w, 12);
  g.fillStyle = '#262d3b'; g.fillRect(0, 122, w, 2);
  g.fillStyle = '#12161d'; g.fillRect(0, 134, w, h - 134);

  // keyboards + patch panel — fills what was dead space
  for(let i = 0; i < 3; i++){
    const kx = 30 + i * 94;
    g.fillStyle = '#232a36'; g.fillRect(kx, 138, 56, 12);
    g.fillStyle = '#39424f';
    for(let ky = 140; ky < 149; ky += 3)
      for(let kk = kx + 2; kk < kx + 54; kk += 4) g.fillRect(kk, ky, 3, 2);
  }
  // status LEDs along the rack lip
  const lr = rng(606);
  for(let x = 8; x < w; x += 10){
    const v = lr();
    g.fillStyle = v > .75 ? '#55c68d' : v > .55 ? '#4a9fd8' : '#2a3140';
    g.fillRect(x, 128, 3, 2);
  }
  // cable runs down the front
  g.fillStyle = '#171d27';
  for(let x = 6; x < w; x += 19) g.fillRect(x, 150, 2, h - 150);

  ditherBand(g, w, h - 26, h, CANVAS_COL, 1);
}

/* ═══════ SCENE 03 — EPHEMERAL WORKER BOOTH ═════════════════════ */
function sceneBooth(){
  const s = surface('sc-booth'); if(!s) return;
  const { g, w, h } = s;
  g.fillStyle = '#101319'; g.fillRect(0, 0, w, h);
  ditherMix(g, w, 0, 20, '#0b0e13', '#101319');

  // floor grid — the isolation plane
  g.fillStyle = '#171c25';
  for(let x = 0; x < w; x += 12) g.fillRect(x, 86, 1, h - 86);
  for(let y = 86; y < h; y += 6) g.fillRect(0, y, w, 1);

  // conveyor in / out
  g.fillStyle = '#1c222c'; g.fillRect(0, 74, 92, 8); g.fillRect(228, 74, w - 228, 8);
  g.fillStyle = '#2b3340';
  for(let x = 2; x < 92; x += 8) g.fillRect(x, 76, 4, 4);
  for(let x = 230; x < w; x += 8) g.fillRect(x, 76, 4, 4);

  // work order going in
  g.fillStyle = '#4a9fd8'; g.fillRect(62, 68, 10, 6);
  // sealed receipt coming out
  g.fillStyle = '#f4efe2'; g.fillRect(250, 66, 9, 10);
  g.fillStyle = '#55c68d'; g.fillRect(252, 69, 5, 2);

  // the glass booth — lit from inside so it reads against the dark floor
  const BX = 108, BY = 26, BW = 104, BH = 60;
  g.fillStyle = 'rgba(74,159,216,.16)'; g.fillRect(BX, BY, BW, BH);
  g.fillStyle = '#46586e';
  g.fillRect(BX, BY, BW, 2); g.fillRect(BX, BY + BH - 2, BW, 2);
  g.fillRect(BX, BY, 2, BH); g.fillRect(BX + BW - 2, BY, 2, BH);
  g.fillStyle = 'rgba(140,196,236,.22)';                 // glass sheen
  for(let i = 0; i < 5; i++) g.fillRect(BX + 8 + i * 18, BY + 2, 3, BH - 4);

  // terminal inside
  g.fillStyle = '#232b38'; g.fillRect(BX + 32, BY + 20, 40, 26);
  g.fillStyle = '#0b0d12'; g.fillRect(BX + 35, BY + 23, 34, 18);
  g.fillStyle = '#55c68d';
  for(let ln = 0; ln < 4; ln++) g.fillRect(BX + 37, BY + 25 + ln * 4, 8 + ((ln * 11) % 24), 2);
  g.fillStyle = '#46586e'; g.fillRect(BX + 46, BY + 46, 12, 4);

  // light spill onto the floor beneath the booth
  g.fillStyle = 'rgba(74,159,216,.07)';
  for(let i = 0; i < 6; i++) g.fillRect(BX - i * 5, BY + BH + i * 3, BW + i * 10, 3);

  // "ephemeral" — the booth's own top edge dissolves upward
  ditherBand(g, w, BY, BY + 16, '#101319', 1);

  ditherBand(g, w, h - 30, h, CANVAS_COL, 1);
}

/* ═══════ SCENE 04 — SEA BAND (CTA) ═════════════════════════════
   Open sky over water, with the headland and its lighthouse small on
   the far right. Coherent with the hero's world.

   The previous version copied the reference site's move directly:
   flat blue with tree foliage overhanging the top-right. Same slab,
   same framing device. Replaced.
   ================================================================ */
function sceneSeaBand(){
  const s = surface('sc-vault'); if(!s) return;
  const { g, w, h } = s;
  const SEA = Math.round(h * 0.66);

  sky(g, w, 0, SEA + 4, ['#2b8fe8','#3398ec','#3ba1f0','#46aaf3','#57b6f6','#6cc2f9']);

  cumulus(g,  96, 92, 24, 6161, ['#f4fafe','#e6f2fc','#d2e8f9','#bfdcf5']);
  cumulus(g, 268, 62, 19, 8383, ['#f4fafe','#e6f2fc','#d2e8f9','#bfdcf5']);
  cumulus(g, 408, 100, 16, 2929, ['#f4fafe','#e6f2fc','#d2e8f9','#bfdcf5']);

  [[132,64,2],[158,54,1],[344,44,2],[372,52,1],[218,120,1]].forEach(([gx,gy,gs])=>{
    g.fillStyle = '#f4f8fb';
    g.fillRect(gx,gy,gs,gs); g.fillRect(gx+gs,gy-gs,gs,gs);
    g.fillRect(gx+gs*2,gy,gs,gs); g.fillRect(gx-gs,gy-gs,gs,gs);
  });

  /* sea */
  const bands=[['#8cc2de',SEA],['#5ea6cc',SEA+6],['#4491bc',SEA+15],
               ['#357da8',SEA+26],['#2a6b93',SEA+40]];
  bands.forEach(([c,y])=>{ g.fillStyle=c; g.fillRect(0,y,w,h-y); });
  for(let k=1;k<bands.length;k++) ditherBand(g,w,bands[k][1]-6,bands[k][1],bands[k][0],1);
  const sr=rng(1717);
  for(let k=0;k<200;k++){
    const cy=SEA+2+Math.floor(Math.pow(sr(),.7)*(h-SEA-6)), cx=Math.floor(sr()*w);
    g.fillStyle = sr()>.45?'#ffffff':'#cfe9f7';
    g.fillRect(cx,cy,2+Math.floor(((cy-SEA)/(h-SEA))*4),1);
  }

  /* the headland, small and far right — a callback, not the subject */
  const HX=452, HB=SEA+2;
  for(let x=HX-72;x<w;x++){
    const t=Math.max(0,(x-(HX-72))/72);
    const top=HB-Math.round(Math.pow(t,.7)*30);
    g.fillStyle='#8a7860'; g.fillRect(x,top,1,HB-top+3);
    g.fillStyle='#4f9a37'; g.fillRect(x,top,1,Math.max(1,Math.round(6*t)));
  }
  const TT=HB-30-38, TX=HX+18;
  for(let y=TT;y<HB-30;y++){
    const t=(y-TT)/38, hw=Math.round(3+t*2);
    const band=(t>.34&&t<.5);
    g.fillStyle= band?'#2f7a56':'#f4f1e8'; g.fillRect(TX-hw,y,hw*2,1);
    g.fillStyle= band?'#215c40':'#c9c2b0'; g.fillRect(TX+hw-2,y,2,1);
  }
  g.fillStyle='#3f4750'; g.fillRect(TX-5,TT-8,10,8);
  g.fillStyle='#ffd94a'; g.fillRect(TX-3,TT-6,6,5);
  g.fillStyle='#2f7a56'; g.fillRect(TX-6,TT-11,12,3);

  /* dissolves first, so nothing painted after gets eaten */
  ditherBand(g, w, 0, 44, CANVAS_COL, -1);
  ditherBand(g, w, h-26, h, CANVAS_COL, 1);
}

/* ═══════ SCENE 05 — HOLO SEAL ARTWORK (footer card) ════════════ */
function sceneSeal(){
  const s = surface('sc-seal'); if(!s) return;
  const { g, w, h } = s;
  sky(g, w, 0, h, ['#123047','#1a4a63','#2a6c7e','#47927f','#6fb489','#9dcf9b']);
  stars(g, w, 60, 40, 8181);

  // hills
  g.fillStyle = '#2c6b52';
  for(let x = 0; x < w; x++) g.fillRect(x, 196 + Math.round(Math.sin(x / 26) * 7), 1, h);
  g.fillStyle = '#1f5440';
  for(let x = 0; x < w; x++) g.fillRect(x, 214 + Math.round(Math.cos(x / 19) * 6), 1, h);

  // the certificate the seal is stamped onto
  g.fillStyle = 'rgba(12,20,28,.25)'; g.fillRect(44, 68, 156, 176);   // drop shadow
  g.fillStyle = '#f4efe2'; g.fillRect(38, 62, 156, 176);
  g.fillStyle = '#ded7c4'; g.fillRect(38, 62, 156, 3);
  g.fillStyle = '#b9b3a4';                                            // ruled text
  for(let ln = 0; ln < 5; ln++) g.fillRect(52, 78 + ln * 8, ln === 0 ? 84 : 128 - (ln % 3) * 22, 3);
  g.fillStyle = '#8f8877'; g.fillRect(52, 214, 60, 3); g.fillRect(52, 224, 40, 3);

  // the seal — a wax stamp with a check, struck over the certificate
  const CX = 138, CY = 168, R = 38;
  g.fillStyle = '#8f2f2a';
  for(let y = -R; y <= R; y++){
    const half = Math.floor(Math.sqrt(Math.max(0, R * R - y * y)));
    g.fillRect(CX - half, CY + y, half * 2, 1);
  }
  g.fillStyle = '#b23b34';
  for(let y = -R + 5; y <= R - 5; y++){
    const half = Math.floor(Math.sqrt(Math.max(0, (R - 5) * (R - 5) - y * y)));
    g.fillRect(CX - half, CY + y, half * 2, 1);
  }
  g.fillStyle = '#d1524a';
  for(let y = -R + 9; y <= R - 14; y++){
    const half = Math.floor(Math.sqrt(Math.max(0, (R - 11) * (R - 11) - y * y)));
    g.fillRect(CX - half, CY + y, half * 2, 1);
  }
  // notched edge
  g.fillStyle = '#7a2723';
  for(let a = 0; a < 24; a++){
    const th = a * Math.PI / 12;
    g.fillRect(CX + Math.round(Math.cos(th) * R) - 2, CY + Math.round(Math.sin(th) * R) - 2, 4, 4);
  }
  // check mark
  g.fillStyle = '#f7e4c8';
  for(let i = 0; i < 8; i++)  g.fillRect(CX - 16 + i, CY + i, 4, 4);
  for(let i = 0; i < 15; i++) g.fillRect(CX - 9 + i, CY + 7 - i, 4, 4);

  // ribbon tails, angled away under the seal so they read as ribbon
  g.fillStyle = '#7a2723';
  for(let i = 0; i < 30; i++){
    g.fillRect(CX - 12 - Math.round(i * .45), CY + 30 + i, 7, 1);
    g.fillRect(CX +  6 + Math.round(i * .45), CY + 30 + i, 7, 1);
  }

  // floating hex fragments — the digest, drifting off the page
  g.fillStyle = 'rgba(255,255,255,.34)';
  const r = rng(31337);
  for(let i = 0; i < 46; i++){
    const fx = Math.floor(r() * w), fy = Math.floor(r() * 190);
    if(fx > 30 && fx < 200 && fy > 55) continue;   // keep the sheet clean
    g.fillRect(fx, fy, 2, 2);
  }
}

/* ═══════ FOOTER STRIP — ledger tape ════════════════════════════ */
function sceneStrip(){
  const s = surface('sc-strip'); if(!s) return;
  const { g, w, h } = s;
  g.fillStyle = '#15171b'; g.fillRect(0, 0, w, h);
  ditherBand(g, w, 0, 14, CANVAS_COL, -1);
  g.fillStyle = 'rgba(255,255,255,.13)';                 // perforations
  for(let x = 3; x < w; x += 8) g.fillRect(x, h - 5, 3, 2);
  g.fillStyle = '#2f7a56';
  for(let x = 5; x < w; x += 44) g.fillRect(x, h - 11, 4, 4);
}

/* ═══════ MARKS & ICONS ═════════════════════════════════════════ */
/* ═══════ ISOMETRIC KEYBOARD ═════════════════════════════════════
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
const KL = 150, KD = 84, KH = 26;     /* length : depth : height */
/* The row advances along +u AND back along -v. That combination is
   what makes it climb more steeply than a key's own long axis, and
   what makes each key overlap the one behind it. Stepping along +u
   alone gives a flat row; stepping too far in -v buries them. */
const STEP = { u: 150, v: -26 };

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
  {t:'Requirements', s:0, b:'Every requirement carries an ID, an owner and an acceptance test. Nothing enters the build without one.'},
  {t:'Policy',       s:0, b:'Scope, providers and permitted effects are declared before a worker starts, not negotiated during.'},
  {t:'Journeys',     s:1, b:'Journeys map to acceptance criteria, and acceptance criteria map to bounded phases of work.'},
  {t:'Envelopes',    s:2, b:'Each phase carries a time and cost ceiling, plus an escalation rule for what happens at the edge.'},
  {t:'Attestation',  s:2, b:'Plans, approvals and test results are signed and bound to the exact code they describe.'},
  {t:'Gates',        s:3, b:'Unit, integration, policy and performance gates run against the exact SHA the plan named.'},
  {t:'Registry',     s:3, b:'Every build lands addressed by digest, so a deploy names an artifact rather than a branch.'},
  {t:'Rollback',     s:4, b:'Rollback is rehearsed before the deploy, and the rehearsal is part of the release receipt.'},
  {t:'Provenance',   s:4, b:'Each release resolves to the commit, the plan, the gates and the approvals that produced it.'},
  {t:'Outcomes',     s:5, b:'Production signal settles back into the run ledger, so the next plan starts from evidence.'}
];
const CAP_L = 118, CAP_D = 46;
/* Anchored to their own stage rather than hand-placed, so the field
   stays legible before any hover and never drifts off-canvas. */
(function(){
  const seen = {};
  KB_CAPS.forEach(c=>{
    const n = seen[c.s] = (seen[c.s]||0);
    const p = stagePos(c.s);
    c.u = p.u + 4 + n*84;
    c.v = p.v + 152 + n*74;
    seen[c.s]++;
  });
})();


const KBW = 1220, KBH = 620;
let kbFocus = -1, kbRAF = null;
const KBCAM = { x:0, y:0, z:1 };

/* project plane coords (u,v) at height h into screen space */
function pr(u, v, h){
  return { x: u*EX.x + v*EY.x, y: u*EX.y + v*EY.y - (h||0) };
}
function stagePos(i){ return { u: i*STEP.u, v: i*STEP.v }; }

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
  ctx.font = (weight||400) + ' ' + size + 'px VT323, ui-monospace, monospace';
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
  planeText(ctx, ou+16, ov+D*0.80, h, '\u221e', pal.glyph, 17, 400);
  if(label) planeText(ctx, ou+34, ov+D*0.42, h, label, pal.label, 24, 400);
}

function ghostCap(ctx, ou, ov, L, D, label, dim){
  const T = [pr(ou,ov,0), pr(ou+L,ov,0), pr(ou+L,ov+D,0), pr(ou,ov+D,0)];
  polyRound(ctx, T, 8);
  ctx.strokeStyle = dim ? KB.ghost : '#c8c8c2';
  ctx.lineWidth = 1.3; ctx.stroke();
  planeText(ctx, ou+14, ov+D*0.58, 0, label, KB.ghostTxt, 19, 400);
}

function railPath(ctx){
  const s0 = stagePos(0), s5 = stagePos(KB_STAGES.length-1);
  /* extend along the MARCH, not along +u alone — extending in u only
     flattened the rail and made it diverge from the staircase */
  const EXT = 0.62;
  const u0 = s0.u - STEP.u*EXT,        v0 = s0.v - STEP.v*EXT + KD*0.5;
  const u1 = s5.u + KL + STEP.u*EXT,   v1 = s5.v + STEP.v*EXT + KD*0.5;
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
}

/* Drawn after the keycaps — at rail-draw time the Learn key was
   landing on top of "Production" and eating the first letters. */
function railLabels(ctx){
  const s0 = stagePos(0), s5 = stagePos(KB_STAGES.length-1), EXT = 0.62, RW = 30;
  const u0 = s0.u - STEP.u*EXT,      v0 = s0.v - STEP.v*EXT + KD*0.5;
  const u1 = s5.u + KL + STEP.u*EXT, v1 = s5.v + STEP.v*EXT + KD*0.5;
  planeText(ctx, u0+10,  v0+RW+26, 0, 'Development', '#8a8a84', 20, 400);
  planeText(ctx, u1-104, v1+RW+42, 0, 'Production',  '#8a8a84', 20, 400);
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
  ctx.translate(74, 300);

  const cap = kbFocus >= 0 ? KB_CAPS[kbFocus] : null;
  const act = cap ? cap.s : -1;

  railPath(ctx);

  /* ghost field */
  KB_CAPS.forEach((cc,i)=>{ if(i !== kbFocus) ghostCap(ctx, cc.u, cc.v, CAP_L, CAP_D, cc.t, true); });

  /* connector, tucked under the keys */
  if(cap){
    const s = stagePos(cap.s);
    const p0 = pr(s.u + KL*0.5, s.v + KD, 0);
    const p1 = pr(cap.u + CAP_L*0.5, cap.v, 0);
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
    keycap(ctx, cap.u, cap.v, CAP_L, CAP_D, 15, pal, cap.t, 0);
  }
  railLabels(ctx);
  ctx.restore();
}

function kbCam(i){
  if(i < 0) return { x:0, y:0, z:1 };
  const cap = KB_CAPS[i], s = stagePos(cap.s);
  const a = pr(s.u + KL*0.5, s.v + KD*0.5, KH);
  const b = pr(cap.u + CAP_L*0.5, cap.v + CAP_D*0.5, 15);
  return { x:(a.x+b.x)/2 + 74 - KBW/2, y:(a.y+b.y)/2 + 300 - KBH/2, z:1.85 };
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
  const wx = (px - KBW/2)/KBCAM.z + KBW/2 + KBCAM.x - 74;
  const wy = (py - KBH/2)/KBCAM.z + KBH/2 + KBCAM.y - 300;
  const det = EX.x*EY.y - EY.x*EX.y;
  const u = ( wx*EY.y - wy*EY.x)/det;
  const v = (-wx*EX.y + wy*EX.x)/det;
  for(let i = 0; i < KB_CAPS.length; i++){
    const cc = KB_CAPS[i];
    if(u >= cc.u-6 && u <= cc.u+CAP_L+6 && v >= cc.v-6 && v <= cc.v+CAP_D+6) return i;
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

function markSeal(id){
  const s = surface(id); if(!s) return;
  const { g } = s;
  g.fillStyle = '#15171b'; g.fillRect(1, 1, 9, 9);
  g.fillStyle = '#f2f1ec';
  g.fillRect(3, 5, 1, 1); g.fillRect(4, 6, 1, 1);
  g.fillRect(5, 5, 1, 1); g.fillRect(6, 4, 1, 1); g.fillRect(7, 3, 1, 1);
  g.fillStyle = '#4a9fd8'; g.fillRect(9, 0, 2, 2);
}
function icoForge(){
  const s = surface('ico-forge'); if(!s) return; const { g } = s;
  g.fillStyle = '#2a221e'; g.fillRect(1, 6, 12, 6);
  g.fillStyle = '#1a1512'; g.fillRect(0, 4, 14, 2);
  g.fillStyle = '#d9631d'; g.fillRect(4, 8, 6, 4);
  g.fillStyle = '#ff9c3f'; g.fillRect(5, 9, 4, 3);
  g.fillStyle = '#ffd08a'; g.fillRect(6, 10, 2, 2);
  g.fillStyle = '#1a1512'; g.fillRect(9, 1, 3, 3);
}
function icoLoop(){
  const s = surface('ico-loop'); if(!s) return; const { g } = s;
  g.fillStyle = '#1c5c96';
  for(let a = 0; a < 26; a++){
    const th = a / 26 * Math.PI * 2;
    g.fillRect(7 + Math.round(Math.cos(th) * 5), 7 + Math.round(Math.sin(th) * 5), 2, 2);
  }
  g.fillStyle = '#4a9fd8'; g.fillRect(10, 1, 4, 4);
  g.fillStyle = '#15171b'; g.fillRect(6, 6, 3, 3);
}
function icoCap(){
  const s = surface('ico-cap'); if(!s) return; const { g } = s;
  const c = ['#15171b','#2f7a56','#1c5c96','#a8681c'];
  const at = [[1,1],[8,1],[1,8],[8,8]];
  at.forEach(([x, y], i) => { g.fillStyle = c[i]; g.fillRect(x, y, 5, 5); });
  g.fillStyle = 'rgba(21,23,27,.35)';
  g.fillRect(6, 3, 2, 1); g.fillRect(3, 6, 1, 2); g.fillRect(6, 10, 2, 1); g.fillRect(10, 6, 1, 2);
}

/* ============================================================
   HOLO TILT  —  <px-tilt>
   Publishes pointer position as CSS custom properties, exactly the
   way cofounder's <hover-tilt> publishes --hover-tilt-x/y and
   --gradient-x/y. All the visual work happens in CSS.
   ============================================================ */
class PxTilt extends HTMLElement{
  connectedCallback(){
    const max = parseFloat(this.dataset.max || '9');
    let frame = null, pending = null;

    const apply = () => {
      frame = null;
      const { x, y } = pending;
      this.style.setProperty('--tx', x.toFixed(4));
      this.style.setProperty('--ty', y.toFixed(4));
      this.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      this.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      this.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg');
      this.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
    };

    this.addEventListener('pointermove', e => {
      const r = this.getBoundingClientRect();
      pending = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      if(!frame) frame = requestAnimationFrame(apply);
    });
    this.addEventListener('pointerenter', () => {
      this.style.setProperty('--holo', '1');
      this.style.setProperty('--sc', '1.02');
    });
    this.addEventListener('pointerleave', () => {
      this.style.setProperty('--holo', '0');
      this.style.setProperty('--sc', '1');
      this.style.setProperty('--rx', '0deg');
      this.style.setProperty('--ry', '0deg');
    });
  }
}
if(!customElements.get('px-tilt')) customElements.define('px-tilt', PxTilt);

/* ============================================================
   DIGEST GRID
   Cofounder hides industry names in a letter matrix. Here the
   filler is hex, so the matrix reads as a digest, and the hidden
   words are the postconditions a receipt makes verifiable.
   Placement retries on collision so a word can never be corrupted.
   ============================================================ */
function buildDigestGrid(){
  const el = document.getElementById('dgrid'); if(!el) return;
  const COLS = 44, ROWS = 12;
  const HEX = '0123456789abcdef';
  const cells = new Array(COLS * ROWS).fill(null);
  const at = (r, c) => r * COLS + c;

  //  w1 identity · w2 verified state · w3 bounded effect
  const words = [
    { t:'PROVENANCE', r:1,  c:3,  d:'h', k:'w1' },
    { t:'RECEIPT',    r:3,  c:24, d:'h', k:'w2' },
    { t:'ROLLBACK',   r:5,  c:5,  d:'h', k:'w2' },
    { t:'EVIDENCE',   r:7,  c:28, d:'h', k:'w2' },
    { t:'ENVELOPE',   r:9,  c:12, d:'h', k:'w3' },
    { t:'IDEMPOTENT', r:0,  c:19, d:'v', k:'w3' },
    { t:'ATTESTED',   r:3,  c:1,  d:'v', k:'w1' },
    { t:'CANARY',     r:1,  c:37, d:'v', k:'w3' },
    { t:'SUBJECT',    r:5,  c:41, d:'v', k:'w1' },
    { t:'GATE',       r:8,  c:33, d:'v', k:'w2' }
  ];

  const fits = (t, r, c, d) => {
    if(d === 'h' ? c + t.length > COLS : r + t.length > ROWS) return false;
    for(let i = 0; i < t.length; i++){
      const rr = d === 'h' ? r : r + i, cc = d === 'h' ? c + i : c;
      const cur = cells[at(rr, cc)];
      if(cur && cur.ch !== t[i]) return false;      // real collision
    }
    return true;
  };

  const placed = [];
  for(const wd of words){
    let r = wd.r, c = wd.c, ok = false;
    for(let tries = 0; tries < 40 && !ok; tries++){
      if(fits(wd.t, r, c, wd.d)){ ok = true; break; }
      if(wd.d === 'h'){ c++; if(c + wd.t.length > COLS){ c = 0; r = (r + 1) % ROWS; } }
      else            { r++; if(r + wd.t.length > ROWS){ r = 0; c = (c + 1) % COLS; } }
    }
    if(!ok) continue;
    for(let i = 0; i < wd.t.length; i++){
      const rr = wd.d === 'h' ? r : r + i, cc = wd.d === 'h' ? c + i : c;
      cells[at(rr, cc)] = { ch: wd.t[i], k: wd.k };
    }
    placed.push({ ...wd, r, c });
  }

  const rand = rng(0xC0FFEE);
  const frag = document.createDocumentFragment();
  for(let i = 0; i < COLS * ROWS; i++){
    const d = document.createElement('div');
    d.className = 'dcell';
    if(cells[i]){ d.textContent = cells[i].ch; d.classList.add('hit', cells[i].k); }
    else { d.textContent = HEX[Math.floor(rand() * 16)]; }
    frag.appendChild(d);
  }
  el.appendChild(frag);

  /* lasso overlays, positioned in percentages off the final placement
     so they track the grid at every breakpoint */
  const lay = document.getElementById('dlassos');
  if(lay){
    const cw = 100 / COLS, ch = 100 / ROWS;
    placed.forEach(wd => {
      const d = document.createElement('div');
      d.className = 'dlasso ' + wd.k;
      const horiz = wd.d === 'h';
      d.style.left   = (wd.c * cw) + '%';
      d.style.top    = (wd.r * ch) + '%';
      d.style.width  = ((horiz ? wd.t.length : 1) * cw) + '%';
      d.style.height = ((horiz ? 1 : wd.t.length) * ch) + '%';
      lay.appendChild(d);
    });
  }

  // dim the filler once the grid scrolls into view, so the words surface
  if('IntersectionObserver' in window){
    new IntersectionObserver((ents, obs) => {
      ents.forEach(e => { if(e.isIntersecting){ el.classList.add('dim'); obs.unobserve(e.target); } });
    }, { threshold: .35 }).observe(el);
  } else { el.classList.add('dim'); }

  if(placed.length !== words.length)
    console.warn('[digest grid] placed ' + placed.length + ' of ' + words.length + ' words');
}

/* ---- pixel meters (discrete cells, never a smooth bar) ---- */
function buildMeters(){
  document.querySelectorAll('.meter').forEach(m => {
    const on = +m.dataset.on, of = +m.dataset.of;
    for(let i = 0; i < of; i++){
      const i2 = document.createElement('i');
      if(i < on) i2.className = i / of > .8 ? 'warn' : 'on';
      i2.style.setProperty('--d', (420 + i * 46) + 'ms');   // fill cell by cell
      m.appendChild(i2);
    }
  });
}

/* ============================================================
   CHOREOGRAPHY
   One IntersectionObserver, four scripted sequences, zero
   dependencies — the same shape as cofounder.co, which runs 39
   keyframes and no animation library at all.

   Panels do not just appear. They PERFORM: the work order streams
   an activity log, gates check off in order, the ledger counts up
   and settles, the Loop rail advances through its stages.
   ============================================================ */

const REDUCED = typeof matchMedia === 'function' &&
                matchMedia('(prefers-reduced-motion: reduce)').matches;

function after(ms, fn){ return setTimeout(fn, REDUCED ? 0 : ms); }

/* count a figure up with an ease-out, the way a real total settles */
function countTo(el, to, dur, dp){
  if(REDUCED){ el.textContent = '$' + to.toFixed(dp); return; }
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = '$' + (to * e).toFixed(dp);
    if(p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---- sequence: bounded work order ---- */
const WO_LOG = [
  ['ok',   'checkout 4f8a&hellip;9c21',            '0.4s'],
  ['ok',   'harness + skills loaded',              '1.2s'],
  ['ok',   'patch proposed &mdash; 3 files',       '6.8s'],
  ['run',  'gates executing',                      'running'],
  ['warn', 'schema change &mdash; awaiting approval', 'held']
];

function seqOrder(root){
  const log = root.querySelector('#wo-log');
  const time = root.querySelector('#wo-time');
  const cost = root.querySelector('#wo-cost');
  const status = root.querySelector('#wo-status');
  if(time) after(500, () => countUpPlain(time, 28, 1400, 'm'));
  if(cost) after(500, () => countTo(cost, 4.18, 1600, 2));
  if(!log) return;

  WO_LOG.forEach(([kind, text, val], i) => {
    after(900 + i * 620, () => {
      const row = document.createElement('div');
      row.className = 'logrow';
      row.innerHTML = '<div class="logrow__in"><div class="logline">' +
        '<span class="lmk ' + (kind === 'ok' ? '' : kind) + '"></span>' +
        '<span class="ltx">' + text + (kind === 'run' ? '<span class="caret"></span>' : '') + '</span>' +
        '<span class="lvl">' + val + '</span></div></div>';
      log.appendChild(row);
      // next frame, so the 0fr -> 1fr transition actually runs
      requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add('open')));
      if(kind === 'warn' && status){ status.textContent = 'Held'; status.style.color = 'var(--amber-lit)'; }
    });
  });
}

function countUpPlain(el, to, dur, suffix){
  if(REDUCED){ el.textContent = to + suffix; return; }
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * e) + suffix;
    if(p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---- sequence: gate run ---- */
function seqGate(root){
  const rows = [...root.querySelectorAll('.gate__row')];
  const status = root.querySelector('#gate-status');
  rows.forEach((r, i) => after(420 + i * 430, () => r.classList.add('on')));
  after(420 + rows.length * 430 + 200, () => {
    // literal character, not an entity — textContent does not decode entities
    if(status){ status.textContent = '4 passed · 1 review'; status.style.color = 'var(--amber-lit)'; }
  });
}

/* ---- sequence: run ledger ---- */
function seqLedger(root){
  const cells = [...root.querySelectorAll('td[data-to]')];
  cells.forEach((c, i) => {
    const isTotal = c.closest('tr').classList.contains('total');
    after(500 + i * 260, () => countTo(c, parseFloat(c.dataset.to), isTotal ? 1100 : 700, 2));
  });
  const total = root.querySelector('tr.total');
  if(total) after(500 + cells.length * 260 + 400, () => total.classList.add('lit'));
}

const SEQ = { order: seqOrder, gate: seqGate, ledger: seqLedger };

function choreograph(){
  if(!('IntersectionObserver' in window)){
    document.querySelectorAll('[data-seq],.sec,.split').forEach(e => e.classList.add('play'));
    Object.entries(SEQ).forEach(([k, fn]) => {
      const el = document.querySelector('[data-seq="' + k + '"]'); if(el) fn(el);
    });
    return;
  }

  // stagger delays for anything marked .anim
  document.querySelectorAll('[data-seq]').forEach(p => {
    p.querySelectorAll('.anim').forEach((c, i) => c.style.setProperty('--d', (i * 68) + 'ms'));
  });

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if(!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('play');
      const kind = el.dataset.seq;
      if(kind && SEQ[kind]) SEQ[kind](el);
      obs.unobserve(el);
    });
  }, { threshold: .3, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('[data-seq]').forEach(el => io.observe(el));

  // scenes rack into focus independently of the panels
  const sio = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if(!e.isIntersecting) return;
      e.target.classList.add('play');
      obs.unobserve(e.target);
    });
  }, { threshold: .2 });
  document.querySelectorAll('canvas.scene').forEach(el => sio.observe(el));
}

/* ---- nav ---- */
function nav(){
  const n = document.getElementById('nav'); if(!n) return;
  const on = () => n.classList.toggle('is-stuck', window.scrollY > 12);
  addEventListener('scroll', on, { passive: true }); on();
}

/* ---- boot ---- */
function boot(){
  sceneHeadland(); sceneControl(); sceneBooth(); sceneSeaBand(); sceneSeal(); sceneStrip();
  markSeal('mark'); markSeal('mark2');
  icoForge(); icoLoop(); icoCap();
  buildDigestGrid(); buildMeters(); nav(); choreograph(); initKB();
}
if(document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
else boot();
