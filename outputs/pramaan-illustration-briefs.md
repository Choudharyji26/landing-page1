# Pramaan — pixel illustration briefs

Production briefs for every illustrated asset. Written to be handed to a pixel
artist or animation studio as-is.

---

# Part 0 — Why the prototype art looks cheap

You are right, and it is worth being precise about why, because the fix is not
"try harder at the same thing."

The canvas scenes in `pramaan-prototype.html` are **generated geometry**. They
draw rectangles. Real pixel art is **rendered** — every pixel is a decision
about light, material and depth. Concretely:

| | Cofounder's artwork | My canvas placeholders |
|---|---|---|
| Tones per object | 8–15 (the sunflower centre alone has ~12 browns) | 2–3 |
| Dithering | inside forms, as shading | edges only, as a transition |
| Depth planes | 4–6, with atmospheric perspective | 1–2, flat |
| Focal hierarchy | foreground crisp + saturated, background desaturated and low-contrast | uniform contrast everywhere |
| Anti-aliasing | manual, 1–2 intermediate tones on every curve | none, hard jaggies |
| Outlines | selective — dark on foreground, absent on background | none |
| Texture | every surface has grain, cluster, variation | flat fills |
| Source resolution | ~400–600px wide, densely worked | 320–384px, sparsely worked |
| Labour | 40–120 hours by a person | ~600 lines of JS |

Look at their footer card: one bee, on one sunflower. The bee has a rim light
along its back, a soft shadow under the thorax, translucent wings with two
alpha tiers, and antennae that are single pixels with anti-aliasing. That is
maybe four hours of work on an element 40 pixels wide.

**No amount of procedural code closes that gap.** Generated art can be *good* —
demoscene work proves it — but it takes a specialist writing bespoke shaders,
not shape-drawing. The honest path is to commission or generate-and-clean real
art. The canvas scenes did their job: they let you judge composition, palette
and dither behaviour cheaply. Now delete them.

---

# Part 1 — The craft rules

Give this section to whoever makes the art. It is the difference between pixel
art and "low-res graphics."

### 0. Borrow the craft, never the composition
This is the rule that matters most, and the one I broke first. Two earlier
versions of the hero were the reference site's scene with the props swapped:
same park lawn, same city skyline, same tree framing the right edge, same
laptop and book sitting in the grass, same sunflower, same path with a bench.
Changing the objects does not make it a different picture.

What is legitimately transferable: the **style** — resolution, palette
discipline, cloud rendering, dither dissolves, depth shading, the bright
optimistic register. What is not: **the place, the layout, and the staging.**

The test: describe your scene and the reference scene in one sentence each. If
the sentences differ only in nouns, start over. "Lighthouse on a sea cliff" vs
"laptop in a park meadow" passes. "Anvil in a park meadow" does not.

### 1. Build ramps, not colours
Every material gets a **5–7 step ramp** — shadow, core shadow, base, light,
highlight — and the ramp **shifts hue** as it goes, it does not just lighten.
Warm light means shadows shift cool and blue; the ramp rotates. Flat lightening
of one hue is the number-one tell of amateur pixel art.

### 2. Dither inside forms, not just at edges
Dithering is **shading**, not a transition effect. Use it to blend between two
ramp steps across a curved surface. Two or three patterns only: 50% checker,
25% sparse, and a directional 2-step. Never randomise dither — it must read as
deliberate texture.

### 3. Manual anti-aliasing on every curve
Place 1–2 intermediate tones by hand at every diagonal and curve. Never use a
filter. AA colour is sampled from the ramp of the darker side, never grey.

### 4. Selective outlining
Foreground objects get a dark outline that **varies in weight** — heavier where
the form turns away from light, absent where it catches light. Background
objects get no outline at all. Uniform 1px outlines everywhere is a tell.

### 5. Atmospheric perspective
Each plane further back is: lower contrast, lower saturation, shifted toward the
sky colour, and fewer tones. By the furthest plane you should be down to 2–3
tones total.

