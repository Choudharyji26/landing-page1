/* ============================================================================
   Pramaan — landing page behaviour
   No animation libraries. rAF, IntersectionObserver, SVG and CSS.
   ========================================================================= */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);

/* ==========================================================================
   1. FRAME SEQUENCE
   36 frames retimed from the 7.63s source into exactly 3.00s at 12fps.
   One loader feeds the hero and the scroll-scrubbed section.
   ======================================================================== */

const SEQ = {
  count: 36,
  fps: 12,
  set: matchMedia('(min-width: 760px)').matches ? 'lg' : 'sm',
  frames: new Array(36),
  loaded: 0,
  ready: false,
  _waiters: [],
  whenReady(fn) { this.ready ? fn() : this._waiters.push(fn); },
  src(i) { return `assets/seq/${this.set}/frame-${String(i + 1).padStart(2, '0')}.webp`; },
};

function loadFrame(i) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = SEQ.src(i);
  });
}

async function loadSequence(onProgress) {
  // First frame at full priority so the stage stops being a blur immediately.
  SEQ.frames[0] = await loadFrame(0);
  SEQ.loaded = 1;
  onProgress?.(1, SEQ.count);

  // The rest in small parallel batches: quick, without saturating the
  // connection while the page is still settling.
  const BATCH = 4;
  for (let start = 1; start < SEQ.count; start += BATCH) {
    const idx = [];
    for (let i = start; i < Math.min(start + BATCH, SEQ.count); i++) idx.push(i);
    const imgs = await Promise.all(idx.map(loadFrame));
    idx.forEach((i, k) => { SEQ.frames[i] = imgs[k]; });
    SEQ.loaded += idx.length;
    onProgress?.(SEQ.loaded, SEQ.count);
  }

  SEQ.ready = true;
  SEQ._waiters.forEach((fn) => fn());
  SEQ._waiters.length = 0;
}

/* A canvas bound to the sequence. It sizes itself to the real frame
   dimensions on first paint, so the mobile and desktop sets stay crisp. */
function painter(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { alpha: false });
  let sized = false;
  let last = -1;

  return function paint(i, force) {
    const n = clamp(Math.round(i), 0, SEQ.count - 1);
    if (n === last && !force) return;
    const img = SEQ.frames[n] || SEQ.frames[0];
    if (!img) return;
    if (!sized) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      sized = true;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.classList.add('is-ready');
    last = n;
  };
}

/* --------------------------------------------------- 1a. the hero player --
   Plays 0 → 35 once, at 12fps, then holds frame 35: the wide shot with the
   build finished. The source never wrapped cleanly, so it is not looped —
   faking a seam would show. A replay control is offered instead.          */

function initHeroPlayer() {
  const hero = document.getElementById('hero-seq');
  const canvas = document.getElementById('hero-canvas');
  const status = document.getElementById('seq-status');
  const hud = status?.closest('.hero__hud');
  const replay = document.getElementById('seq-replay');
  if (!hero || !canvas) return;

  const paint = painter(canvas);
  let rafId = 0;
  let played = false;

  loadSequence((n, total) => {
    if (n === 1) paint(0);
    if (status) status.textContent = n < total ? `loading ${n}/${total}` : '36 frames · 12fps · 3.00s';
  });

  function done() {
    hud?.classList.add('is-done');
    if (status) status.textContent = '36 frames · 12fps · 3.00s';
    if (replay) { replay.hidden = false; replay.removeAttribute('aria-hidden'); replay.tabIndex = 0; }
  }

  function play() {
    cancelAnimationFrame(rafId);
    if (REDUCED) { paint(SEQ.count - 1); done(); return; }
    hud?.classList.remove('is-done');
    if (status) status.textContent = 'playing · 12fps';
    const t0 = performance.now();
    const step = (now) => {
      const frame = Math.floor(((now - t0) / 1000) * SEQ.fps);
      if (frame >= SEQ.count - 1) { paint(SEQ.count - 1); done(); return; }
      paint(frame);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting && !played) { played = true; SEQ.whenReady(play); }
    }
  }, { threshold: 0.25 }).observe(hero);

  replay?.addEventListener('click', () => SEQ.whenReady(play));
}

