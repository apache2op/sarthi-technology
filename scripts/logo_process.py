from PIL import Image, ImageDraw
from pathlib import Path

src = Path(__file__).resolve().parent.parent / "assets" / "brand-source" / "sarthi-logo-original.png"
out = Path(r"D:\git\sarthi\public\brand")
out.mkdir(parents=True, exist_ok=True)

img = Image.open(src).convert("RGB")
px = img.load()
w, h = img.size

rgba = Image.new("RGBA", (w, h), (0, 0, 0, 0))
dst = rgba.load()
for y in range(h):
    for x in range(w):
        r, g, b = px[x, y]
        alpha = max(r, g, b)
        if alpha < 32:
            alpha = 0
        elif alpha > 240:
            alpha = 255
        dst[x, y] = (r, g, b, alpha)

rgba.save(out / "sarthi-logo-gold.png")

# Symbol crop: the wordmark starts around y=655 on the 1024px source.
symbol = rgba.crop((120, 160, 900, 660))
bbox = symbol.getbbox()
if bbox:
    symbol = symbol.crop(bbox)
symbol = symbol.resize((900, round(symbol.height * 900 / symbol.width)), Image.LANCZOS)
canvas = Image.new("RGBA", (1000, 1000), (0, 0, 0, 0))
canvas.alpha_composite(symbol, ((1000 - symbol.width) // 2, (1000 - symbol.height) // 2))
canvas.save(out / "sarthi-symbol-gold.png")

# Ink versions, preserving the logo's alpha mask.
def ink_version(image, color=(58, 29, 44)):
    solid = Image.new("RGBA", image.size, color + (0,))
    solid.putalpha(image.getchannel("A"))
    return solid

ink_version(rgba).save(out / "sarthi-logo-ink.png")
ink_version(canvas).save(out / "sarthi-symbol-ink.png")

# A dark medallion favicon / social mark.
def medallion(size, path):
    mark = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(mark)
    draw.ellipse((0, 0, size - 1, size - 1), fill=(21, 16, 11, 255))
    draw.ellipse((3, 3, size - 4, size - 4), outline=(200, 158, 50, 255), width=max(1, size // 180))
    inner = int(size * 0.76)
    sym = canvas.copy()
    sym.thumbnail((inner, inner), Image.LANCZOS)
    mark.alpha_composite(sym, ((size - sym.width) // 2, (size - sym.height) // 2))
    mark.save(path)

medallion(512, out / "favicon.png")
medallion(180, out / "apple-touch-icon.png")
medallion(1024, out / "social-mark.png")

print("source", w, h)
print("symbol bbox", bbox, "symbol size", symbol.size)
print("files", [p.name for p in out.iterdir()])
