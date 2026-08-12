src=open('pramaan-prototype.html',encoding='utf-8').read()
i=src.index('/* ═══════ SCENE 04')
j=src.index('/* ═══════ SCENE 05')
new = r'''/* ═══════ SCENE 04 — SKY BAND (CTA) ══════════════════════════════
   Cofounder's closing band is a flat slab of saturated blue with
   foliage overhanging from the edges, and a dither dissolve at the
   TOP where the cream page breaks apart into sky pixels. Same move
   here. The headline sits in clear sky in the middle.
   ================================================================ */
function sceneSkyBand(){
  const s = surface('sc-vault'); if(!s) return;
  const { g, w, h } = s;

  /* flat saturated blue, very slightly deeper at the top */
  sky(g, w, 0, h, ['#3d9ff5','#43a3f6','#4aa8f7','#52adf8']);

  /* a few soft clouds, low contrast so they never fight the copy */
  cumulus(g,  90, 118, 26, 6161, ['#eaf4fe','#dcecfb','#c9e2f8','#b6d7f4']);
  cumulus(g, 300, 150, 21, 8383, ['#eaf4fe','#dcecfb','#c9e2f8','#b6d7f4']);

  /* foliage overhanging from the right — the framing device */
  g.fillStyle = '#5c4028';
  for(let i = 0; i < 90; i++) g.fillRect(w - 118 + i, 18 + Math.round(i * .42), 6, 6);
  canopy(g, w -  26, 22, 54, 3131);
  canopy(g, w -  86, 44, 40, 3535);
  canopy(g, w -  16, 96, 42, 3939);
  canopy(g, w - 118, 20, 26, 4343);
  /* and a smaller cluster bottom-left, so the frame isn't one-sided */
  canopy(g, 10, h - 16, 40, 4747);
  canopy(g, 62, h -  6, 28, 5151);

  /* dither dissolve at the TOP — page breaking apart into sky */
  ditherBand(g, w, 0, 46, CANVAS_COL, -1);
  /* and a short one at the bottom back into the page */
  ditherBand(g, w, h - 26, h, CANVAS_COL, 1);
}

'''
src = src[:i] + new + src[j:]
src = src.replace('sceneBooth(); sceneVault();', 'sceneBooth(); sceneSkyBand();')
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('band replaced')