### 6. Shade by depth within the form
For any organic mass — cloud, canopy, shrub — measure how deep each pixel sits
inside **its own column**, and pick the ramp step from that. Shading by distance
from a light source is the painter's method; column-depth is the pixel artist's,
and it is what turns a blob into a lit form. Flat-filled blobs with an outline
are the single most common failure.

### 7. One focal point
Highest contrast and highest saturation appear **exactly once** per scene, at
the subject. Everything else steps down. If the whole image is equally vivid,
the eye has nowhere to land — which is the specific failure of my forge scene.

### 8. Avoid banding and orphans
No single stray pixels floating in a field. No perfectly straight 1px bands of a
single tone across a gradient — break them with cluster dithering.

### 9. Anchor to a pixel grid and never scale non-integer
Author at final logical resolution. Upscale by integers only (2×, 3×, 4×) with
`image-rendering: pixelated`.

---

# Part 2 — Three routes to get the art

| Route | Cost | Time | Quality ceiling | Notes |
|---|---|---|---|---|
| **A. Commission a pixel artist** | $2.5k–8k for the full set; hero video $1.5k–4k alone | 3–6 weeks | Highest — matches Cofounder | The honest answer. Find artists via Pixeljoint, itch.io, Cara, or Twitter `#pixelart`. Altalogy did Cofounder's. |
| **B. AI-generate, then hand-clean** | ~$100 + 20–40h of your time | 1–2 weeks | ~70% of A, if you actually clean it | Generate at high res, downscale, then **manually rebuild the palette and redraw edges in Aseprite**. Raw AI "pixel art" is never on-grid and always reads as fake — the grid is irregular and the palette has hundreds of colours. The cleanup *is* the work. |
| **C. Licensed asset packs** | $30–200 | days | ~50% | Only viable for icons and props, not hero scenes. Look at Limezu, Cup Nooble, Ansimuz on itch.io. Check commercial licence terms. |

**Recommendation: A for HERO-01 and SCN-04, B for the rest.** The hero is the
one asset where quality is non-negotiable — it is 100% of first impression. The
interior scenes are smaller, less scrutinised, and survive route B.

**If you go route B**, the tool is **Aseprite** ($20). The workflow is: generate
→ downscale with nearest-neighbour to target resolution → `Sprite > Color Mode >
Indexed` and force to a hand-built 32–48 colour palette → redraw every edge and
add manual AA. Budget 4–8 hours per scene.

### Visual references to pin in any brief

- **Sky and cloud rendering:** Makoto Shinkai films (*5 Centimeters per Second*,
  *Weathering With You*) — saturated blue skies and volumetric cumulus. This is
  the specific source of the reference's sky feel. Study the **daylight** frames,
  not the sunsets.
- **Pastoral warmth / mood:** Studio Ghibli backgrounds, Kazuo Oga specifically.
- **Modern pixel craft:** *Sea of Stars*, *Chained Echoes*, *Owlboy*,
  *Eastward*, *Octopath Traveler* (for HD-2D lighting).
- **Sunlit exteriors in pixel:** *Stardew Valley*, *Sea of Stars* overworld,
  *Eastward* field scenes, *Superbrothers: Sword & Sworcery*.
- **Anti-reference:** generic "retro 8-bit" clip art, NES-palette nostalgia,
  anything with uniform 1px black outlines.

---

# Part 3 — The briefs

Common to all assets:

- **Colour depth:** indexed, max 48 colours per scene, palette supplied per brief
- **Grid:** strict 1px, no sub-pixel geometry
- **Delivery:** layered `.aseprite` source **plus** flattened export. The source
  is non-negotiable — you will need to re-cut these.
- **Export:** `.png` for stills (lossless), `.webm` VP9 + `.webp` poster for video
- **Naming:** `pramaan-<id>-<slug>@<scale>x.<ext>`

---

