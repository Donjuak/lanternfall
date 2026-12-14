# Gull Head art. Runs inside make_sprites.py (shares Canvas, INK, sky, sea, copy, lit_light).

def fog(cv, y0, y1, strength=0.35, col=(150, 156, 168)):
    """Drifting bands of fog, thicker low down."""
    for y in range(y0, y1):
        for x in range(cv.w):
            band = 0.5 + 0.5 * ((((x // 9) * 37 + (y // 3) * 11) % 17) / 16)
            k = (y - y0) / max(1, (y1 - y0))
            cv.blend(x, y, col, strength * band * (0.6 + 0.4 * k))

def hashn(x, y):
    return ((x * 73856093) ^ (y * 19349663)) % 97

# ---------- Scene: Gull Head, outside the lighthouse ----------
g = Canvas(192, 72)
sky(g, 46)
sea(g, 46, 72)
# the headland rising to the right, grass and rock
g.poly([(40, 72), (60, 54), (90, 48), (130, 44), (191, 42), (191, 72)], (54, 66, 52))
g.poly([(0, 72), (0, 62), (30, 58), (70, 60), (110, 62), (191, 60), (191, 72)], (46, 58, 44))
for x in range(0, 192):
    for y in range(44, 72):
        if g.get(x, y)[:3] in ((54, 66, 52), (46, 58, 44)) and hashn(x, y) < 9:
            g.set(x, y, (70, 86, 62))
# rocks at the cliff edge
for rx, ry, rr in ((56, 58, 7), (44, 63, 6), (70, 55, 4), (178, 58, 6)):
    g.ell(rx, ry, rr, rr * 0.65, (84, 82, 82)); g.ell(rx - 1, ry - 1, rr * 0.6, rr * 0.35, (108, 104, 100))
# gorse
for gx, gy in ((88, 54), (100, 58), (166, 52), (186, 50)):
    g.ell(gx, gy, 6, 3, (62, 84, 58))
    for k in range(0, 10, 3):
        g.set(gx - 4 + k, gy - 1 + (k % 2), (226, 196, 70))
# the path back down, on the left
g.poly([(0, 66), (24, 62), (60, 62), (110, 64), (128, 64), (128, 67), (100, 68), (50, 68), (0, 72)], (118, 104, 84))
# the lighthouse tower: whitewashed stone with red bands, rising out of frame
TW, TW_D, TW_S, RED, RED_D = (196, 190, 178), (160, 154, 146), (128, 122, 118), (150, 62, 52), (118, 46, 40)
for y in range(0, 64):
    half = 15 + y // 8
    x0, x1 = 135 - half, 135 + half
    for x in range(x0, x1 + 1):
        c = TW if x < 135 + half // 3 else TW_D
        if x > 135 + half - 3:
            c = TW_S
        if 8 <= y <= 13 or 30 <= y <= 35:
            c = RED if x < 135 + half // 3 else RED_D
        if (y % 6 == 0 and (x + y) % 3 == 0) and not (8 <= y <= 13 or 30 <= y <= 35):
            c = (c[0] - 14, c[1] - 14, c[2] - 14)
        g.set(x, y, c)
# a high window, dark
g.rect(133, 18, 136, 24, (40, 44, 56)); g.rect(133, 18, 136, 18, (70, 66, 64))
# the door: heavy planks, iron studs, a slot with a faint glow
g.rect(128, 42, 142, 63, (60, 40, 28))
g.rect(129, 43, 141, 63, (92, 62, 40))
for x in range(131, 141, 3):
    g.rect(x, 44, x, 63, (78, 52, 34))
for sx, sy in ((130, 46), (140, 46), (130, 58), (140, 58)):
    g.set(sx, sy, (40, 36, 40))
g.rect(132, 48, 138, 50, (30, 24, 22))
g.rect(133, 49, 137, 49, (176, 132, 70))
g.set(140, 53, (176, 150, 80))
# stone step
g.rect(126, 63, 144, 65, (118, 112, 104)); g.rect(126, 63, 144, 63, (140, 134, 126))
fog(g, 20, 72, 0.32)
fog(g, 0, 20, 0.18)
g.save("scene-gullhead.png")
gl = lit_light(g, 135, 2, 70, beam_to=(20, 0), width=14)
for x in range(133, 138):
    gl.set(x, 49, (255, 214, 130))
gl.save("scene-gullhead-lit.png")

# ---------- Scene: the keeper's room, inside the lighthouse ----------
k = Canvas(192, 72)
# curved stone wall
for y in range(0, 52):
    for x in range(192):
        row = y // 5
        off = (row % 2) * 6
        c = (98, 94, 90) if ((x + off) // 12) % 2 == 0 else (90, 86, 82)
        if y % 5 == 0 or (x + off) % 12 == 0:
            c = (70, 66, 64)
        k.set(x, y, c)
for y in range(0, 52):   # the wall curves away into shadow at both edges
    for x in range(192):
        d = abs(x - 96) / 96
        k.blend(x, y, (20, 18, 22), 0.55 * d ** 2)
# floorboards
for y in range(52, 72):
    for x in range(192):
        k.set(x, y, (78, 56, 38) if (x + (y // 4) * 7) % 18 else (58, 40, 28))
k.rect(0, 52, 191, 52, (52, 36, 26))
# the door out, on the left
k.rect(0, 22, 9, 52, (52, 36, 26)); k.rect(1, 24, 8, 52, (86, 58, 38)); k.rect(1, 36, 8, 37, (40, 36, 40))
# narrow window
k.rect(52, 10, 55, 22, (44, 50, 66)); k.rect(52, 10, 55, 10, (120, 114, 108))
# the bed, and Brannick in it
k.rect(12, 46, 62, 56, (96, 66, 42)); k.rect(12, 44, 14, 60, (84, 56, 36)); k.rect(60, 44, 62, 60, (84, 56, 36))
k.rect(15, 42, 59, 48, (120, 58, 48))                        # red wool blanket
for x in range(15, 60, 4):
    k.set(x, 44, (140, 76, 60))
k.rect(46, 41, 51, 47, (112, 54, 46))                         # his bad leg, propped up
k.rect(46, 44, 51, 45, (226, 218, 200))                       # splint bandage
k.rect(16, 37, 28, 42, (226, 220, 206))                       # pillow
k.rect(19, 34, 26, 40, (210, 164, 132))                       # face
k.rect(18, 32, 27, 34, (232, 230, 226))                       # white hair
k.rect(18, 33, 27, 33, (226, 220, 210)); k.rect(19, 35, 26, 35, (226, 220, 210))  # bandage round the head
k.rect(19, 39, 26, 42, (236, 234, 230))                       # beard
k.set(21, 37, (40, 30, 30)); k.set(24, 37, (40, 30, 30))
k.rect(20, 36, 22, 36, (200, 198, 196)); k.rect(23, 36, 25, 36, (200, 198, 196))  # bushy brows
k.rect(28, 41, 40, 44, (40, 56, 96))                          # navy jumper arm over the blanket
k.rect(39, 42, 41, 44, (210, 164, 132))
# the spiral stair, iron, climbing out of sight
for i in range(10):
    yy = 50 - i * 5
    xx = 68 + (i % 4) * 3
    k.rect(xx, yy, xx + 12, yy + 1, (64, 62, 68)); k.rect(xx, yy + 2, xx + 12, yy + 2, (40, 38, 44))
k.rect(74, 0, 75, 52, (50, 48, 54))
# Wren, standing guard with a boathook
WSK, WSK_D, WHAIR = (214, 168, 130), (180, 134, 104), (62, 40, 30)
OIL, OIL_D = (70, 96, 120), (52, 72, 92)
k.rect(98, 34, 106, 50, OIL); k.rect(104, 34, 106, 50, OIL_D)      # oilskin coat
k.rect(99, 50, 101, 56, (44, 40, 44)); k.rect(103, 50, 105, 56, (44, 40, 44))  # legs
k.rect(98, 56, 101, 57, (36, 30, 30)); k.rect(103, 56, 106, 57, (36, 30, 30))  # boots
k.rect(100, 25, 105, 32, WSK); k.rect(104, 26, 105, 32, WSK_D)    # face
k.rect(101, 33, 104, 33, WSK_D)                                     # neck
k.rect(99, 23, 106, 25, WHAIR); k.rect(99, 25, 99, 30, WHAIR); k.rect(106, 25, 106, 28, WHAIR)
k.rect(107, 26, 108, 31, WHAIR)                                     # tail of hair
k.set(101, 28, (30, 24, 24)); k.set(104, 28, (30, 24, 24))
k.rect(102, 31, 103, 31, (160, 96, 84))
k.rect(96, 36, 97, 44, OIL); k.rect(96, 44, 97, 45, WSK)           # arm and hand
k.line(95, 18, 95, 58, (120, 90, 60)); k.rect(94, 16, 96, 18, (90, 90, 96))  # boathook
# the table, a candle stub burning low
k.rect(116, 46, 150, 48, (120, 82, 50)); k.rect(118, 49, 119, 60, (84, 56, 36)); k.rect(147, 49, 148, 60, (84, 56, 36))
k.rect(122, 42, 125, 45, (226, 216, 190)); k.set(123, 41, (255, 200, 90)); k.set(124, 40, (255, 236, 160))
k.rect(134, 43, 140, 45, (150, 150, 160))                           # a tin plate, scraped clean
# the oil barrels, staved in
for bx in (158, 172):
    k.rect(bx, 36, bx + 12, 60, (110, 74, 44))
    for yy in (40, 48, 56):
        k.rect(bx, yy, bx + 12, yy, (70, 66, 70))
    k.rect(bx + 3, 36, bx + 6, 46, (40, 28, 20))                    # the hole
    k.line(bx + 5, 46, bx + 9, 52, (70, 48, 30))
k.rect(186, 56, 191, 60, (110, 74, 44)); k.line(176, 61, 190, 63, (90, 60, 36))  # a loose stave
# candle glow
for y in range(0, 72):
    for x in range(80, 192):
        dd = ((x - 123) ** 2 + ((y - 42) * 1.2) ** 2) ** 0.5
        if dd < 50:
            k.blend(x, y, (250, 180, 90), 0.2 * (1 - dd / 50))
k.save("scene-keep.png")

# ---------- Scene: the lamp room at the top of the tower ----------
L = Canvas(192, 72)
# the glass gallery: panes of night fog between iron mullions
for y in range(0, 50):
    for x in range(192):
        c = (54, 62, 80) if y < 25 else (64, 72, 88)
        if hashn(x // 3, y // 2) < 20:
            c = (c[0] + 10, c[1] + 10, c[2] + 12)
        L.set(x, y, c)
for x in range(0, 192, 24):
    L.rect(x, 0, x + 2, 50, (40, 38, 44))
L.rect(0, 24, 191, 25, (40, 38, 44))
fog(L, 0, 50, 0.22, (120, 126, 140))
# the rail and the iron floor grating
L.rect(0, 46, 191, 47, (70, 66, 70))
for y in range(50, 72):
    for x in range(192):
        L.set(x, y, (52, 50, 56) if (x % 4 == 0 or y % 4 == 0) else (74, 72, 78))
L.rect(0, 50, 191, 50, (90, 86, 92))
# the stair hole, back down
L.rect(8, 58, 34, 71, (20, 18, 22)); L.rect(8, 58, 34, 58, (100, 96, 100))
for x in (8, 34):
    L.rect(x, 52, x, 58, (90, 86, 92))
L.rect(8, 52, 34, 52, (110, 106, 110))
# the great lamp: brass pedestal, fresnel lens of ringed glass, a dry wick at its heart
BR, BR_D, BR_L = (176, 140, 70), (128, 98, 48), (214, 182, 104)
L.rect(88, 46, 104, 64, BR); L.rect(100, 46, 104, 64, BR_D); L.rect(86, 62, 106, 66, BR_D); L.rect(88, 46, 104, 47, BR_L)
L.rect(91, 52, 101, 58, BR_D); L.rect(93, 54, 99, 56, (60, 48, 30))   # the oil reservoir, with its cap
for ring in range(7, 0, -1):
    L.ell(96, 26, ring * 3 + 1, ring * 3 + 4, (150 + ring * 8, 178 + ring * 5, 186 + ring * 4))
    L.ell(96, 26, ring * 3, ring * 3 + 3, (120 + ring * 6, 146 + ring * 6, 158 + ring * 5))
L.rect(72, 22, 120, 22, (90, 110, 120)); L.rect(72, 30, 120, 30, (90, 110, 120))
L.rect(94, 24, 98, 28, (60, 58, 56)); L.rect(95, 25, 97, 27, (40, 38, 36))   # cold wick
L.rect(94, 43, 98, 46, BR_D)
L.save("scene-lamp.png")
LL = lit_light(L, 96, 26, 110, warm=(255, 222, 140))
LL.rect(94, 24, 98, 28, (255, 250, 220))
for x in range(0, 192):        # light pouring out through the panes
    for y in range(0, 46):
        LL.blend(x, y, (255, 214, 140), 0.12)
LL.save("scene-lamp-lit.png")

# ---------- Portrait: Wren, the keeper's daughter ----------
w = Canvas(48, 48)
SK, SK_D, HAIR, HAIR_D = (218, 172, 134), (182, 136, 106), (66, 42, 30), (46, 30, 22)
w.ell(24, 52, 19, 13, OIL)
w.ell(24, 52, 19, 13, OIL_D, cond=lambda x, y: x >= 30)
w.rect(20, 37, 28, 40, (226, 214, 184))                    # cream scarf
w.rect(21, 31, 27, 37, SK_D); w.rect(21, 31, 24, 37, SK)
w.ell(24, 22, 8, 10, SK)
w.ell(24, 22, 8, 10, SK_D, cond=lambda x, y: x >= 29)
w.ell(24, 15, 10, 6, HAIR, cond=lambda x, y: y <= 17)      # hair, tied back
w.rect(14, 15, 16, 26, HAIR); w.rect(32, 15, 34, 22, HAIR)
w.ell(37, 24, 3, 7, HAIR_D)                                 # the tail over her shoulder
w.rect(18, 19, 22, 19, HAIR_D); w.rect(26, 19, 30, 19, HAIR_D)   # level brows
w.rect(19, 21, 21, 22, (250, 246, 240)); w.rect(27, 21, 29, 22, (250, 246, 240))
w.set(20, 22, (52, 78, 70)); w.set(28, 22, (52, 78, 70))  # grey-green eyes, watching
w.set(20, 21, INK); w.set(28, 21, INK)
w.set(24, 25, SK_D); w.set(24, 26, SK_D)
w.rect(22, 29, 26, 29, (164, 92, 82))
for fx, fy in ((19, 25), (21, 26), (28, 25), (30, 26)):
    w.set(fx, fy, (196, 132, 100))                          # freckles
w.rect(28, 26, 31, 27, (120, 110, 104))                     # a smudge of soot on her cheek
w.outline(INK)
bg = Canvas(48, 48)
bg.rect(0, 0, 47, 47, (70, 62, 58))
for y in range(0, 48, 6):
    for x in range(0, 48):
        if (x + (y // 6) * 6) % 12 == 0 or y % 6 == 0:
            bg.set(x, y, (56, 50, 48))
w.under(bg)
w.save("portrait-wren.png")

# ---------- Portrait: Keeper Brannick ----------
b = Canvas(48, 48)
SK, SK_D = (208, 160, 128), (172, 124, 98)
NV, NV_D = (44, 58, 100), (30, 40, 74)
WH, WH_D = (236, 234, 228), (198, 196, 190)
b.ell(24, 52, 21, 14, NV)
b.ell(24, 52, 21, 14, NV_D, cond=lambda x, y: x >= 30)
for x in range(6, 44, 3):
    b.set(x, 41, NV_D)                                      # cable-knit
b.ell(24, 22, 10, 11, SK)
b.ell(24, 22, 10, 11, SK_D, cond=lambda x, y: x >= 30)
b.ell(24, 33, 10, 7, WH, cond=lambda x, y: y >= 27)         # big white beard
b.ell(24, 33, 10, 7, WH_D, cond=lambda x, y: y >= 27 and x >= 29)
b.rect(20, 28, 28, 28, WH)                                  # moustache
b.ell(24, 12, 11, 5, WH, cond=lambda x, y: y <= 13)         # white hair
b.rect(13, 13, 35, 15, (232, 226, 212))                     # bandage round the head
b.set(30, 14, (170, 60, 50)); b.set(31, 14, (170, 60, 50))  # where it bled through
b.rect(17, 18, 22, 19, WH_D); b.rect(26, 18, 31, 19, WH_D)  # bushy brows
b.rect(18, 21, 21, 21, INK); b.rect(27, 21, 30, 21, INK)    # narrowed eyes
b.rect(23, 23, 25, 26, SK_D)                                # big nose
b.set(25, 26, (190, 110, 96))
b.outline(INK)
bg = Canvas(48, 48)
bg.rect(0, 0, 47, 47, (84, 80, 76))
for y in range(0, 48, 5):
    for x in range(0, 48):
        if (x + (y // 5) * 6) % 12 == 0 or y % 5 == 0:
            bg.set(x, y, (68, 64, 62))
b.under(bg)
b.save("portrait-brannick.png")
