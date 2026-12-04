## Terugkeeractie bij het homepagebeslismodel op desktop, 4 december 2026

Op site-PR #201, revisie 64db644, was de terugkeeractie op NL desktop visueel weggeknipt. De afbeelding blijft zichtbaar bij focus op de terugkeerlink. De bestaande, nu gelabelde link staat buiten het weggeknipte gedeelte. Focus op de doelkop maakt de semantische stappen zichtbaar.

De browserregressie controleert op 1440 px dat de SVG laadt, de terugkeerlink zichtbaar blijft bij focus, en zowel Enter als een echte muisklik de focus op stap 2 zet. De bestaande mobiele controle en de controles op FR en EN blijven gelden. Verplichte CI en onafhankelijke QA worden op de kandidaat vastgelegd.