## HERO-01 — "The Signal Station"

The most important asset on the site. Everything else can be adequate; this
cannot.

> **Direction changed twice.** First version: a dusk forge — dark, industrial,
> ember-lit. Wrong register; read as grim enterprise software. Second version:
> a bright park meadow — right register, but it was the reference site's
> composition with the props swapped, which is worse than being wrong. This is
> the third and the one to build.

**Placement:** full-bleed hero, behind "Build software with agents. Ship it with
proof."
**Format:** looping `.webm` VP9 + `.webp` poster
**Source:** 768 × 432 (delivered 2× → 1536 × 864) · **14 s** loop · **12 fps**

### Subject

A lighthouse on a grassy coastal headland, bright midday. Open sea to the left
and out to the horizon. The land enters from the lower right and rises to a
promontory where the tower stands. Below the turf, a stratified rock cliff drops
to a white surf line.

The tower is white masonry with **two green bands** and a lit lamp room. A small
keeper's hut sits at its base. Out on the water, a boat under a green pennant.
In the mid-ground turf, **a line of paper receipts strung between two posts**
like signal flags. In the foreground, **a stone survey marker carrying a red wax
seal**. Gulls.

### Why this subject

A lighthouse is infrastructure whose entire purpose is **proving position and
certifying safe passage**. It is a fixed, verifiable reference that ships
navigate against. That is your product's argument rendered as a place, and
"ship it with proof" reads differently when there are actual ships.

It is also geometrically unrelated to the reference site: sea horizon instead of
a lawn, a vertical tower instead of a tree, cliff strata instead of a footpath.

### Mood

Clear, steady, unhurried. Salt air and bright light. The emotional note is
**reliability** — this thing has been standing here a long time and it still
works.

### Composition and safe zones

```
┌──────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░░  ☁      ☁              ▲ lamp       │
│  ░ HEADLINE SAFE   ░      ☁          ☁      ║            │
│  ░ sky + open sea  ░   ⌃gull                ║ tower      │
│  ░ low contrast    ░                        ║            │
│  ░░░░░░░░░░░░░░░░░░░ ─────── horizon ───────╨──────      │
│        ⛵ boat            sea          ╭────╯   ▭ hut    │
│  ═══════════════════════════╱ surf ╱             turf    │
│  ▒▒▒ cliff strata ▒▒▒▒▒╱                                 │
│    ▯ marker      ▬▬▬▬▬ receipt line ▬▬▬▬▬                │
│  ▓▓▓ coastal scrub ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓         │
│  ∴ ∵ ∴ ∵ dither dissolve ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵          │
└──────────────────────────────────────────────────────────┘
   0%          42%                                    100%
```

- **Left 0–42%** is sky and open sea only. Both are low-contrast and hold white
  type well. No whitecaps bright enough to fight the headline.
- **Lighthouse at ~78% width**, clear of the safe zone, silhouetted against sky.
- **Horizon at ~31% height.** Sea occupies a narrow band; most of the frame is
  sky above and turf below. A centred horizon would halve the image.
- **Coastal scrub across the bottom**, partly consumed by the dissolve.

### Palette

```
Sky        #1f7fcc #2c8cd6 #3b9ae0 #4fabe8 #68baee #84cbf3 #a2daf7 #bfe6fa
Cloud      #ffffff #eef7fe #cfe6f7 #a8cfe9
Sea        #8cc2de #5ea6cc #4491bc #357da8 #2a6b93 #215a7e   (hazy → deep)
Foam       #ffffff #cfe9f7
Cliff      #c4b295 #b8a68c #9c8a70 #8a7860 #7d6c55 #5e4f3c #544634
Turf       #8fcf62 #67b046 #559a3a #45882e #358024 #2b6a1e #215516
Scrub      #45882e #358024 #2b6a1e #1d4a14 #13320e
Masonry    #ffffff #f4f1e8 #ded8c8 #c9c2b0
Green band #55c68d #2f7a56 #215c40
Lamp       #ffffff #ffe9a8 #ffd94a #f0b429
Glass      #cfe6f7 #a8cfe9
Ironwork   #7a6f5e #5e5548 #4a4238 #3f4750
Paper      #fbf7ec #ded5c0 #b3ab96
Wax        #d1524a #b23b34 #7a2723
```
48 colours exactly.

