src=open('pramaan-prototype.html',encoding='utf-8').read()
i=src.index('/* ═══════ SCENE 01')
j=src.index('/* ═══════ SCENE 02')
new = r'''/* ═══════ SCENE 01 — "THE SIGNAL STATION" (hero) ══════════════════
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
  for(let x=0; x<w; x++){
    const cy = coastY(x);
    g.fillStyle = '#ffffff'; g.fillRect(x, cy-2, 1, 2);            // surf line
    g.fillStyle = '#9c8a70'; g.fillRect(x, cy, 1, 15);             // rock face
    g.fillStyle = '#7d6c55'; g.fillRect(x, cy+9, 1, 6);
    g.fillStyle = '#67b046'; g.fillRect(x, cy+13, 1, h-cy-13);     // turf
  }
  /* rock texture + fissures */
  const rr = rng(1357);
  for(let i=0;i<900;i++){
    const x=Math.floor(rr()*w), cy=coastY(x), y=cy+Math.floor(rr()*15);
    const v=rr();
    g.fillStyle = v>.72?'#b8a68c' : v>.4?'#8a7860' : '#5e4f3c';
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
  /* the beam — a soft wedge out to sea, low alpha so it never shouts */
  for(let i=0;i<26;i++){
    g.fillStyle = 'rgba(255,233,168,' + (0.13 - i*0.005).toFixed(3) + ')';
    g.fillRect(TX-14-i*7, TT-24+Math.round(i*.5), 8, 3+Math.round(i*.55));
  }

  /* keeper's hut at the tower base */
  g.fillStyle = '#e8e3d6'; g.fillRect(TX+22, TB-20, 34, 20);
  g.fillStyle = '#c9c2b0'; g.fillRect(TX+22, TB-20, 34, 2);
  g.fillStyle = '#2f7a56'; g.fillRect(TX+19, TB-26, 40, 7);
  g.fillStyle = '#55c68d'; g.fillRect(TX+19, TB-26, 40, 2);
  g.fillStyle = '#6b4a2c'; g.fillRect(TX+35, TB-11, 8, 11);
  g.fillStyle = '#cfe6f7'; g.fillRect(TX+26, TB-15, 6, 6); g.fillRect(TX+47, TB-15, 6, 6);

  /* ---- signal pennants: the receipt motif, as flags ---- */
  const PA=[TX-18, TT+6], PB=[268, coastY(268)+40];
  g.fillStyle = '#6b4a2c'; g.fillRect(PB[0], PB[1]-4, 3, 40);
  g.fillStyle = 'rgba(60,44,26,.55)';
  const dx=PA[0]-PB[0], dy=PA[1]-PB[1];
  for(let i=0;i<=100;i++){
    const t=i/100, sag=Math.sin(t*Math.PI)*9;
    g.fillRect(Math.round(PB[0]+dx*t), Math.round(PB[1]+dy*t+sag), 1, 1);
  }
  for(let i=1;i<8;i++){
    const t=i/8, sag=Math.sin(t*Math.PI)*9;
    const px=Math.round(PB[0]+dx*t), py=Math.round(PB[1]+dy*t+sag);
    g.fillStyle='#fbf7ec'; g.fillRect(px, py+1, 9, 12);
    g.fillStyle='#ded5c0'; g.fillRect(px, py+1, 9, 2);
    g.fillStyle='#b3ab96';
    for(let ln=0;ln<3;ln++) g.fillRect(px+2, py+5+ln*3, 5, 1);
    g.fillStyle='#2f7a56'; g.fillRect(px+6, py+10, 3, 3);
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

'''
src = src[:i] + new + src[j:]
src = src.replace('sceneMeadow(); sceneControl()','sceneHeadland(); sceneControl()')
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('headland written')
