# 001 — Move `travel` and `scan` loops off `left` onto `transform`

- **Status**: TODO
- **Commit**: e2e3f6d
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 files (`assets/site.css`, `assets/site.js`), ~15 lines changed, no new dependencies

## Problem

Two decorative, `infinite`-looping animations animate the `left` property, which
triggers layout + paint + composite on every frame for as long as the element
is on screen — not once, but continuously while visible (`travel` is a 2.4s
loop, `scan` is a 5s loop).

```css
/* assets/site.css:419-420 — current */
@media(prefers-reduced-motion:no-preference){.fnode.on:not(:last-child)::after{animation:travel 2.4s linear infinite}}
@keyframes travel{from{left:0}to{left:calc(100% - 36px)}}
```

```css
/* assets/site.css:73 — current (static position the animation starts from) */
.fnode .dot{width:14px;height:14px;border-radius:50%;border:2px solid var(--line);background:var(--bg);position:absolute;top:-6px;left:0;transition:all .5s}
```

Note: the `::after` pulse that `travel` animates is declared separately from
`.fnode .dot` above — the `::after` rule itself is at `assets/site.css:417`:

```css
/* assets/site.css:417 — current */
.fnode.on:not(:last-child)::after{content:"";position:absolute;top:-2px;left:0;width:36px;height:7px;border-radius:4px;background:var(--ai);filter:blur(3px);opacity:.8}
```

```css
/* assets/site.css:477-478 — current */
@media(prefers-reduced-motion:no-preference){.gl.control::after{content:"";position:absolute;top:0;bottom:0;width:30%;left:-30%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--ai) 14%,transparent),transparent);animation:scan 5s ease-in-out infinite;pointer-events:none}}
@keyframes scan{0%{left:-30%}60%,100%{left:110%}}
```

## Target

### `scan` (the `.gl.control` glowing sweep)

This one has an exact working exemplar already in the same file — `.base::after`
/ `sweep` (see "Repo conventions" below). Apply the identical technique: make
the pseudo-element span the full box (`inset:0`) and bake the "streak" into
the gradient itself, then animate `transform: translateX()` instead of `left`.
The `60%,100%` timing (fast travel, then a pause before the next loop) is
preserved by leaving no `0%` keyframe, exactly as `sweep` does:

```css
/* target — assets/site.css:477-478 */
@media(prefers-reduced-motion:no-preference){.gl.control::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 35%,color-mix(in srgb,var(--ai) 14%,transparent) 50%,transparent 65%);transform:translateX(-100%);animation:scan 5s ease-in-out infinite;pointer-events:none}}
@keyframes scan{60%,100%{transform:translateX(100%)}}
```

### `travel` (the `.fnode` pulse dot)