### Cloud craft — the signature element

Get the clouds right and the scene reads as expensive; get them wrong and
nothing else saves it.

- Each cloud is a **union of 6–9 circular lobes** on a rising arc, plus one
  large body lobe underneath that unifies them. Never one ellipse.
- Shade by **vertical depth within each column** — top ~44% pure white, then
  pale blue, then mid blue, bottom ~13% deepest shadow. Column-relative depth is
  what makes a blob become a lit form.
- **Dither every band boundary**, 4×4 Bayer, ±0.14 jitter.
- **Big and few.** Four or five masses, some crossing the frame edge.
- Clouds nearer the horizon: smaller, lower contrast, shifted toward sky colour.

### Sea craft

- Horizontal **depth bands**, hazy and light at the horizon, deepening toward
  the cliff. Dither every seam.
- **Whitecaps get longer and denser with proximity** — 2px dashes at the
  horizon, 5–6px near the rocks. Uniform whitecaps kill the depth instantly.
- A **hard white surf line** where water meets rock, 2–3px, following the
  coastline exactly.

### Cliff craft

- **Horizontal bedding strata** are what say "sea cliff" rather than "brown
  wall." Four irregular bands, each wandering ±2px.
- The silhouette needs **jagged variation** (two summed sines at different
  frequencies), never a smooth curve.
- Four tones minimum, lightest at the top where it catches sky.

### Depth planes (7)

| Plane | Content | Treatment |
|---|---|---|
| 1 far | sky gradient | banded, dithered seams |
| 2 | cumulus, gulls | 4 tones |
| 3 | open sea | depth bands, small whitecaps |
| 4 mid | boat, surf line | 3 tones |
| 5 | cliff, turf bands | strata + texture |
| 6 | **lighthouse, hut, receipt line** | **full ramp, highest contrast** |
| 7 near | survey marker, coastal scrub | darkest, partly dissolved |

**The single brightest pixel is the lamp.** Nothing else competes.

### Animation — 14 s loop, 12 fps

| Layer | Motion | Cycle |
|---|---|---|
| Clouds | drift right, 1px per 10 frames, wrapping at the loop | 14 s |
| Sea whitecaps | appear/disappear on a 3-frame cycle, staggered | 1.7 s |
| Boat | rises and falls 1px, wake shimmers | 2.9 s |
| Receipt pennants | 2px sway, staggered 0.14 s each — never in unison | 2.3 s |
| Lamp | 2-step warm pulse, very slow | 5.9 s |
| Turf | 1px shimmer on scattered blades | 1.9 s |
| Gulls | one crosses the frame every ~11 s | 10.9 s |
| Cliff, tower, hut, marker | **static** | — |

**Under ~5% of the frame in motion.** No rotating beam — at midday it is
invisible, and it turns the scene into a novelty.

### Dither dissolve

Bottom 68px. 4×4 Bayer, coverage 0→1, smoothstep, **±0.11 threshold jitter**.
Without jitter the 50% zone renders as a perfect checkerboard and reads as a
woven band. Scattered pixels are the page colour `#f2f1ec` painted over the
scene. Baked in, never CSS-masked.

### Delivery

```
pramaan-hero-signal.webm         VP9, 1536×864, 12fps, CRF 30, no audio
pramaan-hero-signal-poster.webp  frame 0, quality 85
pramaan-hero-signal.aseprite     layered, animation on separate layers
pramaan-hero-signal-still.png    flattened, for OG image
```
Under 1.2 MB. Over 2 MB means the encoder is fighting the dithering — try
`-tune-content screen`.

