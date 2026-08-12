import re
p='pramaan-illustration-briefs.md'
src=open(p,encoding='utf-8').read()

# ---- replace HERO-01 ----
i=src.index('## HERO-01'); j=src.index('## SCN-02')
hero = r'''## HERO-01 — "Proof in the Open"

The most important asset on the site. Everything else can be adequate; this
cannot.

> **Direction changed.** An earlier version of this brief called for a dusk
> forge — dark, industrial, ember-lit. That was wrong. The reference register is
> **bright anime daylight**: saturated blue sky, big cumulus, lush green, cosy
> and optimistic. The dusk version read as grim enterprise software. Mood is the
> decision that matters most here, more than pixel count.

**Placement:** full-bleed hero background, behind "Build software with agents.
Ship it with proof."
**Format:** looping video (`.webm` VP9) + `.webp` poster of frame 0
**Source resolution:** 768 × 432 (delivered 2× → 1536 × 864)
**Duration:** 14 s seamless loop · **12 fps** for animated elements

### Subject

A sunlit park meadow on a clear day. Big cumulus clouds. A city skyline in the
middle distance behind a treeline. A large tree framing the right edge, its
canopy overhanging the top-right corner. A dirt path curving in from the lower
left with a park bench.

Sitting in the grass, human-scale and unattended: **an open laptop showing a
passing gate**, **an open ledger book with a red wax seal**, and **a line of
paper receipts strung between two posts** in the middle distance. A large
sunflower anchors the near plane.

The claim is *your work runs itself, in the open, and leaves proof behind*. The
receipts and the sealed ledger are what make this Pramaan's scene rather than a
generic pixel meadow — the reference does the same trick with a laptop and a
book in a field.

### Mood

Warm, optimistic, unhurried. Late morning, not golden hour. The emotional note
is **relief** — the system is working and nobody is standing over it.

### Composition and safe zones

```
┌──────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░░░   ☁      ☁          ╭─╮ canopy    │
│  ░ HEADLINE SAFE ZONE ░     ☁         ╭───┤ │ overhang  │
│  ░ open sky only      ░  ☁       ☁    │   ╰─╯           │
│  ░░░░░░░░░░░░░░░░░░░░░░        ▬▬▬▬▬▬▬      │  tree      │
│              ▂▃▅ skyline ▅▃▂  receipts      │            │
│  ══ treeline ══════════════════════════════ │ ═══        │
│   path                    ▭ laptop   ▤ ledger│           │
│    ╲    ✿ sunflower                          │           │
│  ▓▓▓▓ foreground shrubs ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓            │
│  ∴ ∵ ∴ ∵ dither dissolve ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵ ∴ ∵ ∴            │
└──────────────────────────────────────────────────────────┘
   0%          42%                                    100%
```

- **Left 0–42% is open sky.** Hard constraint. The headline is white and lives
  here. No clouds with bright edges in this zone.
- **Subject anchored right** — delivered `object-position: right`, so narrow
  viewports crop from the left.
- **Dense dark shrubs across the bottom**, partly consumed by the dissolve. This
  near-plane band is what gives the scene depth; without it the meadow reads as
  a flat lawn.

### Palette

Sky, zenith → horizon:
```
#1f7fcc  #2e8fd8  #3f9de2  #55ade9  #6dbcef  #8acdf4  #a6dcf8  #c2e8fb
```
```
Cloud      #ffffff  #eef7fe  #cfe6f7  #a8cfe9
Skyline    #a3c5da  #8fb6d0  #7ba5c2        (desaturated toward the sky)
Foliage    #8ed36a  #63b449  #448f34  #2e6d26  #1f4f1c
Grass      #a3da76  #7fc457  #67b046  #4f9a37  #3d8129  #2e6a20  #245520
Fore-shrub #3d8129  #2e6a20  #245520  #1a3f17  #122e10
Trunk      #805b36  #6b4a2c  #553a22  #513723
Path       #d8bb8c  #c9a877  #b8945f
Sunflower  #ffd94a  #f0b429  #d99a1e  #96601a  #7a4d12  #6b4415
Paper      #fbf7ec  #f6f1e4  #ded5c0  #b3ab96
Wax        #d1524a  #b23b34  #7a2723
Laptop     #b0b7be  #8e959c  #5f666d  #3f464d  #16324a
Verified   #55c68d  #2f7a56
```
47 colours. Under the 48 cap.

### Cloud craft — the signature element

Get the clouds right and the scene reads as expensive; get them wrong and
nothing else saves it.

- Build each cloud as a **union of 6–9 circular lobes** along a rising arc, plus
  one large body lobe underneath that unifies them. Never draw a cloud as one
  ellipse.
- Shade by **vertical depth within each column** — top ~44% pure white, then a
  pale blue, then a mid blue, with the bottom ~13% the deepest shadow. This
  column-relative depth is what makes a blob become a lit form.
- **Dither every band boundary** with a 4×4 Bayer pattern, ±0.14 jitter.
- **Big and few, never small and scattered.** Four or five large masses, some
  overlapping the frame edge.
- Clouds nearer the horizon are **smaller, lower contrast, and shifted toward
  the sky colour**.

### Depth planes (7)

| Plane | Content | Treatment |
|---|---|---|
| 1 far | sky gradient | banded, dithered seams |
| 2 | cumulus | 4 tones, full white at top |
| 3 | city skyline | 3 tones, desaturated to near-sky |
| 4 | treeline | 5 tones, low contrast |
| 5 mid | grass bands, bushes, path, bench | rolling contour — never a level horizon |
| 6 | receipts, laptop, ledger, sunflower | **full ramp, highest contrast** |
| 7 near | foreground shrubs | darkest, lowest detail, partly dissolved |

**The single highest-contrast element is the laptop screen with its green
passing gate.** Nothing else competes.

### Animation — 14 s loop, 12 fps

Coprime cycles so the composite never visibly repeats.

| Layer | Motion | Cycle |
|---|---|---|
| Clouds | drift right, 1px per 10 frames, wrapping exactly at the loop | 14 s |
| Receipts on the line | 2px sway, staggered 0.14 s each — never in unison | 2.3 s |
| Grass | 1px shimmer on scattered blades | 1.9 s |
| Sunflower | head nods 1px | 3.7 s |
| Laptop screen | one output row advances; the green chip pulses | 4.1 s |
| Tree canopy | 1px sway on the outer lobes only | 5.3 s |
| Butterfly / bird | one crosses the frame every ~9 s | 8.9 s |
| Skyline, path, bench, shrubs | **static** | — |

**Moving pixels must stay under ~5% of the frame.** The reference hero is nearly
still and is stronger for it.

### Dither dissolve — bottom edge

Bottom 68px of source. 4×4 Bayer, coverage 0→1, smoothstep, **±0.11 random
threshold jitter**. Without jitter the 50% zone renders as a perfect
checkerboard and reads as a woven band — I hit exactly this and it took a
re-render to spot. Scattered pixels are the page colour `#f2f1ec` painted over
the scene. Baked into the asset, never CSS-masked.

### Delivery

```
pramaan-hero-meadow.webm         VP9, 1536×864, 12fps, CRF 30, no audio
pramaan-hero-meadow-poster.webp  frame 0, quality 85
pramaan-hero-meadow.aseprite     layered, animation on separate layers
pramaan-hero-meadow-still.png    flattened, for OG image
```
Target under 1.2 MB. If it exceeds 2 MB the encoder is fighting the dithering —
try `-tune-content screen`.

### Acceptance criteria

1. Left 42% carries white text at 62px with no scrim heavier than a 40% tint.
2. Loop point invisible across five plays.
3. Receipts legible as documents at 1536px.
4. Any paused frame works as a still.
5. At 400% zoom every edge is on-grid; no non-integer artefacts.
6. Exports as ≤48 indexed colours.
7. **Mood check:** shown to someone cold, the first three words should be
   sunny / calm / friendly — not technical, corporate, or dark.

'''
src = src[:i] + hero + src[j:]

