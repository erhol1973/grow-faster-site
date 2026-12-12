## Homepage: tekst "De verborgen frictie" op directieniveau (NL, FR, EN)

Oorzaak: sponsorvraag 12-12-2026, de tekst moet over executive management gaan in plaats van over één offerte. Alleen `questions.text` in `content/home/{nl,fr,en}.json` is gewijzigd, op de werkbranch `inhoud` van de content-editor.

Testen: geen nieuwe test nodig; `tests/content-editor.test.cjs` controleert de velden in de drie talen en de homepagetests lezen de tekst uit de inhoudsbestanden. Lokaal: build OK, npm test 288 pass (3 sandbox-only Chromium-tests).
