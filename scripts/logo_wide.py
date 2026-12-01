from PIL import Image
from pathlib import Path

out = Path(r"D:\git\sarthi\public\brand")
gold = Image.open(out / "sarthi-symbol-gold.png").convert("RGBA")
# The square symbol has generous padding. Crop to the visible chariot with a little air.
bbox = gold.getbbox()
if bbox:
    wide = gold.crop(bbox)
else:
    wide = gold
wide.thumbnail((1200, 800), Image.LANCZOS)
wide.save(out / "sarthi-symbol-wide-gold.png")

bronze = Image.open(out / "sarthi-symbol-bronze.png").convert("RGBA")
bbox2 = bronze.getbbox()
wide2 = bronze.crop(bbox2) if bbox2 else bronze
wide2.thumbnail((1200, 800), Image.LANCZOS)
wide2.save(out / "sarthi-symbol-wide-bronze.png")
print(wide.size, wide2.size)
