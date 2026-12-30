# SD-Turbo plates (images/plates) -> 16:9 background layers in public/bg
from PIL import Image, ImageFilter
import os
os.makedirs('public/bg', exist_ok=True)
# name: (source, crop box on the 768x448 plate)
PICK = {
    'yard': ('yard_27', (0, 8, 768, 440)),
    'yard2': ('yard_11', (24, 0, 768, 419)),
    'poor': ('poor_27', (110, 56, 692, 383)),
    'rich': ('rich_11', (0, 10, 768, 442)),
    'mansion': ('mansion_11', (0, 12, 768, 444)),
    'sunrise': ('sunrise_11', (0, 8, 768, 440)),
    'door': ('door_11', (168, 60, 710, 365)),
}
for name, (src, box) in PICK.items():
    p = f'images/plates/{src}.png'
    if not os.path.exists(p):
        p = 'images/plates/yard_11.png'; box = (24, 0, 768, 419); print('fallback for', name)
    im = Image.open(p).convert('RGB').crop(box).resize((1920, 1080), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
    im.save(f'public/bg/{name}.png')
print('backgrounds ready')
