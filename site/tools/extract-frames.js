#!/usr/bin/env node
/* ============================================================================
   Rebuild the hero frame sequence from the source video.

   The source is 7.633s / 229 frames / 1920x1080 / 30fps. It is NOT a loop —
   it is a one-shot arc: a slow dolly back while the laptop's build bar fills.
   Measured seam cost for the best 3s window was 43x the mean adjacent-frame
   difference, so no sub-clip wraps cleanly and none should be looped.

   Rather than cut 3 seconds out of it, this resamples the WHOLE arc into
   exactly 3.00s at 12fps (36 frames), so the complete story — tight shot and
   empty bar, through to wide shot and full bar — survives the retime. 12fps
   is the rate the project's designer brief specifies for this artwork.

   The bottom edge does not fade. It breaks apart into scattered squares of
   page colour, BAKED INTO EACH FRAME — never CSS-masked, because a mask's
   pixel grid will not align with the art's. cofounder.co does the same: its
   hero video carries the dissolve and the page has no dissolve element.

   Usage:
     npm i ffmpeg-static @napi-rs/canvas
     node tools/extract-frames.js "path/to/source.mp4"

   Writes assets/seq/lg (1440px) and assets/seq/sm (760px).
   ========================================================================= */

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

let FF, canvasLib;
try {
  FF = require('ffmpeg-static');
  canvasLib = require('@napi-rs/canvas');
} catch {
  console.error('Missing deps. Run:  npm i ffmpeg-static @napi-rs/canvas');
  process.exit(1);
}
const { createCanvas, loadImage } = canvasLib;

const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) {
  console.error('Usage: node tools/extract-frames.js <source-video>');
  process.exit(1);
}

const SRC_FRAMES = 229;   // frames in the source clip
const N = 36;             // 36 frames @ 12fps = 3.000s exactly
const PAGE = [245, 243, 238];   // --page, #f5f3ee
/* CELL and BAND are the two knobs that matter for weight. A 3px cell over a
   15% band costs 4.07 MB across the set: the encoder is fighting the dither,
   which is the symptom the brief warns about. 4px over 12% reads identically
   at 1x and costs 3.10 MB. Encoder preset made under 6% difference either way. */
const CELL = 4;           // dither cell, in output pixels — sized to the art's own grain
const BAND = 0.12;        // share of frame height the dissolve occupies

const SETS = [
  { dir: 'lg', width: 1440, quality: 68 },
  { dir: 'sm', width: 760, quality: 70 },
];

const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pramaan-seq-'));

// sample evenly across the whole arc, endpoints included
const picks = Array.from({ length: N }, (_, i) =>
  Math.round((i * (SRC_FRAMES - 1)) / (N - 1))
);
const select = picks.map((n) => `eq(n\\,${n})`).join('+');

/* 4x4 Bayer, the ordered-dither matrix the brief calls for */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const smoothstep = (t) => t * t * (3 - 2 * t);

/* Deterministic per-cell jitter. The brief asks for +/-0.11 of threshold
   noise, because without it the 50% zone renders as a perfect checkerboard
   and reads as a woven band. It MUST be a hash of the cell position rather
   than Math.random: a per-frame random pattern would crawl and shimmer
   across the 36 frames instead of sitting still under the moving art. */
function jitter(cx, cy) {
  let h = (cx * 374761393 + cy * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = (h ^ (h >>> 16)) >>> 0;
  return ((h / 4294967295) - 0.5) * 0.22;
}

function bakeDissolve(ctx, W, H) {
  const bandH = Math.round(H * BAND);
  const top = H - bandH;
  const img = ctx.getImageData(0, top, W, bandH);
  const d = img.data;

  const cols = Math.ceil(W / CELL);
  const rows = Math.ceil(bandH / CELL);

  for (let cy = 0; cy < rows; cy++) {
    // coverage rises from nothing at the top of the band to solid at the base
    const t = smoothstep(Math.min(1, (cy * CELL + CELL / 2) / bandH));
    for (let cx = 0; cx < cols; cx++) {
      const threshold = (BAYER[cy & 3][cx & 3] + 0.5) / 16 + jitter(cx, cy);
      if (t <= threshold) continue;

      // paint the page colour OVER the scene — not the scene over the page
      for (let py = cy * CELL; py < Math.min((cy + 1) * CELL, bandH); py++) {
        for (let px = cx * CELL; px < Math.min((cx + 1) * CELL, W); px++) {
          const i = (py * W + px) * 4;
          d[i] = PAGE[0]; d[i + 1] = PAGE[1]; d[i + 2] = PAGE[2];
        }
      }
    }
  }
  ctx.putImageData(img, 0, top);
}

(async () => {
  for (const set of SETS) {
    const height = Math.round((set.width * 9) / 16 / 2) * 2;
    const raw = path.join(tmp, `${set.dir}-raw`);
    const baked = path.join(tmp, `${set.dir}-baked`);
    fs.mkdirSync(raw, { recursive: true });
    fs.mkdirSync(baked, { recursive: true });

    // 1. pull the 36 chosen frames as PNG
    execFileSync(FF, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', SRC,
      '-vf', `select='${select}',scale=${set.width}:${height}:flags=lanczos`,
      '-vsync', '0', '-an',
      path.join(raw, 'f-%02d.png'),
    ], { stdio: 'inherit' });

    // 2. bake the dissolve into each one
    const cv = createCanvas(set.width, height);
    const ctx = cv.getContext('2d');
    const files = fs.readdirSync(raw).filter((f) => f.endsWith('.png')).sort();
    for (const f of files) {
      const img = await loadImage(path.join(raw, f));
      ctx.clearRect(0, 0, set.width, height);
      ctx.drawImage(img, 0, 0, set.width, height);
      bakeDissolve(ctx, set.width, height);
      fs.writeFileSync(path.join(baked, f), cv.toBuffer('image/png'));
    }

    // 3. encode to WebP
    const out = path.join(root, 'assets', 'seq', set.dir);
    fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    execFileSync(FF, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', path.join(baked, 'f-%02d.png'),
      '-c:v', 'libwebp', '-lossless', '0',
      '-quality', String(set.quality), '-preset', 'picture', '-compression_level', '6',
      path.join(out, 'frame-%02d.webp'),
    ], { stdio: 'inherit' });

    const written = fs.readdirSync(out).filter((f) => f.endsWith('.webp'));
    const bytes = written.reduce((s, f) => s + fs.statSync(path.join(out, f)).size, 0);
    console.log(`${set.dir}: ${written.length} frames @ ${set.width}x${height} q${set.quality} — ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  }

  // poster / OG still
  execFileSync(FF, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', SRC,
    '-vf', "select='eq(n\\,0)',scale=1200:675:flags=lanczos",
    '-frames:v', '1', '-vsync', '0',
    '-c:v', 'libwebp', '-quality', '78',
    path.join(root, 'assets', 'og.webp'),
  ], { stdio: 'inherit' });

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('done');
})();
