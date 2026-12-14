# Lanternfall

An exploration RPG engine of pixel art, text and tags, set in the Drift.
The design lives in the foundation bible: https://claude.ai/artifact/TaKfHkdt311PkJnc1US2PG

## Play

**Online, on a phone or computer:** https://donjuak.github.io/lanternfall/

Or open `index.html` in a browser. It needs no install and no build step.
To serve it locally instead, run:

```bash
python3 -m http.server 8642 --directory ~/Lanternfall
```

Then open http://localhost:8642. The game saves itself in the browser after every action. **New game** starts over.

**How to play:** pick a verb at the bottom, then a target, either in the scene, in the **Here** list or in your **Pack**. The verb stays selected until you pick another.
**Map** (or the M key) shows the town and lets you travel. **Sound** turns the ambience on or off.
USE and THROW take two clicks: first the thing, then what to use it on or throw it at.
TALK to a person opens a conversation: pick a reply, or press its number.

## Milestone 1: the world core

Port Vael in the Salt Isles: chapter one, with seven places, five people, a cat, and about 45 things, all built from tags.

- **Places:** the Salt Market, the Quay, the Drowned Anchor tavern, the Cliff Path, and Gull Head Light.
- **Journal and ending:** aims appear as you learn things. The chapter ends when you finish its last aim.
- **Verbs:** look, talk, take, drop, use, search, throw, eat, go, wait.
- **Tags and reactions:** fire meets flammable and things burn. Wet things must dry first, rain can beat out flames, and fire spreads to neighbours. Sharp things cut rope and break seals, and water douses fires.
- **Checks:** 2d6 plus an approach, shown on screen. 10+ is a full success, 7 to 9 is a success at a cost, and 6 or less is a failure.
- **Time and light:** every action costs minutes. Night falls at 20:00, and dark places need a lit lantern.
- **Witnesses:** notable acts become Events, recorded with who saw them, on the Chronicle tab. From milestone 2, people react to them.

## Files

| Path | What it is |
| --- | --- |
| `content/core.js` | The rulebook as data: tags, glyphs, reactions, verbs, shared templates |
| `content/port-vael.js` | The module: places, people, things and scene hotspots |
| `content/port-vael-talk.js` | The module's conversations and topics (spoilers: don't read it if you want to play) |
| `js/engine.js` | The engine: state, tags, reactions, checks, verbs, clock, saving |
| `js/ui.js` | Draws the state and turns clicks into actions |
| `js/audio.js` | Ambient sound and effects, generated live with Web Audio |
| `css/style.css` | The look |
| `assets/` | Pixel art: scenes, portraits, item icons, verb icons, tag glyphs |
| `tools/make_sprites.py` | Draws every sprite from code (`python3 tools/make_sprites.py assets`), with `art_more.py`, `art_map.py` and `art_gullhead.py` |

Content is plain JavaScript data for now, so the game runs without a build step. The bible's YAML module format comes with the module generator in milestone 5.
