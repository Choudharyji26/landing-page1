# Cofounder.co — interaction audit

Everything below was read out of the live page in a browser: computed styles,
stylesheet rules, keyframe definitions, and timed screenshot pairs. Nothing here
is inferred from looking at it.

---

## The headline finding

**There is no animation library on that site.**

```
gsap: false      ScrollTrigger: false   Lenis: false
framer-motion: false   Motion: false    Lottie: false
Three.js: false  Rive: false            Swiper: false   Embla: false
```

Every piece of motion is **39 hand-written CSS `@keyframes`**. That is a
deliberate craft decision and it is most of why the site feels expensive: the
motion is specific to each element rather than a library's default easing
applied uniformly. It also means all of it is reproducible by you at zero
runtime cost.

Full keyframe inventory:

```
float-btn-spring          build-carousel-slide      testi-fade-in / -out
wordsearch-stroke-cw      wordsearch-stroke-ccw     wordsearch-letter-lvl1 / lvl2
wordsearch-letter-lvl1-out / lvl2-out               task-row-in / -out
hero-enter                scroll-arrow              notif-slide
notif-exit                notif-pop / -pop-exit     notif-wheel-in / -out
logo-slide                badge-enter               badge-blink
orch-caret-blink          orch-section-fade-in      orch-block-reveal
shimmer                   pui-fade-in               draw-path
pui4-user-row-enter       mm-bg-in / -out           mm-content-out
mm-link-in                mm-footer-in              gtm-icon-pop
cofounder-caret-blink     cofounder-pixel-refocus   cofounder-msg-fade-in
```

---

## 1. Hero — `//*[@id="site-hero"]/div[1]/video`

```html
<video autoplay loop muted playsinline
       poster="/hero/cofounder-2-hero-poster.webp"
       class="absolute right-0 top-0 h-full min-w-full max-w-none
              object-cover object-right translate-x-[50%] sm:translate-x-0">
  <source src="/hero/cofounder-2-hero.webm">
</video>
```

Notes that matter:

- `object-position: right` — the scene is **anchored to the right edge**, so as
  the viewport narrows the illustration crops from the left, protecting the
  subject. The headline sits in the sky it leaves behind.
- On mobile it is pushed `translate-x-[50%]` — deliberately shoving the subject
  half off-screen so the text has room. They did not make a second asset.
- A `.webp` poster carries the first frame so there is no flash before the video
  decodes.
- The video is **not** the whole hero. The status chips over it are live DOM.

### `cofounder-pixel-refocus` — the detail worth stealing

```css
0%   { filter: blur(9px) saturate(0.6);  opacity: .35; transform: scale(1.018); }
40%  { filter: blur(3px) saturate(0.85); opacity: …;   }
100% { filter: none;     saturate(1);    opacity: 1;   transform: scale(1); }
```

The pixel art **racks into focus like a camera lens**, with a slight scale-down
and a saturation ramp. It is a three-property compound animation on a single
element. This is the kind of thing that reads as "expensive" without anyone
being able to say why.

---

## 2. Product UI panels — self-playing demo reels

**This is the single biggest gap between their site and the prototype I built.**

I screenshotted the "How to build" panel one second apart. In that second, an
entire agent conversation typed itself into existence:

```
t=0s   [empty chat, just the user's prompt bubble]
t=1s   "Let me check your codebase to investigate this build/caching issue."
       "It seems I don't have access to your repositories via the GitHub
        integration. Could you share the repository URL…"
       "Delegating to Subagent"
       ┌ Planning Subagent            ⋮⋮  2m 40s ┐
       "Delegating to Subagent"
```

The roadmap Kanban does the same thing — on a second pass, "Incorporate LLC"
lit up and a dotted connector drew itself toward the card.

The panels are **not mockups. They are scripted performances that start when
scrolled into view.** The driving keyframes:

```css
/* every row/message entrance uses blur as part of the entrance,
   not just opacity + translate. This is the signature. */
task-row-in     { 0% { opacity:0; filter:blur(3px); transform:translateY(8px) }
                 60% { opacity:1 }
                100% { opacity:1; filter:none; transform:translateY(0) } }

notif-wheel-in  { 0% { opacity:0; filter:blur(6px);
                       transform:translateY(34px) scale(.98) }
                100% { opacity:1; filter:none;
                       transform:translateY(0) scale(1) } }

orch-block-reveal { 0% { opacity:0; transform:translateY(6px) }
                  100% { opacity:1; transform:translateY(0) } }

/* height-auto animation without JS — animate the grid track, not height */
notif-slide     { 0% { grid-template-rows:0fr; margin-top:0 }
                100% { grid-template-rows:1fr; margin-top:8px } }

/* hard step blink. No fade — a fade would read as a pulse, not a caret. */
cofounder-caret-blink { 0%,50% { opacity:1 } 50.01%,100% { opacity:0 } }
badge-blink           { 0%,100% { opacity:1 } 50% { opacity:.15 } }
```

