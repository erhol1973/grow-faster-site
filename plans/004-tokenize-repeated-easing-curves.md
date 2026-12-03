# 004 — Tokenize the repeated `cubic-bezier` easing curves

- **Status**: TODO
- **Commit**: e2e3f6d
- **Severity**: LOW
- **Category**: Cohesion & tokens
- **Estimated scope**: 2 files (`assets/site.css`, `assets/magazine.css`), 1 token block added, 13 call sites repointed, zero visual change

## Problem

There is no `--ease-*` custom property anywhere in the codebase (confirmed:
zero matches for `--ease`/`--duration` in `assets/*.css`), yet the same
hand-typed curve is repeated throughout `assets/site.css`, and a second curve
is repeated in `assets/magazine.css`. This is exactly the "five hand-typed
cubic-beziers that almost match" consolidation finding — except here most of
them are an *exact* match, which makes the case for a token even stronger.

`cubic-bezier(.2,.7,.2,1)` appears 9 times in `assets/site.css`:

```css
/* assets/site.css:189 — current */
.vcard::after{content:"";position:absolute;left:0;top:0;height:3px;width:0;background:var(--ai);transition:width .9s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:414 — current */
  .hero-top h1,.hero-top .sub,.hero-top .support,.hero-top .ctas{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
/* assets/site.css:432 — current (two occurrences on one line) */
  .band p,.band .eyebrow{transition:transform 1s cubic-bezier(.2,.7,.2,1),clip-path 1.1s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:438 — current */
.rv{transition:transform .9s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:444 — current */
.track i{transform-origin:left;transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:523 — current */
.c-bar{position:absolute;left:0;top:4px;bottom:4px;width:var(--w);min-width:3px;transform-origin:left;transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:615 — current */
@media(prefers-reduced-motion:no-preference){.cmodal:not([hidden]) .cbox{animation:pop .35s cubic-bezier(.2,.7,.2,1)}}
/* assets/site.css:778 — current */
.c2-bar{position:absolute;left:0;top:0;bottom:0;width:var(--w);min-width:2px;background:var(--brand);transform-origin:left;transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}
/* assets/site.css:799 — current */
.ft2-row{padding:18px 0;border-bottom:1px solid var(--line);transition:background .25s,transform .9s cubic-bezier(.2,.7,.2,1)}
```

A different curve appears once in `assets/site.css`:

```css
/* assets/site.css:871 — current */
.bp-token{fill:var(--ai);stroke:#FFFFFF;stroke-width:2;filter:drop-shadow(0 0 5px rgba(56,189,242,.85));transition:transform .75s cubic-bezier(.4,0,.2,1);pointer-events:none}
```

And a third curve appears twice in `assets/magazine.css`:

```css
/* assets/magazine.css:4 — current */
.fb-blad{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform .95s cubic-bezier(.45,.05,.2,1);container-type:inline-size}
/* assets/magazine.css:171 — current */
.fb-boek:not(.enkel){transition:transform .95s cubic-bezier(.45,.05,.2,1)}
```

## Target

Add three tokens to the existing `:root` token block in `assets/site.css`
(the file both stylesheets already load alongside), then repoint every call
site at its matching token — a pure substring replacement, no other change:

```css
/* target — assets/site.css:3-11, add one line inside the existing :root block */
:root{
  --bg:#FFFFFF; --bg2:#F5F6F8; --tint:#EDF4FA; --ink:#14181F; --muted:#586172; --line:#DCE1E8;
  --brand:#0B2545; --brand-fill:#0B2545; --on-brand:#FFFFFF; --ai:#0A8FD0; --ai-ink:#006A9C; --ai-soft:#D9EEF9; --warn:#006A9C;
  --final:#07101E; --final-ink:#F2F5FA; --final-muted:#8E9AAF;
  --f-display:"Aptos Display","Aptos","Hanken Grotesk","Segoe UI",Helvetica,Arial,sans-serif;
  --f-sans:"Aptos","Hanken Grotesk","Segoe UI",Helvetica,Arial,sans-serif;
  --f-mono:"Aptos","Hanken Grotesk","Segoe UI",Helvetica,Arial,sans-serif;
  --gl:max(16px,env(safe-area-inset-left,0px)); --gr:max(16px,env(safe-area-inset-right,0px));
  --ease-brand:cubic-bezier(.2,.7,.2,1); --ease-token-pop:cubic-bezier(.4,0,.2,1); --ease-flip:cubic-bezier(.45,.05,.2,1);
}
```

