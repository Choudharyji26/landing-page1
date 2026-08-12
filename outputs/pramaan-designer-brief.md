# Pramaan — designer brief

**Version** 1.0 · July 2026
**For** the design lead (Rive / After Effects) and a commissioned pixel artist
**Deliverables** two hero assets, one Rive file, one design system

---

## 1. The product, in one paragraph

Pramaan is a platform for building software with AI agents where every step
leaves evidence. A brief becomes a plan, the plan becomes bounded work an agent
is allowed to do, the work produces a receipt, and the receipt can be verified
against the exact code that shipped. The buyer is a technical lead who has been
burned by an agent doing something unbounded. **The word the whole site has to
earn is *accountable*.**

The site must feel engineered. If it feels like a template, the product feels
like a template.

---

## 2. Two commissions, two people

Please read this before scoping. These are different crafts.

| | **Commission A — Hero** | **Commission B — Keyboard + system** |
|---|---|---|
| Asset | Looping animated pixel-art scene | Interactive isometric diagram |
| Tool | **Aseprite** (pixel art) | **Rive** |
| Output | `.webm` + `.webp` poster | `.riv` with a state machine |
| Who | A pixel artist — a specialist | The design lead |
| Effort | 40–120 h | 30–60 h |

**Aseprite is not optional for A.** After Effects, Figma and Rive cannot produce
credible pixel art — it is drawn pixel by pixel, on a fixed palette, at a fixed
resolution. AI-generated "pixel art" is never on-grid and always reads as fake.
If the design lead does not work in Aseprite, commission A separately.

**Both commissions must agree on one palette before either starts.** See §6.

---

## 3. What we are competing against

Study these two. They are the bar.

**cofounder.co** — the mood target. Bright 16-bit daylight, saturated blue sky,
big cumulus, lush green, cosy and optimistic. The trick worth understanding:
the artwork is loud because *everything else on the page is silent*. Warm
near-white background, near-black text, hairline rules, no competing colour.

**langfuse.com** — the interaction target. An isometric row of keycaps on a
yellow rail. Hover a capability and it lifts out of a ghosted field, connects to
the stage it serves, and swaps a caption below. Built in Rive.

**Do not copy either composition.** Borrow the craft — resolution, palette
discipline, cloud rendering, dither, depth shading, the interaction model. Never
the place or the staging.

The test: describe our scene and theirs in one sentence each. If they differ
only in nouns, start over. *"Lighthouse on a sea cliff"* vs *"laptop in a park
meadow"* passes. *"Anvil in a park meadow"* does not.

---

# COMMISSION A — the hero

## A1. Brief

**A looping pixel-art scene, bright daylight, behind the headline "Build
software with agents. Ship it with proof."**

The claim: *your work runs itself, in the open, and leaves proof behind.*

The subject is open. What is fixed:

- **Bright midday.** Not dusk, not night, not neon. We tried dusk; it read as
  grim enterprise software.
- **Optimistic and calm.** The emotional note is *relief* — the system is
  working and nobody is standing over it.
- **Something of ours in it.** Receipts, seals, ledgers, signals, stamps —
  physical evidence objects. This is what stops it being a generic pixel scene.
- **Left 42% is open sky.** Hard constraint. White headline sits there.

One direction we developed and like, offered as a starting point, not a
requirement: **a lighthouse on a grassy coastal headland.** A lighthouse exists
to prove position and certify safe passage — the product's argument as a place —
and "ship it with proof" reads differently when there are ships. Receipts strung
between two posts like signal flags; a stone survey marker with a wax seal.

Bring an alternative if you have a better one. Two or three thumbnails before
any pixels.

## A2. Specification

| | |
|---|---|
| Source resolution | **768 × 432**, delivered at 2× (1536 × 864) |
| Loop | **14 s**, seamless |
| Frame rate | **12 fps** for animated layers — pixel art animates on twos and threes. 60fps destroys the register |
| Palette | **≤ 48 indexed colours** |
| Grid | strict 1px, no sub-pixel geometry |

## A3. Composition and safe zones