### Acceptance criteria

1. Left 42% carries white text at 62px with no scrim heavier than a 40% tint.
2. Loop point invisible across five plays.
3. Receipts legible as documents at 1536px.
4. Any paused frame works as a still.
5. At 400% zoom every edge is on-grid.
6. ≤48 indexed colours.
7. **Mood check:** first three words from a cold viewer should be
   calm / bright / solid.
8. **Originality check:** placed beside the reference site's hero, no shared
   composition, framing device, or staging. Only craft in common.

## SCN-02 — "Loop Control Room"

**Placement:** right column of the Loop section, beside "Definition is part of
the build."
**Format:** still `.png`, optional 8 s subtle loop
**Source:** 480 × 270 · delivered 2×

**Subject.** A dim control room, interior. A bank of six CRT monitors mounted
in a rack, one per Loop stage — three showing green completed output, one blue
and actively running, two dark and pending. A desk below with keyboards, a strip
of status LEDs, cable runs descending. **No human figure** — an unattended room
is truer to "the kernel governs, it does not sit at a desk," and a silhouette
reads as a blob against lit screens. I tried it; it failed.

**Mood.** Quiet competence. A room that runs whether or not anyone is watching.
Cold, with the only warmth coming from the screens.

**Palette.**
```
Room       #0a0c11  #0e1117  #141821  #20252f  #2b3340
Screen grn #1e5c3f  #2f7a56  #55c68d  #8fe3b5
Screen blu #16436b  #1c5c96  #4a9fd8  #8cc9ec
Screen off #2a3140  #3a3f4a  #6a7180
Metal      #39424f  #46586e  #5d6f86
```

**Craft notes.**
- **Scanlines on every tube** — 1px dark line every 2px, at 25% alpha. This is
  what makes a CRT read as a CRT.
- Screen glow must **spill onto the bezel and the wall behind**, 2–3 tone steps.
  Light that does not affect its surroundings is the flattest tell in the book.
- Slight barrel curvature on the tube glass — 1px inset at the corners.
- Cables should have **weight** — they hang in catenary curves, not straight
  lines.

**Optional animation (8 s):** scanline drift down each tube (2 s), the blue
screen's output rows advancing (3 s), 3–4 LEDs blinking on independent cycles.
Nothing else.

**Bottom edge:** 26px dither dissolve to `#f2f1ec`.

---

## SCN-03 — "Ephemeral Worker Booth"

**Placement:** below the bounded work-order UI in the execution-plane section.
**Format:** still `.png`
**Source:** 480 × 195 · delivered 2×

**Subject.** A dark isolation floor marked with a faint grid. A lit glass booth
stands centre, a terminal inside showing green output. A conveyor enters from
the left carrying a **blue work order**; another exits right carrying a **sealed
receipt** with a green stamp. Light from the booth spills onto the floor.

**The concept the art must carry:** the booth is *ephemeral*. Its **top edge
dissolves upward into scattered pixels** — the structure is not permanent, it
exists for one job. This is the most important instruction in this brief; it is
what turns a picture of a room into a picture of an idea.

**Palette.**
```
Floor    #0b0e13  #101319  #171c25  #1f2733
Glass    rgba(74,159,216, .10 / .16 / .22)  — three alpha tiers
Frame    #2f3a49  #46586e  #5d6f86
Terminal #0b0d12  #232b38  #55c68d
Order    #2b7fc4  #4a9fd8
Receipt  #f4efe2  #efe9da  #2f7a56
```

**Craft notes.**
- Glass needs **three alpha tiers plus vertical sheen streaks** to read as glass
  rather than a tinted box.
- The floor grid must **converge slightly** toward a vanishing point — even 2px
  of perspective sells the depth.
- The light pool on the floor is an **ellipse, dithered at its edge**, not a
  rectangle.

**Bottom edge:** 30px dither dissolve.

---