Then, at every location listed in Problem, replace the literal substring
`cubic-bezier(.2,.7,.2,1)` with `var(--ease-brand)` (9 occurrences across
`assets/site.css:189,414,432(×2),438,444,523,615,778,799`), replace
`cubic-bezier(.4,0,.2,1)` with `var(--ease-token-pop)` at
`assets/site.css:871`, and replace `cubic-bezier(.45,.05,.2,1)` with
`var(--ease-flip)` at `assets/magazine.css:4,171`. Nothing else on any of
these lines changes — not the property, not the duration, not surrounding
declarations.

## Repo conventions to follow

- This codebase already centralizes repeated values as `:root` custom
  properties — colors (`--brand`, `--ai`, …), fonts (`--f-display`, …), and
  safe-area insets (`--gl`, `--gr`) all live in the single block at
  `assets/site.css:3-11`. Add the new easing tokens to that same block,
  following its existing style: grouped on one line per category, separated
  by `; `, no blank lines between groups.
- `assets/magazine.css` does not define its own `:root` block and is always
  loaded on pages that also load `assets/site.css` (confirm this before
  editing — see Boundaries) — so it can reference `--ease-flip` from
  `site.css`'s `:root` without redefining it, the same way it already
  implicitly relies on global page styles.

## Steps

1. Add the `--ease-brand`, `--ease-token-pop`, `--ease-flip` line to the
   `:root` block in `assets/site.css` as shown in Target.
2. In `assets/site.css`, replace the `cubic-bezier(.2,.7,.2,1)` substring
   with `var(--ease-brand)` at lines 189, 414, 432 (both occurrences), 438,
   444, 523, 615, 778, 799 — nine replacements total, line content otherwise
   unchanged.
3. In `assets/site.css`, replace the `cubic-bezier(.4,0,.2,1)` substring
   with `var(--ease-token-pop)` at line 871.
4. In `assets/magazine.css`, replace the `cubic-bezier(.45,.05,.2,1)`
   substring with `var(--ease-flip)` at lines 4 and 171.

## Boundaries

- Do NOT change any duration, delay, or non-easing value on any touched line.
- Do NOT touch the raw `ease`/`linear`/named easings used elsewhere in the
  file (e.g. `linear` on `travel`/`scan`, `ease-out` on `kb2`) — this plan
  covers only the three `cubic-bezier(...)` values listed above.
- Do NOT create a separate `:root` block in `assets/magazine.css` — confirm
  first that every HTML page loading `magazine.css` also loads `site.css`
  (e.g. `grep -l 'magazine.css' *.html` and check each for a matching
  `site.css` link); if any page loads `magazine.css` without `site.css`,
  STOP and report instead of adding a duplicate token definition.
- Do NOT rename or remove any existing `:root` token.
- If any of the 13 cited line numbers no longer contains the expected
  `cubic-bezier(...)` substring (drift since commit `e2e3f6d`), STOP and
  report rather than guessing which line it moved to.

## Verification

- **Mechanical**: `npm run build` completes with no errors; `npm test`
  passes. Run `grep -c "cubic-bezier(.2,.7,.2,1)" assets/site.css` and
  confirm it now returns `0`; same for the other two curves in their
  respective files.
- **Feel check**: this is a value-for-value substitution with no computed
  change — `var(--ease-brand)` resolves to the exact same curve the literal
  value did. Spot-check one animation from each curve group in DevTools
  (e.g. the `.vcard::after` underline sweep, the `.bp-token` transform, and
  the `.fb-blad` page flip) and confirm each still renders identically,
  frame-for-frame, to before the change.
- **Done when**: zero literal `cubic-bezier(...)` values remain at the 13
  cited call sites (all now reference the three new tokens), the `:root`
  block contains the three new tokens, and every spot-checked animation
  looks pixel-identical to its pre-change recording.