```
┌──────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░░  ☁      ☁                           │
│  ░ HEADLINE SAFE   ░      ☁          ☁     ▲ subject     │
│  ░ low contrast    ░   ⌃                   ║             │
│  ░░░░░░░░░░░░░░░░░░░ ──────── horizon ─────╨──────       │
│              our evidence objects live here              │
│  ▓▓▓ dark foreground band ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓          │
│  ∴ ∵ ∴ ∵ dither dissolve ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵              │
└──────────────────────────────────────────────────────────┘
   0%          42%                                    100%
```

- **Left 0–42%: low contrast only.** No bright edges. White type at 62px sits
  here and must pass 4.5:1 with no scrim heavier than a 40% tint.
- **Subject anchored right.** Delivered with `object-position: right`, so narrow
  viewports crop from the left and never lose it.
- **Horizon around 31% height.** A centred horizon halves the image.
- **Dark foreground band across the bottom**, partly eaten by the dissolve. This
  near-plane is what creates depth; without it the scene reads flat.

## A4. Craft requirements

These are the difference between pixel art and low-res graphics. All eight are
acceptance criteria.

1. **Build ramps, not colours.** Every material gets 5–7 steps, and the ramp
   **shifts hue** as it goes — warm light means shadows go cool. Flat lightening
   of one hue is the number-one tell of amateur work.
2. **Dither inside forms, not just at edges.** Dithering is shading. Two or
   three patterns only. Never randomised.
3. **Manual anti-aliasing** on every curve — 1–2 intermediate tones placed by
   hand, sampled from the darker side's ramp. Never a filter, never grey.
4. **Selective outlines.** Foreground gets a dark outline that varies in weight.
   Background gets none. Uniform 1px outlines everywhere is a tell.
5. **Atmospheric perspective.** Each plane back: lower contrast, lower
   saturation, shifted toward sky colour, fewer tones. Furthest plane, 2–3 tones.
6. **Shade by depth within the form.** For clouds and foliage, measure how deep
   each pixel sits inside its own column and pick the ramp step from that. This
   is what turns a blob into a lit form.
7. **One focal point.** Highest contrast and saturation appear exactly once.
8. **No banding, no orphans.** No stray single pixels; break 1px bands with
   cluster dithering.

### Clouds are the signature

Get them right and it reads expensive. Each cloud is a **union of 6–9 circular
lobes** on a rising arc plus one large body lobe underneath. Shade by vertical
depth within each column — top ~44% pure white, then pale blue, then mid blue,
bottom ~13% deepest shadow. Dither every band boundary. **Big and few**, some
crossing the frame edge. Never small and scattered.

### The dither dissolve

The bottom edge does not fade — it **breaks apart into scattered squares** over
the page background.

- Bottom **68px** of source, 4×4 Bayer ordered dither, coverage 0→1, smoothstep
- **±0.11 random threshold jitter.** Without it the 50% zone renders as a
  perfect checkerboard and reads as a woven band. We hit this exactly and it
  took a re-render to spot.
- Scattered pixels are the **page colour painted over the scene**, not the
  reverse
- **Baked into the asset.** Never CSS-masked — a mask's pixel grid will not
  align with the art's.

## A5. Animation

Coprime cycle lengths so the composite loop never visibly repeats.

| Layer | Motion | Cycle |
|---|---|---|
| Clouds | drift, 1px per 10 frames, wrapping exactly at the loop | 14 s |
| Evidence objects (flags/receipts) | 2px sway, staggered 0.14 s each — never in unison | 2.3 s |
| Ground cover | 1px shimmer on scattered blades | 1.9 s |
| Primary light source | slow 2-step pulse | 5.9 s |
| One traveller (bird, boat, figure) | crosses every ~11 s | 10.9 s |
| Everything else | **static** | — |

**Under ~5% of the frame in motion.** Cofounder's hero is nearly still and is
stronger for it. Resist animating the sky.

## A6. Deliverables

```
pramaan-hero.aseprite        layered source — animation on separate layers
pramaan-hero.webm            VP9, 1536×864, 12fps, no audio, seamless
pramaan-hero-poster.webp     frame 0, quality 85
pramaan-hero-still.png       flattened, for OG image
pramaan-palette.gpl          the indexed palette, named ramps
```

