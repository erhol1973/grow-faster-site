# 003 — Animate the `glow` pulse via opacity/transform instead of `box-shadow`

- **Status**: TODO
- **Commit**: e2e3f6d
- **Severity**: MEDIUM
- **Category**: Performance
- **Estimated scope**: 1 file (`assets/site.css`), ~8 lines changed

## Problem

The `glow` keyframe animates `box-shadow` directly on two live elements
(staggered), in an `infinite` 2.4s loop. `box-shadow` is a paint-only
property (not layout), but animating it directly forces a full repaint of
the element on every frame for as long as it's visible — `transform` and
`opacity` are the only properties guaranteed to run on the compositor.

```css
/* assets/site.css:448-454 — current */
.lvl{transform-style:preserve-3d;will-change:transform}
@media(prefers-reduced-motion:no-preference){
  .lvl.l3 .orch-row .c.ai{animation:glow 2.4s ease-in-out infinite}
  .lvl.l3 .orch-row .c.ai:nth-child(2){animation-delay:.4s}
  .lvl.l3 .stack > .c.ai{animation:glow 2.4s ease-in-out infinite;animation-delay:-.8s}
}
@keyframes glow{0%,100%{box-shadow:0 0 0 0 rgba(56,189,242,0)}50%{box-shadow:0 0 0 5px rgba(56,189,242,.22),0 0 22px rgba(56,189,242,.45)}}
```

Relevant base rules (confirm these haven't drifted before editing — neither
currently sets `position`, so the elements are statically positioned):

```css
/* assets/site.css:138-139, 143-144 — current, unchanged by this plan */
.stack .c{padding:6px 10px;border:1px solid var(--line);background:var(--bg);text-align:center}
.stack .c.ai{border-color:var(--ai);color:var(--ai-ink);background:var(--ai-soft)}
.lvl.l3 .stack .c{background:transparent;border-color:rgba(255,255,255,.35);color:#fff}
.lvl.l3 .stack .c.ai{border-color:#38BDF2;color:#BFEAFB;background:rgba(56,189,242,.14)}
```

## Target

Move the glow to a `::after` pseudo-element positioned over the box, bake the
`box-shadow` in as a **static** value (set once, never animated), and animate
only `opacity` and `transform: scale()` on that pseudo-element:

```css
/* target — replaces assets/site.css:448-454 */
.lvl{transform-style:preserve-3d;will-change:transform}
.lvl.l3 .orch-row .c.ai,.lvl.l3 .stack > .c.ai{position:relative}
.lvl.l3 .orch-row .c.ai::after,.lvl.l3 .stack > .c.ai::after{content:"";position:absolute;inset:-5px;border-radius:inherit;box-shadow:0 0 22px 5px rgba(56,189,242,.45);opacity:0;pointer-events:none}
@media(prefers-reduced-motion:no-preference){
  .lvl.l3 .orch-row .c.ai::after{animation:glow 2.4s ease-in-out infinite}
  .lvl.l3 .orch-row .c.ai:nth-child(2)::after{animation-delay:.4s}
  .lvl.l3 .stack > .c.ai::after{animation:glow 2.4s ease-in-out infinite;animation-delay:-.8s}
}
@keyframes glow{0%,100%{opacity:0;transform:scale(.9)}50%{opacity:1;transform:scale(1)}}
```

`inset:-5px` reproduces the `5px` spread radius from the original
`box-shadow:0 0 0 5px …` ring; `border-radius:inherit` keeps the pseudo
matching the box's corners (currently square, since `.c`/`.c.ai` set no
`border-radius` — confirm this is still true before editing, see Boundaries).

## Repo conventions to follow

- `will-change:transform` is already used sparingly and deliberately in this
  file only on elements that actually animate a transform during view
  (`assets/site.css:448` `.lvl`, `assets/site.css:397` `.band img`) — do not
  add `will-change` to the new `::after` pseudo-element; `opacity`/`transform`
  animations here don't need the hint and overusing `will-change` has its own
  cost.
- Pulsing-ring-via-pseudo-element is a standard technique; there's no existing
  exemplar of it in this codebase, so follow the target code above exactly
  rather than improvising a different structure.

## Steps

1. Confirm `.stack .c` / `.stack .c.ai` (site.css:138-139, 143-144) still set
   no `border-radius` and no `position` — if either has changed since commit
   `e2e3f6d`, STOP and report (the `border-radius:inherit` and
   `position:relative` additions below assume the current values).
2. Replace the block at `assets/site.css:448-454` with the target block
   above, in place.

## Boundaries

- Do NOT change the `.c`/`.c.ai`/`.stack .c` base rules themselves — only add
  the new `position:relative` on the two `l3`-scoped selectors shown, and the
  new `::after` rules.
- Do NOT change the glow's color, spread distance, or timing (2.4s,
  ease-in-out, the `.4s`/`-.8s` delays) — only the animated property and the
  mechanism.
- Do NOT touch the non-`l3` `.c.ai` styling (site.css:139) — it isn't part of
  this animation.
- If `.c`/`.c.ai` turns out to already have a non-zero `border-radius` or an
  existing `position` value somewhere not shown above, STOP and report
  instead of guessing how `inset:-5px` + `border-radius:inherit` should
  adapt.

## Verification

- **Mechanical**: `npm run build` completes with no errors; `npm test`
  passes.
- **Feel check**: find the page with the `.lvl.l3` orchestration/stack
  diagram (the three-level comparison with AI-highlighted boxes), with
  DevTools open:
  - Confirm the two `.c.ai` boxes still show a cyan pulsing glow, staggered
    the same way (one starts, the second starts 0.4s later; the stack
    version starts 0.8s into its own cycle).
  - In the Animations panel, set playback to 10% — confirm the glow now
    fades in/out (opacity) with a very subtle size pulse, reading as
    equivalent to the original box-shadow pulse, not a jarring hard-edged
    ring.
  - In the Rendering panel, enable "Paint flashing" — confirm the `.c.ai`
    box itself no longer repaints every animation frame; only the new
    `::after` layer should flash.
  - Toggle `prefers-reduced-motion` to `reduce` — confirm the glow animation
    stops entirely (unchanged behavior, still gated by the same media query).
- **Done when**: the glow reads the same to the eye as before, DevTools shows
  `opacity`/`transform` (not `box-shadow`) as the animated properties, and
  paint flashing no longer covers the underlying `.c.ai` box.
