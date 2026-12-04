## Premium beslismodel: ontbrekende publieke SVG, 4 december 2026

**Aanleiding.** PR #201, run 47213331587: alle vijf browserprofielen faalden bij de bestaande laad- en intrinsieke-breedtecontrole. De bron-SVG stond in de kandidaatbranch, maar niet in `publicFiles` van `scripts/sei-public-surface.cjs`. De browsertest gebruikt `createServer()` op het echte productie-artifact `dist/`, niet `dist-reference/`. De build kopieert uitsluitend de expliciet toegestane bestanden. Het ontbrekende beeld kon daardoor niet publiek worden geladen.

**Herstel.** Voeg alleen de goedgekeurde publieke SVG aan de allowlist toe. Geen wijzigingen aan de veiligheidsgrens, testtimeout, 4K-afmetingen of performancebudgetten.

**Regressie.** De bestaande browsertest controleert expliciet allowlist, HTTP 200, image/svg+xml, intrinsieke SVG-afmetingen 3840 × 2247, vervolgens daadwerkelijk geladen beeld en natuurlijke breedte 3840. Behoud mobiele layout, vier stappen, drie beslissingen en toetsenbordterugkeer. Voer de volledige release-gates op de nieuwe revisie uit; onafhankelijke visuele review en na publicatie controle van het beeld en de pagina op de publieke URL.

**Bewijs.** De eerdere CI-run [47213331587](https://github.com/erhol1973/grow-faster-site/actions/runs/47213331587) toont geslaagde build, unit-, security- en performancejobs en de falende browserassertie. Nieuwe CI en fysieke/screenreader-controles zijn op dit moment niet bewezen. Productie uitsluitend via de release-agent en bestaande sponsorpoort.
