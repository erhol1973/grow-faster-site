# Schermfoto's van de app in demowerking (verzonnen gegevens), 1170 px breed, voor de website.
# Gebruik: python3 -I app_schermen.py <map van erhol1973/VakBij> <kaarten.json> <uitvoermap>
# Nodig: Node, Python met playwright, en Chrome (pad in CHROME, standaard /usr/bin/google-chrome).
# vandaag-hero.png is het scherm voor de foto in de hero: 1170 bij 2535, met bovenaan 72 px wit zoals onder de statusbalk van een gsm.
import json, os, subprocess, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright

app, kaarten, uit = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3].rstrip('/')
os.makedirs(uit, exist_ok=True)
server = subprocess.Popen(['node', 'server.mjs'], cwd=app, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        fouten = []
        for naam, hoogte, anker in (('vandaag', 720, ''), ('vandaag-hero', 821, ''), ('gevaar', 720, '#vandaag-gevaar'), ('dringend', 720, '#vandaag-dringend'),
                                    ('offerte', 720, '#vandaag-offertes'), ('activeren', 720, '#activeren')):
            ctx = browser.new_context(viewport=dict(width=390, height=hoogte), device_scale_factor=3, locale='nl-BE', timezone_id='Europe/Brussels', is_mobile=True, has_touch=True)
            ctx.add_init_script("localStorage.setItem('vakbij-simulator-v1', %s);" % json.dumps(json.dumps(kaarten['records'])))
            if naam != 'activeren':   # het scherm 'Je zaak' toont een zaak die nog niet is ingesteld
                ctx.add_init_script("localStorage.setItem('vakbij-activatie-v1', %s); localStorage.setItem('vakbij-neemt-op-v1', 'aan');" % json.dumps(json.dumps(kaarten['activatie'])))
            page = ctx.new_page(); page.on('pageerror', lambda e: fouten.append(str(e)))
            page.clock.install(time=kaarten['nu'])
            page.goto('http://127.0.0.1:8765/' + anker); page.wait_for_load_state('networkidle'); page.evaluate('document.fonts.ready'); time.sleep(0.8)
            page.screenshot(path=f'{uit}/{naam}.png'); ctx.close()
        browser.close()
        assert not fouten, fouten
finally:
    server.terminate()
hero = Image.open(f'{uit}/vandaag-hero.png').convert('RGB'); assert hero.size == (1170, 2463), hero.size
vlak = Image.new('RGB', (1170, 2535), (255, 255, 255)); vlak.paste(hero, (0, 72)); vlak.save(f'{uit}/vandaag-hero.png')
print('klaar:', sorted(os.listdir(uit)))
