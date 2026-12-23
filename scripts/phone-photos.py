"""Makes the lighter photo copies that phones load. Run again after adding or changing photos: python3 scripts/phone-photos.py
 - images/home/hero-N-p.webp: upright crop of each opening photo (a phone only ever shows the middle of it)
 - images/stays/**/NAME-800.webp: 800px wide copy, picked up by scripts/images.mjs
"""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / 'public/images'
for p in sorted((IMG / 'home').glob('hero-?.webp')):
    im = Image.open(p).convert('RGB')
    w = min(im.width, round(im.height * 0.62))
    x = (im.width - w) // 2
    im.crop((x, 0, x + w, im.height)).save(p.with_name(f'{p.stem}-p.webp'), quality=80, method=6)
for p in sorted((IMG / 'stays').rglob('*.webp')):
    if p.stem.endswith('-800'):
        continue
    im = Image.open(p).convert('RGB')
    if im.width > 1000:
        im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS).save(p.with_name(f'{p.stem}-800.webp'), quality=80, method=6)
