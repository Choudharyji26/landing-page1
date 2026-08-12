src=open('pramaan-prototype.html',encoding='utf-8').read()

# --- 1. sunflower: real radiating petals, not stacked rectangles ---
i=src.index("  /* foreground sunflower — near-plane anchor")
j=src.index("  /* ---- dense foreground shrubs")
new_flower = r'''  /* foreground sunflower — near-plane anchor.
     Petals radiate from the disc. Stacked rectangles read as a road
     sign, which is exactly what the first attempt looked like. */
  const FX = 104, FY = 198;
  g.fillStyle = '#2e6a20'; g.fillRect(FX - 2, FY + 14, 5, 76);
  g.fillStyle = '#3d8129'; g.fillRect(FX - 2, FY + 14, 2, 76);
  [[-17, 30, 17, 6], [3, 48, 17, 6]].forEach(([lx, ly, lw, lh], n) => {
    g.fillStyle = '#3d8129'; g.fillRect(FX + lx, FY + ly, lw, lh);
    g.fillStyle = '#4f9a37'; g.fillRect(FX + lx + (n ? 1 : 2), FY + ly + 1, lw - 3, lh - 3);
  });
  const PET = 13;
  for(let p = 0; p < PET; p++){
    const a = (p / PET) * Math.PI * 2 + .18;
    const ca = Math.cos(a), sa = Math.sin(a);
    for(let t = 7; t < 23; t++){
      const pw = t < 11 ? 5 : t < 16 ? 4 : t < 20 ? 3 : 2;
      g.fillStyle = t < 13 ? '#ffd94a' : t < 18 ? '#f0b429' : '#d99a1e';
      g.fillRect(Math.round(FX + ca * t - pw / 2), Math.round(FY + sa * t - pw / 2), pw, pw);
    }
  }
  for(let y = -10; y <= 10; y++){                       // seed disc
    const half = Math.floor(Math.sqrt(Math.max(0, 100 - y * y)));
    g.fillStyle = '#7a4d12'; g.fillRect(FX - half, FY + y, half * 2, 1);
  }
  for(let y = -8; y <= 7; y++){
    const half = Math.floor(Math.sqrt(Math.max(0, 64 - y * y)));
    g.fillStyle = '#96601a'; g.fillRect(FX - half, FY + y, half * 2, 1);
  }
  const sr = rng(4747);
  for(let i2 = 0; i2 < 44; i2++){
    const a = sr() * Math.PI * 2, d = sr() * 9;
    g.fillStyle = sr() > .5 ? '#6b4415' : '#a97426';
    g.fillRect(Math.round(FX + Math.cos(a) * d), Math.round(FY + Math.sin(a) * d), 2, 2);
  }

'''
src = src[:i] + new_flower + src[j:]

# --- 2. foreground shrubs: break the uniform row ---
old_shrub = """  for(let i = 0; i < 14; i++)
    canopy(g, -10 + i * 42, h - 20, 20 + (i % 3) * 5, 2200 + i,
           ['#3d8129','#2e6a20','#245520','#1a3f17','#122e10']);"""
new_shrub = r'''  const sh = rng(9393);
  for(let i = 0; i < 22; i++){
    const bx = -14 + i * 26 + Math.round(sh() * 16);
    const by = h - 26 + Math.round(sh() * 16);
    const bs = 13 + Math.round(sh() * 17);
    canopy(g, bx, by, bs, 2200 + i,
           ['#3d8129','#2e6a20','#245520','#1a3f17','#122e10']);
  }'''
src = src.replace(old_shrub, new_shrub)

# --- 3. tree: lower branches so the trunk isn't a bare pole ---
old_tree = """  canopy(g, 474, 40, 66, 771);
  canopy(g, 416, 20, 40, 991);
  canopy(g, 508, 100, 46, 1331);"""
new_tree = r'''  g.fillStyle = '#6b4a2c';                                   // limbs
  for(let i = 0; i < 26; i++) g.fillRect(470 - i, 122 + Math.round(i * .55), 5, 5);
  for(let i = 0; i < 18; i++) g.fillRect(494 + i, 150 - Math.round(i * .4), 5, 5);
  canopy(g, 474, 38, 68, 771);
  canopy(g, 414, 18, 42, 991);
  canopy(g, 508, 104, 48, 1331);
  canopy(g, 442, 118, 26, 1777);
  canopy(g, 506, 152, 24, 2011);'''
src = src.replace(old_tree, new_tree)

open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('3 fixes applied')
