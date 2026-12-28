# Turns the painted art pack (82 PNG files, kept by the owner, too large for this repository) into the game's own files.
# Usage: python tools/art/intake.py <folder of flipwreck_art> [faces rewards backdrops textures landmarks key]     needs: pip install pillow numpy opencv-python-headless
import os, sys, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'docs/assets'); BRAND = os.path.join(ROOT, 'brand')
SRC = sys.argv[1]; JOBS = sys.argv[2:] or ['faces', 'rewards', 'backdrops', 'textures', 'landmarks', 'key']
ENV = ['canyon', 'frost', 'city', 'dunes']
src = lambda p: Image.open(os.path.join(SRC, p + '.png')).convert('RGBA')
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def font(size):
    from fontTools.ttLib import TTFont  # Russo ships as woff2
    p = '/tmp/russo.ttf'
    if not os.path.exists(p): f = TTFont(os.path.join(ROOT, 'docs/fonts/russo.woff2')); f.flavor = None; f.save(p)
    return ImageFont.truetype(p, size)
def fit(im, w, h):  # premultiplied, so soft edges keep their colour
    a = np.asarray(im.convert('RGBA')).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA if w < im.width else cv2.INTER_CUBIC); al = np.clip(a[..., 3:], 0, 255)
    a[..., :3] = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0); a[..., 3:] = al; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def save(im, name, q=82, rgb=False): im = im.convert('RGB') if rgb else im; im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6, alpha_quality=88)
def box(im, t=12): a = np.asarray(im)[..., 3] > t; y, x = np.where(a.any(1))[0], np.where(a.any(0))[0]; return x[0], y[0], x[-1] + 1, y[-1] + 1

CREW = {'spud': 0, 'mrs_boil': 0, 'old_rivet': 0, 'flurry': 1, 'numb': 1, 'mother_ice': 1, 'toll': 2, 'red_light': 2, 'the_mayor': 2, 'whisper': 3, 'silk': 3, 'lantern': 3, 'ping': 4, 'static': 4, 'zero': 4}
WALL = [('#8f2f2c', '#e0604a'), ('#1d5273', '#55b4dd'), ('#80601c', '#e3b13f'), ('#5a3a8f', '#a988e2'), ('#125a4e', '#3fc49a')]
def rays(w, h, c0, c1, cy=.42):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); dx, dy = x - w / 2, y - h * cy; r = np.hypot(dx, dy) / h; k = (np.sin(np.arctan2(dy, dx) * 9 + .5) > 0) * .16
    v = np.clip(.95 - r * 1.05 + k * np.clip(r * 3, 0, 1), 0, 1)[..., None]; a, b = np.array(hexc(c0), np.float32) * .62, np.array(hexc(c1), np.float32); return Image.fromarray((a + (b - a) * v).astype(np.uint8)).convert('RGBA')
def faces():
    W, H = 380, 481
    for id, crew in CREW.items():
        im = src('faces/boss_' + id); x0, y0, x1, y1 = box(im); top = max(0, y0 - 46); h = 1536 - top; w = h * W / H
        if w < 1024: w = 1024; h = w * H / W; top = max(0, 1536 - h) if y0 > 1536 - h else max(0, y0 - 46)  # keep the whole head, let the coat run off the card
        A = np.asarray(im)[int(top):int(top + h), :, 3] > 60
        if A[:, 1].sum() > 90 or A[:, 1022].sum() > 90: w = 1016; h = w * H / W  # the coat was painted right up to the edge of the picture
        crop = im.crop((int(512 - w / 2), int(top), int(512 + w / 2), int(top + h))); art = fit(crop, W, H); bg = rays(W, H, *WALL[crew])
        sh = Image.new('RGBA', (W, H), (14, 6, 24, 0)); sh.putalpha(art.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .55))); bg.alpha_composite(sh, (0, 0)); bg.alpha_composite(art); save(bg, 'boss-' + id, 80, True)
        # the round face for small places: the head alone
        hd = FACE[id]; s = hd[2]; f = im.crop((int(hd[0] - s / 2), int(hd[1] - s / 2), int(hd[0] + s / 2), int(hd[1] + s / 2))); b = rays(224, 224, *WALL[crew], .5); b.alpha_composite(fit(f, 224, 224)); save(b, 'face-' + id, 80, True)
    for a, b in (('pip_wave', 'pip'), ('pip_cheer', 'pip-cheer')): im = src('faces/' + a); im = im.crop(box(im)); save(fit(im, 360, round(360 * im.height / im.width)), b, 84)
