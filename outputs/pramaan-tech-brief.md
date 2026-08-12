# Pramaan marketing site — technical brief

**Version** 1.0 · July 2026
**Scope** Full rebuild of the pramaan.dev marketing site
**Audience** The engineer building it
**Status** Approved architecture, ready to plan

---

## 1. What we are building and why

pramaan.dev is a five-page marketing site for a governed agent-delivery
platform. It exists to convert a technical buyer — someone who will judge the
product partly by whether the site itself looks engineered.

The current site is Next.js and works, but it is typographically and visually
undifferentiated, and it has no signature interactive moment. This rebuild adds
two:

1. **An animated pixel-art hero** — a looping 16-bit scene behind the headline.
2. **An interactive isometric diagram** ("the keyboard") — hovering a capability
   raises it, connects it to the lifecycle stage it serves, and swaps a caption.

Everything else on the page exists to stay out of their way.

### Reference implementations (studied, not copied)

| Site | Hero | Interactive element | Animation runtime |
|---|---|---|---|
| cofounder.co | `.webm` VP9 loop + `.webp` poster, `object-position:right` | none | **none** — 39 hand-written CSS keyframes |
| langfuse.com | static | isometric keycap diagram, hover-driven | **Rive** (`rive.wasm` + `.riv`) on WebGL2 |

Both were inspected live. Cofounder ships **zero** animation dependencies —
no GSAP, no Framer Motion, no Lottie, no ScrollTrigger. That is the discipline
this brief adopts: pay for a runtime only where state genuinely requires it.

---

## 2. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15, App Router** | Existing team knowledge; shares a design system with the product app later |
| Language | **TypeScript**, `strict: true` | |
| Rendering | **RSC by default**, `'use client'` only in two islands | Most of the page ships zero JS |
| Styling | **Tailwind v4** + CSS custom properties for tokens | Tokens must be readable from canvas/Rive code, so they live in CSS vars, not only in Tailwind config |
| Content | **Typed TS modules** in `content/`, MDX for long-form only | No CMS — see §2.1 |
| Interactive | **`@rive-app/react-canvas-lite`**, dynamically imported | Only for the keyboard |
| Hero | `<video>` — VP9 `.webm` + `.webp` poster | No runtime at all |
| Fonts | `next/font/local`, self-hosted | See §6 |
| Hosting | **Vercel** (or static export → Cloudflare Pages) | |
| Analytics | Vercel Analytics or Plausible | Both cookieless; avoids a consent banner |

### 2.1 Explicitly not included

- **No headless CMS.** Five pages, one editor who can open a PR. Add Sanity or
  Payload when someone who cannot open a PR needs to change copy weekly.
- **No animation library.** GSAP, Framer Motion and Lottie are all rejected.
  CSS keyframes cover every non-stateful transition on the page.
- **No component library.** shadcn/ui, MUI and friends bring a visual default
  that fights a bespoke design system.
- **No i18n.** Add when there is a second market.

---

## 3. Repository structure

```
pramaan-web/
├─ app/
│  ├─ layout.tsx                 # fonts, tokens, <main>, skip link
│  ├─ page.tsx                   # home (RSC)
│  ├─ foundry/page.tsx
│  ├─ loop/page.tsx
│  ├─ capabilities/page.tsx
│  ├─ platform/page.tsx
│  ├─ start/page.tsx
│  ├─ opengraph-image.tsx        # generated OG — see §9
│  └─ globals.css                # tokens + base only
├─ components/
│  ├─ primitives/                # Button, Link, Rule, Tag, Pip
│  ├─ sections/                  # Hero, EntryPoints, TrustLayer, CTA…
│  ├─ hero/
│  │  ├─ HeroScene.tsx           # server: <video> + poster + <picture>
│  │  └─ hero-scene.module.css
│  └─ keyboard/
│     ├─ Keyboard.tsx            # server shell + SSR SVG fallback
│     ├─ KeyboardRive.tsx        # 'use client', dynamic
│     ├─ KeyboardFallback.tsx    # server-rendered static SVG
│     ├─ useRiveKeyboard.ts      # state-machine wiring
│     └─ capabilities.ts         # single source of truth for content
├─ content/
│  ├─ home.ts   foundry.ts   loop.ts   capabilities.ts   platform.ts
│  └─ types.ts
├─ public/
│  ├─ hero/    pramaan-hero.webm  pramaan-hero-poster.webp  pramaan-hero-still.png
│  ├─ rive/    pramaan-keyboard.riv
│  └─ fonts/   *.woff2
└─ lib/  tokens.ts  seo.ts  motion.ts
```