## SCN-04 — "Sea Band" (closing CTA)

Second-highest priority after the hero.

> **Direction changed twice.** Was a dark vault interior, then a blue slab with
> tree foliage overhanging the top-right — which was the reference site's band
> almost exactly. This version is coherent with the hero's world instead.

**Placement:** full-bleed band behind "Bring the objective. Leave with a
buildable brief."
**Format:** still `.png`, dither dissolve on **both** edges
**Source:** 768 × 390 · delivered 2×

**Subject.** Open sky over water. Horizon at ~66% height. Three low-contrast
clouds, a scatter of gulls. On the far right, the **headland and its lighthouse
seen small and distant** — a callback to the hero, not a repeat of it.

**Composition:** the **centre 34–66% stays clear sky.** Headline, subhead and
two buttons live there in white. Keep clouds and gulls out of that zone.

**Draw order:** dither dissolves **first**, everything else painted over. The
other way round, the dissolve eats into the artwork and it renders as speckled
mush. I made exactly this mistake on an earlier pass.

**Palette.** Same sky, sea, cliff, turf and masonry ramps as HERO-01. Nothing
new — the two assets must read as the same place on the same afternoon.

**Contrast note.** White on `#3ba1f0` is roughly 2.9:1 — fine for 46px display
type, **not** for the subhead. Deepen the sky behind the copy toward `#2b7fd0`
or carry a light blue tint. Never solve it with a dark scrim; that undoes the
register.

## SCN-05 — "Sealed Certificate" (holo card artwork)

**Placement:** inside the `<px-tilt>` holographic card in the footer.
**Format:** still `.png`
**Source:** 480 × 600 · delivered 2×

**Subject.** A certificate on a surface, seen straight on, with a **red wax seal**
struck over its lower third carrying a cream check mark and a notched edge.
Ruled text lines above. Behind it, a dusk-to-dawn sky over low hills, with loose
hex characters drifting.

**Critical constraint.** This artwork sits under a holographic rainbow on
`color-dodge` plus a cursor-following glare. **Those layers multiply over the
art and destroy low-contrast detail.** So:

- Keep the composition **high-contrast and centred**
- Avoid mid-tone gradients across large areas — they turn to mud
- The seal must be the clear focal point with hard value separation from the
  certificate
- Test the art **with the holo layers enabled**, never in isolation

**Note on the caption panel:** the card's caption rides up over the artwork by
~96px (their `-mt-[232px]` move, scaled). Keep the **bottom 120px of source**
free of anything important.

**Palette.**
```
Sky      #123047  #1a4a63  #2a6c7e  #47927f  #6fb489  #9dcf9b
Hills    #1f5440  #2c6b52
Paper    #f4efe2  #ded7c4  #b9b3a4  #8f8877
Wax      #7a2723  #8f2f2a  #b23b34  #d1524a  #e06a5f
Check    #f7e4c8  #fff8ec
```

**Craft note.** Wax is the hard part. It needs a **specular highlight** on the
upper-left rim, a **darker core shadow** just inside the lower-right edge, and
the notched border must catch light differently on each notch. Flat red discs
read as stickers. Study real wax seals.

---

## ICO-01/02/03 — Product folder icons

