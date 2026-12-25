"""Builds public/fonts/lucide-symbols.woff2: Lucide icons in place of the symbols and emoji used in the lessons.

The lessons are plain text, so an icon component cannot be placed inside them. With this font
first in the font stack, the browser draws each of these characters as its Lucide icon instead.

Run: python scripts/symbols-font.py path/to/lucide-static/font   (needs fonttools and brotli)
"""
import json, os, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ICONS = {
    '✓✔': 'check', '✗✘✕': 'x', '✅': 'circle-check', '❌': 'circle-x', '⚡': 'zap', '✏': 'pencil', '🎯': 'target',
    '💡': 'lightbulb', '📌': 'pin', '🔍': 'search', '⚠': 'triangle-alert', '📖': 'book-open', '🚀': 'rocket',
    '🏆': 'trophy', '🔥': 'flame', '⭐': 'star', '📝': 'notebook-pen', '🎮': 'gamepad-2', '⏱': 'timer', '🎉': 'party-popper',
    '📚': 'library', '🏛': 'landmark', '🗺': 'map', '🌍🌎🌏🌐': 'globe', '🧭': 'compass', '📍': 'map-pin', '📅🗓': 'calendar',
    '🔢': 'hash', '🧩': 'puzzle', '🧮': 'calculator', '📏📐': 'ruler', '🔁': 'repeat', '👉': 'arrow-right', '📈': 'trending-up',
    '🥇🏅🎖': 'medal', '🤝': 'handshake', '⚖': 'scale', '💬': 'message-circle', '🔊': 'volume-2', '🔇': 'volume-x', '☀': 'sun',
}
SCALE, UP, LEFT = 0.98, -95, 40  # sized and lowered so an icon sits on a line of text like a capital letter

src = TTFont(os.path.join(sys.argv[1], 'lucide.ttf'))
code = json.load(open(os.path.join(sys.argv[1], 'codepoints.json')))
cmap, glyphs = src.getBestCmap(), src.getGlyphSet()

out, chars, widths = {'.notdef': TTGlyphPen(None).glyph()}, {}, {'.notdef': (500, 0)}
for symbols, icon in ICONS.items():
    pen = TTGlyphPen(None)
    glyphs[cmap[code[icon]]].draw(TransformPen(pen, (SCALE, 0, 0, SCALE, LEFT, UP)))
    out[icon] = pen.glyph()
    widths[icon] = (int(1000 * SCALE) + 2 * LEFT, 0)
    chars.update({ord(c): icon for c in symbols})

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(list(out))
fb.setupCharacterMap(chars)
fb.setupGlyf(out)
fb.setupHorizontalMetrics({k: (w, out[k].xMin if out[k].numberOfContours else 0) for k, (w, _) in widths.items()})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'Lucide Symbols', 'styleName': 'Regular', 'licenseDescription': 'Icons by Lucide (lucide.dev), ISC License'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
fb.setupPost()
os.makedirs('public/fonts', exist_ok=True)
fb.font.flavor = 'woff2'
fb.save('public/fonts/lucide-symbols.woff2')
print(len(ICONS), 'icons,', os.path.getsize('public/fonts/lucide-symbols.woff2'), 'bytes')
print('unicode-range:', ', '.join('U+%X' % c for c in sorted(chars)))
