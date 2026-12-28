#!/usr/bin/env python3
"""Generate the small, original DBMS Universe PWA icons without dependencies."""
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'icons'


def chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xffffffff)


def make_icon(size, maskable=False):
    pixels = bytearray(size * size * 4)
    scale = size / 512
    radius = (0 if maskable else 112) * scale

    def put(x, y, color):
        if 0 <= x < size and 0 <= y < size:
            index = (y * size + x) * 4
            pixels[index:index + 4] = bytes(color)

    def rounded_inside(x, y, left, top, right, bottom, r):
        if not (left <= x < right and top <= y < bottom):
            return False
        cx = min(max(x, left + r), right - r - 1)
        cy = min(max(y, top + r), bottom - r - 1)
        return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

    for y in range(size):
        for x in range(size):
            if not rounded_inside(x, y, 0, 0, size, size, radius):
                continue
            put(x, y, (11, 13, 18, 255))
            # A quiet grid gives the icon a database/curriculum texture.
            if x % max(8, int(64 * scale)) == 0 or y % max(8, int(64 * scale)) == 0:
                put(x, y, (20, 24, 34, 255))
            # Outer keyline.
            if rounded_inside(x, y, 78 * scale, 78 * scale, 434 * scale, 434 * scale, 28 * scale) and not rounded_inside(x, y, 96 * scale, 96 * scale, 416 * scale, 416 * scale, 20 * scale):
                put(x, y, (244, 241, 234, 255))
            # Stylized D: vertical stem and a rounded bowl.
            stem = 116 * scale <= x < 192 * scale and 112 * scale <= y < 400 * scale
            bowl_outer = rounded_inside(x, y, 176 * scale, 112 * scale, 386 * scale, 400 * scale, 144 * scale)
            bowl_inner = rounded_inside(x, y, 192 * scale, 182 * scale, 306 * scale, 330 * scale, 74 * scale)
            if stem or (bowl_outer and not bowl_inner):
                put(x, y, (139, 92, 246, 255))
            if (x - 390 * scale) ** 2 + (y - 122 * scale) ** 2 <= (24 * scale) ** 2:
                put(x, y, (34, 211, 238, 255))
    raw = b''.join(b'\x00' + pixels[y * size * 4:(y + 1) * size * 4] for y in range(size))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


OUT.mkdir(parents=True, exist_ok=True)
for name, size, maskable in [
    ('icon-192.png', 192, False),
    ('icon-512.png', 512, False),
    ('icon-maskable-512.png', 512, True),
    ('apple-touch-icon.png', 180, False),
]:
    (OUT / name).write_bytes(make_icon(size, maskable))
    print(OUT / name)
