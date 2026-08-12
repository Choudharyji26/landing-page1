src=open('pramaan-prototype.html',encoding='utf-8').read()
i=src.index('/* ═══════ SCENE 04'); j=src.index('/* ═══════ SCENE 05')
new = r'''/* ═══════ SCENE 04 — SEA BAND (CTA) ═════════════════════════════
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

'''
src = src[:i] + new + src[j:]
src = src.replace('sceneBooth(); sceneSkyBand();','sceneBooth(); sceneSeaBand();')
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('sea band written')