/* -------------------------------------------- 1b. the scroll-scrubbed cut --
   The same 36 frames, driven entirely by scroll through a tall sticky
   section. The frames are already cached, so this costs nothing.         */

function initScrubPlayer() {
  const section = document.getElementById('scrub');
  const canvas = document.getElementById('scrub-canvas');
  if (!section || !canvas) return;

  const paint = painter(canvas);
  const steps = [...section.querySelectorAll('.scrub__step')];
  const fill = document.getElementById('scrub-fill');
  const num = document.getElementById('scrub-num');

  let target = 0, current = 0, running = false, visible = false;

  const progress = () => {
    const r = section.getBoundingClientRect();
    const travel = r.height - innerHeight;
    return travel <= 0 ? 0 : clamp(-r.top / travel, 0, 1);
  };

  function tick() {
    // A little easing, so a trackpad flick reads as a camera move not a jump.
    current = REDUCED ? target : lerp(current, target, 0.18);
    if (Math.abs(current - target) < 0.01) current = target;
    paint(current);

    const p = current / (SEQ.count - 1);
    if (fill) fill.style.height = `${p * 100}%`;
    if (num) num.textContent = `${String(Math.round(current)).padStart(2, '0')} / 35`;

    if (visible && Math.abs(current - target) > 0.01) requestAnimationFrame(tick);
    else running = false;
  }

  function onScroll() {
    const p = progress();
    target = p * (SEQ.count - 1);
    const band = p < 0.24 ? 0 : p < 0.5 ? 1 : p < 0.78 ? 2 : 3;
    steps.forEach((el, i) => el.classList.toggle('is-on', i === band));
    if (!running && visible) { running = true; requestAnimationFrame(tick); }
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) SEQ.whenReady(() => { paint(current, true); onScroll(); });
  }, { threshold: 0 }).observe(section);

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  SEQ.whenReady(onScroll);
}

/* ==========================================================================
   2. THE LIFECYCLE DIAGRAM
   Langfuse's construction, measured, rebuilt in SVG:
     · a key's long axis runs up-right at -7.7°, depth down-right at 54.8°
     · proportions roughly 6 : 3 : 1  (length : depth : height)
     · the row marches steeper than the keys' own axis (-18°), which is what
       makes the staircase cascade and the caps overlap
     · ghost capabilities are outline wireframes, never pale fills
   Where ours differs: the rail closes into a loop, because Learn feeds Define.
   ======================================================================== */

const NS = 'http://www.w3.org/2000/svg';
const RAD = Math.PI / 180;

const AX = {
  u: { x: Math.cos(-7.7 * RAD), y: Math.sin(-7.7 * RAD) },   // length
  v: { x: Math.cos(54.8 * RAD), y: Math.sin(54.8 * RAD) },   // depth
  m: { x: Math.cos(-18 * RAD), y: Math.sin(-18 * RAD) },     // the row's march
};

const STAGES = ['Define', 'Design', 'Plan', 'Build', 'Release', 'Learn'];

const CAPS = [
  { t: 'Requirements graph', s: 0, b: 'Every requirement is a node with an owner, an acceptance test and a link to the commit that satisfied it.' },
  { t: 'Policy engine',      s: 0, b: 'Allow and deny lists per agent and per end user, evaluated before a primitive fires — never after.' },
  { t: 'Journey map',        s: 1, b: 'The interface is designed against real paths, and each path carries the requirement it exists to serve.' },
  { t: 'Cost envelope',      s: 2, b: 'A hard ceiling on tokens, compute and card spend, agreed before an agent is allowed to start.' },
  { t: 'Attestation',        s: 2, b: 'The plan is signed. If the work drifts from what was signed, the drift is the finding.' },
  { t: 'Gate runner',        s: 3, b: 'Tests, policy checks and human approvals run as gates. A failed gate stops the work — not a dashboard alert.' },
  { t: 'Artifact registry',  s: 3, b: 'Every build output is content-addressed, so the thing you tested is provably the thing you shipped.' },
  { t: 'Rollback proof',     s: 4, b: 'Before a release is allowed out, the way back is demonstrated rather than asserted.' },
  { t: 'Provenance',         s: 4, b: 'A chain from the running binary back through the commit, the plan and the brief that asked for it.' },
  { t: 'Outcome ledger',     s: 5, b: 'What it cost, what it changed and whether it held — recorded against the requirement that started it.' },
];

