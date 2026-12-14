# Port Vael town map, 192 x 108. Runs inside make_sprites.py (shares Canvas and helpers).
# Place markers and labels are drawn by the game on top, so none are painted here.

m = Canvas(192, 108)
SEA, SEA_D, WAVE = (24, 36, 54), (20, 30, 46), (40, 58, 80)
LAND, LAND_D, LAND_L = (56, 62, 48), (48, 54, 42), (70, 76, 58)
SAND, CLIFF, CLIFF_D = (122, 110, 84), (92, 80, 70), (64, 56, 50)
TOWN, ROOF, ROOF_D, SLATE = (74, 70, 60), (128, 72, 56), (96, 54, 44), (82, 88, 98)
STONE, STONE_D, COBBLE = (118, 114, 106), (84, 82, 78), (104, 98, 86)
ROAD, GORSE, GORSE_L = (150, 134, 100), (78, 92, 46), (112, 118, 52)

def h(x, y):
    return ((x * 73856093) ^ (y * 19349663) ^ (x * y * 83492791)) & 255

# Sea, with a few rows of wave marks.
for y in range(108):
    for x in range(192):
        m.set(x, y, SEA_D if h(x, y) < 40 else SEA)
for y in range(60, 106, 5):
    for x in range((y * 7) % 13, 192, 17):
        m.rect(x, y, x + 2, y, WAVE)

# Land: the main shore, Gull Head's headland, and the harbour basin cut out of it.
def on_land(x, y):
    main = ((x - 92) / 132.0) ** 2 + ((y + 14) / 84.0) ** 2 <= 1.0
    head = ((x - 170) / 26.0) ** 2 + ((y - 26) / 15.0) ** 2 <= 1.0
    basin = ((x - 92) / 20.0) ** 2 + ((y - 76) / 9.0) ** 2 <= 1.0
    return (main or head) and not basin
for y in range(108):
    for x in range(192):
        if on_land(x, y):
            m.set(x, y, LAND_D if h(x, y) < 60 else LAND)
            if h(x, y) > 246:
                m.set(x, y, LAND_L)
# Shoreline: cliffs to the east, sand elsewhere.
for y in range(108):
    for x in range(192):
        if on_land(x, y) and any(not on_land(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < 192 and 0 <= y + dy < 108):
            m.set(x, y, CLIFF if x > 124 else SAND)
            if x > 124 and on_land(x, y - 1):
                m.set(x, y + 1, CLIFF_D)

# Harbour: the quay wall along the basin, and a pier into it.
for x in range(66, 116):
    for y in range(64, 80):
        if on_land(x, y) and not on_land(x, y + 2):
            m.set(x, y, STONE); m.set(x, y - 1, STONE_D)
m.rect(100, 68, 102, 80, STONE); m.rect(103, 68, 103, 80, STONE_D)
m.rect(84, 74, 90, 75, (100, 74, 52))  # rowing boat
# The brig at anchor.
m.rect(34, 92, 46, 94, (70, 50, 36)); m.rect(35, 95, 45, 95, (52, 38, 28))
m.rect(39, 84, 39, 91, (90, 74, 58)); m.rect(43, 86, 43, 91, (90, 74, 58))
m.set(43, 85, (240, 200, 120))

# Roads, as dotted lines between the places.
def road(pts):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
            if i % 3 != 2:
                m.set(x, y, ROAD)
road([(62, 50), (76, 52), (90, 55)])
road([(94, 61), (93, 64), (92, 66)])
road([(104, 66), (118, 62), (130, 54), (138, 46), (146, 40)])
road([(146, 40), (156, 34), (164, 29)])

# Town: rooftops around the market, keeping the roads clear.
import random
rnd = random.Random(7)
spots = []
for _ in range(220):
    x, y = rnd.randint(40, 128), rnd.randint(26, 64)
    if not on_land(x, y + 6) or (84 <= x <= 108 and 48 <= y <= 62):
        continue
    if any(abs(x - a) < 6 and abs(y - b) < 5 for a, b in spots):
        continue
    near_road = any(m.get(x + dx, y + dy)[:3] == ROAD for dx in range(-1, 6) for dy in range(-1, 4) if 0 <= x + dx < 192 and 0 <= y + dy < 108)
    if near_road:
        continue
    spots.append((x, y))
for x, y in spots[:34]:
    c = ROOF if (x + y) % 3 else SLATE
    m.rect(x, y, x + 4, y + 2, c)
    m.rect(x, y + 2, x + 4, y + 2, ROOF_D if c == ROOF else (62, 66, 74))
    if (x * y) % 5 == 0:
        m.set(x + 2, y + 3, (226, 180, 96))  # a lit window

# The Salt Market square, with its striped stall.
m.rect(86, 49, 106, 61, COBBLE)
for y in range(49, 62, 2):
    for x in range(86 + (y % 4) // 2, 107, 3):
        m.set(x, y, STONE_D)
for x in range(96, 104):
    m.set(x, 52, (200, 70, 60) if x % 2 else (230, 220, 200))
m.set(91, 55, (240, 200, 120))  # the lamp post

# The Drowned Anchor: a big roof with a warm window and a chimney.
m.rect(54, 44, 66, 49, ROOF); m.rect(54, 49, 66, 49, ROOF_D)
m.rect(63, 41, 64, 43, STONE_D)
m.set(57, 50, (240, 190, 100)); m.set(61, 50, (240, 190, 100))

# Gorse along the cliff path.
for i in range(60):
    x, y = rnd.randint(120, 168), rnd.randint(30, 60)
    if on_land(x, y) and m.get(x, y)[:3] in (LAND, LAND_D, LAND_L):
        m.set(x, y, GORSE_L if i % 3 == 0 else GORSE)

# Gull Head lighthouse, dark.
m.rect(172, 18, 174, 26, (200, 196, 186)); m.rect(174, 18, 174, 26, (150, 146, 138))
m.rect(171, 16, 175, 17, (60, 60, 66)); m.set(173, 15, (60, 60, 66))
m.rect(170, 27, 176, 28, STONE_D)

# Fog: thick to the north-east, drifting over Gull Head, thin at the map edges.
for y in range(108):
    for x in range(192):
        a = 0.0
        a = max(a, min(0.62, ((x - 140) / 52.0) * 0.5 + ((30 - y) / 30.0) * 0.35))
        edge = min(x, 191 - x, y, 107 - y)
        if edge < 8:
            a = max(a, (8 - edge) / 8.0 * 0.45)
        if a > 0:
            m.blend(x, y, (150, 160, 172), a * (0.85 + h(x, y) / 255.0 * 0.3))

# Compass mark, top left.
CX, CY = 14, 14
for d in range(-5, 6):
    m.set(CX + d, CY, (180, 170, 140)); m.set(CX, CY + d, (180, 170, 140))
m.rect(CX - 1, CY - 6, CX + 1, CY - 4, (230, 169, 79))  # north

m.save("map-port-vael.png")