This one is a small fixed-size pill (36×7px) moving a *parent-relative*
distance (`.fnode`'s width minus 36px), so it can't reuse the "stretch to
100%, animate background" trick — the distance genuinely depends on the
rendered width of each `.fnode`, which is fluid. Read it once with JS into a
CSS custom property on the element, then animate only `transform`:

```css
/* target — assets/site.css:417 (static rule, add the transform + custom property default) */
.fnode.on:not(:last-child)::after{content:"";position:absolute;top:-2px;left:0;width:36px;height:7px;border-radius:4px;background:var(--ai);filter:blur(3px);opacity:.8;transform:translateX(0)}
```

```css
/* target — assets/site.css:419-420 */
@media(prefers-reduced-motion:no-preference){.fnode.on:not(:last-child)::after{animation:travel 2.4s linear infinite}}
@keyframes travel{to{transform:translateX(var(--fnode-travel,0px))}}
```

```js
// target — assets/site.js, inside onScroll(), right after the existing line
//   nodes.forEach((n,i)=>n.classList.toggle("on",i<step));
// (currently site.js:35)
nodes.forEach(n=>{n.style.setProperty("--fnode-travel",(n.clientWidth-36)+"px")});
```

Also call that same line once outside `onScroll` (e.g. right after `nodes` is
defined) and on a debounced `resize` listener, so the custom property is set
before the first scroll event and stays correct across breakpoint changes —
see Steps below for exact placement.

## Repo conventions to follow

- **Exemplar for `scan`**: `assets/site.css:486-487` already does exactly this
  for a different element:
  ```css
  @media(prefers-reduced-motion:no-preference){.base::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(56,189,242,.35),transparent);transform:translateX(-100%);animation:sweep 4.5s ease-in-out infinite}}
  @keyframes sweep{to{transform:translateX(100%)}}
  ```
  Copy this pattern verbatim for `scan`, only changing the gradient stops (to
  preserve the narrower ~30%-wide streak the current `scan` has) and the
  animation/keyframe names.
- **Exemplar for measuring an element into a CSS custom property from JS**:
  this codebase already sets per-element inline styles from `site.js` in the
  same spot (`assets/site.js:48`: `c.style.transitionDelay=(i*90)+"ms"`).
  Follow that pattern — plain `element.style.setProperty(...)`, no new
  abstractions, no new dependencies.
- `prefers-reduced-motion` gating is already correct on both animations (both
  live inside `@media(prefers-reduced-motion:no-preference)` blocks) — do not
  change that gating.

## Steps

1. In `assets/site.css:417`, add `;transform:translateX(0)` to the end of the
   `.fnode.on:not(:last-child)::after` declaration (static base state).
2. In `assets/site.css:419-420`, leave the `animation:travel 2.4s linear
   infinite` media-query rule as-is, and replace the `@keyframes travel`
   block with: `@keyframes travel{to{transform:translateX(var(--fnode-travel,0px))}}`.
3. In `assets/site.css:477-478`, replace both lines with the `scan` target
   block shown above (full `inset:0` pseudo-element, gradient with stops at
   35%/50%/65%, `transform:translateX(-100%)` base, `@keyframes scan{60%,100%{transform:translateX(100%)}}`).
4. In `assets/site.js`, inside the `nodes.forEach((n,i)=>n.classList.toggle("on",i<step));`
   line in `onScroll()` (currently line 35), add a second `nodes.forEach(...)`
   call right after it that sets `--fnode-travel` per the target JS snippet
   above.
5. Immediately after the `const nodes=[...document.querySelectorAll("#flow .fnode")], hero=$("#hero");`
   line (currently line 28), call the same `--fnode-travel` setter once so the
   variable is populated before the first scroll/paint, not only after the
   first `onScroll()` run.
6. Add a `resize` listener (debounced via a simple `setTimeout`, consistent
   with there being no existing debounce helper in this file — do not import
   one) that re-runs the `--fnode-travel` setter, so the travel distance stays
   correct if the viewport is resized after load.

## Boundaries

- Do NOT touch `.base::after`/`sweep` — it is already correct and is only
  being used here as a reference.
- Do NOT touch `.gl.control`'s border/background/layout rules — only the
  `::after` pseudo-element and its keyframes.
- Do NOT change the `.fnode`/`.fnode .dot`/`.fnode::before` progress-line
  styling — only the `::after` pulse dot's positioning technique.
- Do NOT add a new dependency (no resize-observer polyfill, no debounce
  library) — a plain `setTimeout`-based debounce or even an un-debounced
  listener is acceptable; this fires rarely.
- If `#flow .fnode` markup, the `.gl.control` markup, or the `onScroll`
  function structure has drifted from what's quoted above since commit
  `e2e3f6d`, STOP and report instead of improvising.

## Verification

- **Mechanical**: `npm run build` completes with no errors; `npm test`
  passes (these are static HTML/CSS/JS changes, no logic the test suite
  exercises directly, but the build step must still succeed).
- **Feel check**: open a page containing `#flow` (the homepage hero) and a
  page containing `.gl.control` (wherever that component renders) with
  DevTools open:
  - In the Animations panel, select the `travel` animation on a `.fnode`
    pulse and set playback to 10% — confirm the dot slides smoothly from the
    left edge of its node to just before the next node, with no visible jump
    or snapping back, and that it still stops at the same visual endpoint as
    before (just short of the following node).
  - Resize the browser window (or use responsive mode) while the hero is in
    view — confirm the pulse's travel distance still reaches the same visual
    endpoint at the new width (proves the `resize` listener works).
  - Select the `scan` animation on `.gl.control::after`, set playback to 10%
    — confirm the glow streak still sweeps left-to-right across the control
    box at roughly the same width and brightness as before, then pauses
    before looping (the `60%,100%` timing).
  - In the Rendering panel, enable "Paint flashing" — confirm neither
    animation causes a layout/paint flash of the surrounding `.fnode`/`.gl`
    box itself (only the moving pseudo-element should flash), where before
    the fix the whole positioned box would repaint every frame.
  - Toggle `prefers-reduced-motion` (Rendering panel) to `reduce` — confirm
    both animations stop entirely (unchanged from before: both are already
    gated by `no-preference` media queries).
- **Done when**: both animations visually match their pre-fix appearance and
  timing, DevTools shows `transform` (not `left`) as the animated property
  for both, and paint flashing no longer highlights the static container
  boxes during the loops.
