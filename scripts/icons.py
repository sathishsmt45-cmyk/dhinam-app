#!/usr/bin/env python3
"""Draw the Dhinam app icon: a coral progress ring with a lime knob on deep indigo."""
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"


def write_png(path: Path, size: int, rows: list[bytearray]) -> None:
    raw = bytearray()
    for row in rows:
        raw.append(0)
        raw.extend(row)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def blend(top, bottom, cover):
    t = max(0.0, min(1.0, cover))
    return tuple(int(top[i] * t + bottom[i] * (1 - t)) for i in range(3)) + (255,)


def draw(size: int) -> list[bytearray]:
    bg = (31, 18, 102, 255)
    accent = (255, 122, 89)
    track = (78, 62, 168)
    knob = (198, 244, 80)
    cx = cy = (size - 1) / 2
    radius = size * 0.30
    stroke = size * 0.055
    knob_r = stroke * 0.72
    end = 300 * math.pi / 180
    kx = cx + radius * math.sin(end)
    ky = cy - radius * math.cos(end)
    rows = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            dist = math.hypot(x - cx, y - cy)
            ring = max(0.0, min(1.0, (stroke / 2 + 0.9) - abs(dist - radius)))
            theta = math.atan2(x - cx, -(y - cy))
            if theta < 0:
                theta += 2 * math.pi
            knob_c = max(0.0, min(1.0, (knob_r + 0.9) - math.hypot(x - kx, y - ky)))
            if knob_c > 0.05:
                pixel = blend(knob, bg, knob_c)
            elif ring > 0.02 and theta <= end:
                pixel = blend(accent, bg, ring)
            elif ring > 0.02:
                pixel = blend(track, bg, ring * 0.9)
            else:
                pixel = bg
            row.extend(pixel)
        rows.append(row)
    return rows


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    for name, size in (("pwa-192.png", 192), ("pwa-512.png", 512), ("apple-touch-icon.png", 180)):
        write_png(ROOT / name, size, draw(size))


if __name__ == "__main__":
    main()
