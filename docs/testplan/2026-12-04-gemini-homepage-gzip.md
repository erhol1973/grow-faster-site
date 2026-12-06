## Gemini-homepage binnen het overdrachtsbudget, 4 december 2026

De eerste geïntegreerde Nederlandse homepage vroeg 133.035 gecomprimeerde bytes voor CSS en JavaScript. Alleen de homepage krijgt nu eigen CSS en een klein script. De overige pagina’s behouden hun bestaande bundel. De homepage wordt tijdens de build volledig als HTML gerenderd. Het instrumentarium, de afdelingslens, het diagnosekader en de stapkeuze gebruiken dezelfde inhoud als de vorige kandidaat.

De build controleert het budget van 4.400 gzip-bytes vóór het artefact de lokale preview vervangt. De bestaande performancecheck leest de werkelijk gepubliceerde HTML. De browserproef controleert welke scripts en stylesheets op de homepage worden aangevraagd, dat er geen gedeelde React-bundel meekomen, en dat de vier interactieve groepen, de terugkeeractie, het mobiele menu, de taalroutes en de bestaande intake blijven werken. De intakeproef simuleert een fout en ontvangstbevestiging zonder een aanvraag te versturen.

Voer de reguliere artefactcontrole, unit- en browsertests, afhankelijkhedenscan, loadtest en Lighthouse uit. De lokale preview is onafhankelijk van de bestaande GitHub-releaseworkflow. Actuele bewijzen staan in de projectrapporten.