const GEO = {
  W: 1040, H: 700,
  L: 156, D: 78, HH: 26,         // 6 : 3 : 1
  step: 128,                      // less than a cap's own extent, so they overlap
  origin: { x: 150, y: 330 },
  // the ghost field is a lattice on the same two axes as the geometry —
  // that is what makes it read as more surface area rather than clutter
  ghost: { D: 58, base: { x: 60, y: 486 }, uStep: 205, vStep: 84, cols: 4 },
};

const el = (name, attrs, parent) => {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.appendChild(n);
  return n;
};

/* world point from a face-local coordinate */
const P = (anchor, a, b) => ({
  x: anchor.x + AX.u.x * a + AX.v.x * b,
  y: anchor.y + AX.u.y * a + AX.v.y * b,
});
const poly = (pts) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

/* a matrix that lays type INTO the top plane — sheared by the same basis as
   the geometry, not merely rotated. */
const planeMatrix = (anchor) =>
  `matrix(${AX.u.x} ${AX.u.y} ${AX.v.x} ${AX.v.y} ${anchor.x} ${anchor.y})`;

const stageAnchor = (i) => ({
  x: GEO.origin.x + AX.m.x * GEO.step * i,
  y: GEO.origin.y + AX.m.y * GEO.step * i,
});

const faceCentre = (anchor, L, D) => P(anchor, L / 2, D / 2);

function drawKeycap(parent, anchor, L, D, H, label) {
  const g = el('g', { class: 'kc' }, parent);
  const p0 = P(anchor, 0, 0), p1 = P(anchor, L, 0), p2 = P(anchor, L, D), p3 = P(anchor, 0, D);
  const dn = (p) => ({ x: p.x, y: p.y + H });

  // the two faces that actually face the viewer
  el('polygon', { class: 'kc__side', points: poly([p3, p2, dn(p2), dn(p3)]) }, g);
  el('polygon', { class: 'kc__side', points: poly([p1, p2, dn(p2), dn(p1)]) }, g);
  el('polygon', { class: 'kc__top',  points: poly([p0, p1, p2, p3]) }, g);

  // the pale band across the top face
  el('polygon', {
    class: 'kc__band',
    points: poly([P(anchor, 0, D * 0.2), P(anchor, L, D * 0.2), P(anchor, L, D * 0.34), P(anchor, 0, D * 0.34)]),
  }, g);

  // small tick marks near the leading edge
  for (let i = 0; i < 3; i++) {
    const a = L * 0.045 + i * 5;
    const s = P(anchor, a, D * 0.46), e = P(anchor, a, D * 0.86);
    el('line', { class: 'kc__tick', x1: s.x, y1: s.y, x2: e.x, y2: e.y }, g);
  }

  const t = el('text', { class: 'kc__label', transform: planeMatrix(anchor), x: L * 0.12, y: D * 0.66 }, g);
  t.textContent = label;
  return g;
}

function drawGhost(parent, anchor, L, D, label) {
  const g = el('g', { class: 'gh' }, parent);
  const lift = el('g', { class: 'gh__lift' }, g);
  const p0 = P(anchor, 0, 0), p1 = P(anchor, L, 0), p2 = P(anchor, L, D), p3 = P(anchor, 0, D);

  // a side that only becomes visible once the capability lifts out of the field
  el('polygon', { class: 'gh__side', points: poly([p3, p2, { x: p2.x, y: p2.y + 12 }, { x: p3.x, y: p3.y + 12 }]), fill: 'transparent' }, lift);
  el('polygon', { class: 'gh__face', points: poly([p0, p1, p2, p3]) }, lift);
  const t = el('text', { class: 'gh__label', transform: planeMatrix(anchor), x: L * 0.1, y: D * 0.66 }, lift);
  t.textContent = label;

  // an invisible, generous hit area so hovering is forgiving
  el('polygon', { points: poly([p0, p1, p2, p3]), fill: 'transparent', 'pointer-events': 'all' }, g);
  return g;
}

