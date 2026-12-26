## Website verhuist naar werq.be, 26 december 2026

Aanleiding: de sponsor wil werq.be in de adresbalk zien (GF-014). Alle vaste adressen in de site, de sitemap, robots.txt en de nacontrole wijzen nu naar werq.be. De mailadressen blijven op grow-faster.be.

Deze wijziging mag pas naar `main` als https://werq.be de site toont; zie de volgorde in `docs/RELEASE.md`.

**Dekking.** De test op het pakket verwacht werq.be in `CNAME`, en vergelijkt canonieke adressen en sitemap met `HOST`. Een nieuwe test weigert grow-faster.be overal in de pagina's, behalve in een mailadres.
