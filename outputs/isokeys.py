src=open('pramaan-prototype.html',encoding='utf-8').read()
anchor = "/* ═══════ MARKS & ICONS ═══════════════════════════════════════ */"
assert anchor in src
new = r'''/* ═══════ ISOMETRIC KEYCAP RAIL ═════════════════════════════════
   Idea taken from langfuse.com's #llm-engineering-loop, which renders
   an isometric keycap row (Build/Test/Ship/Monitor/Debug) on a rail.
   Theirs is a Rive file (langfuse_axonometric.riv + rive.wasm) drawn
   to a WebGL2 canvas.

   Rebuilt here in the pixel register instead. Rive renders smooth
   anti-aliased vectors, which beside the pixel scenes would read as a
   different website — and it drags a WASM runtime onto a page that
   otherwise ships zero dependencies. Isometric is a native pixel-art
   form (2:1 dimetric), so nothing is lost by drawing it directly.
   ================================================================ */

const LOOP_KEYS = ['Define','Design','Plan','Build','Release','Learn'];
const GHOST_KEYS = ['Evals','Ledger','Policy','Registry','Receipts'];

/* one keycap: extruded 2:1 rhombus. `press` sinks it, for the active key. */
function isoKey(g, cx, cy, RX, H, pal, press){
  const RY = RX / 2;
  cy += press || 0;

  /* body — the extruded sides, split left/right for a lit edge */
  for(let dx = -RX; dx <= RX; dx++){
    const yb = Math.round(RY * (1 - Math.abs(dx) / RX));
    const x  = Math.round(cx + dx);
    g.fillStyle = dx < 0 ? pal.left : pal.right;
    g.fillRect(x, cy + yb, 1, H);
    g.fillStyle = pal.base;                       // darker footing
    g.fillRect(x, cy + yb + H - 3, 1, 3);
  }
  /* silhouette outline down both lower edges */
  for(let dx = -RX; dx <= RX; dx++){
    const yb = Math.round(RY * (1 - Math.abs(dx) / RX));
    if(Math.abs(dx) > RX - 2 || dx === 0){
      g.fillStyle = pal.edge; g.fillRect(Math.round(cx + dx), cy + yb, 1, H);
    }
  }
  /* top face */
  for(let dy = -RY; dy <= RY; dy++){
    const hw = Math.round(RX * (1 - Math.abs(dy) / RY));
    g.fillStyle = pal.top;
    g.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
  }
  /* dished inset — what makes it read as a KEYCAP and not a block */
  const IX = RX - 7, IY = IX / 2;
  for(let dy = -IY; dy <= IY; dy++){
    const hw = Math.round(IX * (1 - Math.abs(dy) / IY));
    g.fillStyle = pal.dish;
    g.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
  }
  /* upper-left bevel catches the light; lower-right sits in shadow */
  for(let i = 0; i < RX; i++){
    const px = cx - RX + i, py = cy - Math.round(i / 2);
    g.fillStyle = pal.lit;  g.fillRect(Math.round(px), Math.round(py), 1, 1);
    g.fillStyle = pal.lit;  g.fillRect(Math.round(px), Math.round(py) - 1, 1, 1);
  }
  for(let i = 0; i < RX; i++){
    const px = cx + i, py = cy - RY + Math.round(i / 2);
    g.fillStyle = pal.shade; g.fillRect(Math.round(px), Math.round(py), 1, 1);
  }
}

/* the rail the keys sit on. Segments behind completed keys read green,
   the active segment blue — so the rail itself encodes progress. */
function isoRail(g, x0, y0, x1, y1, halfD, T, litUntil, activeAt){
  const n = Math.max(1, x1 - x0);
  for(let i = 0; i <= n; i++){
    const x = x0 + i, y = Math.round(y0 + (y1 - y0) * i / n);
    const t = i / n;
    let top = '#cdcec8', front = '#a9aaa4', edge = '#8d8e88';
    if(t < litUntil){        top = '#55c68d'; front = '#2f7a56'; edge = '#215c40'; }
    else if(t < activeAt){   top = '#4a9fd8'; front = '#1c5c96'; edge = '#144670'; }
    g.fillStyle = top;   g.fillRect(x, y - halfD, 1, halfD * 2);
    g.fillStyle = front; g.fillRect(x, y + halfD, 1, T);
    g.fillStyle = edge;  g.fillRect(x, y + halfD + T - 2, 1, 2);
    if(i % 2 === 0){ g.fillStyle = 'rgba(255,255,255,.30)'; g.fillRect(x, y - halfD, 1, 1); }
  }
}

const KEY_X0 = 58, KEY_Y0 = 168, KEY_DX = 60, KEY_DY = -20, KEY_RX = 31, KEY_H = 15;

function drawKeyboard(active, done){
  const s = surface('sc-keys'); if(!s) return;
  const { g, w, h } = s;
  g.clearRect(0, 0, w, h);

  /* ghosted keys — the wider Capability surface, sitting behind */
  for(let i = 0; i < GHOST_KEYS.length; i++){
    isoKey(g, KEY_X0 + 34 + i * 64, KEY_Y0 + 40 + i * KEY_DY, 26, 9, {
      top:'#e6e6e0', dish:'#ecece6', left:'#d6d7d0', right:'#cbccc5',
      base:'#c0c1ba', edge:'#b6b7b0', lit:'#f2f2ec', shade:'#d9dad3'
    }, 0);
  }

  /* rail */
  const rx0 = KEY_X0 - 44, ry0 = KEY_Y0 + 26;
  const rx1 = KEY_X0 + (LOOP_KEYS.length - 1) * KEY_DX + 44;
  const ry1 = KEY_Y0 + (LOOP_KEYS.length - 1) * KEY_DY + 26;
  const span = LOOP_KEYS.length - 1 + 1.5;
  isoRail(g, rx0, ry0, rx1, ry1, 7, 8,
          (done + 0.5) / span, (active + 1.2) / span);

  /* the six lifecycle keys, back to front so they overlap correctly */
  for(let i = LOOP_KEYS.length - 1; i >= 0; i--){
    const cx = KEY_X0 + i * KEY_DX, cy = KEY_Y0 + i * KEY_DY;
    const isDone = i < done, isLive = i === active;
    const pal = isLive ? {
      top:'#4a9fd8', dish:'#6fb6e4', left:'#1c5c96', right:'#154b7d',
      base:'#0f3a62', edge:'#0d3357', lit:'#8fcbec', shade:'#2f7fba'
    } : isDone ? {
      top:'#55c68d', dish:'#78d6a7', left:'#2f7a56', right:'#266546',
      base:'#1b4c34', edge:'#17422d', lit:'#9be0c0', shade:'#3d9a6d'
    } : {
      top:'#f7f6f1', dish:'#fdfdfa', left:'#d9d9d2', right:'#c9cac3',
      base:'#b3b4ad', edge:'#a4a59e', lit:'#ffffff', shade:'#e4e4dd'
    };
    isoKey(g, cx, cy, KEY_RX, KEY_H, pal, isLive ? 4 : 0);
  }
}

/* position the HTML labels over each key. Kept as real DOM rather than
   canvas text so they stay crisp and use the bitmap face. */
function placeKeyLabels(){
  const wrap = document.getElementById('keylabels'); if(!wrap) return;
  const c = document.getElementById('sc-keys'); if(!c) return;
  wrap.innerHTML = '';
  LOOP_KEYS.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'keylabel';
    d.dataset.i = String(i);
    d.innerHTML = '<span class="keylabel__n">' + String(i + 1).padStart(2, '0') +
                  '</span><span class="keylabel__t">' + t + '</span>';
    d.style.left = ((KEY_X0 + i * KEY_DX) / c.width * 100) + '%';
    d.style.top  = ((KEY_Y0 + i * KEY_DY - KEY_H - 26) / c.height * 100) + '%';
    wrap.appendChild(d);
  });
  GHOST_KEYS.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'keylabel keylabel--ghost';
    d.textContent = t;
    d.style.left = ((KEY_X0 + 34 + i * 64) / c.width * 100) + '%';
    d.style.top  = ((KEY_Y0 + 40 + i * KEY_DY + 14) / c.height * 100) + '%';
    wrap.appendChild(d);
  });
}

function syncKeyLabels(active, done){
  document.querySelectorAll('.keylabel[data-i]').forEach(el => {
    const i = +el.dataset.i;
    el.classList.toggle('is-live', i === active);
    el.classList.toggle('is-done', i < done);
  });
}

''' + anchor
src = src.replace(anchor, new)

