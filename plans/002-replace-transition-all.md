# 002 — Replace `transition: all` with explicit properties

- **Status**: TODO
- **Commit**: e2e3f6d
- **Severity**: MEDIUM
- **Category**: Performance / Cohesion & tokens
- **Estimated scope**: 2 files (`assets/site.css`, `assets/book-reader.css`), 5 declarations changed, 1 dead declaration removed

## Problem

`transition: all` animates every animatable property that changes on the
element, including ones never meant to transition — it is always a finding
per the performance rule. Five places use it, while most of the rest of the
codebase already lists explicit properties correctly (see exemplars below).

```css
/* assets/site.css:73 — current */
.fnode .dot{width:14px;height:14px;border-radius:50%;border:2px solid var(--line);background:var(--bg);position:absolute;top:-6px;left:0;transition:all .5s}
```

```css
/* assets/site.css:170 — current */
.par .p{font-size:14px;padding:10px;border:1px solid var(--line);background:var(--bg);text-align:center;transition:all .4s}
```

```css
/* assets/site.css:284 — current */
.steps>li::before{content:"";position:absolute;left:-30px;top:22px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--line);transition:all .3s}
```

```css
/* assets/site.css:463 — current (dead/overridden duplicate of the :170 rule, different duration) */
.par .p{transition:all .35s}
```

```css
/* assets/book-reader.css:55-59 — current */
  .nav{
    flex:0 0 auto; width:46px; height:46px; border-radius:50%;
    border:1.5px solid var(--light); background:#fff; color:var(--navy);
    font-size:20px; line-height:1; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    transition:all .18s ease;
  }
```

For each, the properties that actually change on state transitions are:

- `.fnode .dot` — only `.fnode.on .dot` changes `border-color` and
  `background` (see `assets/site.css:78`: `.fnode.on .dot{border-color:var(--brand);background:var(--brand)}`). No layout-affecting property changes.
- `.par .p` — needs checking against what `.par.on .p` (or similar) actually
  changes; search the stylesheet for the state selector before writing the
  fix (see Steps).
- `.steps>li::before` — search for the active/current-step selector that
  modifies this pseudo-element before writing the fix (see Steps).
- `.nav` (book-reader) — `.nav:hover:not(:disabled)` changes `background`,
  `color`, `border-color` (`assets/book-reader.css:60`).

## Target

```css
/* target — assets/site.css:73 */
.fnode .dot{width:14px;height:14px;border-radius:50%;border:2px solid var(--line);background:var(--bg);position:absolute;top:-6px;left:0;transition:border-color .5s,background .5s}
```

```css
/* target — assets/site.css:170 */
.par .p{font-size:14px;padding:10px;border:1px solid var(--line);background:var(--bg);text-align:center;transition:<properties found in step 1>}
```

```css
/* target — assets/site.css:284 */
.steps>li::before{content:"";position:absolute;left:-30px;top:22px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--line);transition:<properties found in step 1>}
```

```css
/* target — assets/site.css:463 */
/* deleted entirely — the :170 rule above already covers this element; this
   was a dead/overridden duplicate */
```

```css
/* target — assets/book-reader.css:55-59 */
  .nav{
    flex:0 0 auto; width:46px; height:46px; border-radius:50%;
    border:1.5px solid var(--light); background:#fff; color:var(--navy);
    font-size:20px; line-height:1; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    transition:background .18s ease,color .18s ease,border-color .18s ease;
  }
```

## Repo conventions to follow

- Exemplars already using explicit properties correctly, right next to the
  offenders, in the same file:
  - `assets/site.css:470`: `.vcard{transition:background .3s,transform .3s}`
  - `assets/site.css:474`: `.ctrl{transition:background .25s,transform .25s}`
  - `assets/site.css:482`: `.pillar{transition:transform .3s,border-color .3s}`
  - `assets/site.css:799`: `.ft2-row{padding:18px 0;border-bottom:1px solid var(--line);transition:background .25s,transform .9s cubic-bezier(.2,.7,.2,1)}`
- Match that comma-separated `property duration[, property duration...]`
  style — do not introduce a shorthand `all` anywhere, and do not reorder or
  rename unrelated declarations on the same line.

## Steps

1. Before editing `assets/site.css:170` and `:284`, grep the file for the
   selectors that mutate `.par .p` and `.steps>li::before` under a state
   class (e.g. `.par.on .p`, `.steps li.on::before`, or similar — follow the
   `.fnode.on .dot` pattern already confirmed above) and read exactly which
   properties they set. List only those properties in the `transition:`
   value, each with the original duration (`.4s` for `:170`, `.3s` for
   `:284`).
2. Edit `assets/site.css:73` to the target shown above.
3. Edit `assets/site.css:170` to the target shown above, filling in the
   properties found in step 1.
4. Delete the `assets/site.css:463` rule entirely (the dead duplicate).
5. Edit `assets/site.css:284` to the target shown above, filling in the
   properties found in step 1.
6. Edit `assets/book-reader.css:55-59` to the target shown above.

## Boundaries

- Do NOT change any duration, delay, or easing value — only the
  `all` → explicit-properties swap (and the one deletion in step 4).
- Do NOT touch `.vcard`, `.ctrl`, `.pillar`, `.ft2-row`, or any other
  already-explicit `transition` declaration.
- Do NOT change markup or add new classes — CSS-only change.
- If step 1's grep turns up no state selector for `.par .p` or
  `.steps>li::before` (i.e. nothing currently changes on them besides what's
  in the base rule), STOP and report — that would mean the element doesn't
  need a transition at all, which is a different, larger decision than this
  plan covers.

## Verification

- **Mechanical**: `npm run build` completes with no errors; `npm test`
  passes.
- **Feel check**: with DevTools open on a page containing each element:
  - `.fnode .dot`: scroll the hero flow so a node toggles to `.on` — confirm
    the dot's border/background still transition smoothly over 0.5s, with no
    visual change versus before the fix.
  - `.par .p` / `.steps>li::before`: trigger whatever state change drives
    these (found in step 1) and confirm the same visual transition occurs,
    with no property now "jumping" instantly that previously animated.
  - `.nav` (book reader): hover and un-hover a nav arrow — confirm
    background/color/border-color still fade over 180ms, matching the
    pre-fix feel.
  - In the Animations/Elements panel, confirm none of the five elements show
    `all` as the transitioned property anymore.
- **Done when**: all five declarations list explicit properties, the dead
  `:463` duplicate is gone, and every visual transition still looks identical
  to before the change.