# centre x, centre y, size of each head in the 1024 x 1536 originals
FACE = {'spud': (530, 560, 760), 'mrs_boil': (540, 600, 900), 'old_rivet': (480, 580, 820), 'flurry': (440, 760, 760), 'numb': (400, 650, 720), 'mother_ice': (450, 640, 760), 'toll': (520, 610, 640), 'red_light': (490, 500, 700), 'the_mayor': (480, 540, 860), 'whisper': (460, 700, 760), 'silk': (420, 600, 640), 'lantern': (460, 690, 640), 'ping': (590, 560, 800), 'static': (440, 640, 760), 'zero': (440, 740, 600)}
def rewards():
    for n in ['bolts_small', 'bolts_big', 'cores_small', 'cores_big', 'booster_shield', 'booster_missiles', 'booster_n2o', 'crate_daily_closed', 'crate_daily_open', 'crate_week_closed', 'crate_week_open', 'trophy']:
        S = 320 if n.startswith('crate') or n == 'trophy' else 256; save(fit(src('rewards/' + n).crop((60, 60, 964, 964)), S, S), 'r-' + n.replace('booster_', '').replace('_', '-'), 84)

HAZE = {'canyon': '#f3a184', 'frost': '#a98fdc', 'city': '#c9bf63', 'dunes': '#f0a7a6'}
HERO = {'frost': 1140, 'city': 985, 'dunes': 730}
def strip(env, near):
    a = np.asarray(src(f'backdrops/{env}_{"near" if near else "far"}')).astype(np.float32); top = 440; a = a[top:]; h, w = a.shape[:2]
    y = (np.arange(h) / h)[:, None, None].astype(np.float32); hz = np.array(hexc(HAZE[env]), np.float32)
    # air between the layers: strong on the far hills, enough on the near ones that cars and crates always stand out
    k = np.clip((y - .45) / .4, 0, 1) * .86 + .20 if not near else np.clip((y - .5) / .5, 0, 1) * .34 + .16
    rgb = a[..., :3]; g = rgb.mean(2, keepdims=True); rgb = g + (rgb - g) * (.9 if near else .8); a[..., :3] = rgb * (1 - np.clip(k, 0, 1)) + hz * np.clip(k, 0, 1)
    if near: base = a[-12, 700, :3].copy(); t = np.clip((y - .70) / .165, 0, 1); t = t * t * (3 - 2 * t); a[..., :3] = a[..., :3] * (1 - t) + base * t  # the ground fades out: no hard line under the hills on a high jump
    a[-3:, :, 3] = 255; cut = 0 if near else HERO.get(env, 0)
    if not cut: a = np.concatenate([a, a[:, ::-1]], 1)  # joined to its own mirror image, so the ends always meet
    else:  # the one big thing on the horizon must not have a twin: the second half is the mirror of the part without it
        b = a[:, :cut][:, ::-1]; m = 130; t = (np.arange(m) / (m - 1))[None, :, None].astype(np.float32); t = t * t * (3 - 2 * t); p, q = a[:, -m:].copy(), b[:, :m].copy(); pa, qa = p[..., 3:] / 255, q[..., 3:] / 255
        al = pa * (1 - t) + qa * t; rgb = (p[..., :3] * pa * (1 - t) + q[..., :3] * qa * t) / np.maximum(al, 1e-3); a = np.concatenate([a[:, :-m], np.concatenate([rgb, al * 255], 2), b[:, m:]], 1)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); W = round(im.width * 480 / h); save(fit(im, W, 480), f'{env}-{"near" if near else "far"}', 80); return a[-12, 700, :3]
def backdrops():
    for e in ENV:
        s = src(f'backdrops/{e}_sky').crop((0, 150, 1536, 880)); save(fit(s, 1600, 760), e + '-sky', 80, True); far, near = strip(e, False), strip(e, True); print(e, 'below the hills: #%02x%02x%02x' % tuple(int(v) for v in near))
    g = src('backdrops/garage').crop((0, 120, 1536, 830)); save(fit(g, 1600, 740), 'garage', 82, True)

