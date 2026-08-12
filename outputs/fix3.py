src=open('pramaan-prototype.html',encoding='utf-8').read()

# 1) thicker, stratified cliff
old = """  for(let x=0; x<w; x++){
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
  }"""
new = r"""  const CLIFF = 26;                        // deep enough to read as a cliff,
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
  }"""
assert old in src; src = src.replace(old, new)

# 2) pennants: a horizontal run on the grass, not a diagonal zip-line
i = src.index("  /* ---- signal pennants")
j = src.index("  /* ---- foreground: survey marker")
pen = r'''  /* ---- signal pennants strung between two posts on the turf ----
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

'''
src = src[:i] + pen + src[j:]

# 3) drop the daylight beam
old_beam = """  /* the beam — a soft wedge out to sea, low alpha so it never shouts */
  for(let i=0;i<26;i++){
    g.fillStyle = 'rgba(255,233,168,' + (0.13 - i*0.005).toFixed(3) + ')';
    g.fillRect(TX-14-i*7, TT-24+Math.round(i*.5), 8, 3+Math.round(i*.55));
  }"""
new_beam = """  /* No beam. At midday a lighthouse beam is invisible, and the faint
     wedge just read as a smudge. The lit lamp carries it instead. */
  g.fillStyle = 'rgba(255,233,168,.30)';                  // halo on the glass
  g.fillRect(TX-13, TT-27, 26, 12);"""
assert old_beam in src; src = src.replace(old_beam, new_beam)

open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('3 fixes applied')
