"""Builds The Vantage logo assets (12 Dec 2026) from Nolan's approved lockup.
V geometry: traced from the raster lockup with OpenCV, then made symmetric. Wordmark: EB Garamond (already the app's text face), outlined.
Run: python3 scripts/brand/build_logo.py <dir with eb-garamond-latin-500-normal.woff2>"""
import sys, json, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTDIR = sys.argv[1]
font = TTFont(os.path.join(FONTDIR, "eb-garamond-latin-500-normal.woff2"))
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
hmtx = font["hmtx"]

def text(s, size, track_em, x=0.0, base=0.0):
    pen = SVGPathPen(gs, ntos=lambda v: ("%.1f" % v).rstrip("0").rstrip(".")); sc = size / upm; cx = x
    for i, ch in enumerate(s):
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, cx, base)))
        cx += hmtx[g][0] * sc + (track_em * size if i < len(s) - 1 else 0)
    return pen.getCommands(), cx - x

def cap_h(size):  # cap height of EB Garamond
    return font["OS/2"].sCapHeight * size / upm

# ---- V: left halves, x relative to the centre line, y from the top (traced units) ----
L = {
  "main":  [(-365.5, 0), (-208, 73), (0, 353), (0, 249), (-170, 0)],
  "lower": [(-214.5, 188), (0, 472), (0, 384), (-64, 300)],
  "wing":  [(-316.5, 49), (-214.5, 98), (-91.5, 259.5), (-239, 153)],
}
VW, VH = 731, 472
def poly(pts, mirror=False, ox=0, oy=0, s=1.0):
    q = [((-x if mirror else x) + 365.5) * s + ox for x, _ in pts], [y * s + oy for _, y in pts]
    return "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in zip(*q)) + " Z"
def vmark(ox=0, oy=0, h=VH):
    s = h / VH
    light = " ".join(poly(p, False, ox, oy, s) for p in L.values())
    dark = " ".join(poly(p, True, ox, oy, s) for p in L.values())
    return light, dark, VW * s

PALETTES = {
  # V facets (light, dark), wordmark, sub-line
  "paper": ("#C38A34", "#94621F", "#001F11", "#94621F"),
  "green": ("#E3A645", "#B9782A", "#FBE9C3", "#D9A04A"),
}

def svg(w, h, body, bg=None):
    r = f'<rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" aria-label="The Vantage by Langford">{r}{body}</svg>\n'

out = {}
# ---- Horizontal lockup (nav, headers): V | THE VANTAGE / — BY LANGFORD
vh = 120
vl, vd, vw = vmark(0, 0, vh)
big = 76; B1 = 66; B2 = B1 + 46
t1, w1 = text("THE VANTAGE", big, 0.12, vw + 40, B1)
sub = 25; t2, w2 = text("BY LANGFORD", sub, 0.34, vw + 40 + 46, B2)
rule = f'M{vw+40:.1f} {B2-cap_h(sub)/2:.1f} h34'
HW, HH = vw + 40 + max(w1, 46 + w2) + 4, max(vh, B2 + 4)
out["horizontal"] = dict(w=HW, h=HH, light=vl, dark=vd, word=t1, sub=t2, rule=rule)

# ---- Compact lockup (nav, small headers): V | THE VANTAGE, no byline (too small to read under ~60px tall)
cvh = 96
cl_, cd_, cvw = vmark(0, 0, cvh)
cb = cvh * 0.52 + cap_h(76) / 2
ct, cw_ = text("THE VANTAGE", 76, 0.12, cvw + 36, cb)
out["compact"] = dict(w=cvw + 36 + cw_ + 4, h=cvh, light=cl_, dark=cd_, word=ct)

# ---- Stacked lockup (home, sign-in, social): V / THE / VANTAGE / — BY LANGFORD —
SW = 900; vh2 = 300
vl2, vd2, vw2 = vmark((SW - VW * vh2 / VH) / 2, 0, vh2)
tTHE, wT = text("THE", 40, 0.42); tTHE, wT = text("THE", 40, 0.42, (SW - wT) / 2, vh2 + 40 + cap_h(40))
tV, wV = text("VANTAGE", 150, 0.08); bV = vh2 + 40 + cap_h(40) + 28 + cap_h(150)
tV, _ = text("VANTAGE", 150, 0.08, (SW - wV) / 2, bV)
tB, wB = text("BY LANGFORD", 34, 0.36); bB = bV + 40 + cap_h(34)
tB, _ = text("BY LANGFORD", 34, 0.36, (SW - wB) / 2, bB)
ry = bB - cap_h(34) / 2; gap = 28; rl = 130
rules = f'M{(SW-wB)/2-gap-rl:.1f} {ry:.1f} h{rl} M{(SW+wB)/2+gap:.1f} {ry:.1f} h{rl}'
SH = bB + 6
out["stacked"] = dict(w=SW, h=SH, light=vl2, dark=vd2, the=tTHE, word=tV, sub=tB, rule=rules)

# ---- Mark alone
ml, md, _ = vmark(0, 0, VH)
out["mark"] = dict(w=VW, h=VH, light=ml, dark=md)

dest = "public/brand"; os.makedirs(dest, exist_ok=True)
for pal, (cl, cd, cw, cs) in PALETTES.items():
    bg = "#001F11" if pal == "green" else None
    m = out["mark"]
    open(f"{dest}/vantage-mark-{pal}.svg", "w").write(svg(m["w"], m["h"], f'<path fill="{cl}" d="{m["light"]}"/><path fill="{cd}" d="{m["dark"]}"/>'))
    h = out["horizontal"]
    open(f"{dest}/vantage-lockup-horizontal-{pal}.svg", "w").write(svg(h["w"], h["h"],
        f'<path fill="{cl}" d="{h["light"]}"/><path fill="{cd}" d="{h["dark"]}"/><path fill="{cw}" d="{h["word"]}"/><path fill="{cs}" d="{h["sub"]}"/><path stroke="{cs}" stroke-width="2" d="{h["rule"]}"/>'))
    s = out["stacked"]; pad = 70 if bg else 0
    body = f'<g transform="translate({pad} {pad})"><path fill="{cl}" d="{s["light"]}"/><path fill="{cd}" d="{s["dark"]}"/><path fill="{cw}" d="{s["the"]}"/><path fill="{cw}" d="{s["word"]}"/><path fill="{cs}" d="{s["sub"]}"/><path stroke="{cs}" stroke-width="2.5" d="{s["rule"]}"/></g>'
    open(f"{dest}/vantage-lockup-stacked-{pal}.svg", "w").write(svg(s["w"] + 2 * pad, s["h"] + 2 * pad, body, bg))

ts = "/* Generated by scripts/brand/build_logo.py — do not edit by hand. */\nexport const BRAND = " + json.dumps(out) + " as const;\n"
open("components/brand/paths.ts", "w").write(ts)
print({k: (round(v["w"]), round(v["h"])) for k, v in out.items()})
