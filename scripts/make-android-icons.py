# ==========================================================
# make-android-icons.py - makes the Android app icons from the desktop logo (Zaal.ico, the silver phoenix).
# Run by the Android workflow after "npx cap add android" (needs Pillow: pip install pillow).
#   - the launcher icon (adaptive icon for Android 8+, plus the older square and round ones)
#   - the little white notification icon
# ==========================================================

import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
BG = (11, 11, 12, 255)  # the app's dark background

# The biggest picture inside Zaal.ico, cut down to just the phoenix
ico = Image.open(os.path.join(ROOT, 'Zaal.ico'))
frame = ico.ico.getimage(sorted(ico.ico.sizes())[-1]).convert('RGBA')
glyph = frame.crop(frame.getchannel('A').getbbox())


def scaled(img, longest):
    k = longest / max(img.size)
    return img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)


def centered(canvas, img):
    canvas.alpha_composite(img, ((canvas.width - img.width) // 2, (canvas.height - img.height) // 2))


def save(img, *parts):
    path = os.path.join(RES, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)


# 1. Adaptive icon picture (Android 8+): the phoenix on transparent, kept inside the safe middle area
fg = Image.new('RGBA', (432, 432), (0, 0, 0, 0))
centered(fg, scaled(glyph, 250))
save(fg, 'drawable-nodpi', 'zaal_icon_fg.png')

# 2. Older launcher icons (square and round) in every size
for folder, px in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    square = Image.new('RGBA', (px, px), (0, 0, 0, 0))
    ImageDraw.Draw(square).rounded_rectangle((0, 0, px - 1, px - 1), radius=round(px * 0.22), fill=BG)
    centered(square, scaled(glyph, px * 0.68))
    save(square, 'mipmap-' + folder, 'ic_launcher.png')

    round_ = Image.new('RGBA', (px, px), (0, 0, 0, 0))
    ImageDraw.Draw(round_).ellipse((0, 0, px - 1, px - 1), fill=BG)
    centered(round_, scaled(glyph, px * 0.6))
    save(round_, 'mipmap-' + folder, 'ic_launcher_round.png')

# 3. Notification icon: the phoenix as a white shape (Android colors it)
alpha = glyph.getchannel('A')
for folder, px in [('mdpi', 24), ('hdpi', 36), ('xhdpi', 48), ('xxhdpi', 72), ('xxxhdpi', 96)]:
    mask = scaled(alpha, px * 0.92)
    white = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    white.putalpha(mask)
    canvas = Image.new('RGBA', (px, px), (0, 0, 0, 0))
    centered(canvas, white)
    save(canvas, 'drawable-' + folder, 'ic_stat_zaal.png')

print('Android icons made from Zaal.ico')