**Placement:** top of the Foundry / Loop / Capabilities cards.
**Format:** still `.png`, transparent background
**Source:** 64 × 64 · delivered 2× (Cofounder's are 128px delivered)

Cofounder uses **glossy skeuomorphic folder icons** with a highlight sweep. Take
the format, change the objects:

| ID | Object | Palette anchor |
|---|---|---|
| ICO-01 Foundry | anvil with a small ember glow, on a folder | `#d9631d` `#ff9c3f` `#2a221e` |
| ICO-02 Loop | a closed circular arrow, one segment lit blue | `#1c5c96` `#4a9fd8` |
| ICO-03 Capabilities | four stacked connector blocks | `#2f7a56` `#a8681c` `#1c5c96` `#15171b` |

**Craft notes.** At 64px every pixel is 1.5% of the icon — there is no room for
error. Each needs: a 1px top highlight, a 2-step body ramp, a 1px bottom-inner
shadow, and a soft drop shadow **baked in** (2px down, 25% alpha). Do not use a
CSS `box-shadow` — it will not respect the pixel grid.

---

## MRK-01 — Brand mark

**Format:** `.png` at 16/32/64/128 + `.ico` favicon
**Source:** 16 × 16 master, redrawn (not scaled) at each size

A **pixel wax seal / stamp**: a filled square with a notched corner and a check
mark, plus a single blue pixel accent at the top-right for the "verified" dot.

**Redraw at every size.** A 16px favicon is not a scaled 128px logo — it is a
different drawing that reads as the same idea. This is the most commonly skipped
step and the most visible when skipped.

---

## STRIP-01 — Footer ledger tape

**Format:** horizontally tiling `.png`
**Source:** 768 × 52 · delivered 2×

A dark ledger/receipt tape band running the page width: perforations along the
bottom edge, periodic green stamp marks, dissolving upward into the canvas.
Cofounder uses a pixel grass strip here; this is the same structural move in
your vocabulary.

**Must tile seamlessly** — the perforation rhythm has to wrap exactly.

---

## TEX-01 — Production kit (make this first)

Before any scene is drawn, have the artist deliver:

1. **Master palette** — all 48 colours as an Aseprite `.gpl`, organised into
   named ramps
2. **Dither ramp sheet** — the three approved patterns at five coverage levels
3. **One test scene** — SCN-03, the smallest — as a style probe

**Approve TEX-01 before commissioning the hero.** It is the cheapest possible
point to discover the artist's take is wrong.

---

# Part 4 — Order of work

| # | Asset | Route | Why this order |
|---|---|---|---|
| 1 | TEX-01 kit | with artist | cheapest place to fail |
| 2 | SCN-03 booth | B | smallest scene, proves the style |
| 3 | **HERO-01** signal station | **A** | 100% of first impression |
| 4 | SCN-04 sea band | A | closes the page |
| 5 | SCN-02 control room | B | |
| 6 | SCN-05 seal card | B | |
| 7 | ICO 01–03, MRK-01, STRIP-01 | B/C | |

---

# Part 5 — The thing that is not illustration

From the interaction audit: their product UI panels are **self-playing demo
reels**, not mockups. On scroll, an entire agent conversation types itself into
existence — messages, subagent rows, elapsed timers.

Every entrance animation uses **`filter: blur(3–6px) → none`** alongside opacity
and translate. That compound blur is the signature, and almost nobody does it.

If you commission perfect illustration and leave the four product panels static,
the site will still feel less alive than theirs. Budget time for:

- Bounded work-order envelope: meters filling cell by cell, escalation row
  sliding in via `grid-template-rows: 0fr → 1fr`
- Gate run: rows checking off in sequence with `task-row-in`
- Run ledger: provider lines settling in, total counting up
- Loop rail: the active stage advancing, pip blinking on a hard step

All of it is plain CSS keyframes plus one IntersectionObserver. No library.
Theirs has 39 keyframes and zero dependencies.

---

# Part 6 — Verification status

**Verified in-browser:** no animation libraries present; 39 keyframes enumerated
from the live stylesheet; keyframe bodies read directly; hero `<video>`
attributes and classes read from the DOM; word-grid structure (6 SVG overlay
layers, Departure Mono letters) inspected; product UI self-animation captured in
timed screenshot pairs; hover-tilt layer stack read from CSS rules.

**Not verified:** exact source resolutions of their assets (inferred from
rendered size and pixel density — treat my figures as targets, not measurements);
their production pipeline; whether the hero was drawn or partly generated. Cost
and timeline figures in Part 2 are industry estimates from commissioning norms,
**not** quotes I obtained — get real quotes before budgeting.
