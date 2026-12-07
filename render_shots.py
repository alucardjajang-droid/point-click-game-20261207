#!/usr/bin/env python3
"""Render the three screenshots for The Lighthouse Keeper's Last Night.

Draws the same painted coastal dusk scene as game/scene.js (same palette,
same geometry, same layout) in three states: the mid-game hero with both
objects in the inventory, the telescope-clicked moment, and the lit-lamp
ending. Output: screenshots/1-hero.png, 2-telescope.png, 3-lit-lamp.png,
each 1280x720 PNG.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'screenshots')
os.makedirs(OUT, exist_ok=True)

W, H = 1280, 720
HORIZON = 430
CREAM = (246, 232, 200)
AMBER = (232, 169, 78)
AMBER_BRIGHT = (246, 183, 60)
TEAL_DARK = (12, 48, 56)
CLIFF = (29, 58, 66)
STRIP = (18, 36, 42)

SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
SERIF_B = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'


def font(path, size):
    return ImageFont.truetype(path, size)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vgrad(draw, y0, y1, top, bottom):
    for y in range(y0, y1):
        draw.line([(0, y), (W, y)], fill=lerp(top, bottom, (y - y0) / max(1, y1 - y0)))


def glow_layer(base, cx, cy, radius, color, alpha):
    """Radial glow on its own layer, composited back."""
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = 24
    for i in range(steps, 0, -1):
        r = radius * i / steps
        a = int(alpha * (1 - i / steps) ** 2)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (a,))
    return Image.alpha_composite(base, layer)


def cloud(d, x, y, s):
    d.ellipse([x - 70 * s, y - 16 * s, x + 70 * s, y + 16 * s], fill=(246, 232, 200, 140))
    d.ellipse([x - 5 * s, y - 7 * s, x + 95 * s, y + 19 * s], fill=(246, 232, 200, 140))
    d.ellipse([x - 95 * s, y - 5 * s, x - 5 * s, y + 19 * s], fill=(246, 232, 200, 140))


def dashed_rect(d, x, y, w, h, color, dash=6):
    for xx in range(x, x + w, dash * 2):
        d.line([(xx, y), (min(xx + dash, x + w), y)], fill=color, width=2)
        d.line([(xx, y + h), (min(xx + dash, x + w), y + h)], fill=color, width=2)
    for yy in range(y, y + h, dash * 2):
        d.line([(x, yy), (x, min(yy + dash, y + h))], fill=color, width=2)
        d.line([(x + w, yy), (x + w, min(yy + dash, y + h))], fill=color, width=2)


def draw_telescope_icon(d, cx, cy, scale=1.0):
    d.line([(cx - 16 * scale, cy + 20 * scale), (cx, cy + 8 * scale), (cx + 16 * scale, cy + 20 * scale)],
           fill=(90, 58, 34), width=3)
    d.line([(cx, cy + 8 * scale), (cx, cy + 20 * scale)], fill=(90, 58, 34), width=3)
    d.line([(cx - 26 * scale, cy + 13 * scale), (cx + 24 * scale, cy - 12 * scale)],
           fill=(201, 143, 78), width=14)
    d.line([(cx + 24 * scale, cy - 12 * scale), (cx + 30 * scale, cy - 15 * scale)],
           fill=(138, 106, 47), width=14)


def draw_key_icon(d, cx, cy, scale=1.0):
    d.ellipse([cx - 21 * scale, cy - 17 * scale, cx - 3 * scale, cy + 1 * scale],
              outline=(201, 143, 78), width=3)
    d.line([(cx - 4 * scale, cy - 4 * scale), (cx + 20 * scale, cy + 16 * scale)],
           fill=(201, 143, 78), width=3)
    d.line([(cx + 12 * scale, cy + 8 * scale), (cx + 18 * scale, cy + 16 * scale)],
           fill=(201, 143, 78), width=3)
    d.line([(cx + 16 * scale, cy + 4 * scale), (cx + 22 * scale, cy + 12 * scale)],
           fill=(201, 143, 78), width=3)


def draw_scene(state):
    """state: inventory list, lampLit bool, dialogue str, focus id or None."""
    img = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)

    # --- Sky: cream to peach to rose, low sun, clouds.
    vgrad(d, 0, HORIZON, (247, 233, 201), (217, 138, 99))
    img = glow_layer(img, 300, 392, 130, (249, 217, 118), 200)
    d = ImageDraw.Draw(img)
    d.ellipse([258, 350, 342, 434], fill=(249, 217, 118))
    cloud(d, 620, 90, 1.0)
    cloud(d, 900, 150, 0.7)
    cloud(d, 180, 180, 0.8)
    for x, y in [(420, 140), (470, 120), (540, 165)]:
        d.arc([x - 9, y - 7, x + 9, y + 7], 200, 340, fill=(246, 232, 200, 200), width=2)

    # --- Sea: deep teal, sun path, wave streaks.
    vgrad(d, HORIZON, 608, (23, 90, 102), (12, 48, 56))
    for py, pw in [(446, 120), (472, 96), (500, 72), (532, 48)]:
        d.line([(300 - pw // 2, py), (300 + pw // 2, py)], fill=(249, 217, 118, 100), width=4)
    for i in range(9):
        y = 452 + i * 18
        x0 = 60 + ((i * 173) % 900)
        d.line([(x0, y), (x0 + 70 + (i % 3) * 22, y)], fill=(180, 220, 210, 70), width=3)

    # --- Cliffs: headland + amber rim light.
    d.polygon([(600, 608), (650, 540), (720, 500), (820, 470), (905, 452), (985, 440),
               (1120, 428), (1280, 408), (1280, 608)], fill=CLIFF)
    d.line([(650, 540), (720, 500), (820, 470), (905, 452), (985, 440), (1120, 428), (1280, 408)],
           fill=(232, 169, 78, 140), width=3)

    # --- Lighthouse: cream tower, red bands, door, lamp room.
    d.polygon([(988, 462), (996, 196), (1028, 196), (1036, 462)], fill=(243, 230, 200))
    d.rectangle([991, 268, 1033, 294], fill=(168, 68, 46))
    d.rectangle([989, 372, 1035, 398], fill=(168, 68, 46))
    d.rectangle([1024, 196, 1036, 462], fill=(120, 70, 40, 64))
    # Door with arched top.
    d.rectangle([962, 500, 982, 560], fill=(90, 58, 34))
    d.pieslice([962, 480, 982, 508], 180, 360, fill=(90, 58, 34))
    d.ellipse([975, 529, 981, 535], fill=AMBER)
    # The rusted key, hanging on a peg on the tower wall until taken.
    if 'key' not in state['inventory']:
        draw_key_icon(d, 955, 450, 0.9)
    # Lamp room.
    d.rectangle([976, 150, 1048, 198], fill=(26, 42, 48))
    glass = AMBER_BRIGHT if state['lampLit'] else (246, 183, 60)
    d.rectangle([984, 158, 1040, 190], fill=glass)
    d.polygon([(972, 150), (1012, 128), (1052, 150)], fill=(26, 42, 48))
    d.ellipse([1008, 122, 1016, 130], fill=AMBER)
    glow_r = 120 if state['lampLit'] else 46
    glow_a = 140 if state['lampLit'] else 60
    img = glow_layer(img, 1012, 172, glow_r, (246, 183, 60), glow_a)
    d = ImageDraw.Draw(img)

    # --- Brass telescope on its tripod at the cliff edge.
    draw_telescope_icon(d, 700, 450, 1.4)

    # --- Elias, the keeper, with his lantern (feet at y 470 on the cliff path).
    d.polygon([(864, 470), (868, 390), (880, 370), (892, 390), (896, 470)], fill=(22, 38, 44))
    d.line([(892, 392), (895, 468)], fill=AMBER, width=2)
    d.ellipse([867, 345, 893, 371], fill=(22, 38, 44))
    d.rectangle([867, 340, 893, 348], fill=(22, 38, 44))
    d.polygon([(871, 362), (880, 380), (889, 362)], fill=(216, 200, 168))
    d.line([(888, 398), (908, 418)], fill=(22, 38, 44), width=7)
    d.rectangle([904, 418, 920, 440], fill=(26, 42, 48))
    d.rectangle([907, 422, 917, 436], fill=AMBER_BRIGHT)
    img = glow_layer(img, 912, 429, 42, (246, 183, 60), 120)
    d = ImageDraw.Draw(img)

    # --- Lit ending: sweeping beam, answering ship, stars.
    if state['lampLit']:
        beam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        bd = ImageDraw.Draw(beam)
        bd.polygon([(1012, 172), (180, 300), (180, 420)], fill=(246, 213, 110, 70))
        img = Image.alpha_composite(img, beam)
        d = ImageDraw.Draw(img)
        for x, y in [(120, 60), (240, 110), (480, 50), (700, 130), (1080, 70), (1180, 140), (60, 220), (560, 180)]:
            d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 246, 220))
        d.polygon([(180, 424), (330, 424), (312, 408), (198, 408)], fill=(10, 32, 38))
        d.rectangle([246, 388, 252, 410], fill=(10, 32, 38))
        d.ellipse([244, 379, 254, 389], fill=AMBER_BRIGHT)

    # --- Hotspot rings: amber, pulsing, one labelled.
    hotspots = [('telescope', 700, 450, 46), ('key', 955, 450, 40), ('lamp', 1012, 168, 52)]
    for hid, hx, hy, hr in hotspots:
        active = state.get('focus') == hid
        d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr],
                  outline=AMBER_BRIGHT if active else AMBER, width=4 if active else 3)
        d.ellipse([hx - 4, hy - 4, hx + 4, hy + 4], fill=AMBER_BRIGHT)
        if active:
            labels = {'telescope': 'Brass Telescope \u2014 Look out to sea',
                      'key': 'Rusted Key \u2014 Take the key',
                      'lamp': 'The Lamp \u2014 Light the lamp'}
            f = font(SERIF_B, 16)
            label = labels[hid]
            w = d.textlength(label, font=f) + 24
            lx = max(12, min(W - w - 12, hx - w / 2))
            ly = hy - hr - 42
            d.rounded_rectangle([lx, ly, lx + w, ly + 30], radius=4, fill=(12, 24, 28, 230),
                                outline=AMBER, width=1)
            d.text((lx + w / 2, ly + 20), label, font=f, fill=CREAM, anchor='mm')

    # --- Title and objective (drawn twice: dark offset, then cream, for contrast).
    f_title = font(SERIF_B, 30)
    d.text((38, 54), 'THE LIGHTHOUSE KEEPER\u2019S LAST NIGHT', font=f_title, fill=(60, 40, 25), anchor='lm')
    d.text((36, 52), 'THE LIGHTHOUSE KEEPER\u2019S LAST NIGHT', font=f_title, fill=CREAM, anchor='lm')
    f_obj = font(SERIF, 18)
    obj = 'The lamp burns. The ships will find the shore.' if state['lampLit'] \
        else 'Light the lamp before midnight.'
    d.text((36, 82), obj, font=f_obj, fill=AMBER, anchor='lm')

    # --- Dialogue panel.
    d.rounded_rectangle([40, 508, 1240, 600], radius=12, fill=(12, 24, 28, 224),
                        outline=AMBER, width=2)
    d.polygon([(68, 508), (80, 496), (92, 508)], fill=AMBER)
    f_name = font(SERIF_B, 15)
    d.text((64, 538), 'ELIAS, THE KEEPER', font=f_name, fill=AMBER, anchor='lm')
    f_line = font(SERIF, 21)
    line = state['dialogue']
    if d.textlength(line, font=f_line) > 1150:
        f_line = font(SERIF, 19)
    d.text((64, 570), line, font=f_line, fill=CREAM, anchor='lm')

    # --- Inventory strip.
    d.rectangle([0, 608, W, 720], fill=STRIP)
    d.rectangle([0, 608, W, 611], fill=(10, 24, 28))
    f_inv = font(SERIF_B, 14)
    d.text((40, 642), 'I N V E N T O R Y', font=f_inv, fill=AMBER, anchor='lm')
    f_hint = font(SERIF, 14)
    d.text((40, 666), 'Click what glows. Tab moves, Enter uses.', font=f_hint, fill=(157, 184, 176), anchor='lm')
    f_right = font(SERIF, 13)
    d.text((1240, 642), 'The Lighthouse Keeper\u2019s Last Night', font=f_right, fill=(125, 148, 160), anchor='rm')
    d.text((1240, 666), 'The lamp burns.' if state['lampLit'] else 'The lamp is dark.',
           font=f_right, fill=(125, 148, 160), anchor='rm')
    for i, item in enumerate(['telescope', 'key']):
        x = 560 + i * (76 + 16)
        y = 626
        dashed_rect(d, x, y, 76, 76, (74, 106, 114))
        if item in state['inventory']:
            d.rectangle([x + 3, y + 3, x + 73, y + 73], fill=(29, 58, 66))
            if item == 'telescope':
                draw_telescope_icon(d, x + 38, y + 34, 0.9)
                name = 'Brass Telescope'
            else:
                draw_key_icon(d, x + 38, y + 34, 1.0)
                name = 'Rusted Key'
            f_item = font(SERIF_B, 11)
            d.text((x + 38, y + 66), name, font=f_item, fill=CREAM, anchor='mm')

    return img.convert('RGB')


SHOTS = [
    ('1-hero.png', {
        'inventory': ['telescope', 'key'],
        'lampLit': False,
        'focus': 'lamp',
        'dialogue': 'The old key. Rusted, but it still turns. The lamp room is mine to open.',
    }),
    ('2-telescope.png', {
        'inventory': ['telescope'],
        'lampLit': False,
        'focus': 'telescope',
        'dialogue': 'The sea is calm tonight... but the fog will come by midnight. I must light the lamp.',
    }),
    ('3-lit-lamp.png', {
        'inventory': ['telescope', 'key'],
        'lampLit': True,
        'focus': None,
        'dialogue': 'There \u2014 the beam is lit. The ships will find the shore tonight. My last night ends in light.',
    }),
]

for name, state in SHOTS:
    img = draw_scene(state)
    path = os.path.join(OUT, name)
    img.save(path, optimize=True)
    size = os.path.getsize(path)
    print(f'{name}: {img.size[0]}x{img.size[1]}, {size} bytes, {"OK" if size <= 262144 else "OVER 256 KiB"}')