# ---- replace SCN-04 ----
i=src.index('## SCN-04'); j=src.index('## SCN-05')
band = r'''## SCN-04 — "Sky Band" (closing CTA)

Second-highest priority after the hero.

> **Direction changed.** Previously specified as a dark vault interior. Replaced
> with the bright sky band to match the reference register.

**Placement:** full-bleed band behind "Bring the objective. Leave with a
buildable brief."
**Format:** still `.png`, dither dissolve on **both** top and bottom edges
**Source:** 768 × 390 · delivered 2×

**Subject.** A flat slab of saturated sky blue. Two or three soft, low-contrast
clouds. Foliage overhanging from the **top-right** on a visible branch, and a
smaller cluster at the **bottom-left** so the frame is not one-sided.

**The signature move:** the cream page **breaks apart into scattered blue
pixels** at the top edge rather than transitioning with a gradient. This is the
most recognisable single gesture in the reference site.

**Draw order matters.** Dither dissolves first, foliage painted over the top.
Reversed, the dissolve eats into the leaves and the foliage renders as speckled
mush — I made exactly this mistake on the first pass.

**Palette.**
```
Sky      #3d9ff5  #43a3f6  #4aa8f7  #52adf8      (nearly flat, faintly deeper up top)
Cloud    #eaf4fe  #dcecfb  #c9e2f8  #b6d7f4      (low contrast — must not fight the copy)
Foliage  #8ed36a  #63b449  #448f34  #2e6d26  #1f4f1c
Branch   #5c4028
```

**Composition:** the **centre 34–66% stays clear sky.** The headline, subhead
and two buttons live there in white. Keep clouds out of that zone or drop them
to the lowest contrast tier.

**Contrast note.** White on `#3d9ff5` is roughly 2.9:1 — fine for 46px display
type, **not** acceptable for the subhead. Either deepen the sky behind the copy
to around `#2b7fd0`, or carry a light blue tint scrim. Do not solve it with a
dark scrim; that undoes the register.

'''
src = src[:i] + band + src[j:]