# wire the rail sequence to the keyboard
old_rail = """function seqRail(root){
  const steps = [...root.querySelectorAll('.rail__step')];
  if(REDUCED){ steps.forEach((s, i) => s.classList.add(i < 3 ? 'is-done' : i === 3 ? 'is-live' : '')); return; }
  let i = 0;
  const advance = () => {
    // don't burn timers while the tab is in the background
    if(typeof document !== 'undefined' && document.hidden){ setTimeout(advance, 1000); return; }
    steps.forEach((s, n) => {
      s.classList.toggle('is-done', n < i);
      s.classList.toggle('is-live', n === i);
    });
    i++;
    if(i > steps.length){ i = 0; setTimeout(advance, 2200); }   // pause, then replay
    else setTimeout(advance, 1450);
  };
  after(600, advance);
}"""
new_rail = """function seqRail(root){
  const steps = [...root.querySelectorAll('.rail__step')];
  if(REDUCED){
    steps.forEach((s, i) => s.classList.add(i < 3 ? 'is-done' : i === 3 ? 'is-live' : ''));
    drawKeyboard(3, 3); syncKeyLabels(3, 3);
    return;
  }
  let i = 0;
  const advance = () => {
    // don't burn timers while the tab is in the background
    if(typeof document !== 'undefined' && document.hidden){ setTimeout(advance, 1000); return; }
    steps.forEach((s, n) => {
      s.classList.toggle('is-done', n < i);
      s.classList.toggle('is-live', n === i);
    });
    // the keycap row advances in lockstep with the detail rail
    drawKeyboard(i < steps.length ? i : -1, Math.min(i, steps.length));
    syncKeyLabels(i < steps.length ? i : -1, Math.min(i, steps.length));
    i++;
    if(i > steps.length){ i = 0; setTimeout(advance, 2200); }   // pause, then replay
    else setTimeout(advance, 1450);
  };
  after(600, advance);
}"""
assert old_rail in src; src = src.replace(old_rail, new_rail)

src = src.replace("  buildDigestGrid(); buildMeters(); nav(); choreograph();",
                  "  drawKeyboard(-1, 0); placeKeyLabels();\n  buildDigestGrid(); buildMeters(); nav(); choreograph();")
open('pramaan-prototype.html','w',encoding='utf-8').write(src)
print('iso keyboard engine added')
