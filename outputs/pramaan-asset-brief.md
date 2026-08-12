# Pramaan — pixel asset brief & Next.js port notes

Companion to `pramaan-prototype.html`. Everything in the prototype that is a
placeholder is listed here with the spec a real illustrator needs.

---

## 1. Design tokens (final)

```css
--canvas:        #f2f1ec   /* was #fefffc — this change matters most */
--paper:         #fbfaf6
--panel-dark:    #14161a
--ink:           #15171b
--graphite:      #33363c
--ash:           #6a6d73
--fog:           #9b9d99
--rule:          rgba(21,23,27,.13)
--rule-strong:   rgba(21,23,27,.24)

--signal:        #1c5c96   /* links, primary CTA */
--signal-bright: #4a9fd8   /* status only — your existing accent */
--verified:      #2f7a56
--amber:         #a8681c
--danger:        #a33b2c
```

**Why the canvas change is the highest-leverage edit.** `#fefffc` is
effectively white. On white, empty space reads as *unfinished*. On a warm
neutral it reads as *quiet*, which is what lets a loud illustration sit next to
restrained typography without the page looking like two different sites.
Cofounder runs `#f5f5f2` for exactly this reason.

### Type

| Role | Family | Notes |
|---|---|---|
| Display | **Fraunces** | keep — it is your credibility anchor |
| Body | **Geist** | keep |
| Labels / eyebrows / tags | **Silkscreen** 10px, `letter-spacing:.09em`, uppercase | the bitmap signal |
| SHAs, run IDs, figures, meters | **VT323** 16–19px | CRT terminal register |

All four verified live on Google Fonts (Fraunces v38, Geist v5, Silkscreen v6,
VT323 v18). No licensing risk.

**Upgrade path.** Silkscreen and VT323 are good, free, and correct. If you want
finer craft later, swap the label role to **Departure Mono** (Helena Zhang) and
the display-adjacent pixel role to **PP Mondwest** (Pangram Pangram, commercial).
Your stylesheet already declares `--font-ppmondwest`, currently aliased to
Fraunces — someone intended this. *Verify both licences yourself; I have not
checked current terms.*

---

## 2. The dither edge — the detail that decides whether this looks authored

This is the single move that separates "commissioned pixel art" from "a pixel
theme". Cofounder's grass and clouds never fade into the page with a gradient;
they **break apart into scattered individual squares**.

Spec for every scene:

- Bottom **40–50 art pixels** of each scene is a dissolve band.
- Use a **4×4 Bayer ordered dither**, coverage ramping 0→1 down the band.
- Add **±0.11 random jitter** to the threshold. Without jitter, the 50% zone
  renders as a perfect checkerboard and reads as a woven band, not a dissolve.
  (I hit this exactly — first render was a visible plaid stripe.)
- The scattered pixels must be **the page canvas colour `#f2f1ec`**, painted
  over the scene — not the scene colour painted over the page.
- Never CSS-mask this. It has to be baked into the asset, or the pixel grid of
  the mask will not align with the pixel grid of the art.

Reference implementation: `ditherBand()` in the prototype.

---

## 3. Scene briefs

All scenes authored at **low resolution, then upscaled** with
`image-rendering: pixelated`. Never author large and scale down.

### Scene 01 — The Forge (hero) · 384×216 · **video**
Dusk exterior. Nine-band posterised sky, indigo `#141230` → ember `#f5bd72`,
each seam dithered. Star field upper third, moon upper left. City skyline
silhouette at the horizon with scattered lit windows — this carries over the
NYC read from your current hero. Right of centre: a foundry with a glowing
forge mouth, lit window, chimney with drifting smoke. An **anvil on a stump**
in the mid-ground. A **line of paper receipts strung between two posts** like
prayer flags — this is the motif that makes the scene Pramaan's and not a
generic pixel village.

Composition rule: the **left 45% must stay open sky**. The headline lives there.

Deliver as `.webm` (loop, muted, autoplay, playsinline) + `.webp` poster, sized
to match the markup already stubbed into the prototype. Animate only: ember
flicker, smoke drift, window pulse, a few twinkling stars. Do **not** animate
the whole scene — Cofounder's hero is almost static and it is stronger for it.

### Scene 02 — Loop Control Room · 320×180 · still
Dark interior. Bank of six CRT monitors, one per Loop stage: three green
(complete), one blue (running), two grey (pending). Scanline overlay on each
tube. Desk with three keyboards, a strip of status LEDs, cable runs down the
front. **No operator figure** — an unattended room is truer to "the kernel
governs, it does not sit at a desk," and a human silhouette read as a blob
against the screens when I tried it.

### Scene 03 — Ephemeral Worker Booth · 320×130 · still
Dark isolation floor with a faint grid. A lit glass booth centre, terminal
inside showing green output, light spilling onto the floor. Conveyor entering
left carrying a **blue work order**, exiting right carrying a **sealed receipt**
with a green stamp. The booth's **top edge dissolves upward** — it is
ephemeral, and the dither says so.

### Scene 04 — The Vault (CTA band) · 384×200 · still · dither BOTH edges
Interior strong room — **no sky**, this is not a landscape. Panelled walls,
ceiling shadow, floor line. Large vault door right of centre, spoked wheel,
green verified indicator at the hub. Left: a ledger desk with an open ledger,
a banker's lamp with a green shade casting a downward cone. Five stamped
receipts pinned to the wall.

