# YASSINE Watch Est — "Time in Motion"

A cinematic, scroll-driven site for YASSINE Watch Est (Bekaa, Lebanon), built with
plain HTML/CSS/JS and GSAP + ScrollTrigger. No build step, no framework —
open `index.html` or deploy the folder as-is.

## Run locally

Any static server works, e.g.:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Opening `index.html` directly via `file://` also works, but a local server
avoids any browser quirks with `fetch`/CORS if you later wire up a contact form.

## Deploy

This is a static site — drop the folder onto GitHub Pages, Netlify, Vercel, or
any static host. No build/compile step required.

## Structure

```
index.html          all markup + section content
css/style.css        full design system (tokens at the top) + layout
js/main.js            GSAP ScrollTrigger animation system
public/images/
  logo-light.png      logo, warm off-white, for dark backgrounds (used site-wide)
  logo-dark.png        logo in its original dark tone, transparent background
```

## Replacing placeholder visuals

Every watch/product visual on the site is currently hand-drawn inline SVG line
art (no photography was supplied), styled to match the logo's angular hand
motif. To swap in real product photography:

- **Hero / final screen** — replace `public/images/logo-light.png` if the
  brand mark changes; no other edit needed.
- **Section 02 (Exploded watch)** — each layer is an inline `<svg class="layer"
  data-layer="...">` inside `#exploded .exploded-watch` in `index.html`
  (`bracelet`, `caseback`, `movement`, `case`, `dial`, `hands`, `crystal`).
  Replace the SVG markup with an `<img>` (transparent PNG/WebP) per layer —
  the animation in `js/main.js` (`sectionExploded`) targets `.layer` by
  `data-layer` and only animates `transform`/`opacity`, so it works the same
  on an `<img>` as on an `<svg>`.
- **Section 03 (Movement)** — `.movement-visual` SVG; swap for a macro
  photograph or leave the line-art gears (they rotate continuously via
  `sectionMovement()`).
- **Section 04 (Collection)** — each `.watch-card .wc-visual` SVG can become
  an `<img>` per model. Add/remove `.watch-card` blocks freely; the horizontal
  scroll math in `sectionCollection()` reads the track's actual scroll width,
  so it adapts automatically.
- **Section 05 (Details)** — the four `.detail-panel .detail-visual` SVGs
  (Case / Dial / Crown / Bracelet) work the same way.

Suggested asset paths if/when real renders are supplied (referenced nowhere
yet — purely a naming convention to drop files into):

```
public/images/hero-watch.png
public/images/watch-front.png
public/images/watch-side.png
public/images/watch-back.png
public/images/watch-movement.png
public/images/watch-detail-case.png
public/images/watch-detail-dial.png
public/images/watch-detail-bracelet.png
```

## Editing copy

All copy (headlines, the about paragraph, location placeholders for address /
phone / Instagram / WhatsApp) lives directly in `index.html` — search for the
section by its `id` (`#hero`, `#defined`, `#exploded`, `#movement`,
`#collection`, `#details`, `#signature`, `#about`, `#location`, `#final`).

## Motion system notes

- `js/main.js` is organized as one function per section (`sectionDefined`,
  `sectionExploded`, `sectionMovement`, `sectionCollection`, `sectionDetails`,
  `sectionSignature`), each registering its own `ScrollTrigger`. Pinned
  sections use `scrub` so scrolling backward reverses the animation naturally.
- The small clock mark fixed in the top-left corner (`persistentDial()`)
  reads total page scroll progress the entire time — it's the site's
  signature thread, tying "time in motion" together beyond section 06.
- `prefers-reduced-motion` is respected: the preloader is instant and ambient
  gear rotation / inertial scroll sync are skipped.
- Everything degrades gracefully on narrower viewports (`@media (max-width:
  780px)` in `style.css`); pinned sections and scroll-scrubbing still run on
  mobile but element sizes and label radii scale down.

## Fonts

Loaded from Google Fonts in `index.html`: **Syne** (display), **Inter**
(body/UI), **Cormorant Garamond Italic** (restrained serif accent).