# ---- update Part 1 with the cloud/mass rule ----
src = src.replace(
"### 6. One focal point",
"""### 6. Shade by depth within the form
For any organic mass — cloud, canopy, shrub — measure how deep each pixel sits
inside **its own column**, and pick the ramp step from that. Shading by distance
from a light source is the painter's method; column-depth is the pixel artist's,
and it is what turns a blob into a lit form. Flat-filled blobs with an outline
are the single most common failure.

### 7. One focal point""")
src = src.replace("### 7. Avoid banding and orphans","### 8. Avoid banding and orphans")
src = src.replace("### 8. Anchor to a pixel grid","### 9. Anchor to a pixel grid")

# ---- fix references list ----
src = src.replace(
"- **Sky and cloud rendering:** Makoto Shinkai films (*5 Centimeters per Second*,\n  *Weathering With You*) — the saturated dusk gradients and volumetric cumulus.\n  This is the specific source of Cofounder's sky feel.",
"- **Sky and cloud rendering:** Makoto Shinkai films (*5 Centimeters per Second*,\n  *Weathering With You*) — saturated blue skies and volumetric cumulus. This is\n  the specific source of the reference's sky feel. Study the **daylight** frames,\n  not the sunsets.")
src = src.replace("- **Interior / industrial pixel:** *Katana Zero*, *Signalis*, *Huntdown*.",
"- **Sunlit exteriors in pixel:** *Stardew Valley*, *Sea of Stars* overworld,\n  *Eastward* field scenes, *Superbrothers: Sword & Sworcery*.")

# ---- order of work table ----
src = src.replace("| 3 | **HERO-01** | **A** | 100% of first impression |","| 3 | **HERO-01** meadow | **A** | 100% of first impression |")
src = src.replace("| 4 | SCN-04 vault | A | closes the page |","| 4 | SCN-04 sky band | A | closes the page |")

open(p,'w',encoding='utf-8').write(src)
print('briefs updated;', len(src), 'chars')