The layered `.aseprite` source is **non-negotiable**. We will need to re-cut this.

**File size: `.webm` ≤ 1.2 MB.** Over 2 MB means the encoder is fighting the
dithering — encode with `-tune-content screen`.

## A7. Acceptance criteria

1. Left 42% carries white text at 62px, no scrim heavier than a 40% tint
2. Loop point invisible across five consecutive plays
3. Evidence objects legible as *documents* at 1536px
4. Any paused frame works as a still
5. At 400% zoom every edge is on-grid; no non-integer artefacts
6. Exports as ≤ 48 indexed colours
7. **Mood check:** shown cold, first three words should be *calm / bright /
   solid* — not technical, corporate or dark
8. **Originality check:** beside cofounder.co's hero, no shared composition,
   framing device or staging

---

# COMMISSION B — the keyboard

## B1. Brief

An **interactive isometric diagram** of the Pramaan delivery lifecycle. Six
stages sit as keycaps on a rail running from Brief to Production. Around them, a
ghosted field of capabilities. Hovering a capability lifts it out of the field,
draws a connector to the stage it serves, and swaps a caption below.

**The stages:** Define → Design → Plan → Build → Release → Learn

**The capabilities** (final list from engineering; each attaches to one stage):
Requirements graph · Policy engine · Journey map · Cost envelope · Attestation ·
Gate runner · Artifact registry · Rollback proof · Provenance · Outcome ledger

## B2. What the interaction does

| State | Behaviour |
|---|---|
| **Rest** | Wide shot. All six stages visible on the rail. Capabilities ghosted. |
| **Hover a capability** | It lifts and becomes solid · a connector draws to its stage · that stage highlights · stages before it read as complete · camera eases in and frames the pair · caption swaps |
| **Leave** | Returns to the wide shot |
| **Reduced motion** | Same states, no camera easing — snap |

Camera: ease to roughly **1.85×** over **~600ms**, exponential ease-out.

## B3. Rive file contract

This is a technical contract with the engineer. Getting it wrong means every art
revision breaks the code.

**One state machine, named exactly `Keyboard`.**

| Input | Type | Values | Meaning |
|---|---|---|---|
| `focusIndex` | Number | `-1`, `0…9` | `-1` = wide; otherwise the focused capability |
| `hover` | Boolean | — | pointer over the canvas |
| `reducedMotion` | Boolean | — | snap instead of animate |

**Rules:**

- **Hit-testing lives inside Rive.** Put a listener on each capability shape
  that sets `focusIndex`. Do not expect the engineer to guess coordinates — the
  moment they do, every geometry change breaks the site.
- **No paragraph copy in the `.riv`.** Geometry and short labels only. The
  caption text is React, so it can be edited, translated and read aloud. Copy
  changes must never require you.
- **Artboard must scale cleanly** from 640px to 1400px wide.
- **`.riv` ≤ 150 KB.**

## B4. Visual direction

The reference's construction, measured — use it as craft guidance, not as a
composition to copy:

- **Not a textbook 2:1 isometric.** A key's long axis runs up-right at about
  −7.7°, its depth axis down-right at about 54.8°. Proportions roughly 6:3:1
  (length : depth : height).
- The row marches **steeper than the keys' own axis** (~−18°), which is what
  makes the staircase cascade and the caps overlap.
- Rounded keycap corners; a pale band across each top face; small tick marks.
- A **saturated rail** running under the row with an arrowhead at the start.
- Ghost capabilities are **outline wireframes**, not pale fills. This is what
  makes the field read as *more surface area* rather than clutter.
- Labels lie **in** the top plane — sheared by the same basis as the geometry,
  not merely rotated.

**Where ours must differ:** the palette is Pramaan's, not Langfuse's yellow. The
capability set is ours. Consider whether the rail metaphor is right for a
*lifecycle that loops* — Langfuse's is linear, ours returns Learn → Define.
A closed loop may serve us better than a straight rail.

## B5. Deliverables

```
pramaan-keyboard.riv         one state machine, named Keyboard
pramaan-keyboard.rev         Rive editor source
keyboard-fallback.svg        static SVG of the wide state, for SSR
keyboard-states.png          contact sheet: rest + each focused state
```