Three techniques to take:

1. **Blur is part of every entrance.** `filter: blur(3–6px) → none` alongside
   opacity and translate. Almost nobody does this and it is why their reveals
   feel like focus rather than fade.
2. **`grid-template-rows: 0fr → 1fr`** to animate an unknown height with no JS.
3. **Caret blinks are hard steps** at `50.01%`, never eased.

---

## 3. Word-search grid — `/html/body/div[9]/div/div[2]/div`

Structure: six sibling `<div class="absolute pointer-events-none">` layers, each
holding an SVG with a single rounded `<rect>` sized to one word
(`viewBox="0 0 42 318"` for a vertical run), over one `relative z-10 flex
flex-col` layer holding the letters.

```css
wordsearch-stroke-cw  { 0% { stroke-dashoffset: 1000px } 100% { stroke-dashoffset: 0 } }

wordsearch-letter-lvl1 {
  0%   { color: rgba(38,35,35,.5);
         text-shadow: rgba(255,255,255,.3) 0 1px, rgba(0,0,0,.12) 0 -1px 1px }
  100% { color: rgba(38,35,35,.9);
         text-shadow: rgba(255,255,255,.35) 0 1px, rgba(0,0,0,.18) 0 -1px 2px }
}
```

- Letters are set in **Departure Mono** — confirming the bitmap-font read.
- The lasso **draws itself** via `stroke-dashoffset`, clockwise and
  counter-clockwise variants so adjacent words don't draw in sync.
- Letters brighten in **two tiers** (`lvl1`, `lvl2`) with matching `-out`
  animations, and the text-shadow is a **letterpress emboss** — light above,
  dark below. That is what makes the found letters look pressed into paper.

**Performance warning:** this component froze the renderer twice under
automation. Six animated SVG overlays plus ~600 individually animated letters is
genuinely expensive. If you build it, cap the animated letter count and use
`content-visibility: auto` on the section.

---

## 4. Hover-tilt holo card — footer

Already documented in the asset brief. Layer stack, from their stylesheet:

| Layer | Mechanic |
|---|---|
| `.holo-sparkle` | 3px grid, two `repeating-linear-gradient`s, `mix-blend-mode: color-dodge` |
| `.footer-holo-rainbow` | `linear-gradient(115deg,…)` at `200% 200%`, `background-position: calc(var(--hover-tilt-x)*100%) …`, color-dodge, `opacity: var(--hover-tilt-opacity)` |
| custom gradient | `radial-gradient(farthest-corner circle at var(--gradient-x) var(--gradient-y), lch(…))` |
| `.footer-card` | `rgba(251,251,248,.8)`, `inset 0 0 .357px 1.5px rgba(255,255,255,.35)`, `inset 0 2px 0 #fff`, `0 0 2px rgba(0,0,0,.25)`, `0 0 0 4px rgba(232,231,230,.32)` |

The custom element publishes pointer position as CSS variables and does nothing
else. All visuals are CSS.

---

## 5. Other mechanics

```css
/* overshoot spring — the button flies past its resting position and settles */
float-btn-spring { 0%   { opacity:0; transform:translateY(100px) }
                   60%  { opacity:1; transform:translateY(-20px) }
                   100% { opacity:1; transform:translateY(0) } }

/* 3-panel infinite marquee. Duplicate content 3x, translate exactly -33.333% */
build-carousel-slide { 0% { transform:translate(0) } 100% { transform:translate(-33.3333%) } }

/* shimmer holds at the end for 20% of the cycle so it reads as a sweep, not a loop */
shimmer { 0% { background-position:0 0 } 80%,100% { background-position:100% 0 } }

scroll-arrow { 0%,100% { opacity:.4; transform:translateY(-3px) }
               50%     { opacity:1;  transform:translateY(3px) } }

draw-path { 0% { stroke-dashoffset:1px } 100% { stroke-dashoffset:0 } }
```

The `shimmer` 80% hold and the `float-btn-spring` overshoot are both small
deliberate imperfections. Linear, symmetric motion is what makes generated work
feel generated.

---

## Credit

Their footer credits **Design by Altalogy** (altalogy.com). If you want this
exact standard, that studio produced it — worth a conversation before you try to
assemble it from parts.
