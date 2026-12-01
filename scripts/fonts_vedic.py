import re
import urllib.request
from pathlib import Path

out = Path(r"D:\git\sarthi\public\fonts")
out.mkdir(parents=True, exist_ok=True)

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

requests = {
    "cormorant": "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
    "barlow": "https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&display=swap",
    "space": "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500&display=swap",
    "deva": "https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@400;600&display=swap",
}

for name, url in requests.items():
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    css = urllib.request.urlopen(req).read().decode("utf-8")
    blocks = re.findall(r"/\* ([^*]+) \*/\s*@font-face\s*{(.*?)}", css, re.S)
    print("\n==", name, len(blocks))
    for label, body in blocks:
        family = re.search(r"font-family:\s*'([^']+)'", body)
        style = re.search(r"font-style:\s*([^;]+);", body)
        weight = re.search(r"font-weight:\s*([^;]+);", body)
        src = re.search(r"url\(([^)]+)\)", body)
        if not (family and style and weight and src):
            continue
        if "latin" not in label and "devanagari" not in label:
            continue
        print(label, family.group(1), style.group(1), weight.group(1), src.group(1))
        ext = "woff2"
        slug = family.group(1).lower().replace(" ", "-")
        fname = f"{slug}-{weight.group(1).replace(' ', '-')}-{style.group(1)}.{ext}"
        if label.strip().startswith("latin"):
            fname = fname.replace(".woff2", "-latin.woff2")
        elif "devanagari" in label:
            fname = fname.replace(".woff2", "-deva.woff2")
        if "latin-ext" in label:
            continue
        data = urllib.request.urlopen(urllib.request.Request(src.group(1), headers={"User-Agent": UA})).read()
        (out / fname).write_bytes(data)
        print("  saved", fname, len(data))