`keyboard-fallback.svg` matters more than it sounds. It renders server-side and
is what visitors see before Rive loads — and all they see if it never does.

## B6. Acceptance criteria

1. All six stages legible at 640px wide
2. Every capability label fits inside its shape at every breakpoint
3. Hover→focus→release cycles cleanly 20 times with no stuck state
4. `focusIndex` is the only thing the engineer must read
5. `reducedMotion = true` produces the same end states with no easing
6. `.riv` ≤ 150 KB
7. Fallback SVG is visually consistent with the Rive rest state

---

## 6. Shared — the design system

Both commissions and the website use one palette. **Agree it before either
commission starts.**

### 6.1 What to deliver

```
pramaan-tokens.json          colour, type, spacing, radius, elevation
pramaan-palette.gpl          Aseprite palette, named ramps
pramaan-figma-library        components + tokens
```

### 6.2 Rules the site must follow

Learned from auditing our own prototype, which failed on all of these:

- **Elevation declared once** — a border *or* a shadow, never both
- **No zero-blur block shadows** (`4px 4px 0`) unless the world is genuinely
  neobrutalist. They are a costume.
- **No zero-offset coloured halos**
- **Monospace for machine-emitted values only** — SHAs, run IDs, amounts,
  durations. Never for labels.
- **No kicker/eyebrow above a heading.** The heading carries its own weight.
- **No decorative section numbers** unless the sequence carries information
- **No two-axis grid backgrounds** without an actual canvas or blueprint under
  them
- **Avoid Inter, Roboto, Geist, Plus Jakarta Sans, Space Grotesk** — they are on
  every AI-adjacent site and read as a default
- **Real illustration or none.** Sketch-style SVG scenes and generated grain
  read as amateur.

### 6.3 Motion

Durations 150–300ms, one shared easing curve. The move worth copying from
Cofounder: **blur is part of every entrance** — `blur(3px) → 0` alongside
opacity and translate. It reads as focus pulling rather than fading, and almost
nobody does it.

---

## 7. Process

| # | Gate | Who | Why |
|---|---|---|---|
| 1 | Palette + type approved | design lead | Both commissions depend on it |
| 2 | **Style probe** — one small pixel scene, ~2h | pixel artist | Cheapest possible point to discover the take is wrong |
| 3 | Hero thumbnails, 2–3 options | pixel artist | Composition before pixels |
| 4 | Keyboard wireframe + state list | design lead | Before any Rive work |
| 5 | Hero animation test, 3 s loop | pixel artist | Proves the loop and the dither before 14 s of it |
| 6 | Rive file against §B3 contract | design lead | Engineer integrates against this |
| 7 | Final delivery | both | |

**Do not skip gate 2.** A two-hour style probe is the cheapest insurance in this
whole project.

---

## 8. What we already tried, and why it failed

Read this. It will save you the same dead ends.

- **Dusk/forge/industrial hero.** Right craft, wrong mood — read as grim
  enterprise software. Brightness is not decoration here; it is the argument.
- **Bright park meadow with a laptop in the grass.** Correct mood, but it was
  cofounder.co's composition with the props swapped. Changing the objects does
  not make it a different picture.
- **Procedurally generated pixel art.** We built the scenes in code. They have
  2–3 tones per object where real pixel art has 8–15, no manual anti-aliasing,
  no texture, no focal hierarchy. No amount of code closes that gap — which is
  exactly why you are being commissioned.
- **A flat six-column table for the lifecycle.** Accurate, forgettable. The
  diagram has to be an object you want to touch.

---

## Appendix — verification

Measurements attributed to cofounder.co and langfuse.com were read from the live
sites in July 2026 — computed styles, stylesheet rules, keyframe definitions,
DOM structure and network resource names.

Cofounder ships **zero** animation libraries; all of its motion is 39
hand-written CSS keyframes. Langfuse's diagram is a Rive file
(`langfuse_axonometric.riv` + `rive.wasm`) on a WebGL2 canvas, and it is
**hover-driven** — not scroll-driven, not auto-advancing.

Effort ranges in §2 are commissioning norms, **not quotes**. Get real ones.
