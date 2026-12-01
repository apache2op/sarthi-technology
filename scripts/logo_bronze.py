from PIL import Image
from pathlib import Path

out = Path(r"D:\git\sarthi\public\brand")

def bronze(src, dest, factor=0.42):
    img = Image.open(src).convert("RGBA")
    pixels = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a:
                pixels[x, y] = (max(0, min(255, int(r * factor + 16))), max(0, min(255, int(g * factor + 10))), max(0, min(255, int(b * factor + 4))), a)
    img.save(dest)

bronze(out / "sarthi-symbol-gold.png", out / "sarthi-symbol-bronze.png")
bronze(out / "sarthi-logo-gold.png", out / "sarthi-logo-bronze.png")
print("done")
