"""Generate the calendar's SVG, PNG and ICO assets without dependencies."""
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
SIZES = (72, 96, 128, 144, 152, 180, 192, 256, 384, 512)
SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <title>Календарь</title>
  <defs><clipPath id="calendar"><rect x="0.5" y="0.5" width="127" height="127" rx="28"/></clipPath></defs>
  <rect x="0.5" y="0.5" width="127" height="127" rx="28" fill="#fffdf9" stroke="#dedee4"/>
  <g clip-path="url(#calendar)">
    <path d="M0 0h128v40H0z" fill="#f05454"/>
    <rect x="35" y="12" width="8" height="18" rx="4" fill="#fffdf9"/>
    <rect x="85" y="12" width="8" height="18" rx="4" fill="#fffdf9"/>
  </g>
</svg>
'''


def rounded_rect(x, y, left, top, width, height, radius):
    if not (left <= x <= left + width and top <= y <= top + height):
        return False
    cx = min(max(x, left + radius), left + width - radius)
    cy = min(max(y, top + radius), top + height - radius)
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2


def pixel(x, y):
    if not rounded_rect(x, y, 0, 0, 128, 128, 28.5):
        return (0, 0, 0, 0)
    if not rounded_rect(x, y, 1, 1, 126, 126, 27.5):
        return (222, 222, 228, 255)
    if y < 40:
        for left in (35, 85):
            if rounded_rect(x, y, left, 12, 8, 18, 4):
                return (255, 253, 249, 255)
        return (240, 84, 84, 255)
    return (255, 253, 249, 255)


def chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data) & 0xffffffff)


def png(size, maskable=False, opaque=False):
    # Supersample vector edges and use premultiplied alpha to avoid dark fringes.
    scale = 3
    scanlines = bytearray()
    for row in range(size):
        scanlines.append(0)
        for col in range(size):
            totals = [0, 0, 0, 0]
            for sy in range(scale):
                y = (row + (sy + .5) / scale) * 128 / size
                for sx in range(scale):
                    x = (col + (sx + .5) / scale) * 128 / size
                    if maskable:
                        # A full opaque canvas; the calendar stays within the safe area.
                        rgba = pixel((x - 24) * 128 / 80, (y - 24) * 128 / 80)
                        rgba = rgba if rgba[3] else (255, 253, 249, 255)
                    else:
                        rgba = pixel(x, y)
                        if opaque and not rgba[3]:
                            rgba = (255, 253, 249, 255)
                    for channel in range(3):
                        totals[channel] += rgba[channel] * rgba[3]
                    totals[3] += rgba[3]
            alpha = totals[3]
            scanlines.extend([round(totals[c] / alpha) if alpha else 0 for c in range(3)])
            scanlines.append(round(alpha / (scale * scale)))
    header = struct.pack('!2I5B', size, size, 8, 6, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) + chunk(b'IDAT', zlib.compress(scanlines, 9)) + chunk(b'IEND', b'')


def main():
    (PUBLIC / 'favicon.svg').write_text(SVG, encoding='utf-8')
    icons = PUBLIC / 'icons'
    icons.mkdir(exist_ok=True)
    for size in SIZES:
        (icons / f'calendar-icon-{size}x{size}.png').write_bytes(png(size))
    for size in (192, 512):
        (icons / f'calendar-maskable-{size}x{size}.png').write_bytes(png(size, maskable=True))
    (PUBLIC / 'apple-touch-calendar.png').write_bytes(png(180, opaque=True))
    frames = [(size, png(size)) for size in (16, 32, 48, 64, 128, 256)]
    offset = 6 + 16 * len(frames)
    directory = bytearray(struct.pack('<HHH', 0, 1, len(frames)))
    for size, data in frames:
        directory.extend(struct.pack('<4B2H2I', size % 256, size % 256, 0, 0, 1, 32, len(data), offset))
        offset += len(data)
    (PUBLIC / 'favicon.ico').write_bytes(directory + b''.join(data for _, data in frames))
    print('Generated SVG, multi-resolution ICO, 10 PWA icons, 2 maskable icons and Apple touch icon')


if __name__ == '__main__':
    main()
