import re
src=open('pramaan-prototype.html',encoding='utf-8').read()
i=src.index('/* ═══════ SCENE 01')
j=src.index('/* ═══════ SCENE 02')
new = r'''/* ═══════ SCENE 01 — "PROOF IN THE OPEN" (hero) ═══════════════════
   Bright anime daylight. Saturated blue sky, big cumulus, lush
   layered greens, city skyline in the middle distance, and the work
   objects sitting in the grass: an open ledger with a wax seal, a
   laptop showing a passing gate, receipts strung between two posts.

   The register is cofounder's — optimistic, cosy, sunlit — but the
   objects are Pramaan's. Left 42% stays open sky for the headline.
   ================================================================ */
function sceneMeadow(){
  const s = surface('sc-forge'); if(!s) return;
  const { g, w, h } = s;
  const HZ = Math.round(h * 0.615);

  /* ---- sky: saturated at the zenith, pale at the horizon ---- */
  sky(g, w, 0, HZ + 6,
      ['#1f7fcc','#2e8fd8','#3f9de2','#55ade9','#6dbcef','#8acdf4','#a6dcf8','#c2e8fb']);

  /* ---- cumulus. Big, few, overlapping — never small and scattered ---- */
  cumulus(g,  86, 62, 30, 1201);
  cumulus(g, 214, 40, 24, 3307);
  cumulus(g, 330, 74, 34, 5501);
  cumulus(g, 438, 48, 27, 7717);
  cumulus(g, 150, 104, 19, 9109, ['#ffffff','#eaf5fe','#d3e9f8','#b6d9ee']);
  cumulus(g, 396, 116, 16, 4241, ['#ffffff','#eaf5fe','#d3e9f8','#b6d9ee']);

  /* ---- distant skyline: desaturated, shifted toward the sky ---- */
  const r = rng(8821);
  let x = 96;
  while(x < 392){
    const bw = 6 + Math.floor(r() * 13), bh = 10 + Math.floor(r() * 30);
    g.fillStyle = '#8fb6d0'; g.fillRect(x, HZ - bh, bw, bh);
    g.fillStyle = '#a3c5da'; g.fillRect(x, HZ - bh, bw, 2);
    g.fillStyle = '#7ba5c2';
    for(let wy = HZ - bh + 5; wy < HZ - 4; wy += 5)
      for(let wx = x + 2; wx < x + bw - 2; wx += 4)
        if(r() > .45) g.fillRect(wx, wy, 2, 2);
    x += bw + 2;
  }
  g.fillStyle = '#8fb6d0'; g.fillRect(268, HZ - 62, 7, 62);      // spire
  g.fillStyle = '#a3c5da'; g.fillRect(270, HZ - 74, 3, 14);

  /* ---- far treeline behind the grass ---- */
  for(let i = 0; i < 16; i++)
    canopy(g, 20 + i * 34, HZ - 6, 13 + (i % 3) * 3, 300 + i,
           ['#7cc45c','#5aa842','#3f8a31','#2f6b26','#245520']);

  /* ---- ground: five bands, lighter far, richer near ---- */
  const bands = [['#7fc457', HZ], ['#67b046', HZ + 16], ['#4f9a37', HZ + 38],
                 ['#3d8129', HZ + 62], ['#2e6a20', HZ + 88]];
  bands.forEach(([c, y]) => { g.fillStyle = c; g.fillRect(0, y, w, h - y); });
  for(let i = 1; i < bands.length; i++)
    ditherBand(g, w, bands[i][1] - 9, bands[i][1], bands[i][0], 1);

  /* grass texture + wildflowers */
  const gr = rng(6060);
  for(let i = 0; i < 1500; i++){
    const gx = Math.floor(gr() * w), gy = HZ + Math.floor(gr() * (h - HZ));
    const dep = (gy - HZ) / (h - HZ), v = gr();
    const light = ['#9ad46f','#7fc457','#67b046'][Math.floor(dep * 2.2)] || '#4f9a37';
    const dark  = ['#4f9a37','#3d8129','#2e6a20'][Math.floor(dep * 2.2)] || '#245520';
    g.fillStyle = v > .62 ? light : dark;
    g.fillRect(gx, gy, 1, v > .93 ? 2 : 1);
  }
  for(let i = 0; i < 46; i++){
    const fx = Math.floor(gr() * w), fy = HZ + 8 + Math.floor(gr() * (h - HZ - 12)), v = gr();
    g.fillStyle = v > .72 ? '#ffffff' : v > .44 ? '#ffd94a' : '#ff8fa8';
    g.fillRect(fx, fy, 2, 2);
  }

  /* ---- dirt path curving in from the lower left ---- */
  for(let i = 0; i < 120; i++){
    const py = HZ + 10 + i, pw = 8 + i * 0.9;
    const px = 28 + Math.round(Math.sin(i / 46) * 26) - pw / 2;
    if(py >= h) break;
    g.fillStyle = '#c9a877'; g.fillRect(px, py, pw, 1);
    g.fillStyle = '#b8945f'; g.fillRect(px, py, 2, 1);
  }
  /* park bench beside the path */
  g.fillStyle = '#6b4a2c'; g.fillRect(38, HZ + 4, 26, 3); g.fillRect(38, HZ + 9, 26, 3);
  g.fillStyle = '#4a331e'; g.fillRect(40, HZ + 12, 3, 7); g.fillRect(59, HZ + 12, 3, 7);

  /* ---- big foreground tree, right edge ---- */
  g.fillStyle = '#6b4a2c'; g.fillRect(468, 96, 26, h - 96);
  g.fillStyle = '#7f5a35'; g.fillRect(468, 96, 8, h - 96);
  g.fillStyle = '#513venue'.length && '#513723'; g.fillRect(488, 96, 6, h - 96);
  for(let i = 0; i < 26; i++){                                   // bark grain
    const by = 100 + i * 9;
    g.fillStyle = '#553a22'; g.fillRect(472 + (i % 3) * 6, by, 2, 5);
  }
  canopy(g, 470, 44, 62, 771);
  canopy(g, 418, 26, 38, 991);
  canopy(g, 502, 96, 44, 1331);

  /* ---- THE OBJECTS ------------------------------------------------ */

  /* laptop in the grass, screen showing a passing gate */
  const LX = 300, LY = HZ + 44;
  g.fillStyle = '#8e959c'; g.fillRect(LX, LY + 26, 74, 9);        // base
  g.fillStyle = '#aab1b8'; g.fillRect(LX, LY + 26, 74, 3);
  g.fillStyle = '#5f666d'; g.fillRect(LX + 4, LY + 29, 66, 4);    // keys
  g.fillStyle = '#8e959c'; g.fillRect(LX + 6, LY - 2, 66, 30);    // lid
  g.fillStyle = '#3f464d'; g.fillRect(LX + 9, LY + 1, 60, 24);
  g.fillStyle = '#1d3a52'; g.fillRect(LX + 11, LY + 3, 56, 20);   // screen
  g.fillStyle = '#2f7a56';
  for(let i = 0; i < 4; i++) g.fillRect(LX + 14, LY + 6 + i * 4, 20 + ((i * 13) % 26), 2);
  g.fillStyle = '#55c68d'; g.fillRect(LX + 58, LY + 17, 6, 6);    // green check chip

  /* open ledger with a wax seal */
  const BX = 388, BY = HZ + 58;
  g.fillStyle = '#8a6a44'; g.fillRect(BX - 2, BY + 16, 60, 5);
  g.fillStyle = '#f6f1e4'; g.fillRect(BX, BY, 56, 17);
  g.fillStyle = '#e2dac6'; g.fillRect(BX, BY, 56, 2);
  g.fillStyle = '#c6bda6'; g.fillRect(BX + 27, BY, 2, 17);        // spine
  g.fillStyle = '#a89f88';
  for(let i = 0; i < 4; i++){ g.fillRect(BX + 4, BY + 4 + i * 3, 19, 1); g.fillRect(BX + 33, BY + 4 + i * 3, 19, 1); }
  g.fillStyle = '#8f2f2a'; g.fillRect(BX + 40, BY + 9, 9, 9);     // wax seal
  g.fillStyle = '#c04a41'; g.fillRect(BX + 41, BY + 10, 7, 7);
  g.fillStyle = '#f7e4c8'; g.fillRect(BX + 43, BY + 13, 2, 2); g.fillRect(BX + 45, BY + 11, 2, 2);

  /* receipts strung between two posts */
  g.fillStyle = '#6b4a2c'; g.fillRect(150, HZ - 26, 3, 34); g.fillRect(252, HZ - 22, 3, 30);
  g.fillStyle = 'rgba(70,50,30,.55)';
  for(let i = 0; i <= 102; i++){
    const yy = HZ - 26 + Math.round(Math.pow(i / 102 - .5, 2) * 17) + 2;
    g.fillRect(150 + i, yy, 1, 1);
  }
  for(let i = 0; i < 6; i++){
    const px = 160 + i * 16, yy = HZ - 25 + Math.round(Math.pow(px - 150 - 51, 2) / 306) + 2;
    g.fillStyle = '#fbf7ec'; g.fillRect(px, yy, 9, 12);
    g.fillStyle = '#ded5c0'; g.fillRect(px, yy, 9, 1);
    g.fillStyle = '#b3ab96';
    for(let ln = 0; ln < 3; ln++) g.fillRect(px + 2, yy + 3 + ln * 3, 5, 1);
    g.fillStyle = '#2f7a56'; g.fillRect(px + 6, yy + 8, 3, 3);
  }

  /* foreground sunflower — the near-plane anchor */
  const FX = 214, FY = h - 54;
  g.fillStyle = '#3d8129'; g.fillRect(FX, FY, 2, 42);
  g.fillStyle = '#4f9a37'; g.fillRect(FX - 8, FY + 14, 8, 3); g.fillRect(FX + 2, FY + 24, 8, 3);
  g.fillStyle = '#f0b429';
  g.fillRect(FX - 7, FY - 8, 16, 12); g.fillRect(FX - 4, FY - 11, 10, 18);
  g.fillStyle = '#ffd94a'; g.fillRect(FX - 5, FY - 7, 12, 9); g.fillRect(FX - 2, FY - 10, 6, 15);
  g.fillStyle = '#8a5a1c'; g.fillRect(FX - 3, FY - 5, 8, 7);
  g.fillStyle = '#6b4415'; g.fillRect(FX - 2, FY - 4, 6, 5);
  g.fillStyle = '#a97426'; g.fillRect(FX - 2, FY - 4, 2, 2);

  /* dissolve into the page */
  ditherBand(g, w, h - 52, h, CANVAS_COL, 1);
}

'''
src = src[:i] + new + src[j:]
src = src.replace('sceneForge(); sceneControl()', 'sceneMeadow(); sceneControl()')
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('hero replaced; sceneMeadow len', len(new))
