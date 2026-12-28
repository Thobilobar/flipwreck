# Draws the pictures that are still made by code (roads, cars, guns, wheels, small things) with a headless browser and writes WebP files. The painted ones come from intake.py.
# Usage: python tools/art/bake.py [env:canyon cars bits v11 ...]   (needs: pip install playwright)
import base64, http.server, os, sys, threading, functools
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=root)
    def translate_path(s, p): return super().translate_path(p.replace('/f/', '/docs/fonts/'))
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
jobs = sys.argv[1:] or ['env:canyon', 'env:frost', 'env:city', 'env:dunes', 'cars', 'bits', 'v11']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print(m.text))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/tools/art/bake.html'); pg.wait_for_function('window.ready', timeout=20000)
    for j in jobs:
        for n, u in pg.evaluate('w=>bake(w)', j).items():
            d = base64.b64decode(u.split(',')[1]); f = n if n.endswith('.png') else n + '.webp'
            out = os.path.join(root, 'docs/assets' if not n.startswith('bot-') else 'brand', f); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'wb').write(d)
        print(j, 'done')
    b.close()