function initMap() {
  const map = document.getElementById('map');
  const svg = document.getElementById('map-svg');
  const keysHost = document.getElementById('map-keys');
  if (!map || !svg) return;

  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label',
    'Isometric diagram: six delivery stages — Define, Design, Plan, Build, Release, Learn — sit as keycaps on a rail that loops from Learn back to Define, with ten capabilities in a field around them.');

  const { W, H, L, D, HH } = GEO;
  const layers = {
    rail:  el('g', {}, svg),
    ghost: el('g', {}, svg),
    wire:  el('g', {}, svg),
    stage: el('g', {}, svg),
  };

  /* ---- the rail: a saturated band under the row, arrowhead at the start -- */
  const a0 = stageAnchor(0), a5 = stageAnchor(5);
  const railW = 15, railOff = D + 26;
  const railStart = {
    x: a0.x - 58 * AX.m.x + AX.v.x * railOff,
    y: a0.y - 58 * AX.m.y + AX.v.y * railOff,
  };
  const railLen = GEO.step * 5 + 58 + L * 0.9;
  const rp = (t, w) => ({
    x: railStart.x + AX.m.x * t + AX.v.x * w,
    y: railStart.y + AX.m.y * t + AX.v.y * w,
  });
  const r0 = rp(0, 0), r1 = rp(railLen, 0), r2 = rp(railLen, railW), r3 = rp(0, railW);
  el('polygon', { class: 'rail__edge', points: poly([r3, r2, { x: r2.x, y: r2.y + 5 }, { x: r3.x, y: r3.y + 5 }]) }, layers.rail);
  el('polygon', { class: 'rail__band', points: poly([r0, r1, r2, r3]) }, layers.rail);

  // arrowhead at the origin end
  el('polygon', { class: 'rail__head', points: poly([rp(-28, railW / 2), rp(3, -8), rp(3, railW + 8)]) }, layers.rail);

  const capA = el('text', { class: 'rail__cap', transform: planeMatrix(rp(46, railW + 22)), x: 0, y: 0 }, layers.rail);
  capA.textContent = 'Brief';
  const capB = el('text', { class: 'rail__cap', transform: planeMatrix(rp(railLen - 84, railW + 28)), x: 0, y: 0 }, layers.rail);
  capB.textContent = 'Production';

  /* ---- the return: Learn feeds Define -----------------------------------
     Langfuse's rail is linear and ends at Production. Ours closes, so the
     diagram has to say so — the arc uses the open space above the row. */
  const loopFrom = P(a5, L * 0.86, 0);
  const loopTo = P(a0, L * 0.1, -4);
  el('path', {
    class: 'rail__loop',
    d: `M${loopFrom.x.toFixed(1)} ${loopFrom.y.toFixed(1)} C ${(loopFrom.x - 190).toFixed(1)} ${(loopFrom.y - 92).toFixed(1)}, ${(loopTo.x + 210).toFixed(1)} ${(loopTo.y - 214).toFixed(1)}, ${loopTo.x.toFixed(1)} ${(loopTo.y - 30).toFixed(1)}`,
  }, layers.rail);
  el('polygon', {
    class: 'rail__head',
    points: poly([loopTo, { x: loopTo.x - 7, y: loopTo.y - 17 }, { x: loopTo.x + 9, y: loopTo.y - 14 }]),
  }, layers.rail);
  const loopLabel = el('text', { class: 'rail__cap', x: (loopTo.x + 176).toFixed(1), y: (loopTo.y - 196).toFixed(1) }, layers.rail);
  loopLabel.textContent = 'Learn feeds Define';

  /* ---- the stage keycaps -----------------------------------------------
     Drawn back to front: the lower-left cap must overlap the one behind it. */
  const capNodes = [];
  for (let i = STAGES.length - 1; i >= 0; i--) {
    capNodes[i] = drawKeycap(layers.stage, stageAnchor(i), L, D, HH, STAGES[i]);
  }

  /* ---- the ghosted capability field --------------------------------------
     Laid on the u/v lattice so the field shares the row's construction.
     Spacing exceeds the widest label, so nothing ever collides.           */
  const gWidth = (t) => Math.max(146, t.length * 7.4 + 44);
  const cells = [
    [0, 0], [1, 0], [2, 0], [3, 0],
    [0, 1], [1, 1], [2, 1], [3, 1],
    [1, 2], [2, 2],                       // the last row is inset, to close the field
  ];
  const ghostNodes = CAPS.map((cap, n) => {
    const [i, j] = cells[n];
    const anchor = {
      x: GEO.ghost.base.x + AX.u.x * (i * GEO.ghost.uStep) + AX.v.x * (j * GEO.ghost.vStep),
      y: GEO.ghost.base.y + AX.u.y * (i * GEO.ghost.uStep) + AX.v.y * (j * GEO.ghost.vStep),
    };
    cap._anchor = anchor;
    cap._L = gWidth(cap.t);
    return drawGhost(layers.ghost, anchor, cap._L, GEO.ghost.D, cap.t);
  });

  const wire = el('path', { class: 'wire' }, layers.wire);

  /* ---- focus behaviour -------------------------------------------------- */
  const capBox = map.querySelector('.map__cap');
  const title = document.getElementById('map-title');
  const body = document.getElementById('map-body');
  const meta = document.getElementById('map-meta');
  const DEFAULT = { m: meta.textContent, t: title.textContent, b: body.textContent };

  const keyBtns = CAPS.map((cap, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'map__key';
    b.textContent = cap.t;
    b.setAttribute('aria-label', `${cap.t} — attaches to ${STAGES[cap.s]}`);
    b.addEventListener('pointerenter', () => setFocus(i));
    b.addEventListener('focus', () => setFocus(i));
    b.addEventListener('click', () => setFocus(i));
    keysHost.appendChild(b);
    return b;
  });

  ghostNodes.forEach((g, i) => {
    g.addEventListener('pointerenter', () => setFocus(i));
    g.addEventListener('pointerdown', () => setFocus(i));
  });

  /* ---- the camera -------------------------------------------------------
     Rest is the wide shot. Focusing eases in to roughly 1.85x and frames the
     capability together with the stage it serves. Reduced motion snaps to
     the same end state with no easing.                                    */
  const WIDE = { x: 0, y: 0, z: 1 };
  const CAM = { ...WIDE };
  let camRAF = 0;

  const applyCam = () => {
    const w = W / CAM.z, h = H / CAM.z;
    svg.setAttribute('viewBox', `${CAM.x.toFixed(1)} ${CAM.y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  };

  function camFor(cap) {
    if (!cap) return { ...WIDE };
    const z = 1.85;
    const a = faceCentre(cap._anchor, cap._L, GEO.ghost.D);
    const b = faceCentre(stageAnchor(cap.s), L, D);
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const w = W / z, h = H / z;
    // keep the framing inside the artboard so the diagram never shows edges
    return {
      x: clamp(cx - w / 2, 0, W - w),
      y: clamp(cy - h / 2, 0, H - h),
      z,
    };
  }

  function easeCam(to) {
    cancelAnimationFrame(camRAF);
    if (REDUCED) { Object.assign(CAM, to); applyCam(); return; }
    const from = { ...CAM };
    const t0 = performance.now();
    const D_MS = 600;
    const step = (now) => {
      const p = clamp((now - t0) / D_MS, 0, 1);
      const e = easeOut(p);
      CAM.x = lerp(from.x, to.x, e);
      CAM.y = lerp(from.y, to.y, e);
      CAM.z = lerp(from.z, to.z, e);
      applyCam();
      if (p < 1) camRAF = requestAnimationFrame(step);
    };
    camRAF = requestAnimationFrame(step);
  }

  applyCam();

  let focus = -1;

  function setFocus(i) {
    if (i === focus) return;
    focus = i;
    const cap = i >= 0 ? CAPS[i] : null;
    easeCam(camFor(cap));

    map.classList.toggle('has-focus', !!cap);
    capNodes.forEach((node, s) => {
      node.classList.toggle('is-on', !!cap && s === cap.s);
      node.classList.toggle('is-done', !!cap && s < cap.s);
    });
    ghostNodes.forEach((node, k) => {
      node.classList.toggle('is-on', k === i);
      node.querySelector('.gh__lift')?.setAttribute('transform', k === i ? 'translate(0 -11)' : 'translate(0 0)');
    });
    keyBtns.forEach((b, k) => b.classList.toggle('on', k === i));

    if (cap) {
      const from = faceCentre(cap._anchor, cap._L, GEO.ghost.D);
      const to = faceCentre(stageAnchor(cap.s), L, D);
      const my = (from.y + to.y) / 2;
      wire.setAttribute('d', `M${from.x.toFixed(1)} ${(from.y - 11).toFixed(1)} C ${from.x.toFixed(1)} ${my.toFixed(1)}, ${to.x.toFixed(1)} ${my.toFixed(1)}, ${to.x.toFixed(1)} ${(to.y + 4).toFixed(1)}`);
      wire.classList.add('is-on');
    } else {
      wire.classList.remove('is-on');
    }

    capBox.classList.remove('is-swap');
    void capBox.offsetWidth;
    meta.textContent = cap ? `Attaches to ${STAGES[cap.s]}` : DEFAULT.m;
    title.textContent = cap ? cap.t : DEFAULT.t;
    body.textContent = cap ? cap.b : DEFAULT.b;
    capBox.classList.add('is-swap');
  }

  svg.addEventListener('pointerleave', () => setFocus(-1));
  keysHost.addEventListener('pointerleave', () => setFocus(-1));
  keysHost.addEventListener('focusout', (e) => {
    if (!keysHost.contains(e.relatedTarget)) setFocus(-1);
  });
}

/* ==========================================================================
   3. THE INSTRUMENT PANELS
   ======================================================================== */

const WO_LOG = [
  ['12:04:11', 'checkout', '4f8a…9c21'],
  ['12:04:19', 'harness', 'claude-code v2.1'],
  ['12:06:02', 'patch proposed', '+148 −37'],
  ['12:07:44', 'gates queued', 'ok'],
];

function onceInView(node, fn, threshold = 0.35) {
  if (!node) return;
  if (REDUCED) { fn(); return; }
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(node);
}

function countUp(node, to, dur, fmt) {
  const t0 = performance.now();
  const step = (now) => {
    const p = clamp((now - t0) / dur, 0, 1);
    node.textContent = fmt(to * easeOut(p));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initWorkOrder() {
  const panel = document.getElementById('wo-panel');
  if (!panel) return;
  const time = document.getElementById('wo-time');
  const cost = document.getElementById('wo-cost');
  const log = document.getElementById('wo-log');

  const lines = WO_LOG.map(([t, k, v]) => {
    const s = document.createElement('span');
    s.innerHTML = `${t}&nbsp;&nbsp;${k} <b>${v}</b>`;
    log.appendChild(s);
    return s;
  });

  onceInView(panel, () => {
    panel.querySelectorAll('.meter i').forEach((m) => { m.style.width = `${m.dataset.w}%`; });
    if (REDUCED) {
      time.textContent = '28m'; cost.textContent = '$4.18';
      lines.forEach((l) => l.classList.add('in'));
      return;
    }
    countUp(time, 28, 1100, (v) => `${Math.round(v)}m`);
    countUp(cost, 4.18, 1100, (v) => `$${v.toFixed(2)}`);
    lines.forEach((l, i) => setTimeout(() => l.classList.add('in'), 420 + i * 260));
  });
}

function initGates() {
  const panel = document.getElementById('gate-panel');
  if (!panel) return;
  const status = document.getElementById('gate-status');
  onceInView(panel, () => {
    setTimeout(() => { if (status) status.textContent = '4 passed · 1 review'; }, REDUCED ? 0 : 1500);
  });
}

function initLedger() {
  const panel = document.getElementById('ledger-panel');
  if (!panel) return;
  onceInView(panel, () => {
    panel.querySelectorAll('[data-to]').forEach((td, i) => {
      const to = Number(td.dataset.to);
      if (REDUCED) { td.textContent = `$${to.toFixed(2)}`; return; }
      setTimeout(() => countUp(td, to, 900, (v) => `$${v.toFixed(2)}`), i * 130);
    });
  });
}

/* ==========================================================================
   4. PAGE FURNITURE
   ======================================================================== */

function initReveals() {
  const els = [...document.querySelectorAll('.reveal')];
  els.forEach((n) => { if (n.dataset.delay) n.style.setProperty('--d', n.dataset.delay); });

  if (REDUCED || !('IntersectionObserver' in window)) {
    els.forEach((n) => n.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach((n) => io.observe(n));
}

function initNav() {
  const nav = document.getElementById('nav');
  const burger = nav?.querySelector('.nav__burger');
  const menu = document.getElementById('mobile-menu');
  if (!nav) return;

  // White over the artwork only while the page is at rest at the top. The
  // moment it moves the bar solidifies, so nav labels never sit on top of
  // hero copy scrolling underneath them.
  const onScroll = () => {
    const stuck = scrollY > 20;
    nav.classList.toggle('is-stuck', stuck);
    nav.toggleAttribute('data-over', !stuck);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  burger?.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    menu.hidden = open;
    if (!open) nav.classList.add('is-stuck');
    else onScroll();
  });

  menu?.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      burger.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
      onScroll();
    }
  });
}

function initMagnetic() {
  if (REDUCED || !HOVER) return;
  document.querySelectorAll('[data-magnetic]').forEach((n) => {
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const run = () => {
      cx = lerp(cx, tx, 0.2); cy = lerp(cy, ty, 0.2);
      n.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      if (Math.abs(cx - tx) > 0.1 || Math.abs(cy - ty) > 0.1) raf = requestAnimationFrame(run);
      else { n.style.transform = tx || ty ? `translate(${tx}px, ${ty}px)` : ''; raf = 0; }
    };
    n.addEventListener('pointermove', (e) => {
      const r = n.getBoundingClientRect();
      tx = clamp((e.clientX - (r.left + r.width / 2)) * 0.26, -11, 11);
      ty = clamp((e.clientY - (r.top + r.height / 2)) * 0.32, -7, 7);
      if (!raf) raf = requestAnimationFrame(run);
    });
    n.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(run); });
  });
}

function initSpotlight() {
  if (!HOVER) return;
  document.querySelectorAll('[data-tilt]').forEach((n) => {
    n.addEventListener('pointermove', (e) => {
      const r = n.getBoundingClientRect();
      n.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      n.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });
}

function initCopy() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('.prompt-copy__label') || btn;
    btn.addEventListener('click', async () => {
      const src = document.querySelector(btn.dataset.copy);
      if (!src) return;
      try {
        await navigator.clipboard.writeText(src.textContent.trim());
        label.textContent = 'Copied';
        btn.classList.add('is-done');
      } catch {
        label.textContent = 'Select it';
        const range = document.createRange();
        range.selectNodeContents(src);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setTimeout(() => { label.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1800);
    });
  });
}

function initMarquee() {
  const track = document.querySelector('.marquee__track');
  if (!track) return;
  track.append(...[...track.children].map((n) => {
    const c = n.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    return c;
  }));
}

/* ==========================================================================
   boot
   ======================================================================== */

function boot() {
  initNav();
  initReveals();
  initMarquee();
  initCopy();
  initMagnetic();
  initSpotlight();
  initMap();
  initWorkOrder();
  initGates();
  initLedger();
  initHeroPlayer();
  initScrubPlayer();
}

if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
else boot();
