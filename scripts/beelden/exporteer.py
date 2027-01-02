# Schrijft de hero-foto's, het deelbeeld en de app-schermen in alle maten naar site/img, ongeveer even zwaar als wat er stond.
# Gebruik: python3 -I exporteer.py <map met hero-3840.png, hero-gsm-1200.png en de schermfoto's> <site/img> <map met de vorige beelden>
import io, os, sys
from PIL import Image
B, U, S = (a.rstrip('/') + '/' for a in sys.argv[1:4])

def bewaar(im, naam, fmt, doel_bytes, **extra):
    # Hoogste kwaliteit die onder het doel blijft (tweedeling), zodat de pagina niet zwaarder wordt.
    laag, hoog, beste = 30, 92, None
    while laag <= hoog:
        q = (laag + hoog) // 2; b = io.BytesIO(); im.save(b, fmt, quality=q, **extra)
        if b.tell() <= doel_bytes: beste = (q, b.getvalue()); laag = q + 1
        else: hoog = q - 1
    if beste is None:
        b = io.BytesIO(); im.save(b, fmt, quality=30, **extra); beste = (30, b.getvalue())
    open(U + naam, 'wb').write(beste[1]); return beste[0], len(beste[1])

oud = {f: (os.path.getsize(S + f), Image.open(S + f).size) for f in os.listdir(S) if f.startswith(('hero-', 'app-', 'delen'))}
for bron, naam, maten in (('hero-3840.png', 'hero', [3840, 2560, 1600, 960]), ('hero-gsm-1200.png', 'hero-gsm', [1200, 800, 480])):
    groot = Image.open(B + bron).convert('RGB')
    for b in maten:
        maat = oud[f'{naam}-{b}.webp'][1]; im = groot if maat == groot.size else groot.resize(maat, Image.LANCZOS)
        for ext, fmt, extra in (('webp', 'WEBP', dict(method=5)), ('avif', 'AVIF', dict(speed=5))):
            f = f'{naam}-{b}.{ext}'; print(f, 'was', oud[f][0], 'nu (kwaliteit, bytes)', bewaar(im, f, fmt, int(oud[f][0] * 1.06), **extra))
    if naam == 'hero':   # het deelbeeld voor sociale media is de brede foto op 1200 px, rijen 23 tot 653
        deel = groot.resize((1200, 675), Image.LANCZOS).crop((0, 23, 1200, 653))
        print('delen.jpg', 'was', oud['delen.jpg'][0], 'nu', bewaar(deel, 'delen.jpg', 'JPEG', int(oud['delen.jpg'][0] * 1.05), optimize=True, progressive=True))
for scherm in ('vandaag', 'gevaar', 'dringend', 'offerte', 'activeren'):
    groot = Image.open(f'{B}{scherm}.png').convert('RGB'); assert groot.size == (1170, 2160), (scherm, groot.size)
    for b in (1170, 780, 400):
        f = f'app-{scherm}-{b}.webp'; im = groot if b == 1170 else groot.resize(oud[f][1], Image.LANCZOS)
        print(f, 'was', oud[f][0], 'nu', bewaar(im, f, 'WEBP', int(oud[f][0] * 1.1), method=5))
