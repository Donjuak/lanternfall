// Lanternfall core rules as data: tags, glyphs, reactions, verbs and shared templates.
// A module never changes these. It only adds its own tags and entities.
window.LF = window.LF || {};
LF.VERSION = 4;

LF.CORE = {
  // Order matches assets/tags.png (9x9 glyphs, left to right).
  glyphs: ['blade', 'metal', 'old', 'sea', 'light', 'fragile', 'fire', 'edible', 'valuable', 'document', 'sealed',
    'flammable', 'wet', 'wood', 'cloth', 'stone', 'heavy', 'person', 'container', 'hidden', 'structure', 'ash', 'broken'],

  // Order matches assets/items.png (16x16 icons).
  icons: ['cutlass', 'lantern', 'rope', 'fish', 'silver', 'letter', 'bread', 'rum', 'net', 'rock', 'tankard', 'ashes', 'glass', 'fish-cooked', 'fish-burnt', 'stew'],

  // Order matches assets/verbs.png (12x12 icons).
  verbIcons: ['look', 'talk', 'take', 'give', 'use', 'search', 'throw', 'attack', 'go', 'drop', 'eat', 'wait'],

  // family: kind | material | property | state | element | social | trait | skill
  // glyph: which glyph draws it (none = text only). implies: tags it brings along.
  // quiet: an internal tag the player never sees as a chip.
  tags: {
    person: { family: 'kind', glyph: 'person' },
    beast: { family: 'kind', glyph: 'person' },
    weapon: { family: 'kind', glyph: 'blade' },
    tool: { family: 'kind' },
    food: { family: 'kind', glyph: 'edible', implies: ['edible'] },
    drink: { family: 'kind', glyph: 'edible', implies: ['edible'] },
    container: { family: 'kind', glyph: 'container' },
    document: { family: 'kind', glyph: 'document' },
    structure: { family: 'kind', glyph: 'structure' },
    scenery: { family: 'kind', quiet: true },
    place: { family: 'kind', quiet: true },

    iron: { family: 'material', glyph: 'metal', implies: ['metal'] },
    brass: { family: 'material', glyph: 'metal', implies: ['metal'] },
    metal: { family: 'material', glyph: 'metal', quiet: true },
    wood: { family: 'material', glyph: 'wood', implies: ['flammable'] },
    cloth: { family: 'material', glyph: 'cloth', implies: ['flammable', 'cuttable'] },
    hemp: { family: 'material', glyph: 'cloth', implies: ['flammable', 'cuttable'] },
    paper: { family: 'material', glyph: 'document', implies: ['flammable'] },
    stone: { family: 'material', glyph: 'stone' },
    glass: { family: 'material', glyph: 'fragile', implies: ['fragile'] },
    tar: { family: 'material', glyph: 'flammable', implies: ['flammable'] },
    spirits: { family: 'material', glyph: 'flammable', implies: ['flammable'] },

    sharp: { family: 'property', glyph: 'blade' },
    heavy: { family: 'property', glyph: 'heavy' },
    flammable: { family: 'property', glyph: 'flammable', quiet: true },
    edible: { family: 'property', glyph: 'edible', quiet: true },
    fragile: { family: 'property', glyph: 'fragile' },
    cuttable: { family: 'property', quiet: true },
    wick: { family: 'property', quiet: true },
    valuable: { family: 'social', glyph: 'valuable' },

    burning: { family: 'state', glyph: 'fire', implies: ['fire', 'light', 'heat'] },
    raw: { family: 'state' },
    cooked: { family: 'state', glyph: 'edible' },
    burnt: { family: 'state', glyph: 'ash' },
    lit: { family: 'state', glyph: 'light', implies: ['fire', 'light'] },
    wet: { family: 'state', glyph: 'wet' },
    broken: { family: 'state', glyph: 'broken' },
    charred: { family: 'state', glyph: 'ash' },
    hidden: { family: 'state', glyph: 'hidden', quiet: true },
    sealed: { family: 'state', glyph: 'sealed' },
    dozing: { family: 'state' },

    fire: { family: 'element', glyph: 'fire' },
    water: { family: 'element', glyph: 'sea' },
    light: { family: 'element', glyph: 'light', quiet: true },
    ash: { family: 'element', glyph: 'ash' },
    heat: { family: 'element', glyph: 'fire', quiet: true },

    old: { family: 'social', glyph: 'old' },
    sea: { family: 'social', glyph: 'sea' },

    wary: { family: 'trait' }, sailor: { family: 'trait' }, 'one-eyed': { family: 'trait' },
    sleepy: { family: 'trait' }, lazy: { family: 'trait' }, warm: { family: 'trait' }, nosy: { family: 'trait' },
    proud: { family: 'trait' },

    // Skills: what a person can do to your things. See skills below.
    cook: { family: 'skill', glyph: 'edible' }, smith: { family: 'skill', glyph: 'metal' }, mender: { family: 'skill', glyph: 'cloth' }
  },

  // A skill lets a person carry out a transformation for you, on items of the families it covers.
  // A cook can cook your fish; a smith cannot, but could mend a blade once mending exists.
  skills: {
    cook: { name: 'cooking', covers: ['food'], transform: 'cook', price: 2, ask: 'Could you cook {T} for me?' }
  },

  // Transformations change what an item is. An item opts in with becomes: { <transform>: { full, cost, fail } },
  // naming the templates it turns into for each check result. A transformation is done by heat
  // (USE the item on something with the heat tag) with a check, or by a person with the skill, who never fails.
  transforms: {
    cook: {
      needs: ['raw'], by: 'heat', check: 'wits', mins: 15, skillMins: 20, label: 'Wits, to cook {T}',
      say: { full: 'You cook {T} over the flames. It comes out golden and flaking.', cost: 'You cook {T}, but leave it on too long. One side is burnt.', fail: 'You lose {T} in the coals. What you fish out is black and hard.' },
      skillSay: '{N} takes {T} into the back. When it comes out, it is cooked perfectly.'
    }
  },

  // When an entity carrying `when` touches one carrying every tag in `meets` (and none in `unless`),
  // the first matching reaction applies. {S} is the source, {T} the target.
  reactions: [
    { id: 'kindle', when: 'fire', meets: ['wick'], unless: ['lit'], add: ['lit'], say: '{T} takes the flame and glows.' },
    { id: 'dry', when: 'fire', meets: ['flammable', 'wet'], unless: ['burning'], remove: ['wet'], say: '{T} hisses and steams. It is dry now, but not alight.' },
    { id: 'ignite', when: 'fire', meets: ['flammable'], unless: ['burning', 'wet', 'charred'], burn: true, say: '{T} catches fire.' },
    { id: 'douse', when: 'water', meets: ['burning'], remove: ['burning'], add: ['wet'], say: '{T} hisses out in a cloud of steam.' },
    { id: 'snuff', when: 'water', meets: ['lit'], remove: ['lit'], add: ['wet'], say: 'Water floods {T}. The flame dies.' },
    { id: 'soak', when: 'water', meets: ['flammable'], unless: ['wet'], add: ['wet'], say: '{T} is soaked through.' },
    { id: 'unseal', when: 'sharp', meets: ['sealed'], cut: true, say: 'You slit {T} open.' },
    { id: 'cut', when: 'sharp', meets: ['cuttable'], cut: true, say: 'You cut {T}.' }
  ],

  // Shared things the rules can create.
  templates: {
    ashes: { name: 'Ashes', kind: 'item', icon: 'ashes', tags: ['ash'], weight: 0, text: 'A little heap of grey ash, still warm.' },
    glass: { name: 'Broken glass', kind: 'item', icon: 'glass', tags: ['glass', 'broken', 'sharp'], weight: 0, text: 'Sharp curls of glass. Careful.' },
    'burning-oil': { name: 'Spilled oil', kind: 'item', icon: 'ashes', tags: ['tar'], weight: 0, burnTime: 15, text: 'A slick of lamp oil spread across the ground.' },
    'rum-puddle': { name: 'Puddle of rum', kind: 'item', icon: 'glass', tags: ['spirits'], weight: 0, burnTime: 8, text: 'It smells wonderful and it will burn beautifully.' }
  },

  verbs: [
    { id: 'look', label: 'LOOK', mins: 1, hint: 'pick anything in the scene, here, or in your pack' },
    { id: 'talk', label: 'TALK', mins: 2, hint: 'pick someone' },
    { id: 'take', label: 'TAKE', mins: 1, hint: 'pick something to pick up' },
    { id: 'drop', label: 'DROP', mins: 1, hint: 'pick something in your pack' },
    { id: 'use', label: 'USE', mins: 2, two: true, hint: 'pick what to use', hint2: 'now pick what to use it on, or the same thing again to use it by itself' },
    { id: 'search', label: 'SEARCH', mins: 10, hint: 'pick a container, or the scene itself' },
    { id: 'throw', label: 'THROW', mins: 1, two: true, hint: 'pick something in your pack', hint2: 'now pick a target, or the scene to throw it on the ground' },
    { id: 'eat', label: 'EAT', mins: 5, hint: 'pick food or drink' },
    { id: 'go', label: 'GO', mins: 0, hint: 'pick a path' },
    { id: 'wait', label: 'WAIT', mins: 60, instant: true }
  ]
};
