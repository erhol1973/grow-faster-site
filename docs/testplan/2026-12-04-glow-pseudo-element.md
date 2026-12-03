## glow-puls via pseudo-element opacity/transform in plaats van box-shadow, 4 december 2026

Aanleiding: `improve-animations`-audit (plan 003, `plans/003-glow-box-shadow-to-pseudo-element-opacity.md`, PR #202) markeerde dat de `glow`-animatie op de twee AI-gemarkeerde vakken in het `.lvl.l3`-niveauvergelijkingsdiagram rechtstreeks `box-shadow` animeert — een verf-eigenschap die bij elke frame een volledige herverf van het element afdwingt, `infinite` en gestaffeld over twee elementen. De gloed is verplaatst naar een `::after`-pseudo-element: de `box-shadow` staat nu vast (niet geanimeerd), en alleen `opacity` en een lichte `transform:scale()` worden geanimeerd — beide composite-eigenschappen. Kleur, straal en timing (2.4s, ease-in-out, de vertragingen van .4s en -.8s) zijn ongewijzigd.

Controle: `npm run build`, `npm test` (281/284, identiek aan de ongewijzigde hoofdbranch) en `npm run security` slagen. De visuele puls (DevTools-animatiepaneel op 10%, paint-flashing, prefers-reduced-motion-toggle) kon in deze sandbox niet worden geverifieerd wegens de ontbrekende Chromium-binary — blijft open voor menselijke of CI-controle vóór merge.

Bewijs: diff in deze pull request (`assets/site.css`); plan en audit in PR #202.
