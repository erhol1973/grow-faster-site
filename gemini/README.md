# Grow Faster — Strategy Execution Intelligence Website

Volledige productie-ready React + TypeScript + Vite + Tailwind CSS website voor **Grow Faster** (`grow-faster.be`), geoptimaliseerd voor directieteams en senior management.

## Inbegrepen pagina's & routes

Alle pagina's zijn gekoppeld via client-side routering in `src/App.tsx`:

1. **Home** (`/`) — `ExecutiveHero`, `BottleneckDiagnosis`, `DecisionModelSection`, `EditorialCasesAndAbout`, `TechniquesBand`, `ContactSection`
2. **Uitdagingen** (`/uitdagingen/`) — `ChallengesHero`, `StressTestSection`, `SilentKillersSection`, `DynamicCapabilitiesSection`, `PortfolioBottlenecksSection`, `DiagnosisFooterSection`
3. **Diensten** (`/diensten/`) — `ServicesHero`, `DiagnosisStartSection`, `DecisionNoteSection`, `ErpCaseSection`, `FitAndContactSection`
4. **Werkwijze** (`/framework/`) — `FrameworkHero`, `DecisionPipelineSection`, `ContextAndEvidenceSection`, `DigitalizationDataBand`, `FrameworkContactFooter`
5. **Resultaten** (`/uitvoering-resultaat/`) — `ResultatenHero`, `ErpCaseAndMandateSection`, `TrialBenchmarkAndDecisionSection`, `ProductivityDataAndSimulationBand`, `ResultatenContactFooter`
6. **Inzichten** (`/inzichten/`) — `InzichtenHero`, `BlogDossiersSection`, `ExecutiveJournalSection`, `VisionAndNbbDataSection`, `InzichtenContactFooter`
7. **Executive Journal** (`/executive-journal/`) — Volledige uitgave *Editie 2026-11: Veertien dagen gevraagd. Tien beschikbaar.* inclusief interactieve lezer voor alle 33 pagina's (`p. 01` t/m `p. 33`)
8. **Tools & Prioriteitenkompas** (`/tools/` en `/tools/prioriteitenkompas/`) — `ToolsHero`, `PriorityCompassWorkspace` (3×3 matrix, impact×achterstand scoring, proefplan van twee weken, PDF-print & conceptmail), `CompassGuidanceAndFooter`

## Typografie & Design System

- **Lettertypes** (geconfigureerd in `index.html` & `src/index.css`):
  - Display & Body: `Hanken Grotesk` (400, 500, 600, 700, 800)
  - Cijfers & tabellen (`tabular-nums`): `JetBrains Mono` (400, 500, 600)
- **Kleurenpalet**:
  - Diep marineblauw: `#0a1e34` / `#0b2545`
  - Kobalt accent: `#174b90`
  - Licht accent op donkere achtergrond: `#dcefff` / `#8bc5ff`
  - Structurele lichte oppervlakken: `#edf4fc` / `#f8fafc`

## Afbeeldingen (`src/assets/images/`)

Elke afbeelding wordt exact **één keer** gebruikt over de volledige website (geen dubbele foto's). Alle paden onder `/src/assets/images/...` worden bij `vite build` automatisch meegekopieerd naar `dist/src/assets/images/` via de `copy-unbundled-src-assets` plugin in `vite.config.ts`.

## Lokaal starten & Deployen naar GitHub / Productie

```bash
npm install
npm run dev      # lokaal op poort 3000
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # productiebuild naar ./dist
```

> **Let op bij static hosting (Vercel / Netlify / GitHub Pages):** voeg indien nodig een SPA-fallback (`/* -> /index.html`) toe zodat directe routes zoals `/uitdagingen/` of `/tools/prioriteitenkompas/` rechtstreeks laden.
