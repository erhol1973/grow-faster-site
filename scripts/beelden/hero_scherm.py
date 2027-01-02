# Legt een nieuwe schermfoto van de app op het scherm van de gsm in de hero-foto van werq.be.
# Gebruik: python3 -I hero_scherm.py <hero in> <breed|gsm> <schaal> <schermfoto 1170 bij 2535> <uit.png> [voorvoegsel voor controlebeelden]
#   breed + schaal 1.5 voor hero-3840.webp, gsm + schaal 1 voor hero-gsm-1200.webp. De ligging van het scherm staat in hero-vlakken.json.
# De omtrek van het scherm komt uit de foto zelf (het lichte vlak rond het midden van het scherm), zodat de zwarte rand blijft.
import json, os, sys
import numpy as np, cv2
from PIL import Image

hero_pad, welk, schaal, vlak_pad, uit = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
dbg = sys.argv[6] if len(sys.argv) > 6 else None
hero = np.asarray(Image.open(hero_pad).convert('RGB')).astype(np.float32); PH, PW = hero.shape[:2]
H = np.diag([schaal, schaal, 1.0]) @ np.array(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hero-vlakken.json')))[welk])
vlak = np.asarray(Image.open(vlak_pad).convert('RGB')).astype(np.float32); FH, FW = vlak.shape[:2]
assert (FW, FH) == (1170, 2535), 'de schermfoto moet 1170 bij 2535 px zijn'

# 1. Toon: een foto van een scherm. Donker en kleur blijven, het wit van de pagina zakt naar het wit van het scherm op de foto (216).
K, M = 150.0, 254.0
toon = lambda c: np.where(c <= K, c, K + (M - K) * (1 - np.exp(-(c - K) / (M - K))))
top = np.maximum(vlak.max(2, keepdims=True), 1.0)
vlak = vlak * (toon(top) / top)          # per pixel één factor: de kleurtoon blijft, alleen de helderheid zakt

# 2. Omtrek van het scherm in de foto.
licht = (hero.max(2) > 107).astype(np.uint8)
midden = (H @ np.array([585.0, 1267.0, 1.0])); midden = (midden[:2] / midden[2]).round().astype(int)
n, labels = cv2.connectedComponents(licht, connectivity=4)
lab = labels[midden[1], midden[0]]
if lab == 0:  # het midden valt op donkere tekst: neem het grootste lichte vlak in de buurt
    stuk = labels[midden[1]-40:midden[1]+40, midden[0]-40:midden[0]+40]; lab = np.bincount(stuk[stuk > 0]).argmax()
scherm = (labels == lab).astype(np.uint8)
vol = scherm.copy(); ff = np.zeros((PH + 2, PW + 2), np.uint8); cv2.floodFill(vol, ff, (0, 0), 2)
scherm = (vol != 2).astype(np.uint8)                       # gaten (donkere tekst) dicht
scherm = cv2.morphologyEx(scherm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
ys, xs = np.nonzero(scherm); x0, x1, y0, y1 = xs.min() - 8, xs.max() + 9, ys.min() - 8, ys.max() + 9
assert x0 >= 0 and y0 >= 0 and x1 <= PW and y1 <= PH, 'het scherm raakt de rand van de foto'

# 3. De schermfoto naar de foto, twee keer zo fijn en dan verkleind (geen kartelranden).
Z = 2
T = np.array([[Z, 0, -x0 * Z], [0, Z, -y0 * Z], [0, 0, 1.0]]) @ H
groot = cv2.warpPerspective(vlak, T, ((x1 - x0) * Z, (y1 - y0) * Z), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
nieuw = cv2.resize(groot, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
nieuw = cv2.GaussianBlur(nieuw, (0, 0), 0.45 * PW / 2560 if PW >= 1600 else 0.35)   # even zacht als de rest van de foto

# 4. Samenvoegen: binnen het scherm de nieuwe inhoud; op de rand mengt ze met het zwart van de behuizing.
m = scherm[y0:y1, x0:x1]
alfa = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(0.7, 0.42 * PW / 1600 if PW >= 1600 else 0.7))[..., None]
stuk = hero[y0:y1, x0:x1]
rand = cv2.erode(stuk, np.ones((9, 9), np.uint8))          # naast de rand: de kleur van de behuizing
band = cv2.dilate(m, np.ones((7, 7), np.uint8))[..., None].astype(np.float32)
basis = stuk * (1 - band) + rand * band
res = hero.copy(); res[y0:y1, x0:x1] = basis * (1 - alfa) + nieuw * alfa
Image.fromarray(np.clip(np.rint(res), 0, 255).astype(np.uint8)).save(uit)

hoek = lambda x, y: (lambda p: (p[:2] / p[2]).round(1).tolist())(np.linalg.inv(H) @ np.array([x, y, 1.0]))
ys, xs = np.nonzero(scherm)
print('foto', (PW, PH), 'scherm in foto', (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())), 'oppervlak', int(scherm.sum()))
# Waar ligt de omtrek in vlakke schermcoordinaten? (verwacht: 0..1170 bij 0..2535)
c, _ = cv2.findContours(scherm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
p = cv2.perspectiveTransform(max(c, key=len).astype(np.float32), np.linalg.inv(H)).reshape(-1, 2)
print('omtrek in schermcoordinaten: x', p[:, 0].min().round(1), p[:, 0].max().round(1), 'y', p[:, 1].min().round(1), p[:, 1].max().round(1), 'schermfoto', (FW, FH))
buiten = np.abs(res - hero).max(2); buiten[y0:y1, x0:x1][cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0] = 0
print('gewijzigd buiten het scherm en zijn rand: max', float(buiten.max()))
if dbg:
    pad = 50; a, b, c2, d = max(y0 - pad, 0), min(y1 + pad, PH), max(x0 - pad, 0), min(x1 + pad, PW)
    Image.fromarray(np.clip(res[a:b, c2:d], 0, 255).astype(np.uint8)).save(dbg + '-nieuw.png')
    Image.fromarray(hero[a:b, c2:d].astype(np.uint8)).save(dbg + '-oud.png')
    Image.fromarray(scherm[a:b, c2:d] * 255).save(dbg + '-masker.png')
