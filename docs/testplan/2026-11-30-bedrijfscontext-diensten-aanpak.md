## Bedrijfscontext op Onze Diensten en Aanpak, 30 november 2026

Basisrevisie `8f9981874ccde280105281388bf480e19659efa3`. De onder de intro geplaatste tekst beschrijft de bedrijfsspecifieke aanpak en drie vaste principes. De Nederlandse tekst volgt de goedgekeurde versie. De Franse en Engelse versies brengen dezelfde boodschap op beide routes.

- Controleer op desktop en mobiel in NL, FR en EN dat het nieuwe onderdeel direct op de introductie volgt en de drie principes leesbaar zijn.
- Volg vanuit het hoofdmenu de routes naar Onze Diensten en Aanpak. Controleer de taalwissel, de contactactie en het operating model.
- De homepage-audit begint na de toetsenbordinteractie op scrollpositie nul. Dit voorkomt dat WebKit de sticky header en een half bedekte link uit een wisselende scrollpositie toetst. De toetsenbordtest, de volledige axe-scan en de bestaande WCAG-regels behouden hun dekking.
- Draai de volledige CI voor deze revisie. WebKit-fout in de basis: run 46425509328, Browser regressions 3/8.
- De browser- en productiecontroles onderscheiden de drie principes van de drie werkstappen in Onze werkwijze. Fout op de tussenrevisie: run 46428911386, Browser regressions 8/8.