Composition rule: the **centre must stay dark and empty** — the CTA headline
sits there. The prototype adds a radial scrim as insurance; the art should not
need it.

### Scene 05 — Holo Seal (footer card) · 240×300 · still
Dusk-to-dawn gradient sky over low hills. A **certificate** centred, ruled
text lines, with a **red wax seal** struck over it carrying a cream check mark
and a notched edge. Ribbon tails angled away beneath. Loose hex characters
drifting in the sky, clear of the sheet.

Note: this is the artwork inside the `<px-tilt>` holo card. Keep it
**high-contrast and centred** — the holographic sheen and the rainbow band
multiply over it and mud out low-contrast art.

### Footer strip · 384×26
Ledger-tape band: dark ink, perforations along the bottom edge, periodic green
marks. Dissolves upward into the canvas.

---

## 4. Ported components

### `<px-tilt>` — from `hover-tilt`
Decoded from cofounder.co's stylesheet. Their layer stack:

| Layer | Mechanic |
|---|---|
| `.holo-sparkle` | 3px pixel grid, `mix-blend-mode: color-dodge` |
| `.footer-holo-rainbow` | `linear-gradient(115deg,…)`, `background-size:200% 200%`, position driven by `--hover-tilt-x/y`, color-dodge, `opacity: var(--hover-tilt-opacity)` |
| custom gradient | `radial-gradient(farthest-corner circle at var(--gradient-x) var(--gradient-y), lch(…))` |
| `.footer-card` | `rgba(251,251,248,.8)` + four-layer inset shadow |

The element itself only publishes pointer position as CSS custom properties;
**all visual work is in CSS**. My port keeps that split, squares off the
corners for the pixel register, and swaps `lch()` for `rgba()` for compatibility.

**Why it fits you better than it fits them.** A holographic seal is literally
anti-counterfeiting technology. On a platform selling immutable receipts and
proved rollback, a card that shimmers like a security hologram is on-message.
On an agent-orchestration product it was just a nice effect.

### Digest grid — from the "Build across industries" word search
Their version hides industry names in a letter matrix with SVG stroke overlays.
Mine fills with **hex**, so the matrix reads as a digest, and hides the proof
vocabulary: `PROVENANCE ATTESTED SUBJECT` (identity, blue) ·
`RECEIPT ROLLBACK EVIDENCE GATE` (verified state, green) ·
`ENVELOPE IDEMPOTENT CANARY` (bounded effect, amber).

I highlight cells directly rather than overlaying SVG strokes — bulletproof at
every breakpoint, same visual read. Placement retries on collision so a word can
never be corrupted; letters may legitimately share a crossing cell.

---

## 5. What the prototype fixes structurally

Beyond style, three problems on the current site:

1. **One loud hero, then a whitepaper.** The painterly hero is the only image;
   everything after is Fraunces on near-white with hairline rules. The revamp
   adds four more visual beats.
2. **Dead vertical space.** Two of three scroll positions I sampled were >40%
   empty. Section padding was doing work content should do. `--sec` is now
   104px, and every section has content in both columns.
3. **Zero product.** You showed one static receipt card. There are now four
   live DOM mockups: bounded work order (with pixel-cell envelope meters),
   gate run, run ledger, and the six-stage Loop rail.

---

## 6. Next.js port

The prototype is deliberately plain HTML/CSS/canvas so it is judged on design,
not framework. To port:

1. **Tokens** → your existing `globals.css` `:root`. Rewire
   `--font-ppmondwest` to Silkscreen (or Departure Mono) instead of aliasing
   Fraunces.
2. **Fonts** → `next/font/google` for all four. Your current stack already uses
   `next/font` (the `"Geist Fallback"` naming gave it away).
3. **Scenes** → replace every `<canvas>` with `next/image` or `<video>`. The
   hero markup is already stubbed and commented in place. Add
   `image-rendering: pixelated` globally to pixel assets.
4. **`<px-tilt>`** → a client component (`'use client'`) using `useRef` +
   `requestAnimationFrame`, setting the same CSS custom properties. Keep all
   visuals in CSS.
5. **Digest grid** → generate the matrix at build time and ship as static JSX;
   no need to run placement in the browser.
6. **Delete** the canvas engine entirely once real art lands. It exists only so
   you can judge composition before paying an illustrator.

---

## 7. Verification status — read this

**Verified:**
- All four fonts return live `@font-face` rules from Google Fonts.
- Engine executes clean in Node against a canvas stub: 82,096 draw calls,
  zero NaN, zero out-of-bounds, zero warnings.
- Digest grid builds all 528 cells and places all 10 words.
- `px-tilt` registers as a custom element.
- HTML parses with zero unclosed or mismatched tags.
- Every `getElementById` target exists; every anchor resolves; no undefined CSS
  variables in live rules.
- All five scenes rendered to PNG and inspected visually — see the `sc-*.png`
  files.

**NOT verified:** the assembled page in a live browser. The Chrome tooling
available to me cannot open `file://` URLs, and browser downloads are blocked in
my sandbox, so I could not screenshot the full layout. Section rhythm,
responsive behaviour, font loading, and the tilt interaction are **unconfirmed**
and need your eyes. Open the file locally and expect to adjust spacing.
