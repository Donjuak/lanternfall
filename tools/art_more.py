# Extra Port Vael art. Runs inside make_sprites.py (shares Canvas, INK, helpers).

def sky(cv, horizon):
    bands = [(30, 32, 52), (42, 40, 66), (62, 50, 80), (92, 62, 90), (128, 78, 92), (168, 100, 92)]
    step = max(1, horizon // len(bands))
    for y in range(horizon):
        i = min(y // step, len(bands) - 1)
        for x in range(cv.w):
            c = bands[i]
            if y % step >= step - 2 and i + 1 < len(bands) and (x + y) % 2 == 0:
                c = bands[i + 1]
            cv.set(x, y, c)

def sea(cv, y0, y1):
    for y in range(y0, y1):
        for x in range(cv.w):
            cv.set(x, y, (30, 46, 62) if y > y0 + 2 else (40, 54, 72))
    for y in range(y0 + 1, y1 - 1, 2):
        for x in range((y * 13) % 9, cv.w, 11 + (y % 3)):
            cv.rect(x, y, x + 2, y, (54, 78, 98))

def figure(cv, x, top, coat, hair, skin=(196, 150, 118)):
    cv.rect(x, top + 4, x + 3, top + 12, coat)
    cv.rect(x + 1, top + 1, x + 2, top + 3, skin)
    cv.rect(x, top, x + 3, top, hair)

# ---------- Portrait: Pell, the sleepy watchman ----------
p = Canvas(48, 48)
NAVY, NAVY_D, NAVY_L = (54, 66, 112), (38, 46, 84), (80, 94, 140)
SK, SK_D = (214, 170, 136), (172, 128, 100)
BR = (210, 170, 70)
p.ell(24, 52, 20, 14, NAVY)
p.ell(24, 52, 20, 14, NAVY_D, cond=lambda x, y: x >= 29)
p.rect(17, 36, 31, 39, NAVY_L)
p.rect(24, 40, 24, 47, NAVY_D)
for by in (42, 46):
    p.set(22, by, BR); p.set(26, by, BR)
p.rect(21, 31, 27, 36, SK_D); p.rect(21, 31, 23, 36, SK)
p.ell(24, 22, 9, 11, SK)
p.ell(24, 22, 9, 11, SK_D, cond=lambda x, y: x >= 30)
p.ell(24, 22, 9, 11, (176, 132, 104), cond=lambda x, y: y >= 27 and (x + y) % 2 == 0)
p.ell(24, 14, 11, 6, (40, 36, 42), cond=lambda x, y: y <= 15)
p.rect(12, 15, 36, 16, (32, 28, 34))
p.rect(23, 10, 25, 12, BR)
p.rect(15, 17, 16, 24, (92, 62, 42)); p.rect(32, 17, 33, 24, (92, 62, 42))
p.rect(18, 21, 21, 21, (92, 62, 42)); p.rect(27, 21, 30, 21, (92, 62, 42))
p.rect(19, 23, 21, 23, INK); p.rect(27, 23, 29, 23, INK)
p.set(24, 25, SK_D); p.set(24, 26, SK_D)
p.rect(22, 29, 26, 29, (150, 96, 84))
p.outline(INK)
bg = Canvas(48, 48)
bg.rect(0, 0, 47, 47, (40, 52, 70))
for x in range(0, 48, 2):
    for y in range((x * 7) % 11, 46, 13):
        bg.set(x, y, (56, 70, 92)); bg.set(x, y + 1, (56, 70, 92))
p.under(bg)
p.save("portrait-pell.png")

# ---------- Portrait: Ma Teague, keeper of the Drowned Anchor ----------
t = Canvas(48, 48)
DRESS, DRESS_D = (72, 104, 72), (52, 78, 54)
HAIR, HAIR_D = (184, 88, 46), (140, 62, 34)
SK, SK_D = (218, 168, 132), (176, 124, 96)
t.ell(24, 52, 21, 14, DRESS)
t.ell(24, 52, 21, 14, DRESS_D, cond=lambda x, y: x >= 30)
t.rect(16, 41, 32, 47, (224, 216, 194))
t.rect(16, 41, 32, 41, (190, 182, 160))
t.line(17, 41, 19, 36, (224, 216, 194)); t.line(31, 41, 29, 36, (224, 216, 194))
t.rect(21, 32, 27, 37, SK_D); t.rect(21, 32, 23, 37, SK)
t.ell(24, 23, 10, 11, SK)
t.ell(24, 23, 10, 11, SK_D, cond=lambda x, y: x >= 31)
t.ell(24, 15, 11, 7, HAIR, cond=lambda x, y: y <= 17)
t.ell(24, 15, 11, 7, HAIR_D, cond=lambda x, y: y <= 17 and x >= 30)
t.ell(24, 7, 5, 4, HAIR)
t.ell(24, 7, 5, 4, HAIR_D, cond=lambda x, y: x >= 26)
t.line(19, 13, 22, 10, (176, 166, 156))
t.rect(13, 16, 14, 25, HAIR); t.rect(34, 16, 35, 23, HAIR_D)
for cx in (19, 20, 28, 29):
    t.set(cx, 26, (206, 112, 100))
t.rect(19, 22, 20, 22, INK); t.rect(28, 22, 29, 22, INK)
t.rect(18, 20, 21, 20, HAIR_D); t.rect(27, 20, 30, 20, HAIR_D)
t.set(24, 24, SK_D); t.set(24, 25, SK_D)
for mx, my in ((21, 29), (22, 30), (23, 30), (24, 30), (25, 30), (26, 30), (27, 29)):
    t.set(mx, my, (146, 82, 72))
t.set(13, 27, BR); t.set(35, 27, BR)
t.outline(INK)
bg = Canvas(48, 48)
for y in range(48):
    for x in range(48):
        bg.set(x, y, (74, 50, 36) if (x // 6) % 2 == 0 else (82, 56, 40))
for x in range(48):
    bg.set(x, 40, (58, 38, 28))
t.under(bg)
t.save("portrait-teague.png")

# ---------- Scene: the Quay ----------
q = Canvas(192, 72)
sky(q, 34)
sea(q, 34, 54)
for cx, cy, rx in ((50, 6, 30), (140, 10, 36)):
    q.ell(cx, cy, rx, 2.5, (38, 36, 58))
# a ship at anchor
q.poly([(92, 30), (124, 30), (120, 35), (96, 35)], (30, 26, 36))
q.rect(102, 10, 102, 30, (30, 26, 36)); q.rect(114, 14, 114, 30, (30, 26, 36))
q.rect(98, 16, 106, 16, (30, 26, 36)); q.rect(110, 19, 118, 19, (30, 26, 36))
q.set(116, 27, (236, 178, 92))
# rowing boat
q.poly([(34, 46), (78, 46), (72, 53), (40, 53)], (104, 72, 46))
q.rect(36, 46, 76, 46, (136, 100, 64))
q.rect(52, 44, 53, 46, (84, 58, 38))
q.line(78, 46, 94, 55, (150, 136, 100))
# quay stones
for y in range(54, 72):
    for x in range(192):
        c = (86, 82, 80) if ((x // 8 + y // 4) % 2 == 0) else (96, 92, 88)
        if y % 4 == 0 or (x + (y // 4) * 4) % 8 == 0:
            c = (62, 58, 58)
        q.set(x, y, c)
q.rect(0, 54, 191, 54, (118, 112, 106))
# bollard
q.rect(118, 48, 123, 58, (40, 36, 40)); q.rect(117, 47, 124, 48, (56, 52, 56))
# coil of tarred rope
# net drying on poles
q.rect(152, 36, 153, 60, (84, 58, 38)); q.rect(184, 36, 185, 60, (84, 58, 38))
for y in range(38, 56):
    for x in range(154, 184):
        if x % 4 == 0 or y % 4 == 0:
            q.set(x, y, (168, 152, 110))
for x in range(156, 184, 7):
    q.set(x, 38, (204, 92, 60))
# Pell, leaning on the harbour wall
figure(q, 104, 42, (54, 66, 112), (40, 36, 42), (214, 170, 136))
q.set(105, 43, (30, 24, 24)); q.set(106, 43, (30, 24, 24))
# stair to the cliff path on the right
for i in range(6):
    q.rect(186 + i, 50 - i * 3, 191, 53 - i * 3, (110, 104, 98))
q.save("scene-quay.png")

# ---------- Scene: the Drowned Anchor, inside ----------
d = Canvas(192, 72)
for y in range(0, 50):
    for x in range(192):
        c = (78, 52, 36) if (x // 6) % 2 == 0 else (88, 60, 42)
        if x % 6 == 0:
            c = (60, 40, 28)
        d.set(x, y, c)
d.rect(0, 0, 191, 3, (52, 34, 24))
for y in range(50, 72):
    for x in range(192):
        d.set(x, y, (62, 42, 30) if (x + (y // 3) * 5) % 16 else (48, 32, 24))
d.rect(0, 50, 191, 50, (44, 30, 22))
# hearth
d.rect(8, 22, 50, 64, (96, 90, 88))
for y in range(22, 64, 4):
    for x in range(8 + (y // 4 % 2) * 4, 50, 8):
        d.rect(x, y, x, y + 3, (70, 66, 64))
d.rect(8, 22, 50, 24, (120, 114, 108))
d.rect(16, 40, 42, 64, (30, 22, 20))
d.poly([(18, 64), (22, 50), (26, 56), (29, 44), (33, 55), (37, 49), (40, 64)], (232, 120, 44))
d.poly([(22, 64), (26, 56), (29, 50), (32, 57), (35, 64)], (252, 206, 96))
# window with night rain
d.rect(98, 10, 116, 28, (44, 30, 22))
d.rect(100, 12, 114, 26, (36, 48, 72))
d.rect(107, 12, 107, 26, (44, 30, 22)); d.rect(100, 19, 114, 19, (44, 30, 22))
for x in range(101, 114, 3):
    d.set(x, 14 + x % 4, (90, 110, 140)); d.set(x, 22 + x % 3, (90, 110, 140))
# notice board
d.rect(62, 12, 88, 30, (150, 110, 70))
d.rect(62, 12, 88, 12, (112, 80, 50))
for nx, ny in ((65, 15), (73, 14), (80, 17), (66, 22), (76, 23)):
    d.rect(nx, ny, nx + 5, ny + 5, (226, 214, 184))
    d.set(nx + 2, ny, (170, 50, 50))
# shelves of bottles behind the bar
for sy in (18, 30):
    d.rect(126, sy, 188, sy + 1, (60, 40, 28))
    for bx in range(128, 188, 4):
        col = [(62, 110, 70), (120, 60, 50), (170, 140, 70), (70, 90, 130)][(bx // 4) % 4]
        d.rect(bx, sy - 5, bx + 1, sy - 1, col)
        d.set(bx, sy - 6, col)
# Ma Teague behind the counter
# A round, red-haired woman in a green dress and cream apron, leaning on the bar, a rag in one hand.
SKN, SKN_D, HAIR, HAIR_D = (222, 170, 134), (186, 134, 104), (190, 84, 44), (150, 62, 34)
DRESS, DRESS_D, APRON = (70, 104, 74), (52, 80, 58), (226, 216, 192)
d.rect(149, 35, 160, 44, DRESS); d.rect(158, 35, 160, 44, DRESS_D)   # body and shoulders
d.rect(152, 36, 157, 44, APRON); d.rect(152, 36, 157, 36, (200, 190, 168))
d.rect(147, 41, 150, 43, DRESS); d.rect(159, 41, 162, 43, DRESS_D)   # arms down to the counter
d.rect(146, 43, 148, 44, SKN); d.rect(161, 43, 163, 44, SKN_D)       # hands
d.rect(163, 42, 166, 44, (214, 206, 188))                             # the polishing rag
d.rect(153, 33, 156, 34, SKN_D)                                       # neck
d.rect(151, 27, 158, 33, SKN); d.rect(157, 28, 158, 33, SKN_D)        # face
d.set(153, 30, (40, 30, 30)); d.set(156, 30, (40, 30, 30))           # eyes
d.rect(154, 32, 155, 32, (170, 96, 86))                               # mouth
d.set(152, 31, (226, 140, 120)); d.set(157, 31, (210, 128, 110))     # cheeks
d.rect(150, 25, 159, 27, HAIR); d.rect(150, 27, 150, 30, HAIR); d.rect(159, 27, 159, 30, HAIR_D)
d.rect(152, 22, 157, 24, HAIR); d.rect(156, 22, 157, 24, HAIR_D)      # the bun
# bar counter
d.rect(122, 44, 191, 64, (104, 68, 42))
d.rect(122, 44, 191, 46, (140, 98, 62))
for x in range(126, 191, 12):
    d.rect(x, 48, x, 63, (80, 52, 32))
# table with a tankard
d.rect(64, 50, 104, 52, (120, 82, 50)); d.rect(66, 53, 67, 62, (84, 56, 36)); d.rect(101, 53, 102, 62, (84, 56, 36))
# cat by the hearth
d.rect(52, 59, 58, 62, (40, 34, 36)); d.rect(52, 57, 54, 59, (40, 34, 36)); d.set(52, 56, (40, 34, 36)); d.set(54, 56, (40, 34, 36))
d.set(53, 58, (220, 200, 90))
# door back out to the market
d.rect(110, 30, 120, 50, (58, 38, 26)); d.rect(111, 31, 119, 49, (96, 64, 40)); d.set(118, 41, (200, 160, 70))
# warm light
for y in range(0, 72):
    for x in range(0, 100):
        dd = ((x - 29) ** 2 + ((y - 52) * 1.1) ** 2) ** 0.5
        if dd < 46:
            d.blend(x, y, (250, 170, 80), 0.22 * (1 - dd / 46))
d.save("scene-tavern.png")

# ---------- Scene: the cliff path ----------
c = Canvas(192, 72)
sky(c, 40)
sea(c, 40, 72)
# distant headland and the dark lighthouse
c.poly([(130, 40), (140, 32), (170, 30), (191, 34), (191, 40)], (38, 34, 54))
c.rect(160, 16, 164, 31, (52, 46, 66))
for y in range(18, 31, 4):
    c.rect(160, y, 164, y + 1, (70, 58, 76))
c.rect(159, 12, 165, 15, (30, 28, 42)); c.poly([(158, 12), (162, 8), (166, 12)], (30, 28, 42))
# the cliff and gorse
c.poly([(0, 30), (30, 28), (70, 34), (110, 44), (130, 56), (140, 72), (0, 72)], (52, 64, 54))
c.poly([(0, 40), (40, 38), (90, 46), (120, 60), (126, 72), (0, 72)], (44, 56, 46))
for gx, gy in ((14, 36), (30, 40), (52, 44), (74, 50), (22, 52), (96, 58)):
    c.ell(gx, gy, 6, 3, (62, 84, 58))
    for k in range(0, 10, 3):
        c.set(gx - 4 + k, gy - 1 + (k % 2), (226, 196, 70))
# the path winding up
c.poly([(0, 66), (30, 60), (60, 58), (90, 54), (112, 50), (116, 52), (94, 58), (62, 63), (30, 68), (0, 72)], (124, 108, 84))
# signpost
c.rect(62, 40, 63, 58, (84, 58, 38)); c.rect(56, 41, 72, 44, (120, 86, 54)); c.set(72, 42, (120, 86, 54))
# loose rocks
# the Guild's iron gate across the path to Gull Head, chained and padlocked
IRON, IRON_D = (58, 56, 62), (36, 34, 40)
c.rect(102, 36, 103, 54, IRON_D); c.rect(116, 34, 117, 52, IRON_D)          # posts
c.rect(101, 35, 104, 36, IRON); c.rect(115, 33, 118, 34, IRON)
for gx in range(105, 116, 2):
    c.line(gx, 38 - (gx - 104) // 6, gx, 52 - (gx - 104) // 6, IRON)     # bars
c.line(104, 39, 115, 37, IRON); c.line(104, 50, 115, 48, IRON)          # rails
c.line(104, 44, 115, 42, (120, 112, 96))                                 # the chain
c.rect(109, 43, 111, 46, (176, 150, 80)); c.set(110, 46, (120, 96, 50))  # brass padlock
# rocks the gate-post is set into: a way round, for someone with a rope
for rx, ry, rr in ((92, 40, 6), (86, 36, 5), (96, 34, 4)):
    c.ell(rx, ry, rr, rr * 0.7, (82, 80, 78)); c.ell(rx - 1, ry - 1, rr * 0.6, rr * 0.4, (104, 100, 96))
c.save("scene-cliff.png")
lit_light(c, 162, 13, 30, beam_to=(60, 2), width=9).save("scene-cliff-lit.png")
