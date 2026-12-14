// Module: Port Vael, the Salt Isles. Milestone 1 slice: four places, three people, a dozen things.
// Scene coordinates are in scene pixels (192 x 72). `hot` is a clickable area of the painting;
// `spot` is where an item's icon is drawn on the scene.
window.LF = window.LF || {};

LF.MODULE = {
  id: 'port-vael',
  title: 'Port Vael',
  shard: 'The Salt Isles',
  // The town map. Places sit on it by their own map field; marks are places not yet open.
  map: { image: 'map-port-vael.png', w: 192, h: 108, marks: [
    { id: 'gull-head', name: 'Gull Head', x: 173, y: 24, fog: true, text: 'The dark lighthouse, out in the fog. Not yet.' }] },
  start: { place: 'salt-market', t: 2 * 1440 + 18 * 60 + 30, weather: 'rain' },
  player: {
    name: 'You', approaches: { might: 1, grace: 1, wits: 2, heart: 0 }, harm: 0, fed: 240, carry: 20
  },

  entities: [
    // ---------------- Places ----------------
    { id: 'salt-market', kind: 'place', name: 'The Salt Market', scene: 'scene-salt-market.png', outdoor: true, lamp: true,
      map: { x: 96, y: 55 }, sound: { sea: 0.35, gulls: 0.5, murmur: 0.15, wind: 0.15 },
      glows: [{ x: 99, y: 33, r: 22 }],
      text: 'A cobbled square by the harbour, roofed with torn awnings. Rain drums on canvas, and everything smells of tar and cod.' },
    { id: 'quay', kind: 'place', name: 'The Quay', scene: 'scene-quay.png', outdoor: true,
      map: { x: 101, y: 69 }, sound: { sea: 0.85, gulls: 1, wind: 0.25, creak: 0.7 },
      text: 'Wet stone and slack mooring lines. A brig rides at anchor beyond the harbour mouth, showing a single light.' },
    { id: 'drowned-anchor', kind: 'place', name: 'The Drowned Anchor', scene: 'scene-tavern.png', outdoor: false,
      map: { x: 60, y: 46 }, sound: { murmur: 0.6, fire: 0.7, clinks: 1 },
      glows: [{ x: 29, y: 52, r: 40 }],
      text: 'Low beams, a roaring hearth and the hum of people who have nowhere better to be. Rain streams down the window.' },
    { id: 'cliff-path', kind: 'place', name: 'The Cliff Path', scene: 'scene-cliff.png', outdoor: true,
      map: { x: 140, y: 47 }, sound: { sea: 0.55, wind: 0.85, gulls: 0.3 },
      text: 'A muddy path climbs through gorse along the cliffs. Far ahead, the lighthouse on Gull Head stands black against the sky.' },

    // ---------------- Paths ----------------
    { id: 'x-market-quay', kind: 'exit', loc: 'salt-market', to: 'quay', mins: 5, name: 'Down to the quay', hot: { x: 0, y: 44, w: 12, h: 28 } },
    { id: 'x-market-tavern', kind: 'exit', loc: 'salt-market', to: 'drowned-anchor', mins: 3, name: 'Into the Drowned Anchor', hot: { x: 180, y: 46, w: 12, h: 26 } },
    { id: 'x-quay-market', kind: 'exit', loc: 'quay', to: 'salt-market', mins: 5, name: 'Up to the Salt Market', hot: { x: 0, y: 54, w: 14, h: 18 } },
    { id: 'x-quay-cliff', kind: 'exit', loc: 'quay', to: 'cliff-path', mins: 15, name: 'Climb the cliff stair', hot: { x: 186, y: 34, w: 6, h: 20 } },
    { id: 'x-tavern-market', kind: 'exit', loc: 'drowned-anchor', to: 'salt-market', mins: 3, name: 'Out to the Salt Market', hot: { x: 110, y: 30, w: 11, h: 21 } },
    { id: 'x-cliff-quay', kind: 'exit', loc: 'cliff-path', to: 'quay', mins: 15, name: 'Down to the quay', hot: { x: 0, y: 62, w: 14, h: 10 } },
    { id: 'x-cliff-gullhead', kind: 'exit', loc: 'cliff-path', to: null, mins: 0, name: 'On to Gull Head', hot: { x: 108, y: 44, w: 14, h: 10 },
      blocked: 'The path climbs on into the fog. Gull Head is the next chapter, and it has not surfaced yet.' },

    // ---------------- The Salt Market ----------------
    { id: 'orsa', kind: 'npc', loc: 'salt-market', name: 'Orsa', proper: true, portrait: 'portrait-orsa.png', role: 'Fishmonger',
      tags: ['person', 'wary', 'sailor', 'one-eyed'], hot: { x: 148, y: 44, w: 7, h: 10 },
      text: 'Fifty winters on the docks, by the look of her. A leather eyepatch, a braid the colour of sea fog, and a gutting knife that never stops moving.',
      greet: ['“Buying, or hiding from the harbour watch? Either way, stand out of my light.”',
        '“Cod is two silver. Questions cost extra.”',
        '“That lighthouse has been dark nine nights. Nobody’s been up to look. Nobody’s paid to.”'],
      alarm: '“Fire! Get water, you fools!”', saw: 'Orsa’s one eye follows you.' },
    { id: 'stall', kind: 'fixture', loc: 'salt-market', name: 'Fish stall', tags: ['structure', 'container', 'wood', 'wet'],
      owner: 'orsa', hot: { x: 136, y: 52, w: 43, h: 9 }, burnTime: 40, covered: true,
      text: 'A trestle table of grey ice and staring cod.' },
    { id: 'awning', kind: 'fixture', loc: 'salt-market', name: 'Striped awning', tags: ['structure', 'cloth', 'wet'],
      owner: 'orsa', hot: { x: 128, y: 37, w: 58, h: 7 }, burnTime: 30,
      text: 'Red and cream canvas, torn in the middle and sagging with rain.' },
    { id: 'lamp-post', kind: 'fixture', loc: 'salt-market', name: 'Lamp post', tags: ['structure', 'iron', 'fire', 'light'],
      hot: { x: 95, y: 30, w: 8, h: 32 },
      text: 'A whale-oil lamp, freshly trimmed. Someone in this town still pays the lamplighter.' },
    { id: 'market-gullhead', kind: 'scenery', loc: 'salt-market', name: 'Gull Head Light', proper: true, tags: ['structure', 'old'],
      hot: { x: 19, y: 10, w: 10, h: 26 },
      text: 'The lighthouse on Gull Head, out across the water. It should be burning. It has been dark for nine nights.' },
    { id: 'cod', kind: 'item', loc: 'stall', name: 'Salt cod', icon: 'fish', tags: ['food', 'sea'], weight: 1, value: 2, owner: 'orsa',
      text: 'Yesterday’s catch. Orsa’s mark is cut into the tail.' },
    { id: 'cobble', kind: 'fixture', loc: 'salt-market', name: 'Loose cobblestone', tags: ['stone', 'container'], states: { hidden: 1 }, hot: { x: 56, y: 63, w: 10, h: 6 },
      text: 'One cobble sits proud of the others. Someone lifts it often.', foundText: 'A loose cobblestone. Underneath, a hollow.' },
    { id: 'stash-silver', kind: 'item', loc: 'cobble', name: 'Silver', icon: 'silver', tags: ['valuable', 'metal'], count: 3, weight: 0, value: 1,
      text: 'Three Vael marks, hidden under a cobble. Someone’s savings.', stack: 'silver' },

    // ---------------- The Quay ----------------
    { id: 'pell', kind: 'npc', loc: 'quay', name: 'Pell', proper: true, portrait: 'portrait-pell.png', role: 'Harbour watchman',
      tags: ['person', 'sleepy', 'lazy'], states: { dozing: 1 }, hot: { x: 103, y: 41, w: 6, h: 14 },
      text: 'A young watchman in a navy coat, propped against the harbour wall. His eyes are mostly closed.',
      greet: ['“Mm? Nothing to see, nothing to report. Move along.”',
        '“The watch says no loitering. I say it’s raining. Loiter all you like.”',
        '“If you’re going up to Gull Head, you didn’t hear it from me.”'],
      wake: 'Pell jerks awake. “I wasn’t asleep.”',
      alarm: '“Fire on the quay! Somebody ring the bell!”', saw: 'Pell blinks at you, suddenly very awake.' },
    { id: 'rope', kind: 'item', loc: 'quay', name: 'Tarred rope', icon: 'rope', tags: ['tool', 'hemp', 'tar'], weight: 2, value: 3,
      spot: { x: 132, y: 54 }, cutInto: { tpl: 'rope-short', count: 2 },
      text: 'Thirty feet of hemp, black with tar. Smells like every ship you have ever boarded.' },
    { id: 'net', kind: 'fixture', loc: 'quay', name: 'Fishing net', tags: ['hemp', 'wet'], hot: { x: 154, y: 37, w: 30, h: 20 }, burnTime: 25,
      text: 'A great net hung out to dry, which in this weather it never will.' },
    { id: 'boat', kind: 'fixture', loc: 'quay', name: 'Rowing boat', tags: ['container', 'wood', 'wet'], hot: { x: 34, y: 44, w: 45, h: 10 }, burnTime: 60,
      text: 'A battered rowing boat, half full of rainwater. The name GANNET’S CHILD is painted on the stern.' },
    { id: 'oar', kind: 'item', loc: 'boat', name: 'Oar', icon: null, tags: ['tool', 'wood', 'heavy', 'wet'], weight: 3, value: 2,
      text: 'A long ash oar, worn smooth at the grip.' },
    { id: 'bollard', kind: 'fixture', loc: 'quay', name: 'Iron bollard', tags: ['iron', 'heavy'], hot: { x: 117, y: 46, w: 8, h: 13 },
      text: 'Cold iron, scarred by a hundred mooring lines.' },
    { id: 'harbour', kind: 'fixture', loc: 'quay', name: 'Harbour water', tags: ['water', 'sea'], hot: { x: 80, y: 36, w: 70, h: 16 },
      text: 'Black water, slapping against the stones.' },
    { id: 'brig', kind: 'scenery', loc: 'quay', name: 'The brig Gannet', proper: true, tags: ['structure', 'wood', 'sea'], hot: { x: 92, y: 9, w: 33, h: 26 },
      text: 'A two-masted brig at anchor, one lantern burning aft. Nobody has rowed out to her all day.' },

    // ---------------- The Drowned Anchor ----------------
    { id: 'teague', kind: 'npc', loc: 'drowned-anchor', name: 'Ma Teague', proper: true, portrait: 'portrait-teague.png', role: 'Keeper of the Drowned Anchor',
      tags: ['person', 'warm', 'nosy'], hot: { x: 147, y: 22, w: 16, h: 22 },
      text: 'Round, red-haired and missing nothing. She polishes the same tankard every time you look at her.',
      greet: ['“Sit, dry off, drink something. You look half drowned.”',
        '“Rum’s three silver. The fire’s free.”',
        '“Strangers walk out of that fog more often lately. You’re the third this month.”'],
      alarm: '“Not in my house! Water, now!”', saw: 'Ma Teague stops polishing.' },
    { id: 'hearth', kind: 'fixture', loc: 'drowned-anchor', name: 'Hearth', tags: ['structure', 'stone', 'fire', 'light'], hot: { x: 8, y: 22, w: 43, h: 43 },
      text: 'A great stone hearth with a fire you could roast a sheep in.' },
    { id: 'notice-board', kind: 'fixture', loc: 'drowned-anchor', name: 'Notice board', tags: ['document', 'wood'], hot: { x: 62, y: 12, w: 27, h: 19 },
      text: 'Notices pinned on cork: WANTED, A KEEPER FOR GULL HEAD LIGHT, APPLY TO THE HARBOUR GUILD. Another: LOST AT SEA, THE MERROW, ALL HANDS. A third has been torn away, leaving only a red wax anchor.' },
    { id: 'bar', kind: 'fixture', loc: 'drowned-anchor', name: 'Bar counter', tags: ['structure', 'wood'], hot: { x: 122, y: 44, w: 70, h: 21 },
      text: 'Dark oak, sticky with a century of spilled rum.' },
    { id: 'shelves', kind: 'fixture', loc: 'drowned-anchor', name: 'Shelf of bottles', tags: ['container', 'wood'], owner: 'teague', hot: { x: 126, y: 12, w: 63, h: 20 },
      text: 'Rows of bottles: rum, gin, something green.' },
    { id: 'rum', kind: 'item', loc: 'shelves', name: 'Bottle of rum', icon: 'rum', tags: ['drink', 'glass', 'spirits'], weight: 1, value: 3, owner: 'teague',
      breakInto: 'rum-puddle', text: 'Dark Vael rum. Good for courage, worse for aim.' },
    { id: 'table', kind: 'fixture', loc: 'drowned-anchor', name: 'Table', tags: ['wood'], hot: { x: 64, y: 50, w: 40, h: 13 },
      text: 'A scarred table with initials carved all over it.' },
    { id: 'tankard', kind: 'item', loc: 'drowned-anchor', name: 'Tankard of ale', icon: 'tankard', tags: ['drink', 'metal'], weight: 1, value: 1, owner: 'teague',
      spot: { x: 80, y: 42 }, text: 'Somebody left half a tankard of ale. Somebody will want it back.' },
    { id: 'cat', kind: 'npc', loc: 'drowned-anchor', name: 'Smudge', proper: true, role: 'The tavern cat', tags: ['beast', 'proud'], hot: { x: 51, y: 55, w: 9, h: 8 },
      text: 'A black cat with one yellow eye open, guarding the warmest spot in Port Vael.',
      greet: ['The cat regards you with total contempt.', 'Smudge yawns, showing every tooth.'] },

    // ---------------- The Cliff Path ----------------
    { id: 'signpost', kind: 'fixture', loc: 'cliff-path', name: 'Signpost', tags: ['wood', 'old', 'wet'], hot: { x: 55, y: 39, w: 19, h: 20 },
      text: 'GULL HEAD LIGHT, 3 MILES. Under it, freshly scratched: TURN BACK.' },
    { id: 'gorse', kind: 'fixture', loc: 'cliff-path', name: 'Gorse', tags: ['wood', 'wet'], hot: { x: 6, y: 32, w: 34, h: 12 }, burnTime: 30,
      text: 'Thick, thorny gorse with stubborn yellow flowers.' },
    { id: 'rock', kind: 'item', loc: 'cliff-path', name: 'Loose rock', icon: 'rock', tags: ['stone', 'heavy'], weight: 3, value: 0,
      spot: { x: 80, y: 56 }, text: 'A fist-sized lump of grey stone. Good for throwing.' },
    { id: 'cliff-gullhead', kind: 'scenery', loc: 'cliff-path', name: 'Gull Head Light', proper: true, tags: ['structure', 'old'], hot: { x: 157, y: 7, w: 10, h: 26 },
      text: 'Closer now. No light in the lantern room, but something moves on the gallery. A gull, perhaps.' },
    { id: 'cliff-sea', kind: 'fixture', loc: 'cliff-path', name: 'The sea below', tags: ['water', 'sea'], hot: { x: 130, y: 44, w: 62, h: 28 },
      text: 'A long drop to the surf. Whatever falls down there, the sea keeps.', far: true },

    // ---------------- Your pack ----------------
    { id: 'cutlass', kind: 'item', loc: 'pack', name: 'Rusted cutlass', icon: 'cutlass', tags: ['weapon', 'iron', 'sharp', 'old', 'sea'], weight: 2, value: 6,
      text: 'Pitted along the spine. Someone carved a tally of eleven marks into the grip.' },
    { id: 'lantern', kind: 'item', loc: 'pack', name: 'Storm lantern', icon: 'lantern', tags: ['tool', 'brass', 'glass', 'wick'], states: { lit: 1 }, weight: 2, value: 9,
      breakInto: 'glass', text: 'Brass and thick glass. It burns whale oil, and it was in your hand when you walked out of the fog.' },
    { id: 'letter', kind: 'item', loc: 'pack', name: 'Sealed letter', icon: 'letter', tags: ['document', 'paper', 'sealed'], weight: 0, value: 0,
      cutInto: { tpl: 'letter-open', count: 1 },
      text: 'Addressed to Keeper Brannick, Gull Head Light. The red wax bears the Harbour Guild’s anchor.' },
    { id: 'silver', kind: 'item', loc: 'pack', name: 'Silver', icon: 'silver', tags: ['valuable', 'metal'], count: 14, weight: 0, value: 1, stack: 'silver',
      text: 'Vael marks, clipped at the edges. Enough for a bed, a bribe or a bad decision.' },
    { id: 'bread', kind: 'item', loc: 'pack', name: 'Rye loaf', icon: 'bread', tags: ['food'], weight: 1, value: 1,
      text: 'Dense, dark and two days old.' }
  ],

  templates: {
    'rope-short': { name: 'Short rope', kind: 'item', icon: 'rope', tags: ['tool', 'hemp', 'tar'], weight: 1, value: 1, cutInto: null,
      text: 'Fifteen feet of tarred rope with a fresh-cut end.' },
    'letter-open': { name: 'Opened letter', kind: 'item', icon: 'letter', tags: ['document', 'paper'], weight: 0, value: 0,
      text: '“Brannick. The Guild will pay for no more oil after the ninth. Let the light go out, and speak of this to no one. H.”' }
  }
};