**Rule:** a component file that passes ~200 lines is doing too much. Split it.

---

## 4. The hero

### 4.1 Contract

```tsx
// components/hero/HeroScene.tsx — SERVER COMPONENT, no client JS
export function HeroScene() {
  return (
    <div className={s.scene} aria-hidden="true">
      <video
        className={s.video}
        autoPlay loop muted playsInline
        poster="/hero/pramaan-hero-poster.webp"
        preload="metadata"
      >
        <source src="/hero/pramaan-hero.webm" type="video/webm" />
      </video>
    </div>
  );
}
```

### 4.2 Non-negotiables

- **`aria-hidden="true"`.** It is decoration. It must not be announced.
- **`muted` + `playsInline`** or iOS refuses to autoplay and shows a play button.
- **`poster` is the LCP element.** It must be `.webp`, under 120KB, and
  preloaded in `<head>`:
  `<link rel="preload" as="image" href="/hero/pramaan-hero-poster.webp" />`
- **`image-rendering: pixelated`** on both video and poster, or the browser
  bilinear-filters the pixel art into mush at scale.
- **`object-position: right`** so narrow viewports crop from the left and never
  lose the subject. This is exactly what Cofounder does.
- **Text contrast.** A tint scrim, not a black one — a dark overlay defeats the
  point of a bright scene. Target ≥ 4.5:1 for the sub-headline.

### 4.3 Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  .video { display: none; }
  .scene { background-image: url('/hero/pramaan-hero-poster.webp'); }
}
```

Do **not** merely pause the video — a paused `<video>` still downloads.

### 4.4 Mobile

Serve the poster only below 640px. The video is a ~1MB download for an element
that will be 60% cropped. Use `<picture>` + a `matchMedia` guard, or ship two
sources and let the smaller one win.

### 4.5 Budgets

| Asset | Budget | Hard fail |
|---|---|---|
| `pramaan-hero.webm` | ≤ 1.2 MB | > 2 MB |
| `pramaan-hero-poster.webp` | ≤ 120 KB | > 200 KB |

Encode: `-c:v libvpx-vp9 -crf 32 -b:v 0 -tune-content screen -an`.
`-tune-content screen` matters — without it the encoder fights the dithering and
the file doubles.

---

## 5. The keyboard

The signature element. Everything below exists to stop it from making the site
slow.

### 5.1 Architecture

Three components, deliberately:

```
Keyboard.tsx          server  → renders KeyboardFallback + mounts KeyboardRive
KeyboardFallback.tsx  server  → static inline SVG of the wide state
KeyboardRive.tsx      client  → dynamic(), replaces the fallback once ready
```

The fallback is real SSR content: a static SVG of the diagram in its default
state, with the capability list as real `<button>`s. If Rive never loads — slow
network, WASM blocked, JS disabled — the section is still complete and usable.

### 5.2 Lazy loading — the critical path

```tsx
'use client';
const KeyboardRive = dynamic(() => import('./KeyboardRive'), {
  ssr: false,
  loading: () => null,          // fallback is already on screen
});

