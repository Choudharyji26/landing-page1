# Pramaan — landing page

Static site. No framework, no build step, no animation libraries — all motion is
rAF, `IntersectionObserver`, SVG and CSS.

```bash
npx serve site -l 4321
```

Then open <http://localhost:4321>.

```
site/
  index.html
  styles.css
  main.js
  assets/
    seq/lg/frame-01…36.webp    1440×810, desktop frame sequence
    seq/sm/frame-01…36.webp     760×428, small-viewport sequence
    og.webp
  tools/extract-frames.js       rebuilds the sequences from the source video
```

## Where things come from

| Piece | Reference |
|---|---|
| Section structure | `outputs/pramaan-prototype-fineline.html` |
| Page layout and design language | cofounder.co |
| The lifecycle diagram | langfuse.com's isometric keycap row |
| The primitives grid copy | usenaive.ai |
| Everything else | Pramaan |

The hero construction was measured off cofounder.co's live DOM rather than eyeballed:
full-viewport height, media `absolute` / `object-fit: cover` and anchored so narrow
viewports crop away from the subject, `h1` in the top-left at 46px capped at 580px
wide, transparent fixed header with floating glass pill groups on the right. Ours
anchors at `22% 50%` instead of `object-right`, because this artwork's subject sits
left of centre where cofounder's laptop sits right.

## The hero animation

The video is **not embedded**. It is shipped as 36 still frames and played on a
canvas.

The source is 7.633s / 229 frames / 1920×1080 / 30fps, and it is **not a loop** —
it is a one-shot arc: a slow dolly back while the laptop's build bar fills. Every
candidate 3-second window was measured for how well it wraps; the best one still
cost 43× the mean adjacent-frame difference, so nothing in this clip can be looped
without a visible snap.

So instead of cutting three seconds out of it, the whole arc is resampled into
exactly **3.00s at 12fps (36 frames)**. The complete story survives the retime, and
12fps is the rate the project's designer brief specifies for this artwork.

The frames are used twice:

1. **Hero** — full screen, the artwork *is* the hero. Plays 0 → 35 once when it
   enters view, then holds frame 35: the wide shot with the build finished. No loop,
   therefore no seam. A `replay` control sits in the corner badge.
2. **`#scrub`** — a tall sticky section where the same 36 frames are driven entirely
   by scroll position, eased so a trackpad flick reads as a camera move. The frames
   are already cached, so this costs nothing extra.

Loading is progressive: frame 1 is fetched at high priority and painted immediately
over a 656-byte inline LQIP, then the remaining 35 arrive in batches of four. Total
weight is 3.0 MB on desktop, 1.5 MB on small viewports — only one set is ever loaded.

### The bottom edge

The hero does not fade into the page. It **breaks apart into scattered squares of
page colour, baked into every frame** — there is no dissolve element in the CSS.
This is not a stylistic preference:

- a CSS mask's pixel grid will not align with the art's own, which is why the brief
  forbids it, and
- cofounder.co's page has no dissolve element either. Its hero `<video>` carries the
  dissolve in the asset. Verified against the live DOM.

`tools/extract-frames.js` does it with a 4×4 Bayer matrix, smoothstepped coverage,
and **±0.11 of threshold jitter** — without the jitter the 50% zone renders as a
perfect checkerboard and reads as a woven band. The jitter is hashed from the cell
position rather than `Math.random`, so the pattern sits still under the moving art
instead of crawling across the 36 frames.

Two knobs drive the weight. A 3px cell over a 15% band costs 4.07 MB across the set —
the encoder fighting the dither, the exact symptom the brief warns about. 4px over
12% reads identically at 1× and costs 3.03 MB. Encoder preset made under 6%
difference either way (`picture`, `drawing`, `text`, `photo` and `icon` all measured).

### Rebuilding the frames

```bash
npm i ffmpeg-static @napi-rs/canvas
node site/tools/extract-frames.js "path/to/Video Project 11 (2).mp4"
```

## The lifecycle diagram

Built in SVG against the basis measured from langfuse's construction, per the
designer brief:

- a key's long axis runs up-right at **−7.7°**, its depth axis down-right at **54.8°**
- proportions roughly **6 : 3 : 1** (length : depth : height)
- the row marches **steeper than the keys' own axis (−18°)**, which is what makes the
  staircase cascade and the caps overlap
- labels lie **in** the top plane — sheared by the same basis as the geometry, not
  merely rotated
- ghost capabilities are **outline wireframes**, never pale fills

Hovering or focusing a capability lifts it out of the field, draws a connector to the
stage it serves, marks earlier stages complete, eases the camera to **1.85× over
600ms** (exponential ease-out) to frame the pair, and swaps the caption.

Where it deliberately differs from the reference: langfuse's rail is linear and ends
at Production. Ours closes — Learn feeds Define — and the return arc says so.

`prefers-reduced-motion` reaches the same end states with no easing. The capability
chips under the diagram are real buttons, so the whole interaction is keyboard
reachable; the SVG itself is a labelled `img` and the caption is live-region text.

## House rules this follows

From the project's own design system notes:

- elevation declared once — a border **or** a shadow, never both
- no zero-blur block shadows, no zero-offset coloured halos
- monospace for machine-emitted values only (SHAs, run IDs, amounts, durations)
- no kicker/eyebrow above a heading
- blur is part of every entrance — `blur(3px) → 0` alongside opacity and translate
- durations 150–300ms on one shared easing curve
- Inter, Roboto, Geist, Plus Jakarta Sans and Space Grotesk are avoided
  (Bricolage Grotesque / Instrument Sans / JetBrains Mono instead)

The hero's bottom edge does not fade — it breaks apart into squares over the page
colour. It uses two grids at coprime cell sizes on separate ramps, because a single
grid renders the 50% zone as a perfect checkerboard and reads as a woven band.
