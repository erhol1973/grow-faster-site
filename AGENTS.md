# Projectinstructies grow-faster.be

## Wat hier staat (sinds 23 december 2026, besluit GF-012)

Deze repository bevat de marketingwebsite van **WerQ** op werq.be (tot 26 december 2026 op grow-faster.be, besluit GF-014). De vroegere Grow Faster-site is vervangen en staat volledig bewaard op de branch `archief/grow-faster-2026-12-23`.

- Inhoud: `site/paginas.cjs` en `site/vakken.cjs`. Stijl en script: `site/assets/`. Beelden en lettertypes: `site/img/`, `site/fonts/`.
- `npm run build` schrijft gewone HTML naar `dist/`. Er is geen framework en er komt niets van een andere server.
- De site is alleen Nederlands (nl-BE). Eisen hieronder of in `premiumdesign` over Frans, Engels, het CMS of Orion gelden niet meer voor deze site.
- Teksten: geen prijs, geen garantie, geen klantcijfers of getuigenissen die niet bestaan. Zeg eerlijk wat nog niet werkt. De veiligheidszinnen komen letterlijk uit het beslissingslog van WerQ; `tests/site.test.cjs` bewaakt dat.
- De app zelf staat in de repository `erhol1973/VakBij`.

## Premium Design voor websitewijzigingen

Gebruik bij iedere wijziging die de website-UI, visuele identiteit, inhoudshiërarchie, navigatie, zichtbare copy of interactie raakt [`$premiumdesign`](.agents/skills/premiumdesign/SKILL.md). Lees het bestand rechtstreeks als de skill niet in de selector verschijnt. Leg vóór de wijziging de relevante baseline vast en lever bij de overdracht revisiegebonden bewijs en de onafhankelijke reviewstatus. Schaal de toets naar de geraakte routes en gebruikerspaden. De bestaande governance-, schrijf-, test- en sponsorpoorten gelden integraal.

## Productgovernance en productiepoort (verplicht)

Lees vóór nieuwe productfuncties, architectuurinvesteringen, automatiseringen of releasebeslissingen de canonieke instructies in [docs/governance/CONTROL-TOWER.md](docs/governance/CONTROL-TOWER.md), [docs/governance/OPERATING-MODEL.md](docs/governance/OPERATING-MODEL.md), [docs/governance/DECISION-REGISTER.md](docs/governance/DECISION-REGISTER.md) en [docs/governance/CPO-PRODUCT-INVESTMENT-CRITERIA.md](docs/governance/CPO-PRODUCT-INVESTMENT-CRITERIA.md). Controleer bestaande GitHub-werkitems vóór nieuw werk, en respecteer de onafhankelijke review en de twee actieve hoofdwerkstromen.

**## Release-wachtrij: één merge-poort naar main (verplicht, besluit GF-010)

**Alleen de release-agent van de CPO merget naar `main`.** Elke andere sessie of agent, ook in andere projecten (Orion, Magazine, kleur, …), doet dit en niets meer: PR openen, CI groen maken, label `release-queue` zetten en de wachtrij in [issue #122](https://github.com/erhol1973/grow-faster-site/issues/122) laten beslissen.
- Niet zelf mergen, geen `update-branch` en geen handmatige `workflow_dispatch` van de release op `main`.
- Een PR komt in de wachtrij met drie groene verplichte checks, een GO-opmerking van de Executive Sponsor op de PR en label `sponsor-go`. Zonder label geen merge.
- Draagt issue #122 het label `release-lock`, dan merget of werkt niemand anders main bij.
- De release-agent merget één PR tegelijk en wacht tot de main-release volledig klaar is (inclusief *Verify public release*) voor de volgende.
- Een test die twee keer onstabiel blijkt, stopt de wachtrij tot de oorzaak hersteld is; nooit overslaan of versoepelen.

Een productierelease vereist altijd voorafgaande expliciete GO van de Executive Sponsor.** Als mergen naar `main` automatisch productiedeployment veroorzaakt, vereist ook die merge vooraf dezelfde GO, ongeacht of het om code of documentatie gaat. Toestemming om PR's te mergen is geen algemene productieautorisatie. Alle bestaande CI-, security- en acceptatiegates hieronder blijven ongewijzigd van kracht. Orion heeft eigen bindende Poort 0 en bouwstop; wijzig die niet via deze repository.


Read `docs/TESTPLAN.md` and `docs/RELEASE.md` before changing release or test behaviour. Record the test-plan item for a change as a new file `docs/testplan/YYYY-MM-DD-<slug>.md` (one `## ` heading, then cause, tests and evidence); never add sections to `docs/TESTPLAN.md`, which holds only the standing policy. `tests/testplan.test.cjs` enforces this.

Keep tests in version control. Every bug fix and new user flow must include appropriate lasting regression coverage. Extend the relevant unit, HTTP integration, browser/end-to-end, load or performance layer; do not duplicate a scenario in every layer merely to increase counts. Preserve useful positive and negative cases. Remove obsolete or redundant tests only with an explanation.

The main menu is defined once in `site/paginas.cjs` (`menu`). Pages, sitemap, load routes, browser routes and the production check all read the same list, so add a page there. Retired addresses are listed in `tests/adressen.json`.

Before release, run the built-artifact checks: `npm run build`, `npm test`, `npm run security`, `npm run test:e2e`, and `npm run test:load`. The GitHub workflow also audits dependencies, scans history for secrets and runs CodeQL. All required gates must pass. Do not disable a check, delete a failing case or weaken a threshold merely to publish. Investigate failures and retain the reports.

Also run `npm run test:performance` before release. Flaky retries and undocumented skips block CI. Keep actual model logic shared with production and independent hand-calculated fixtures. Cache tests use real HTTP caching without routing mocks. Run Lighthouse samples sequentially, retain individual samples and medians, and keep physical-device/screen-reader limitations explicit.

Publish through the protected-main pull-request workflow using the tested artifact. Load and intrusive security tests target the local preview only. Transfer budgets and local-response latency are not Core Web Vitals or proof of production capacity. For navigation changes, perform a limited live smoke check and account for older cached HTML in existing browser tabs.

## Permanent public-content boundary

Internal Executive Radar About/sprint-roadmap information must never be published: this includes the old About view/navigation, four-sprint product-owner roadmap and obsolete runtime translations, on canonical, legacy and copied pages. Keep the shared non-public policy in scripts/baies-dev-public-policy.cjs wired into build, artifact security and post-release checks. Do not remove or weaken these guards or their negative fixtures to make a build pass. Ordinary company About pages and legitimate public discussion of sprints remain allowed.

Removing content from current source does not remove immutable historical previews. When withdrawing internal content, inventory previously shared deployment URLs and branch aliases, retire confirmed unsafe preview deployments, and verify fresh canonical/legacy NL/FR responses. Do not claim withdrawal complete while a known old preview still serves the content. Do not resurrect a retired preview or redeploy its unsafe historical source. Preserve the separate sponsor acceptance/production gate for unreleased product editions.