def seamless(a, m=96):  # rolls the seam to the middle and hides it under a soft patch cut from elsewhere in the picture
    for ax in (0, 1):
        n = a.shape[ax]; e0 = np.take(a, range(0, m), ax); d = np.abs(np.take(a, [0], ax) - np.take(a, [n - 1], ax)).mean(); 
        inner = np.abs(np.take(a, [n // 2], ax) - np.take(a, [n // 2 - 1], ax)).mean(); print('   seam', ax, round(float(d), 1), 'normal', round(float(inner), 1))
        if d < inner * 1.8 + 4: continue
        t = (np.arange(m) + .5) / m; t = t * t * (3 - 2 * t); sh = [1, 1, 1]; sh[ax] = m; t = t.reshape(sh); tail = np.take(a, range(n - m, n), ax); mix = tail * (1 - t) + e0 * t; keep = np.take(a, range(m, n - m), ax); a = np.concatenate([mix, keep], ax)
    return a
ROCKLOOK = {'canyon': (.86, .80, 1.0), 'frost': (.84, .80, .98), 'city': (.74, .74, .72), 'dunes': (.84, .80, .92)}  # contrast, colour, light
def textures():
    for e in ENV:
        for kind in ('rock', 'wall'):
            a = np.asarray(src(f'textures/{e}_{kind}').convert('RGB')).astype(np.float32); print(e, kind); a = seamless(a); im = np.asarray(fit(Image.fromarray(a.clip(0, 255).astype(np.uint8)), 768, 768).convert('RGB')).astype(np.float32)
            c, s, l = ROCKLOOK[e] if kind == 'rock' else (.8, .8, .82); m = im.mean((0, 1)); g = im.mean(2, keepdims=True); im = g + (im - g) * s; im = m * l + (im - m) * c * l; save(Image.fromarray(im.clip(0, 255).astype(np.uint8)), f'{e}-{kind}', 74, True)

# height in the game's own picture units (1.5 = one road unit) for each landmark
TALL = {'canyon': [500, 380, 330, 400, 380, 360, 390], 'frost': [540, 470, 370, 250, 420, 540, 280], 'city': [520, 460, 470, 540, 390, 420, 300], 'dunes': [390, 500, 450, 330, 390, 540, 300]}
def landmarks():
    for e in ENV:
        for i in range(7):
            im = src(f'landmarks/{e}_{i + 1}')
            if (e, i) == ('city', 1): sign(im, 'KEEP', 'FLIPPING')
            if (e, i) == ('city', 5): d = ImageDraw.Draw(im); d.text((511, 420), '!', font=font(430), fill=(28, 18, 32, 235), anchor='mm')
            a = np.asarray(im).astype(np.float32); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (g + (a[..., :3] - g) * .84) * .86 + np.array(hexc(HAZE[e]), np.float32) * .13; im = Image.fromarray(a.clip(0, 255).astype(np.uint8))  # a little air, so the cars stay the brightest thing on the road
            im = im.crop(box(im)); h = TALL[e][i]; im = fit(im, round(h * im.width / im.height), h); save(im, f'{e}-p{i}', 84)
def sign(im, a, b):
    t = Image.new('RGBA', (900, 380), (0, 0, 0, 0)); d = ImageDraw.Draw(t); d.text((450, 100), a, font=font(150), fill=(34, 22, 40, 235), anchor='mm'); d.text((450, 250), b, font=font(150), fill=(178, 44, 40, 240), anchor='mm'); wear = np.asarray(im.crop((330, 260, 1230, 640)).convert('L')).astype(np.float32); al = np.asarray(t)[..., 3] * np.clip((wear - 70) / 70, .15, 1)
    t.putalpha(Image.fromarray(al.astype(np.uint8))); im.alpha_composite(t, (330, 262))
def title(im, x, y, size, anchor='mm'):
    d = ImageDraw.Draw(im); f = font(size); w = d.textlength('FLIPWRECK', font=f); x -= w / 2
    for t, c in (('FLIP', '#fff3dc'), ('WRECK', '#ff5f52')):
        d.text((x, y), t, font=f, fill='#1a1030', anchor='lm', stroke_width=round(size * .11), stroke_fill='#1a1030'); x += d.textlength('FLIP', font=f) if t == 'FLIP' else 0
    x -= d.textlength('FLIP', font=f)
    for t, c in (('FLIP', '#fff3dc'), ('WRECK', '#ff5f52')): d.text((x, y), t, font=f, fill=c, anchor='lm'); x += d.textlength('FLIP', font=f)
def key():
    ic = src('key/icon').convert('RGB'); [ic.resize((s, s), Image.LANCZOS).quantize(256, Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(OUT, f'icon-{s}.png'), optimize=True) for s in (192, 512)]; ic.resize((640, 640), Image.LANCZOS).save(os.path.join(BRAND, 'bot-picture.png'))
    w = src('key/key_wide'); save(fit(w.crop((0, 90, 1536, 930)), 1280, 700), 'key', 80, True); c = fit(w.crop((0, 80, 1536, 944)), 640, 360); title(c, 250, 58, 66); c.convert('RGB').save(os.path.join(BRAND, 'bot-cover.png'))
    og = fit(w.crop((0, 60, 1536, 864)), 1200, 628); title(og, 470, 96, 118); og.convert('RGB').save(os.path.join(OUT, 'cover.jpg'), quality=86)
    t = src('key/key_tall'); t = fit(t.crop((80, 0, 944, 1536)), 1080, 1920); title(t, 540, 330, 150); t.convert('RGB').save(os.path.join(OUT, 'story.jpg'), quality=86); e = src('key/endless_wide'); save(fit(e.crop((0, 60, 1536, 900)), 1280, 700), 'endless', 80, True)
for j in JOBS: globals()[j]()
