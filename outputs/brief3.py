p='pramaan-illustration-briefs.md'; src=open(p,encoding='utf-8').read()

# --- new rule 0, ahead of the craft rules ---
src = src.replace("# Part 1 — The craft rules\n\nGive this section to whoever makes the art. It is the difference between pixel\nart and \"low-res graphics.\"",
r'''# Part 1 — The craft rules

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
"laptop in a park meadow" passes. "Anvil in a park meadow" does not.''')

# --- HERO-01 ---
i=src.index('## HERO-01'); j=src.index('## SCN-02')
hero = r'''## HERO-01 — "The Signal Station"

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

'''
src = src[:i] + hero + src[j:]

# --- SCN-04 ---
i=src.index('## SCN-04'); j=src.index('## SCN-05')
band = r'''## SCN-04 — "Sea Band" (closing CTA)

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

'''
src = src[:i] + band + src[j:]

src = src.replace('| 3 | **HERO-01** meadow | **A** | 100% of first impression |','| 3 | **HERO-01** signal station | **A** | 100% of first impression |')
src = src.replace('| 4 | SCN-04 sky band | A | closes the page |','| 4 | SCN-04 sea band | A | closes the page |')
open(p,'w',encoding='utf-8').write(src)
print('briefs updated,',len(src),'chars')
