"""Draws Lantern's mockup pixel art as PNGs, with no dependencies."""
import struct, zlib, sys, os

OUT = sys.argv[1]

def png(path, w, h, px):
    raw = b"".join(b"\x00" + b"".join(bytes(px[y][x]) for x in range(w)) for y in range(h))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    open(path, "wb").write(data)

T = (0, 0, 0, 0)

class Canvas:
    def __init__(s, w, h, fill=T):
        s.w, s.h = w, h
        s.p = [[fill for _ in range(w)] for _ in range(h)]
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.p[y][x] = c if len(c) == 4 else (*c, 255)
    def get(s, x, y):
        return s.p[y][x]
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.set(x, y, c)
    def ell(s, cx, cy, rx, ry, c, cond=None):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                    if cond is None or cond(x, y):
                        s.set(x, y, c)
    def poly(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(min(ys), max(ys) + 1):
            xs = []
            n = len(pts)
            for i in range(n):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
                if (y1 <= y < y2) or (y2 <= y < y1):
                    xs.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for a, b in zip(xs[0::2], xs[1::2]):
                for x in range(int(round(a)), int(round(b)) + 1):
                    s.set(x, y, c)
    def line(s, x0, y0, x1, y1, c):
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        err = dx + dy
        while True:
            s.set(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy; x0 += sx
            if e2 <= dx:
                err += dx; y0 += sy
    def blend(s, x, y, c, a):
        if 0 <= x < s.w and 0 <= y < s.h:
            r, g, b, al = s.p[y][x]
            s.p[y][x] = (int(r + (c[0] - r) * a), int(g + (c[1] - g) * a), int(b + (c[2] - b) * a), al)
    def outline(s, c):
        src = [row[:] for row in s.p]
        for y in range(s.h):
            for x in range(s.w):
                if src[y][x][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < s.w and 0 <= ny < s.h and src[ny][nx][3] > 0:
                            s.set(x, y, c); break
    def under(s, other):
        """Paint self over other's pixels (other is background)."""
        for y in range(s.h):
            for x in range(s.w):
                if s.p[y][x][3] == 0:
                    s.p[y][x] = other.p[y][x]
    def save(s, name):
        png(os.path.join(OUT, name), s.w, s.h, s.p)
        k = 8 if s.w < 200 else 4
        if s.w <= 48 and s.h <= 48: k = 8
        big = [[s.p[y // k][x // k] if s.p[y // k][x // k][3] else (60, 60, 70, 255) for x in range(s.w * k)] for y in range(s.h * k)]
        pdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview")
        os.makedirs(pdir, exist_ok=True)
        png(os.path.join(pdir, name), s.w * k, s.h * k, big)

INK = (26, 22, 28)

def copy(cv):
    n = Canvas(cv.w, cv.h)
    n.p = [row[:] for row in cv.p]
    return n

def lit_light(cv, cx, cy, reach, beam_to=None, width=10, warm=(255, 226, 150)):
    """A copy of a scene with a lighthouse lamp burning at (cx, cy), and a beam toward beam_to."""
    n = copy(cv)
    for y in range(cv.h):
        for x in range(cv.w):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if d < reach:
                n.blend(x, y, warm, 0.55 * (1 - d / reach) ** 1.6)
    if beam_to:
        bx, by = beam_to
        L = ((bx - cx) ** 2 + (by - cy) ** 2) ** 0.5
        ux, uy = (bx - cx) / L, (by - cy) / L
        for y in range(cv.h):
            for x in range(cv.w):
                vx, vy = x - cx, y - cy
                along = vx * ux + vy * uy
                if along <= 0 or along > L:
                    continue
                across = abs(vx * uy - vy * ux)
                half = 1 + width * along / L
                if across < half:
                    n.blend(x, y, warm, 0.35 * (1 - across / half) * (1 - along / L * 0.7))
    n.rect(cx - 1, cy - 1, cx + 1, cy + 1, (255, 246, 210))
    return n

# ---------- Portrait: Orsa, 48x48 ----------
fig = Canvas(48, 48)
OIL, OIL_D, OIL_L = (182, 146, 62), (132, 100, 42), (214, 182, 96)
SKIN, SKIN_D, SKIN_L = (200, 152, 118), (158, 110, 86), (222, 180, 146)
HAIR, HAIR_D, HAIR_L = (150, 150, 156), (104, 104, 114), (194, 194, 198)
SCARF, SCARF_D = (150, 58, 50), (108, 38, 36)
# torso in oilskin
fig.ell(24, 52, 20, 14, OIL)
fig.ell(24, 52, 20, 14, OIL_D, cond=lambda x, y: x >= 29)
fig.ell(24, 52, 20, 14, OIL_L, cond=lambda x, y: x <= 12 and y >= 42 and (x + y) % 2 == 0)
for y in range(40, 48):
    fig.set(24 - (y - 40) // 2 - 6, y, OIL_D)  # coat seam
# scarf at the neck
fig.ell(24, 39, 8, 3, SCARF)
fig.ell(24, 39, 8, 3, SCARF_D, cond=lambda x, y: x >= 27)
# neck
fig.rect(21, 31, 27, 36, SKIN_D)
fig.rect(21, 31, 23, 36, SKIN)
# head
fig.ell(24, 22, 9, 11, SKIN)
fig.ell(24, 22, 9, 11, SKIN_D, cond=lambda x, y: x >= 30)
fig.ell(24, 22, 9, 11, SKIN_L, cond=lambda x, y: x <= 18 and 18 <= y <= 26)
# hair cap and sides
fig.ell(24, 16, 10, 8, HAIR, cond=lambda x, y: y <= 17)
fig.ell(24, 16, 10, 8, HAIR_L, cond=lambda x, y: y <= 11 and x <= 22)
fig.ell(24, 16, 10, 8, HAIR_D, cond=lambda x, y: x >= 29 and y <= 17)
fig.rect(14, 15, 15, 25, HAIR)
fig.rect(33, 15, 34, 22, HAIR_D)
for x in range(16, 33, 3):
    fig.set(x, 12, HAIR_D)
# braid over her right shoulder (viewer's right)
for i, (bx, by) in enumerate([(33, 25), (34, 29), (35, 33), (35, 37), (34, 41)]):
    fig.ell(bx, by, 2.2, 2.4, HAIR if i % 2 == 0 else HAIR_L)
fig.rect(33, 44, 35, 45, SCARF)
# brow, eye, eyepatch
fig.rect(18, 20, 21, 20, HAIR_D)
fig.rect(19, 22, 20, 23, INK)
fig.set(19, 22, (240, 236, 228))
fig.ell(28, 22.5, 2.6, 2.2, (44, 32, 30))
fig.line(26, 21, 15, 16, (60, 44, 38))
fig.line(30, 21, 33, 19, (60, 44, 38))
# nose, mouth, scar
fig.set(24, 24, SKIN_D); fig.set(24, 25, SKIN_D); fig.set(25, 26, SKIN_D)
fig.rect(22, 29, 26, 29, (132, 78, 70))
fig.set(31, 26, (170, 96, 88)); fig.set(31, 27, (170, 96, 88))
fig.outline(INK)
bg = Canvas(48, 48)
for y in range(48):
    for x in range(48):
        base = (46, 60, 78) if y < 30 else (40, 52, 68)
        if y in (29, 30) and (x + y) % 2 == 0:
            base = (40, 52, 68)
        bg.set(x, y, base)
for x in range(0, 48, 2):  # rain streaks in the background
    for y in range((x * 7) % 11, 48, 13):
        if y < 46:
            bg.set(x, y, (60, 76, 96)); bg.set(x, y + 1, (60, 76, 96))
fig.under(bg)
fig.save("portrait-orsa.png")

# ---------- Scene: the Salt Market at dusk, 192x72 ----------
sc = Canvas(192, 72)
bands = [(30, 32, 52), (42, 40, 66), (62, 50, 80), (92, 62, 90), (128, 78, 92), (168, 100, 92)]
for y in range(46):
    i = min(y // 8, len(bands) - 1)
    for x in range(192):
        c = bands[i]
        if y % 8 >= 6 and i + 1 < len(bands) and (x + y) % 2 == 0:
            c = bands[i + 1]
        sc.set(x, y, c)
for cx, cy, rx in ((40, 8, 34), (120, 5, 40), (170, 14, 28), (80, 18, 22)):
    sc.ell(cx, cy, rx, 2.5, (38, 36, 58))
    sc.ell(cx - 4, cy - 1, rx * 0.6, 1.5, (50, 46, 70))
# headland and the dark lighthouse
sc.poly([(0, 46), (0, 37), (12, 34), (32, 33), (50, 38), (66, 46)], (38, 34, 54))
sc.rect(22, 19, 26, 34, (52, 46, 66))
for y in range(21, 34, 4):
    sc.rect(22, y, 26, y + 1, (70, 58, 76))
sc.rect(21, 15, 27, 18, (30, 28, 42))
sc.rect(23, 16, 25, 17, (22, 22, 32))
sc.poly([(20, 15), (24, 11), (28, 15)], (30, 28, 42))
# sea
for y in range(46, 61):
    for x in range(192):
        sc.set(x, y, (30, 46, 62) if y > 48 else (40, 54, 72))
for y in range(47, 60, 2):
    for x in range((y * 13) % 9, 192, 11 + (y % 3)):
        sc.rect(x, y, x + 2, y, (54, 78, 98))
for y in range(47, 52):
    for x in range(30, 160, 7):
        if (x + y) % 3 == 0:
            sc.set(x, y, (130, 82, 92))
# town silhouettes
roofs = [(108, 30, 16), (124, 24, 14), (138, 32, 12), (150, 22, 18), (168, 28, 12), (180, 20, 12)]
for x0, top, w in roofs:
    sc.rect(x0, top, x0 + w - 1, 47, (26, 24, 34))
    sc.poly([(x0 - 1, top), (x0 + w // 2, top - 6), (x0 + w, top)], (26, 24, 34))
for wx, wy in ((112, 34), (127, 29), (131, 36), (142, 38), (155, 27), (160, 33), (171, 32), (184, 25), (186, 34)):
    sc.rect(wx, wy, wx + 1, wy + 2, (236, 178, 92))
# lamp post with glow
for y in range(10, 30):
    for x in range(78, 120):
        d = ((x - 99) ** 2 + (y - 34) ** 2) ** 0.5
for y in range(14, 64):
    for x in range(76, 124):
        d = ((x - 99) ** 2 + ((y - 34) * 1.2) ** 2) ** 0.5
        if d < 22:
            sc.blend(x, y, (236, 180, 96), 0.28 * (1 - d / 22))
sc.rect(98, 35, 99, 61, (34, 30, 40))
sc.rect(96, 31, 101, 34, (34, 30, 40))
sc.rect(97, 32, 100, 33, (250, 214, 120))
# market ground, wet planks
for y in range(61, 72):
    for x in range(192):
        c = (72, 54, 42)
        if y == 61 or y == 66:
            c = (50, 38, 32)
        if (x + (y // 5) * 6) % 14 == 0:
            c = (50, 38, 32)
        sc.set(x, y, c)
for y in range(62, 72, 2):
    sc.rect(97, y, 100, y, (170, 130, 78))
# torn striped awning over Orsa's stall
for x in range(128, 186):
    for y in range(37, 44):
        torn = 158 <= x <= 163 and y >= 41
        if not torn:
            sc.set(x, y, (156, 62, 54) if (x // 4) % 2 == 0 else (210, 194, 164))
    if not (158 <= x <= 163):
        sc.set(x, 44, (110, 42, 40) if (x // 4) % 2 == 0 else (160, 146, 124))
sc.rect(129, 44, 130, 60, (58, 42, 32))
sc.rect(183, 44, 184, 60, (58, 42, 32))
sc.rect(136, 54, 178, 60, (96, 68, 44))
sc.rect(136, 54, 178, 54, (122, 90, 60))
for x in range(140, 176, 5):
    sc.rect(x, 52, x + 3, 53, (172, 188, 198))
    sc.set(x + 3, 52, (120, 136, 150))
# Orsa's small figure behind the stall
sc.rect(150, 49, 153, 53, (176, 140, 60))
sc.rect(151, 46, 152, 48, (196, 150, 118))
sc.set(152, 47, (30, 24, 24))
sc.rect(150, 45, 153, 45, (150, 150, 156))
sc.save("scene-salt-market.png")
lit_light(sc, 24, 16, 26, beam_to=(120, 4), width=8).save("scene-salt-market-lit.png")
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art_more.py")).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art_map.py")).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art_gullhead.py")).read())

# ---------- Item icons: 16x16 each, one sheet ----------
items = {
    "cutlass": ({"o": INK, "s": (168, 174, 184), "h": (226, 230, 236), "r": (148, 84, 52), "b": (196, 156, 64), "g": (104, 70, 44)}, [
        "..............oo",
        ".............oho",
        "............ohso",
        "...........ohso.",
        "..........ohso..",
        ".........ohro...",
        "........ohso....",
        ".......ohso.....",
        "......ohro......",
        "..oo.ohso.......",
        "..obobso........",
        "...obbo.........",
        "..ogobbo........",
        ".ogo..oo........",
        "ogo.............",
        "oo..............",
    ]),
    "lantern": ({"o": INK, "b": (190, 150, 62), "d": (138, 104, 40), "y": (250, 206, 108), "w": (255, 244, 200)}, [
        "......oooo......",
        ".....o....o.....",
        "......oooo......",
        ".....obbbbo.....",
        "....obbbbbbo....",
        "....odyyyybo....",
        "....odywyybo....",
        "....odywwybo....",
        "....odyyyybo....",
        "....odyyyybo....",
        "....obbbbbbo....",
        ".....obddbo.....",
        "......oooo......",
    ]),
    "rope": ({"o": INK, "t": (176, 136, 82), "d": (122, 90, 52)}, [
        "................",
        ".....oooooo.....",
        "...ootttttttoo..",
        "..ottddddddtto..",
        ".ottdtttttttdto.",
        ".otdttddddttdto.",
        "otdtdto..otdtdto",
        "otdtdo....odtdto",
        "otdtdo....odtdto",
        "otdtdto..otdtdto",
        ".otdttddddttdto.",
        ".ottdtttttttdto.",
        "..ottddddddtto..",
        "...ootttttttoo..",
        ".....oooooo.....",
    ]),
    "fish": ({"o": INK, "b": (92, 120, 140), "s": (150, 176, 192), "w": (214, 226, 232), "e": (20, 20, 24), "h": (240, 244, 246)}, [
        "................",
        "................",
        "................",
        "..oo....ooooo...",
        ".obbo.oossssoo..",
        ".obbboosssssheo.",
        "..obbsssssssssso",
        "..obbssssswwwsso",
        ".obbbosswwwwwwo.",
        ".obbo.oowwwwoo..",
        "..oo....ooooo...",
    ]),
    "silver": ({"o": INK, "C": (206, 208, 216), "c": (140, 144, 158), "h": (246, 248, 252)}, [
        "................",
        "................",
        "................",
        "....oooooooo....",
        "...oChhCCCCCo...",
        "...occccccccoo..",
        "...oCCCCCCCCCo..",
        "...occccccccco..",
        "...oCCCChhCCCo..",
        "...occccccccco..",
        "...oCCCCCCCCCo..",
        "...occccccccco..",
        "....ooooooooo...",
    ]),
    "letter": ({"o": INK, "P": (226, 214, 184), "p": (172, 158, 128), "r": (160, 40, 40), "R": (214, 80, 70)}, [
        "................",
        "................",
        "................",
        "oooooooooooooooo",
        "oPPPPPPPPPPPPPPo",
        "opPPPPPPPPPPPPpo",
        "oPpPPPPPPPPPPpPo",
        "oPPpPPPPPPPPpPPo",
        "oPPPpPPPPPPpPPPo",
        "oPPPPpPrrPpPPPPo",
        "oPPPPPprRrPPPPPo",
        "oPPPPPPrrPPPPPPo",
        "oPPPPPPPPPPPPPPo",
        "oooooooooooooooo",
    ]),
    "bread": ({"o": INK, "K": (196, 140, 72), "k": (140, 92, 44), "h": (230, 184, 112)}, [
        "................",
        "................",
        "................",
        "................",
        "................",
        ".....oooooo.....",
        "...ooKKhhKKoo...",
        "..oKKkKKkKKhKo..",
        ".oKKkKKkKKkKKKo.",
        ".oKkKKkKKkKKKKo.",
        ".oKKKKKKKKKKKKo.",
        ".okkkkkkkkkkkko.",
        "..oooooooooooo..",
    ]),
    "rum": ({"o": INK, "G": (62, 110, 70), "g": (120, 170, 116), "K": (150, 110, 70), "L": (220, 204, 168)}, [
        "................",
        "......oooo......",
        "......oKKo......",
        "......oGGo......",
        "......oGGo......",
        ".....oGGGGo.....",
        "....oGgGGGGo....",
        "....oGgGGGGo....",
        "....oGgLLLGo....",
        "....oGgLLLGo....",
        "....oGgGGGGo....",
        "....oGGGGGGo....",
        "....oooooooo....",
    ]),
    "net": ({"o": INK, "n": (168, 152, 110), "f": (204, 92, 60)}, [
        "................",
        ".fooooooooooof..",
        ".onnnnnnnnnnno..",
        ".on..n..n..n.o..",
        ".on..n..n..n.o..",
        ".onnnnnnnnnnno..",
        ".on..n..n..n.o..",
        ".on..n..n..n.o..",
        ".onnnnnnnnnnno..",
        "..on..n..n..no..",
        "..onnnnnnnnnno..",
        "...on..n..n.o...",
        "...onnnnnnnno...",
        "....oooooooo....",
    ]),
    "rock": ({"o": INK, "S": (128, 124, 118), "s": (92, 88, 84), "h": (170, 166, 158)}, [
        "................",
        "................",
        "................",
        "................",
        "......oooo......",
        "....ooSSSSo.....",
        "...oSSsSSSSo....",
        "..oShhSSSSSSo...",
        "..oSSSSSsSSSSo..",
        ".oSSSSSSSSSSSo..",
        ".osSSSSSSSssSo..",
        ".ossSSSSSssso...",
        "..ooosssssoo....",
        ".....ooooo......",
    ]),
    "tankard": ({"o": INK, "T": (150, 150, 160), "t": (204, 204, 214), "W": (238, 232, 212)}, [
        "................",
        "................",
        "................",
        "....oooooooo....",
        "....oWWWWWWo....",
        "....oTTTTTTooo..",
        "....oTtTTTTo.o..",
        "....oTtTTTTo.o..",
        "....oTtTTTTo.o..",
        "....oTtTTTTooo..",
        "....oTTTTTTo....",
        "....oooooooo....",
    ]),
    "ashes": ({"o": INK, "A": (112, 108, 106), "a": (214, 96, 52)}, [
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        ".......oo.......",
        ".....ooAAoo.....",
        "...ooAAaAAAoo...",
        "..oAAaAAAAaAAo..",
        ".oooooooooooooo.",
    ]),
    "glass": ({"o": INK, "G": (176, 206, 214)}, [
        "................",
        "................",
        "................",
        "................",
        "................",
        "..o.......o.....",
        ".oGo.....oGo....",
        ".oGGo...oGGo..o.",
        "..oGo..oGo...oGo",
        "...o....o....oo.",
        ".....o..........",
        "....oGo.........",
        ".....o..........",
    ]),
    "fish-cooked": ({"o": INK, "b": (150, 92, 44), "s": (204, 142, 70), "w": (236, 196, 120), "e": (40, 26, 20), "h": (250, 226, 170), "g": (120, 150, 70)}, [
        "................",
        "................",
        "..........g.....",
        "..oo....ooooo...",
        ".obbo.oossssoo..",
        ".obbboossbsbheo.",
        "..obbsssbsbsssso",
        "..obbssssswwwsso",
        ".obbbosswwwwwwo.",
        ".obbo.oowwwwoo..",
        "..oo....ooooo...",
        "................",
        "................",
        "................",
        "................",
        "................",
    ]),
    "fish-burnt": ({"o": INK, "b": (46, 36, 32), "s": (78, 58, 46), "w": (120, 86, 60), "e": (200, 120, 60), "k": (30, 24, 22)}, [
        "................",
        "......k.........",
        "..........k.....",
        "..oo....ooooo...",
        ".obbo.oosssksoo.",
        ".obbboosskssseo.",
        "..obbsssssskssso",
        "..obbskssswwwsso",
        ".obbbosswwwkwwo.",
        ".obbo.oowwwwoo..",
        "..oo....ooooo...",
        "................",
        "................",
        "................",
        "................",
        "................",
    ]),
    "stew": ({"o": INK, "w": (150, 104, 64), "d": (110, 74, 44), "s": (214, 150, 80), "c": (236, 200, 130), "f": (240, 240, 232), "g": (120, 150, 70), "v": (210, 214, 220)}, [
        "................",
        ".....v...v......",
        "......v...v.....",
        ".....v...v......",
        "................",
        "..oooooooooooo..",
        ".osscsfssgscsso.",
        ".osgsscsfsssgso.",
        ".owwwwwwwwwwwwo.",
        "..owwwwwwwwwwo..",
        "..odwwwwwwwwdo..",
        "...odddddddo....",
        "....oooooooo....",
        "................",
        "................",
        "................",
    ]),
    "keys": ({"o": INK, "r": (150, 146, 140), "k": (196, 160, 80), "d": (130, 100, 50)}, [
        "................",
        "......ooooo.....",
        ".....orrrrro....",
        "....orr...rro...",
        "....or.....ro...",
        "....orr...rro...",
        ".....orrrrro....",
        "......okook.....",
        "......okkokk....",
        "......okkokk....",
        "......okkokdo...",
        "......okkookko..",
        "......okkoodko..",
        "......okdo..o...",
        "......ooo.......",
        "................",
    ]),
    "oil-jar": ({"o": INK, "g": (176, 206, 214), "a": (196, 140, 50), "A": (232, 182, 80), "c": (120, 84, 50), "h": (240, 248, 250)}, [
        "................",
        ".....oooooo.....",
        ".....occcco.....",
        ".....oooooo.....",
        "......ogho......",
        ".....oggggo.....",
        "....ogggghgo....",
        "....ohAAAAgo....",
        "....ogAAAAgo....",
        "....ogaAAAgo....",
        "....ogaaAAgo....",
        "....ogaaaago....",
        "....ogaaaago....",
        ".....oggggo.....",
        "......oooo......",
        "................",
    ]),
    "tinderbox": ({"o": INK, "t": (150, 150, 160), "T": (190, 192, 200), "d": (100, 100, 110), "f": (60, 58, 56), "s": (255, 210, 90)}, [
        "................",
        "................",
        "..........s.....",
        "...........s....",
        "........of.s....",
        ".......offo.....",
        "......offo......",
        "..oooooooooooo..",
        "..oTTTTTTTTTTo..",
        "..otttttttttto..",
        "..otttttttttto..",
        "..otttdddttto...",
        "..otttttttttto..",
        "..oddddddddddo..",
        "..oooooooooooo..",
        "................",
    ]),
    "scrap": ({"o": INK, "g": (128, 130, 138), "G": (160, 162, 170), "d": (96, 98, 106), "b": (206, 170, 90), "B": (150, 116, 50)}, [
        "................",
        "................",
        "...oo...........",
        "..oGGo..oo......",
        "..oGGGooGGo.....",
        "...oGGGGGGGo....",
        "...ogGGGGGGGo...",
        "..oggGGobboGGo..",
        "..ogggGobBoGgo..",
        "..ogggggooGggo..",
        "...oggggggggdo..",
        "....ogggggddo...",
        "....oggdgdoo....",
        ".....ood.oo.....",
        ".......o........",
        "................",
    ]),
}

def sheet(defs, size, name, mono=None):
    keys = list(defs)
    cv = Canvas(size * len(keys), size)
    for i, k in enumerate(keys):
        pal, rows = defs[k] if mono is None else ({"#": mono}, defs[k])
        top = (size - len(rows)) // 2 + (1 if len(rows) < size - 2 else 0)
        for y, row in enumerate(rows):
            assert len(row) <= size, (k, y, len(row))
            left = (size - len(rows[0])) // 2
            for x, ch in enumerate(row):
                if ch != ".":
                    cv.set(i * size + left + x, top + y, pal[ch])
    cv.save(name)
    return keys

print("items", sheet(items, 16, "items.png"))

verbs = {
    "look": ["............", "............", "...######...", "..#......#..", ".#..####..#.", "#..##..##..#",
             "#..##..##..#", ".#..####..#.", "..#......#..", "...######..."],
    "talk": [".##########.", "#..........#", "#.##.##.##.#", "#..........#", ".##.#######.", "...##.......", "...#........"],
    "take": ["....#.#.....", "..#.#.#.#...", "..#.#.#.#...", "..#.#.#.#.#.", "..#########.", "..########..",
             "..########..", "...######...", "....####....", "....####...."],
    "give": ["...#...#....", "....#.#.....", ".##########.", ".#...##...#.", ".##########.", "..#..##..#..",
             "..#..##..#..", "..#..##..#..", "..########.."],
    "use": [".....##.....", "..#..##..#..", "..########..", "...##..##...", "####....####", "####....####",
            "...##..##...", "..########..", "..#..##..#..", ".....##....."],
    "search": ["..####......", ".#....#.....", "#......#....", "#......#....", "#......#....", ".#....#.....",
               "..#####.....", "......###...", ".......###..", "........###."],
    "throw": ["....####....", "..##....##..", ".#........#.", "#........###", "#.........#.", "##..........", "##.........."],
    "attack": [".....##.....", ".....##.....", ".....##.....", ".....##.....", ".....##.....", ".....##.....",
               ".....##.....", "..########..", ".....##.....", ".....##.....", "....####...."],
    "go": ["...####.....", "...####.....", "...####.....", "...####.....", "...#####....", "...#######..",
           "..#########.", "..#########.", ".##########."],
    "drop": [".....##.....", ".....##.....", ".....##.....", "..########..", "...######...", "....####....",
             ".....##.....", "............", "#..........#", "#..........#", "############"],
    "eat": ["...#...#....", "..#...#.....", "...#...#....", "..#...#.....", "............", "############",
            "#..........#", ".#........#.", "..########.."],
    "wait": [".##########.", "..#......#..", "..#.####.#..", "...#.##.#...", "....#..#....", ".....##.....",
             "....#..#....", "...#....#...", "..#..##..#..", "..#.####.#..", ".##########."],
}
print("verbs", sheet(verbs, 12, "verbs.png", mono=(236, 228, 210)))

tags = {
    "blade": ["........#", ".......##", "......##.", ".....##..", "....##...", "...##....", ".###.....", "..#......", ".#......."],
    "metal": ["..#####..", ".#.....#.", "#########", "#.......#", "#########"],
    "old": [".#######.", "..#...#..", "...#.#...", "....#....", "...#.#...", "..#.#.#..", ".#######."],
    "sea": ["..##.....", ".#..#..#.", "#....##..", ".........", "..##.....", ".#..#..#.", "#....##.."],
    "light": ["....#....", ".#.....#.", "...###...", "..#####..", "#.#####.#", "..#####..", "...###...", ".#.....#.", "....#...."],
    "fragile": ["#.......#", "#.......#", ".#.....#.", "..#####..", "....#....", "....#....", "..#####.."],
    "fire": ["....#....", "...##....", "...###...", "..####.#.", ".#######.", ".###.###.", ".##...##.", "..#...#..", "...###..."],
    "edible": [".....#...", "....#....", "..##.##..", ".#######.", "#########", "#########", ".#######.", "..##.##.."],
    "valuable": ["..#####..", ".#.#.#.#.", "#########", ".#.....#.", "..#...#..", "...#.#...", "....#...."],
    "document": [".######..", ".#....##.", ".#.##..#.", ".#.....#.", ".#.###.#.", ".#.....#.", ".#######."],
    "sealed": ["..#####..", ".#.....#.", "#..###..#", "#.#####.#", "#..###..#", ".#.....#.", "..#####.."],
    "flammable": ["....#....", "....#....", "...#.#...", "..#...#..", ".#.....#.", ".#.....#.", ".#.....#.", "..#...#..", "...###..."],
    "wet": ["....#....", "...###...", "...###...", "..#####..", ".#######.", ".#######.", ".#######.", "..#####..", "...###..."],
    "wood": ["..#####..", ".#.....#.", "#..###..#", "#.#...#.#", "#.#.#.#.#", "#.#...#.#", "#..###..#", ".#.....#.", "..#####.."],
    "cloth": ["#########", ".#######.", "..#...#..", "..#####..", "..#...#..", "..#####..", "..#...#..", ".#######.", "#########"],
    "stone": ["...###...", ".##...##.", "#.......#", "#..#....#", "#.......#", ".#######."],
    "heavy": ["...###...", "..#...#..", "..#...#..", ".#######.", "#########", "#########", "#########", "#########", ".#######."],
    "person": ["...###...", "..#####..", "..#####..", "...###...", ".........", ".#######.", "#########", "#########", "#########"],
    "container": [".#######.", "#.......#", "#########", "#...#...#", "#..###..#", "#.......#", "#########"],
    "hidden": ["..#####..", ".#.....#.", "......#..", ".....#...", "....#....", "....#....", ".........", "....#...."],
    "structure": ["....#....", "...#.#...", "..#...#..", ".#.....#.", "#########", ".#.....#.", ".#..#..#.", ".#..#..#.", ".#######."],
    "ash": ["...#.#...", "....#....", "...###...", "..#####..", ".#######.", "#########"],
    "broken": ["....#....", "...#.....", "....#....", ".....#...", "....#....", "...#.....", "....##...", ".....#...", "....#...."],
}
print("tags", sheet(tags, 9, "tags.png", mono=(244, 238, 224)))
