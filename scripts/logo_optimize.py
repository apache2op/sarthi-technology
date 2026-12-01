from PIL import Image
from pathlib import Path

base = Path(r"D:\git\sarthi\public\brand")

def webp(src, dest, width, quality=88):
    img = Image.open(base / src).convert("RGBA")
    ratio = width / img.width
    img = img.resize((width, max(1, round(img.height * ratio))), Image.LANCZOS)
    img.save(base / dest, "WEBP", quality=quality, method=6)
    print(dest, (base / dest).stat().st_size)

webp("sarthi-symbol-wide-bronze.png", "sarthi-symbol-wide-bronze-180.webp", 180)
webp("sarthi-symbol-wide-gold.png", "sarthi-symbol-wide-gold-480.webp", 480)
webp("sarthi-symbol-gold.png", "sarthi-symbol-gold-320.webp", 320)
webp("sarthi-symbol-bronze.png", "sarthi-symbol-bronze-300.webp", 300)
webp("sarthi-logo-gold.png", "sarthi-logo-gold-480.webp", 480)

fav = Image.open(base / "favicon.png").convert("RGBA")
fav.resize((192, 192), Image.LANCZOS).save(base / "favicon-192.png", optimize=True)
fav.resize((32, 32), Image.LANCZOS).save(base / "favicon-32.png", optimize=True)
print("favicon", (base / "favicon-192.png").stat().st_size)
