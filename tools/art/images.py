"""Prepara para la web los renders de Blender: recorta, ajusta el tono y guarda AVIF y WebP.
Uso: python tools/art/images.py CARPETA_DE_RENDERS [NOMBRE...]
Con nombres solo rehace esos, por ejemplo: images.py renders near robot_4"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

SRC = Path(sys.argv[1])
ONLY = tuple(sys.argv[2:])
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "img/world"
OUT.mkdir(parents=True, exist_ok=True)


def load(name):
    if ONLY and not name.startswith(ONLY):
        return None
    path = SRC / f"{name}.png"
    if path.exists():
        return Image.open(path)
    print("falta", name)


def fit(image, width):
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def save(image, name, quality=80, avif=True):
    image.save(OUT / f"{name}.webp", quality=quality, alpha_quality=85, method=6)
    if avif:
        image.save(OUT / f"{name}.avif", quality=quality - 20, speed=4)


def extend_down(image):
    """Prolonga la arena por debajo de la lámina: al subir, las capas se separan y se vería el cielo."""
    pixels = np.asarray(image.convert("RGBA")).copy()
    height, width = pixels.shape[:2]
    solid = pixels[..., 3] > 250
    last = height - 1 - solid[::-1].argmax(0)
    last[~solid.any(0)] = 0
    last = np.maximum(last - 3, 0)
    edge = pixels[last, np.arange(width), :3].astype("f4")
    kernel = np.hanning(241) / np.hanning(241).sum()
    soft = np.stack([np.convolve(np.pad(edge[:, c], 120, mode="edge"), kernel, "valid") for c in range(3)], 1)
    for x in np.nonzero(solid.any(0))[0]:
        depth = np.arange(height - last[x])
        blend = np.minimum(depth / 40, 1)[:, None]
        shade = 1 - 0.12 * np.minimum(depth / 400, 1)[:, None]
        pixels[last[x]:, x, :3] = (edge[x] * (1 - blend) + soft[x] * blend) * shade
        pixels[last[x]:, x, 3] = 255
    return Image.fromarray(pixels)


for kind, widths in {"d": (1200, 2400), "m": (540, 1080)}.items():
    for layer in ("far", "mid", "near"):
        if image := load(f"{layer}_{kind}"):
            if layer != "near":
                image = extend_down(image)
            for width in widths:
                save(fit(image, width), f"{layer}-{kind}-{width}", 80 if width in (1200, 540) else 74)

# Faro: borde del render en fracciones del encuadre (x0, y0, x1, y1), con la y desde abajo
borders = json.loads((Path(__file__).parent / "borders.json").read_text())
placement = ROOT / "tools/placement.json"
place = json.loads(placement.read_text()) if placement.exists() else {}
for kind, prefix in (("d", "robot"), ("m", "robotm")):
    for i in range(5):
        if image := load(f"{prefix}_{i}"):
            image = fit(image, min(image.width, 580))
            save(image, f"faro-{kind}-{i}", 84, avif=False)
            if i == 0:
                x0, y0, x1, y1 = borders[kind]
                place[kind] = dict(left=round(x0 * 100, 3), top=round((1 - y1) * 100, 3), width=round((x1 - x0) * 100, 3), ratio=f"{image.width}/{image.height}", w=image.width, h=image.height)
placement.write_text(json.dumps(place, indent=2) + "\n")

for name, width, quality in (("plane", 450, 84), ("planet", 2000, 80), ("clouds", 1800, 78), ("puff", 1100, 76)):
    if image := load(name):
        save(fit(image, width), name, quality, avif=False)
if image := load("room"):
    for width in (1200, 2040):
        save(fit(image.convert("RGB"), width), f"room-{width}", 80)

# El pie: el mismo suelo y Faro dormido, con luz de noche
near, sleepy = load("near_d"), load("robot_4")
if near and sleepy:
    x0, y0, x1, y1 = borders["d"]
    box = (round(x0 * near.width), round((1 - y1) * near.height))
    sleepy = sleepy.resize((round((x1 - x0) * near.width), round((y1 - y0) * near.height)), Image.LANCZOS)
    scene = near.convert("RGBA")
    scene.alpha_composite(sleepy.convert("RGBA"), box)
    scene = scene.crop((0, scene.height - 1050, scene.width, scene.height))
    pixels = np.asarray(scene).astype("f4") / 255
    grey = pixels[..., :3].mean(-1, keepdims=True)
    night = (pixels[..., :3] * 0.62 + grey * 0.38) * np.array([0.52, 0.48, 0.86]) + 0.015
    pixels = np.dstack([night, pixels[..., 3]])
    scene = Image.fromarray((pixels.clip(0, 1) * 255).astype("u1"))
    for width in (1200, 2400):
        save(fit(scene, width), f"night-{width}", 72, avif=False)

(ROOT / "img/stamp").mkdir(exist_ok=True)
for character in json.loads((ROOT / "v1/en/characters.json").read_text())["results"]:
    file = character["poster"].split("/")[-1]
    image = Image.open(ROOT / "img" / file).convert("RGB")
    side = min(image.size)
    left, top = (image.width - side) // 2, (image.height - side) // 2
    image.crop((left, top, left + side, top + side)).resize((480, 480), Image.LANCZOS).save(ROOT / "img/stamp" / (file.rsplit(".", 1)[0] + ".webp"), quality=78, method=6)

# Texturas de los modelos: el color algo suavizado, que el grano fino no se ve y pesa mucho
for source, target, size, quality in (("station", "station", 1536, 74), ("sats", "satellites", 1024, 78)):
    for part in ("color", "orm", "glow"):
        if image := load(f"{source}_{part}"):
            side = min(image.width, size)
            if part == "color":
                image = image.filter(ImageFilter.GaussianBlur(0.6))
            image.resize((side, side), Image.LANCZOS).save(ROOT / f"models/{target}-{part}.webp", quality=quality if part == "color" else 62, method=6)
