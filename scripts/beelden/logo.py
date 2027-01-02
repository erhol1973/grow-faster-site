# Logo's voor werq.be uit de bronbestanden van de app (docs/merk in erhol1973/VakBij).
# Licht: woord en cirkel inktblauw #1b3540 (het logo van de app sinds 29/12/2026, woord op 65%).
# Wit (op donker): dezelfde vorm, het woord wit, de cirkel blijft merkblauw #3598bc.
# Gebruik: python3 -I logo.py <map docs/merk van erhol1973/VakBij> <site/img>
import sys
import numpy as np
from PIL import Image

merk, uit = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
RIJ0, RIJEN, KOL0, KOL1 = 62, 640, 62, 1753     # uitsnede in het bronbestand (740 hoog): de vakman even groot als in het oude site-logo
GROOT, KLEIN = (460, 174), (230, 87)

def einde_beeldmerk(alfa):
    bezet = (alfa > 0).any(axis=0); leeg = 0
    for x in range(int(np.argmax(bezet)), alfa.shape[1]):
        leeg = 0 if bezet[x] else leeg + 1
        if leeg == 30: return x - 29
    return alfa.shape[1]

def schaal(a, maat):
    # Verkleinen met voorvermenigvuldigde alfa, zodat er geen donkere of lichte rand rond de vormen komt.
    p = a.copy(); p[..., :3] *= p[..., 3:4] / 255.0
    kan = [np.asarray(Image.fromarray(p[..., i].astype('float32'), 'F').resize(maat, Image.LANCZOS)) for i in range(4)]
    r = np.stack(kan, -1).astype(float); alfa = np.clip(r[..., 3], 0, 255)
    r[..., :3] = np.where(alfa[..., None] > 0.5, r[..., :3] * 255.0 / np.maximum(alfa[..., None], 0.5), 0)
    r[..., 3] = alfa
    return Image.fromarray(np.clip(np.rint(r), 0, 255).astype('uint8'), 'RGBA')

inkt = np.asarray(Image.open(merk + 'werq-logo-1b3540-bron.png').convert('RGBA')).astype(float)
blauw = np.asarray(Image.open(merk + 'werq-logo-3598bc-bron.png').convert('RGBA')).astype(float)
einde = einde_beeldmerk(inkt[..., 3])
assert einde == einde_beeldmerk(blauw[..., 3]), 'het beeldmerk staat niet op dezelfde plaats in beide bronnen'
assert np.array_equal(inkt[:, :einde, 3], blauw[:, :einde, 3]), 'het beeldmerk verschilt tussen de bronnen'
wit = inkt.copy(); wit[:, :einde] = blauw[:, :einde]; wit[:, einde:, :3] = 255
for naam, bron in (('logo', inkt), ('logo-wit', wit)):
    vlak = np.zeros((RIJEN, KOL1 - KOL0, 4)); deel = bron[RIJ0:RIJ0 + RIJEN, KOL0:KOL1]
    vlak[:deel.shape[0], :deel.shape[1]] = deel
    for maat in (GROOT, KLEIN):
        schaal(vlak, maat).save(f'{uit}{naam}-{maat[0]}.webp', 'WEBP', quality=92, alpha_quality=100, method=6)
print('einde beeldmerk', einde, 'woord tot kolom', int(np.nonzero((inkt[..., 3] > 0).any(axis=0))[0][-1]))