// mount only when the section approaches the viewport
const [armed, setArmed] = useState(false);
useEffect(() => {
  const io = new IntersectionObserver(
    ([e]) => e.isIntersecting && (setArmed(true), io.disconnect()),
    { rootMargin: '600px 0px' }    // ~one viewport of lead time
  );
  io.observe(ref.current!);
  return () => io.disconnect();
}, []);
```

**This is the highest-risk item in the build.** `rive.wasm` plus the runtime is
roughly 1–2MB. Imported at the top of the page it will wreck LCP and TBT, and
you will have shipped something slower than what you have today. Verify in a
Lighthouse run that the WASM request does **not** appear until the Loop section
is near.

Also: `@rive-app/react-canvas-lite`, not `@rive-app/react-canvas`. The lite
build drops the vector-feathering and text features and is meaningfully smaller.

### 5.3 State machine contract

The designer delivers `pramaan-keyboard.riv` with **one** state machine named
`Keyboard`. The engineer binds to these inputs and nothing else:

| Input | Type | Values | Meaning |
|---|---|---|---|
| `focusIndex` | Number | `-1`, `0…N-1` | `-1` = wide shot; otherwise the focused capability |
| `hover` | Boolean | — | pointer is over the canvas |
| `reducedMotion` | Boolean | — | snap instead of animate |

```ts
const { rive, RiveComponent } = useRive({
  src: '/rive/pramaan-keyboard.riv',
  stateMachines: 'Keyboard',
  autoplay: true,
  layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
});
const focusIndex = useStateMachineInput(rive, 'Keyboard', 'focusIndex');
```

Hit-testing happens **inside Rive**, not in React. The designer defines listeners
on each capability shape that set `focusIndex`. React reads it back to sync the
caption. This keeps geometry in one place — the moment React starts guessing at
coordinates, every art revision breaks the code.

### 5.4 Caption sync

The caption card is React, not Rive — it is real text and must be selectable,
translatable and readable by a screen reader.

```ts
useEffect(() => {
  if (!rive) return;
  const onState = () => setActive(focusIndex?.value ?? -1);
  rive.on(EventType.StateChange, onState);
  return () => rive.off(EventType.StateChange, onState);
}, [rive, focusIndex]);
```

Capability copy lives in `capabilities.ts` and is the single source of truth.
The `.riv` file contains **geometry and labels only** — never paragraph copy.
Copy changes must never require a designer.

### 5.5 Accessibility

Hover-only is unreachable by keyboard and dead on touch. Non-negotiable:

- A real `<button>` per capability below the canvas, always rendered server-side
- `onFocus`, `onClick` and `onPointerEnter` all set `focusIndex`
- Canvas gets `role="img"` and an `aria-label` describing the whole diagram
- The caption card is an `aria-live="polite"` region
- Visible `:focus-visible` ring on every button

### 5.6 Budgets

| Asset | Budget | Hard fail |
|---|---|---|
| `pramaan-keyboard.riv` | ≤ 150 KB | > 400 KB |
| Rive runtime (lazy) | ~1–2 MB | must not load before the section is near |

---

## 6. Design system

### 6.1 Tokens

Tokens live in `globals.css` as custom properties, mirrored into Tailwind v4 via
`@theme`. Canvas and Rive code needs to read them, and it cannot read a Tailwind
config.

```css
:root {
  --bg: …; --surface: …; --ink: …; --ink-2: …; --ink-3: …;
  --line: …; --line-2: …;
  --accent: …; --ok: …; --warn: …;
  --lift-1: 0 1px 2px …;  /* offset + blur, never a zero-offset halo */
  --ease: cubic-bezier(.22,.8,.28,1);
  --dur: 200ms;
}
```

**Rules, learned from auditing the prototype:**

- Elevation is declared **once** per element — a border *or* a shadow, never both.
- No zero-blur block shadows (`4px 4px 0`) unless the world is genuinely
  neobrutalist. They are a costume.
- No zero-offset coloured halos.
- Monospace is for machine-emitted values only — SHAs, run IDs, amounts,
  durations. Never for labels.
- No kicker/eyebrow text above headings.
- No two-axis grid backgrounds without an actual canvas or blueprint beneath.

### 6.2 Fonts

Self-host with `next/font/local`. Do **not** use the Google Fonts CDN: it is an
extra connection, a render-blocking request, and logs visitor IPs (a GDPR
exposure if you have EU traffic).

Pick faces the designer specifies. Avoid Inter, Roboto, Geist, Plus Jakarta Sans
and Space Grotesk — they are on every AI-adjacent site and read as a default.

### 6.3 Motion

One shared easing token. Durations 150–300ms. The signature move worth copying
from Cofounder: **blur is part of every entrance** —

```css
@keyframes rise {
  from { opacity: 0; transform: translateY(9px); filter: blur(3px); }
  to   { opacity: 1; transform: none;            filter: blur(0);   }
}
```

Reads as focus pulling rather than fading. Almost nobody does it.

Never animate `width`, `height`, `margin` or `padding` — they thrash layout.
Height animation uses `grid-template-rows: 0fr → 1fr`. Bars use `transform:
scaleX()`.

---

## 7. Performance budgets

Measured on the home page, mobile Lighthouse, 4× CPU throttle:

| Metric | Target | Fail |
|---|---|---|
| LCP | < 2.0 s | > 2.5 s |
| CLS | < 0.05 | > 0.1 |
| TBT | < 150 ms | > 300 ms |
| JS shipped, initial route | < 90 KB gzip | > 150 KB |
| Lighthouse Performance | ≥ 95 | < 90 |

The Rive WASM is excluded from the initial-route budget **only because it is
lazy**. If it ever appears in the initial waterfall, the build is failing.

Reserve space for the hero and the keyboard with `aspect-ratio` so neither
causes layout shift.

---

## 8. Accessibility

Target **WCAG 2.2 AA**.

- `<main id="main-content">` and a working skip link
- One `<h1>` per page, no heading level skipped
- Text contrast ≥ 4.5:1; large text ≥ 3:1. Check the hero headline against the
  brightest region of the poster, not the average
- Every interactive target ≥ 44×44px
- `:focus-visible` on everything focusable
- `prefers-reduced-motion` honoured with an intentional alternative — not a
  global `animation: none` that destroys state feedback
- Decorative canvas and video are `aria-hidden`
- Test one full pass with keyboard only, and one with VoiceOver or NVDA

---

## 9. SEO and metadata

- Next.js Metadata API per route; no hand-written `<head>`
- **Move the OG image.** It is currently served from
  `pramaan-platform.yogi100x.chatgpt.site` — a third-party host on someone
  else's domain. If it disappears, every social preview breaks. Generate it with
  `app/opengraph-image.tsx` (`next/og`) so it lives on your own domain and stays
  in sync with the design system
- `sitemap.ts` and `robots.ts` as route handlers
- JSON-LD `Organization` + `SoftwareApplication` in the root layout
- Canonical URLs; pick `www` or apex and 301 the other

---

## 10. Quality gates

```
pnpm lint         eslint + @typescript-eslint
pnpm typecheck    tsc --noEmit
pnpm test         vitest — content schemas, token integrity, capability data
pnpm e2e          playwright — smoke + a11y
pnpm build        must pass with zero warnings
```

**Playwright coverage that matters:**

1. Home renders; `<h1>` present; hero poster is the LCP element
2. **The Rive WASM request does not fire on load** — only after scrolling to Loop
3. Keyboard is fully operable by keyboard alone; caption updates on focus
4. `axe-core` passes on every route, zero critical violations
5. Visual regression on the keyboard's wide and focused states
6. `prefers-reduced-motion: reduce` — video absent, poster present

CI on every PR. Lighthouse CI with the §7 budgets as hard assertions.

---

## 11. Delivery phases

| Phase | Contents | Depends on |
|---|---|---|
| **0** | Repo, CI, tokens, fonts, primitives, layout | — |
| **1** | All five pages with real copy, static hero poster, SSR keyboard fallback | 0 |
| **2** | Hero video swapped in | pixel artist delivers |
| **3** | Rive keyboard swapped in over the fallback | designer delivers `.riv` |
| **4** | Perf, a11y, SEO, visual regression | 1–3 |

**Phases 1 and 4 do not block on any asset.** The site is shippable at the end
of phase 1 with a static hero and a static diagram — both later upgrades drop in
behind an already-working experience. Build it in that order; do not wait on art.

---

## 12. Open risks

| Risk | Impact | Mitigation |
|---|---|---|
| Rive WASM loads eagerly | Site slower than today | Playwright assertion on request timing; Lighthouse CI |
| Pixel artist and Rive designer diverge in style | Two visual worlds | Shared palette + one style probe approved before either commission proceeds |
| `.riv` geometry changes break React hit-testing | Every art revision breaks code | Hit-testing lives **inside** Rive; React only reads `focusIndex` |
| Hero video oversized on mobile | Blown data budget | Poster-only below 640px |
| Fonts flash or shift | CLS | Self-host, `font-display: swap`, `size-adjust` matched fallback |

---

## Appendix A — verification notes

Everything attributed to cofounder.co and langfuse.com was read from the live
sites in July 2026: computed styles, stylesheet rules, keyframe bodies, DOM
structure and network resource names.

- Cofounder's zero-dependency claim was verified by probing for `window.gsap`,
  `ScrollTrigger`, `Lenis`, `Motion`, `lottie`, `THREE`, `Swiper` and Framer
  markers — all absent — and by enumerating 39 `CSSKeyframesRule`s.
- Langfuse's Rive usage was confirmed from `performance.getEntriesByType(
  'resource')` returning `rive.wasm` and `langfuse_axonometric.riv`, with the
  canvas holding a `webgl2` context.
- Their keyboard is **hover-driven**, not scroll-driven and not auto-advancing.
  Verified by scrolling the section fully past with the pointer outside it, and
  observing no state change.

**Not verified:** Rive's exact transfer size on their page (resource timing
returned 0, cached or cross-origin restricted). The 1–2MB figure is from Rive's
published runtime sizes, not measured on langfuse.com. Confirm before relying on
it for a budget.
