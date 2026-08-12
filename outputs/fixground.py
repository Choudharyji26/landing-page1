src=open('pramaan-prototype.html',encoding='utf-8').read()
i=src.index('  /* ---- ground: five bands')
j=src.index('/* ═══════ SCENE 02')
tail=src[j:]
new = r'''  /* ---- ground: rolling contour, not flat bands.
         A dead-level horizon is what made the first pass read as a slab. ---- */
  const contour = (xx, k) => Math.round(Math.sin(xx / 74 + k) * 4 + Math.cos(xx / 41 + k) * 2.6);
  const bands = [['#7fc457', 0], ['#67b046', 19], ['#4f9a37', 44],
                 ['#3d8129', 72], ['#2e6a20', 100]];
  bands.forEach(([c, off], bi) => {
    g.fillStyle = c;
    for(let xx = 0; xx < w; xx++){
      const yy = HZ + off + contour(xx, bi * 1.7);
      g.fillRect(xx, yy, 1, h - yy);
    }
  });

  /* grass texture + wildflowers */
  const gr = rng(6060);
  for(let i = 0; i < 2200; i++){
    const gx = Math.floor(gr() * w), gy = HZ + Math.floor(gr() * (h - HZ));
    const dep = Math.min(.99, (gy - HZ) / (h - HZ)), v = gr();
    const light = ['#a3da76','#7fc457','#67b046','#4f9a37'][Math.floor(dep * 4)] || '#3d8129';
    const dark  = ['#5aa63e','#4f9a37','#3d8129','#2e6a20'][Math.floor(dep * 4)] || '#245520';
    g.fillStyle = v > .6 ? light : dark;
    g.fillRect(gx, gy, 1, v > .92 ? 2 : 1);
  }
  for(let i = 0; i < 60; i++){
    const fx = Math.floor(gr() * w), fy = HZ + 10 + Math.floor(gr() * (h - HZ - 30)), v = gr();
    g.fillStyle = v > .72 ? '#ffffff' : v > .44 ? '#ffe066' : '#ff8fa8';
    g.fillRect(fx, fy, 2, 2);
  }

  /* mid-ground bush clusters, breaking up the open field */
  [[62,HZ+16,11],[128,HZ+11,9],[300,HZ+14,10],[356,HZ+9,8],[430,HZ+18,12]]
    .forEach(([bx,by,bs],i)=>canopy(g,bx,by,bs,1500+i,
      ['#7fc457','#5aa842','#40892f','#2f6b24','#245520']));

  /* ---- dirt path, curving in from the lower left ---- */
  for(let i = 0; i < 96; i++){
    const py = HZ + 6 + i; if(py >= h - 42) break;
    const pw = 9 + i * 0.62, px = 34 + Math.round(Math.sin(i / 52) * 22) - pw / 2;
    g.fillStyle = '#c9a877'; g.fillRect(px, py, pw, 1);
    g.fillStyle = '#b8945f'; g.fillRect(px, py, 2, 1);
    g.fillStyle = '#d8bb8c'; g.fillRect(px + pw - 2, py, 2, 1);
  }
  g.fillStyle = '#6b4a2c'; g.fillRect(52, HZ + 2, 30, 3); g.fillRect(52, HZ + 8, 30, 3);
  g.fillStyle = '#4a331e'; g.fillRect(54, HZ + 11, 3, 8); g.fillRect(77, HZ + 11, 3, 8);

  /* ---- big foreground tree, right edge, grounded ---- */
  g.fillStyle = '#6b4a2c'; g.fillRect(470, 92, 27, h - 92);
  g.fillStyle = '#805b36'; g.fillRect(470, 92, 9, h - 92);
  g.fillStyle = '#513723'; g.fillRect(491, 92, 6, h - 92);
  for(let i = 0; i < 30; i++)
    { g.fillStyle = '#553a22'; g.fillRect(474 + (i % 3) * 7, 96 + i * 8, 2, 6); }
  g.fillStyle = '#6b4a2c';                                   // root flare
  for(let i = 0; i < 12; i++) g.fillRect(470 - i, h - 46 + i * 2, 27 + i * 2, 4);
  g.fillStyle = 'rgba(30,60,25,.22)';                        // cast shadow
  for(let i = 0; i < 9; i++) g.fillRect(430 - i * 5, h - 44 + i * 3, 70 + i * 8, 3);
  canopy(g, 474, 40, 66, 771);
  canopy(g, 416, 20, 40, 991);
  canopy(g, 508, 100, 46, 1331);

  /* ---- THE OBJECTS ------------------------------------------------ */

  /* receipts strung between two posts — the Pramaan motif */
  g.fillStyle = '#6b4a2c'; g.fillRect(146, HZ - 40, 4, 50); g.fillRect(268, HZ - 34, 4, 44);
  g.fillStyle = 'rgba(60,44,26,.6)';
  for(let i = 0; i <= 122; i++){
    const yy = HZ - 40 + Math.round(Math.pow(i / 122 - .5, 2) * 20) + 3;
    g.fillRect(146 + i, yy, 1, 1);
  }
  for(let i = 0; i < 6; i++){
    const px = 158 + i * 19, yy = HZ - 39 + Math.round(Math.pow(px - 146 - 61, 2) / 372) + 3;
    g.fillStyle = 'rgba(40,70,35,.18)'; g.fillRect(px + 1, yy + 1, 12, 16);
    g.fillStyle = '#fbf7ec'; g.fillRect(px, yy, 12, 16);
    g.fillStyle = '#ded5c0'; g.fillRect(px, yy, 12, 2);
    g.fillStyle = '#b3ab96';
    for(let ln = 0; ln < 4; ln++) g.fillRect(px + 2, yy + 4 + ln * 3, 7, 1);
    g.fillStyle = '#2f7a56'; g.fillRect(px + 8, yy + 11, 3, 3);
  }

  /* laptop in the grass, screen showing a passing gate */
  const LX = 286, LY = 196;
  g.fillStyle = 'rgba(30,60,25,.20)'; g.fillRect(LX - 4, LY + 40, 96, 6);
  g.fillStyle = '#8e959c'; g.fillRect(LX, LY + 32, 92, 11);
  g.fillStyle = '#b0b7be'; g.fillRect(LX, LY + 32, 92, 3);
  g.fillStyle = '#5f666d'; g.fillRect(LX + 6, LY + 36, 80, 5);
  g.fillStyle = '#f0f2f4'; g.fillRect(LX + 38, LY + 42, 16, 2);
  g.fillStyle = '#8e959c'; g.fillRect(LX + 7, LY - 2, 78, 36);
  g.fillStyle = '#3f464d'; g.fillRect(LX + 11, LY + 1, 70, 29);
  g.fillStyle = '#16324a'; g.fillRect(LX + 13, LY + 3, 66, 25);
  g.fillStyle = '#2f7a56';
  for(let i = 0; i < 5; i++) g.fillRect(LX + 16, LY + 6 + i * 4, 22 + ((i * 17) % 30), 2);
  g.fillStyle = '#55c68d'; g.fillRect(LX + 66, LY + 19, 8, 8);
  g.fillStyle = '#16324a'; g.fillRect(LX + 68, LY + 22, 2, 2); g.fillRect(LX + 70, LY + 20, 2, 2);

  /* open ledger with a wax seal */
  const BX = 392, BY = 214;
  g.fillStyle = 'rgba(30,60,25,.20)'; g.fillRect(BX - 2, BY + 22, 72, 5);
  g.fillStyle = '#8a6a44'; g.fillRect(BX - 3, BY + 19, 74, 6);
  g.fillStyle = '#f6f1e4'; g.fillRect(BX, BY, 68, 20);
  g.fillStyle = '#ffffff'; g.fillRect(BX, BY, 68, 2);
  g.fillStyle = '#c6bda6'; g.fillRect(BX + 33, BY, 2, 20);
  g.fillStyle = '#a89f88';
  for(let i = 0; i < 5; i++){ g.fillRect(BX + 4, BY + 4 + i * 3, 25, 1); g.fillRect(BX + 39, BY + 4 + i * 3, 25, 1); }
  g.fillStyle = '#7a2723'; g.fillRect(BX + 48, BY + 10, 13, 13);
  g.fillStyle = '#b23b34'; g.fillRect(BX + 49, BY + 11, 11, 11);
  g.fillStyle = '#d1524a'; g.fillRect(BX + 50, BY + 12, 8, 8);
  g.fillStyle = '#f7e4c8'; g.fillRect(BX + 52, BY + 16, 2, 2); g.fillRect(BX + 54, BY + 14, 2, 2); g.fillRect(BX + 56, BY + 12, 2, 2);

  /* foreground sunflower — near-plane anchor, deliberately oversized */
  const FX = 104, FY = 206;
  g.fillStyle = '#2e6a20'; g.fillRect(FX, FY, 4, 62);
  g.fillStyle = '#3d8129'; g.fillRect(FX, FY, 2, 62);
  g.fillStyle = '#3d8129'; g.fillRect(FX - 15, FY + 20, 15, 5); g.fillRect(FX + 4, FY + 34, 15, 5);
  g.fillStyle = '#4f9a37'; g.fillRect(FX - 14, FY + 21, 12, 3); g.fillRect(FX + 5, FY + 35, 12, 3);
  g.fillStyle = '#d99a1e';
  g.fillRect(FX - 15, FY - 14, 34, 22); g.fillRect(FX - 9, FY - 21, 22, 36);
  g.fillStyle = '#f0b429'; g.fillRect(FX - 13, FY - 12, 30, 18); g.fillRect(FX - 7, FY - 19, 18, 32);
  g.fillStyle = '#ffd94a'; g.fillRect(FX - 10, FY - 10, 24, 14); g.fillRect(FX - 5, FY - 16, 14, 26);
  g.fillStyle = '#7a4d12'; g.fillRect(FX - 7, FY - 8, 18, 14);
  g.fillStyle = '#96601a'; g.fillRect(FX - 6, FY - 7, 16, 12);
  g.fillStyle = '#6b4415';
  for(let i = 0; i < 22; i++){ const rr = rng(700 + i)();
    g.fillRect(FX - 6 + Math.floor(rr * 15), FY - 7 + Math.floor(rr * 11), 2, 2); }

  /* ---- dense foreground shrubs, dissolving into the page ---- */
  for(let i = 0; i < 14; i++)
    canopy(g, -10 + i * 42, h - 20, 20 + (i % 3) * 5, 2200 + i,
           ['#3d8129','#2e6a20','#245520','#1a3f17','#122e10']);

  ditherBand(g, w, h - 34, h, CANVAS_COL, 1);
}

'''
open('pramaan-prototype.html','w',encoding='utf-8').write(src[:i]+new+tail)
print('ok')
