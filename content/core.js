// Lanternfall core rules as data: tags, glyphs, reactions, verbs and shared templates.
// A module never changes these. It only adds its own tags and entities.
window.LF = window.LF || {};
LF.VERSION = 5;

LF.CORE = {
  // Order matches assets/tags.png (9x9 glyphs, left to right).
  glyphs: ['blade', 'metal', 'old', 'sea', 'light', 'fragile', 'fire', 'edible', 'valuable', 'document', 'sealed',
    'flammable', 'wet', 'wood', 'cloth', 'stone', 'heavy', 'person', 'container', 'hidden', 'structure', 'ash', 'broken'],

  // Order matches assets/items.png (16x16 icons).
  icons: ['cutlass', 'lantern', 'rope', 'fish', 'silver', 'letter', 'bread', 'rum', 'net', 'rock', 'tankard', 'ashes', 'glass', 'fish-cooked', 'fish-burnt', 'stew', 'keys', 'oil-jar', 'tinderbox', 'scrap'],

  // Order matches assets/verbs.png (12x12 icons).
  verbIcons: ['look', 'talk', 'take', 'give', 'use', 'search', 'throw', 'attack', 'go', 'drop', 'eat', 'wait'],

  // ---------- The core vocabulary ----------
  // Like the icons of a picture-word game: a fixed set of words that together describe anything.
  // A module (and the AI that writes one) may invent any name or text, but everything that matters
  // in play must be said with these tags. A module's own tag must name its family and imply core tags,
  // so the rules still understand it (hemp implies flammable and cuttable).
  //
  // Each tag: family (its axis, below), emoji (for the bible and tools; the game draws glyphs),
  // means (the cluster of words it stands for), glyph (the 9x9 pixel glyph, none = text only),
  // implies (tags it brings along), opp (its opposite), quiet (internal; never shown as a chip),
  // live (a rule reads it today; the rest describe, and rules for them come in later versions).
  axes: [
    { id: 'kind', emoji: '🏷️', name: 'Kind', about: 'What a thing is.' },
    { id: 'material', emoji: '🧱', name: 'Material', about: 'What it is made of. Decides how it burns, breaks, floats and rusts.' },
    { id: 'element', emoji: '🌀', name: 'Element', about: 'Forces and substances that act on other things.' },
    { id: 'form', emoji: '🔷', name: 'Form', about: 'Its shape: what it rolls, slides, reaches or holds.' },
    { id: 'size', emoji: '📐', name: 'Size', about: 'How big it is: pockets, hiding, throwing, carrying.' },
    { id: 'position', emoji: '📍', name: 'Position', about: 'Where it sits relative to other things.' },
    { id: 'quantity', emoji: '🔢', name: 'Quantity', about: 'How much of it, and whether it is whole or a part.' },
    { id: 'colour', emoji: '🎨', name: 'Colour', about: 'Its colour: clues, matching, stains, hiding in fog or dark.' },
    { id: 'sight', emoji: '👁️', name: 'Sight', about: 'How light treats it: see-through, shiny, glowing, unseen.' },
    { id: 'sense', emoji: '👃', name: 'Sense', about: 'What you notice without seeing: smell, sound, taste.' },
    { id: 'texture', emoji: '✋', name: 'Texture', about: 'How it feels in the hand.' },
    { id: 'temperature', emoji: '🌡️', name: 'Temperature', about: 'Hot or cold, for now.' },
    { id: 'state', emoji: '🔄', name: 'State', about: 'What has happened to it. Most come in pairs; a transformation moves along a pair.' },
    { id: 'property', emoji: '⚙️', name: 'Property', about: 'What it can do or allows: burn, cut, float, feed a flame.' },
    { id: 'feeling', emoji: '😊', name: 'Feeling', about: 'A person’s passing mood. Changes what they say.' },
    { id: 'trait', emoji: '🎭', name: 'Trait', about: 'A person’s lasting character.' },
    { id: 'skill', emoji: '🛠️', name: 'Skill', about: 'What a person can do to your things, for the families it covers.' },
    { id: 'domain', emoji: '🗺️', name: 'Domain', about: 'What it belongs to or is about. Topics, factions, who cares about it.' }
  ],

  tags: {
    // Kind: what a thing is
    person: { family: 'kind', emoji: '🧑', means: 'person · someone · a soul', glyph: 'person', live: true },
    beast: { family: 'kind', emoji: '🐾', means: 'animal · creature · pet', glyph: 'person', live: true },
    bird: { family: 'kind', emoji: '🐦', means: 'bird · flier · gull', implies: ['beast'] },
    aquatic: { family: 'kind', emoji: '🐟', means: 'water-dweller · fish · swimmer', implies: ['beast'] },
    plant: { family: 'kind', emoji: '🌿', means: 'plant · herb · weed · flower' },
    food: { family: 'kind', emoji: '🍞', means: 'food · meal · something to eat', glyph: 'edible', implies: ['edible'], live: true },
    drink: { family: 'kind', emoji: '🍺', means: 'drink · liquor · something to drink', glyph: 'edible', implies: ['edible', 'liquid'], live: true },
    medicine: { family: 'kind', emoji: '💊', means: 'medicine · remedy · drug · cure' },
    tool: { family: 'kind', emoji: '🪛', means: 'tool · implement · gear' },
    weapon: { family: 'kind', emoji: '⚔️', means: 'weapon · arms · a thing for hurting', glyph: 'blade' },
    container: { family: 'kind', emoji: '📦', means: 'container · box · holds things', glyph: 'container', live: true },
    document: { family: 'kind', emoji: '📜', means: 'writing · letter · notice · record', glyph: 'document', live: true },
    book: { family: 'kind', emoji: '📖', means: 'book · ledger · logbook', glyph: 'document', implies: ['document'] },
    clothing: { family: 'kind', emoji: '👕', means: 'clothes · costume · accessory', implies: ['wearable'] },
    furniture: { family: 'kind', emoji: '🪑', means: 'furniture · seat · bed · table' },
    structure: { family: 'kind', emoji: '🏛️', means: 'building · wall · fixed in place', glyph: 'structure', live: true },
    vessel: { family: 'kind', emoji: '⛵', means: 'boat · ship · something that carries you on water', implies: ['buoyant'] },
    vehicle: { family: 'kind', emoji: '🛒', means: 'cart · carriage · wheels' },
    machine: { family: 'kind', emoji: '⚙️', means: 'machine · mechanism · clockwork · device', implies: ['tech'] },
    key: { family: 'kind', emoji: '🗝️', means: 'key · opener · pass' },
    coin: { family: 'kind', emoji: '🪙', means: 'money · coin · payment', implies: ['valuable'] },
    instrument: { family: 'kind', emoji: '🎻', means: 'music-maker · horn · bell · drum', implies: ['loud'] },
    art: { family: 'kind', emoji: '🖼️', means: 'picture · carving · statue · ornament' },
    remains: { family: 'kind', emoji: '⚰️', means: 'body · bones · corpse · what is left' },
    scenery: { family: 'kind', emoji: '🏞️', means: 'backdrop · far view', quiet: true },
    place: { family: 'kind', emoji: '🗺️', means: 'place · location', quiet: true },

    // Material: what it is made of
    wood: { family: 'material', emoji: '🪵', means: 'wood · timber · planks', glyph: 'wood', implies: ['flammable', 'buoyant'], live: true },
    stone: { family: 'material', emoji: '🪨', means: 'stone · rock · solid', glyph: 'stone', implies: ['hard'] },
    earth: { family: 'material', emoji: '🟫', means: 'earth · soil · mud · clay' },
    sand: { family: 'material', emoji: '🏖️', means: 'sand · grit · grains', implies: ['powder'] },
    metal: { family: 'material', emoji: '🔩', means: 'metal · forged · cast', glyph: 'metal', implies: ['hard'], quiet: true },
    iron: { family: 'material', emoji: '⛓️', means: 'iron · steel · chain · rusts', glyph: 'metal', implies: ['metal'] },
    brass: { family: 'material', emoji: '🎺', means: 'brass · bronze · fittings', glyph: 'metal', implies: ['metal', 'yellow'] },
    copper: { family: 'material', emoji: '🥉', means: 'copper · wire · pennies', glyph: 'metal', implies: ['metal', 'orange'] },
    gold: { family: 'material', emoji: '🥇', means: 'gold · gilt · treasure', glyph: 'valuable', implies: ['metal', 'valuable', 'yellow', 'shiny'] },
    glass: { family: 'material', emoji: '🪟', means: 'glass · pane · bottle', glyph: 'fragile', implies: ['fragile', 'transparent'], live: true },
    crystal: { family: 'material', emoji: '💎', means: 'crystal · gem · lens', glyph: 'valuable', implies: ['fragile', 'transparent', 'shiny', 'valuable'] },
    ceramic: { family: 'material', emoji: '🏺', means: 'pottery · clay pot · tile · china', glyph: 'fragile', implies: ['fragile', 'hard'] },
    cloth: { family: 'material', emoji: '🧶', means: 'cloth · canvas · wool · sailcloth', glyph: 'cloth', implies: ['flammable', 'cuttable', 'soft'], live: true },
    hemp: { family: 'material', emoji: '🪢', means: 'hemp · rope · cord · netting', glyph: 'cloth', implies: ['flammable', 'cuttable'], live: true },
    leather: { family: 'material', emoji: '🥾', means: 'leather · hide · strap', glyph: 'cloth', implies: ['cuttable'] },
    fur: { family: 'material', emoji: '🦊', means: 'fur · pelt · hair', implies: ['flammable', 'soft'] },
    paper: { family: 'material', emoji: '📄', means: 'paper · parchment · page', glyph: 'document', implies: ['flammable', 'cuttable'], live: true },
    bone: { family: 'material', emoji: '🦴', means: 'bone · ivory · tooth · horn', implies: ['hard'] },
    flesh: { family: 'material', emoji: '🥩', means: 'meat · flesh · skin' },
    straw: { family: 'material', emoji: '🌾', means: 'straw · reeds · thatch · dry grass', implies: ['flammable'] },
    wax: { family: 'material', emoji: '🕯️', means: 'wax · tallow · candle · seal', implies: ['flammable'] },
    tar: { family: 'material', emoji: '🛢️', means: 'tar · pitch · caulk', glyph: 'flammable', implies: ['flammable', 'waterproof', 'black', 'sticky'], live: true },
    oil: { family: 'material', emoji: '🫗', means: 'oil · lamp oil · grease', glyph: 'flammable', implies: ['flammable', 'fuel', 'liquid', 'slippery'] },
    spirits: { family: 'material', emoji: '🥃', means: 'spirits · rum · strong drink', glyph: 'flammable', implies: ['flammable', 'liquid'], live: true },
    salt: { family: 'material', emoji: '🧂', means: 'salt · brine · preserves', implies: ['powder', 'white'] },
    ice: { family: 'material', emoji: '🧊', means: 'ice · frost · melts', implies: ['cold', 'slippery', 'transparent'] },
    rubber: { family: 'material', emoji: '🧤', means: 'rubber · resin · gum · oilskin', implies: ['waterproof'] },
    coral: { family: 'material', emoji: '🪸', means: 'coral · shell · sea-stone', glyph: 'sea', implies: ['hard'] },

    // Element: forces and substances that act
    fire: { family: 'element', emoji: '🔥', means: 'fire · flame · blaze', glyph: 'fire', live: true },
    water: { family: 'element', emoji: '💧', means: 'water · liquid · the sea itself', glyph: 'sea', implies: ['liquid'], live: true },
    air: { family: 'element', emoji: '🌬️', means: 'air · wind · breath · draught' },
    smoke: { family: 'element', emoji: '💨', means: 'smoke · fumes · soot' },
    steam: { family: 'element', emoji: '♨️', means: 'steam · vapour · hissing' },
    ash: { family: 'element', emoji: '⚱️', means: 'ash · cinders · what fire leaves', glyph: 'ash' },
    light: { family: 'element', emoji: '💡', means: 'light · gives light · illumination', glyph: 'light', opp: 'dark', quiet: true, live: true },
    dark: { family: 'element', emoji: '🌑', means: 'darkness · shadow · gloom', opp: 'light' },
    lightning: { family: 'element', emoji: '⚡', means: 'electricity · spark · storm-charge', implies: ['tech'] },
    heat: { family: 'element', emoji: '♨️', means: 'gives heat · cooks · warms', glyph: 'fire', opp: 'frost', quiet: true, live: true },
    frost: { family: 'element', emoji: '🌨️', means: 'gives cold · chills · freezes', opp: 'heat' },
    blood: { family: 'element', emoji: '🩸', means: 'blood · wound · gore', implies: ['red'] },
    poison: { family: 'element', emoji: '☠️', means: 'poison · venom · toxin' },
    fog: { family: 'element', emoji: '🌫️', means: 'fog · mist · the Drift’s breath', implies: ['grey'] },

    // Form: shape
    round: { family: 'form', emoji: '🎱', means: 'ball · sphere · rolls' },
    flat: { family: 'form', emoji: '▭', means: 'flat · sheet · plank · slides under' },
    long: { family: 'form', emoji: '📏', means: 'long · pole · reaches' },
    pointed: { family: 'form', emoji: '📍', means: 'point · spike · tip · cone' },
    hollow: { family: 'form', emoji: '🕳️', means: 'hollow · hole · through · tube' },
    mesh: { family: 'form', emoji: '🕸️', means: 'net · web · grid · cage · bars' },
    ring: { family: 'form', emoji: '⭕', means: 'ring · loop · hoop · hook' },
    coil: { family: 'form', emoji: '➰', means: 'coil · spiral · twist' },
    liquid: { family: 'form', emoji: '💦', means: 'liquid · pours · spills · splashes' },

    // Size
    tiny: { family: 'size', emoji: '🤏', means: 'tiny · fits anywhere · easy to lose' },
    small: { family: 'size', emoji: '🐭', means: 'small · pocketable · palmable' },
    large: { family: 'size', emoji: '🐻', means: 'large · an armful · hard to hide' },
    huge: { family: 'size', emoji: '🐘', means: 'huge · immovable · room-filling' },
    tall: { family: 'size', emoji: '🗼', means: 'tall · high · towering' },
    thin: { family: 'size', emoji: '🧵', means: 'thin · narrow · slips through' },

    // Position: relative to other things
    inside: { family: 'position', emoji: '📥', means: 'inside · within · the inner side' },
    under: { family: 'position', emoji: '⬇️', means: 'under · beneath · below' },
    high: { family: 'position', emoji: '⬆️', means: 'up · on top · out of reach overhead' },
    far: { family: 'position', emoji: '🔭', means: 'far · distant · out of reach' },
    buried: { family: 'position', emoji: '⛏️', means: 'buried · sunk · underground' },
    hanging: { family: 'position', emoji: '🪝', means: 'hanging · hooked · dangling' },

    // Quantity: how much, whole or part
    single: { family: 'quantity', emoji: '☝️', means: 'one · unique · the only one', opp: 'many' },
    pair: { family: 'quantity', emoji: '✌️', means: 'two · a pair · matched' },
    many: { family: 'quantity', emoji: '🔢', means: 'many · a heap · a crowd', opp: 'single' },
    part: { family: 'quantity', emoji: '🧩', means: 'part · piece · fragment of something larger' },
    half: { family: 'quantity', emoji: '🌓', means: 'half · cut in two · divided' },
    shards: { family: 'quantity', emoji: '✴️', means: 'shards · fragments · splinters' },
    powder: { family: 'quantity', emoji: '🥄', means: 'powder · dust · grains' },
    empty: { family: 'quantity', emoji: '🫙', means: 'empty · nothing in it · zero', opp: 'full' },
    full: { family: 'quantity', emoji: '🪣', means: 'full · filled · brimming', opp: 'empty' },

    // Colour
    red: { family: 'colour', emoji: '🔴', means: 'red · crimson · rust-red' },
    orange: { family: 'colour', emoji: '🟠', means: 'orange · amber · flame-coloured' },
    yellow: { family: 'colour', emoji: '🟡', means: 'yellow · golden · straw-coloured' },
    green: { family: 'colour', emoji: '🟢', means: 'green · mossy · verdigris' },
    blue: { family: 'colour', emoji: '🔵', means: 'blue · sea-blue · navy' },
    purple: { family: 'colour', emoji: '🟣', means: 'purple · violet · lilac' },
    pink: { family: 'colour', emoji: '🩷', means: 'pink · rose' },
    brown: { family: 'colour', emoji: '🟤', means: 'brown · tan · rust' },
    black: { family: 'colour', emoji: '⚫', means: 'black · jet · soot', opp: 'white' },
    grey: { family: 'colour', emoji: '🩶', means: 'grey · pewter · fog-coloured' },
    white: { family: 'colour', emoji: '⚪', means: 'white · pale · bone-white', opp: 'black' },

    // Sight: how light treats it
    transparent: { family: 'sight', emoji: '🫧', means: 'clear · see-through · glassy' },
    shiny: { family: 'sight', emoji: '✨', means: 'gleams · reflective · catches the eye' },
    glowing: { family: 'sight', emoji: '🌟', means: 'glows · luminous · lights its surroundings', implies: ['light'] },
    invisible: { family: 'sight', emoji: '👻', means: 'unseen · invisible · camouflaged' },
    patterned: { family: 'sight', emoji: '🦓', means: 'striped · checked · patterned' },
    marked: { family: 'sight', emoji: '🔖', means: 'marked · branded · stamped · bears a sign' },

    // Sense: noticed without seeing
    smelly: { family: 'sense', emoji: '👃', means: 'smell · scent · stink · aroma' },
    loud: { family: 'sense', emoji: '🔊', means: 'loud · noisy · rings out', opp: 'quiet' },
    quiet: { family: 'sense', emoji: '🤫', means: 'silent · soft-footed · muffled', opp: 'loud' },
    tasty: { family: 'sense', emoji: '👅', means: 'tasty · savoury · sweet', opp: 'foul' },
    foul: { family: 'sense', emoji: '🤮', means: 'foul · bitter · rank', opp: 'tasty' },

    // Texture
    hard: { family: 'texture', emoji: '🥌', means: 'hard · solid · unyielding', opp: 'soft' },
    soft: { family: 'texture', emoji: '🧸', means: 'soft · padded · yielding', opp: 'hard' },
    rough: { family: 'texture', emoji: '🌵', means: 'rough · prickly · coarse' },
    slippery: { family: 'texture', emoji: '🧼', means: 'slippery · slick · greasy', opp: 'sticky' },
    sticky: { family: 'texture', emoji: '🍯', means: 'sticky · gummy · clings', opp: 'slippery' },

    // Temperature
    hot: { family: 'temperature', emoji: '🥵', means: 'hot · scalding · fresh off the fire', glyph: 'fire', opp: 'cold' },
    cold: { family: 'temperature', emoji: '🥶', means: 'cold · chilled · icy', opp: 'hot' },
    frozen: { family: 'temperature', emoji: '❄️', means: 'frozen · iced over · solid', implies: ['cold'] },

    // State: what has happened to it (most in pairs)
    burning: { family: 'state', emoji: '🔥', means: 'on fire · ablaze', glyph: 'fire', implies: ['fire', 'light', 'heat', 'hot'], live: true },
    lit: { family: 'state', emoji: '🏮', means: 'lit · alight · shining', glyph: 'light', implies: ['fire', 'light'], live: true },
    charred: { family: 'state', emoji: '🪵', means: 'charred · scorched · burnt black', glyph: 'ash', implies: ['black'], live: true },
    wet: { family: 'state', emoji: '💦', means: 'wet · soaked · damp', glyph: 'wet', opp: 'dry', live: true },
    dry: { family: 'state', emoji: '🏜️', means: 'dry · parched', opp: 'wet' },
    raw: { family: 'state', emoji: '🥩', means: 'raw · uncooked', opp: 'cooked', live: true },
    cooked: { family: 'state', emoji: '🍳', means: 'cooked · roasted · done', glyph: 'edible', opp: 'raw', live: true },
    burnt: { family: 'state', emoji: '🍂', means: 'overdone · burnt', glyph: 'ash', live: true },
    fresh: { family: 'state', emoji: '🍃', means: 'fresh · new-caught · just made', opp: 'rotten' },
    rotten: { family: 'state', emoji: '🦠', means: 'rotten · spoiled · mouldy', implies: ['foul'], opp: 'fresh' },
    broken: { family: 'state', emoji: '💔', means: 'broken · smashed · cracked', glyph: 'broken', opp: 'whole', live: true },
    whole: { family: 'state', emoji: '🟩', means: 'whole · intact · sound', opp: 'broken' },
    cut: { family: 'state', emoji: '✂️', means: 'cut · slit · severed', live: true },
    sealed: { family: 'state', emoji: '🔏', means: 'sealed · closed with wax · unopened', glyph: 'sealed', opp: 'opened', live: true },
    opened: { family: 'state', emoji: '📭', means: 'opened · unsealed · torn open', opp: 'sealed' },
    locked: { family: 'state', emoji: '🔒', means: 'locked · barred · shut fast', opp: 'unlocked' },
    unlocked: { family: 'state', emoji: '🔓', means: 'unlocked · open to a hand', opp: 'locked' },
    tied: { family: 'state', emoji: '🎀', means: 'tied · knotted · bound · moored', opp: 'loose' },
    loose: { family: 'state', emoji: '🪁', means: 'loose · untied · adrift', opp: 'tied' },
    stained: { family: 'state', emoji: '🖍️', means: 'stained · dirty · bloodied · smeared' },
    rusted: { family: 'state', emoji: '🟧', means: 'rusted · corroded · pitted', implies: ['brown', 'rough'] },
    melted: { family: 'state', emoji: '🫠', means: 'melted · runny · misshapen' },
    stolen: { family: 'state', emoji: '🫳', means: 'stolen · contraband · not yours' },
    forged: { family: 'state', emoji: '🎭', means: 'forged · fake · false', opp: 'genuine' },
    genuine: { family: 'state', emoji: '✅', means: 'genuine · real · true', opp: 'forged' },
    hidden: { family: 'state', emoji: '🙈', means: 'hidden · concealed · tucked away', glyph: 'hidden', quiet: true, live: true },
    dozing: { family: 'state', emoji: '😴', means: 'asleep · dozing · nodding off', live: true },
    drunk: { family: 'state', emoji: '🥴', means: 'drunk · tipsy · the world spinning' },
    hurt: { family: 'state', emoji: '🤕', means: 'hurt · wounded · bruised' },
    sick: { family: 'state', emoji: '🤒', means: 'sick · queasy · feverish' },
    dead: { family: 'state', emoji: '🪦', means: 'dead · lifeless · drowned' },

    // Property: what it can do or allows
    flammable: { family: 'property', emoji: '🔥', means: 'burns · catches fire', glyph: 'flammable', quiet: true, live: true },
    edible: { family: 'property', emoji: '🍽️', means: 'can be eaten or drunk', glyph: 'edible', quiet: true, live: true },
    sharp: { family: 'property', emoji: '🗡️', means: 'sharp · keen · cuts', glyph: 'blade', opp: 'blunt', live: true },
    blunt: { family: 'property', emoji: '🔨', means: 'blunt · club · hammer · bludgeons', opp: 'sharp' },
    heavy: { family: 'property', emoji: '🏋️', means: 'heavy · weighty · breaks what it hits', glyph: 'heavy', live: true },
    fragile: { family: 'property', emoji: '🥚', means: 'fragile · delicate · shatters', glyph: 'fragile', live: true },
    cuttable: { family: 'property', emoji: '✂️', means: 'can be cut', quiet: true, live: true },
    wick: { family: 'property', emoji: '🕯️', means: 'has a wick · can be lit', quiet: true, live: true },
    fuel: { family: 'property', emoji: '⛽', means: 'fuel · feeds a flame or a lamp' },
    buoyant: { family: 'property', emoji: '🛟', means: 'floats · buoyant · bobs' },
    waterproof: { family: 'property', emoji: '☂️', means: 'waterproof · keeps the wet out' },
    climbable: { family: 'property', emoji: '🧗', means: 'climbable · a way up' },
    wearable: { family: 'property', emoji: '🧥', means: 'can be worn' },
    magnetic: { family: 'property', emoji: '🧲', means: 'magnetic · draws iron · points north' },
    fast: { family: 'property', emoji: '🐇', means: 'fast · quick · outruns you', opp: 'slow' },
    slow: { family: 'property', emoji: '🐢', means: 'slow · plodding · easy to catch', opp: 'fast' },
    poisonous: { family: 'property', emoji: '☠️', means: 'poisonous · harmful to eat or touch', implies: ['poison'] },
    valuable: { family: 'property', emoji: '💰', means: 'valuable · worth money · tempting', glyph: 'valuable' },

    // Feeling: a person's passing mood
    glad: { family: 'feeling', emoji: '😊', means: 'glad · cheerful · pleased', opp: 'sad' },
    sad: { family: 'feeling', emoji: '😢', means: 'sad · grieving · low', opp: 'glad' },
    afraid: { family: 'feeling', emoji: '😨', means: 'afraid · frightened · nervous', opp: 'calm' },
    angry: { family: 'feeling', emoji: '😠', means: 'angry · furious · offended', opp: 'calm' },
    calm: { family: 'feeling', emoji: '😌', means: 'calm · at ease · settled' },
    suspicious: { family: 'feeling', emoji: '🤨', means: 'suspicious · watching you · unconvinced' },
    grateful: { family: 'feeling', emoji: '🥹', means: 'grateful · in your debt' },

    // Trait: lasting character
    wary: { family: 'trait', emoji: '👀', means: 'wary · guarded · slow to trust' },
    sailor: { family: 'trait', emoji: '⚓', means: 'sailor · seafarer · knows ropes and knots' },
    'one-eyed': { family: 'trait', emoji: '🏴‍☠️', means: 'one eye · half-blind on one side' },
    sleepy: { family: 'trait', emoji: '🥱', means: 'sleepy · drowsy · nods off' },
    lazy: { family: 'trait', emoji: '🦥', means: 'lazy · idle · avoids work' },
    warm: { family: 'trait', emoji: '🤗', means: 'warm-hearted · kind · motherly', opp: 'cruel' },
    nosy: { family: 'trait', emoji: '👂', means: 'nosy · a gossip · hears everything' },
    proud: { family: 'trait', emoji: '🦚', means: 'proud · haughty · dignified' },
    brave: { family: 'trait', emoji: '🦁', means: 'brave · bold · reckless', opp: 'timid' },
    timid: { family: 'trait', emoji: '🐁', means: 'timid · shy · easily scared', opp: 'brave' },
    greedy: { family: 'trait', emoji: '🤑', means: 'greedy · grasping · can be bought', opp: 'generous' },
    generous: { family: 'trait', emoji: '🎁', means: 'generous · open-handed', opp: 'greedy' },
    honest: { family: 'trait', emoji: '🤝', means: 'honest · plain-spoken · keeps their word', opp: 'sly' },
    sly: { family: 'trait', emoji: '🐍', means: 'sly · a liar · scheming', opp: 'honest' },
    pious: { family: 'trait', emoji: '📿', means: 'pious · devout · prays' },
    superstitious: { family: 'trait', emoji: '🧿', means: 'superstitious · reads omens' },
    curious: { family: 'trait', emoji: '🔍', means: 'curious · inquisitive · asks questions' },
    cruel: { family: 'trait', emoji: '😈', means: 'cruel · spiteful · enjoys hurt', opp: 'warm' },
    drinker: { family: 'trait', emoji: '🍻', means: 'a drinker · fond of the bottle' },

    // Skill: what a person can do to your things (see skills below)
    cook: { family: 'skill', emoji: '🍳', means: 'cook · baker · cooks food and drink', glyph: 'edible', live: true },
    smith: { family: 'skill', emoji: '⚒️', means: 'smith · works metal', glyph: 'metal' },
    mender: { family: 'skill', emoji: '🪡', means: 'mender · sews · mends cloth, rope and nets', glyph: 'cloth' },
    healer: { family: 'skill', emoji: '🩹', means: 'healer · tends wounds and sickness' },
    carpenter: { family: 'skill', emoji: '🪚', means: 'carpenter · works wood' },
    scribe: { family: 'skill', emoji: '✒️', means: 'scribe · reads, writes and copies documents' },
    tinker: { family: 'skill', emoji: '🔧', means: 'tinker · mends machines and gadgets' },
    brewer: { family: 'skill', emoji: '🍶', means: 'brewer · makes drink and spirits' },
    fisher: { family: 'skill', emoji: '🎣', means: 'fisher · catches and guts fish' },
    locksmith: { family: 'skill', emoji: '🔑', means: 'locksmith · opens and makes locks' },

    // Domain: what it belongs to or is about
    sea: { family: 'domain', emoji: '🌊', means: 'the sea · ships · the harbour', glyph: 'sea' },
    old: { family: 'domain', emoji: '⌛', means: 'old · ancient · the past', glyph: 'old', opp: 'new' },
    new: { family: 'domain', emoji: '🌱', means: 'new · young · just begun', opp: 'old' },
    trade: { family: 'domain', emoji: '⚖️', means: 'trade · market · buying and selling' },
    law: { family: 'domain', emoji: '🚫', means: 'law · ban · protection · the watch' },
    war: { family: 'domain', emoji: '🪖', means: 'conflict · war · a fight' },
    power: { family: 'domain', emoji: '👑', means: 'power · politics · rank · office' },
    faith: { family: 'domain', emoji: '🙏', means: 'faith · religion · myth · ritual' },
    death: { family: 'domain', emoji: '💀', means: 'death · evil · misfortune', opp: 'life' },
    life: { family: 'domain', emoji: '❤️', means: 'life · heart · love', opp: 'death' },
    knowledge: { family: 'domain', emoji: '🔬', means: 'science · study · alchemy · charts' },
    tech: { family: 'domain', emoji: '🔌', means: 'tech · machinery · the made world' },
    uncanny: { family: 'domain', emoji: '🔮', means: 'strange · otherworldly · Drift-touched · magic' },
    drift: { family: 'domain', emoji: '🌀', means: 'the Drift · from the fog · fogborn' },
    home: { family: 'domain', emoji: '🏠', means: 'home · household · hearth and family' },
    nature: { family: 'domain', emoji: '🌳', means: 'the wild · nature · growing things' },
    weather: { family: 'domain', emoji: '⛈️', means: 'weather · storm · rain · cloud' },
    night: { family: 'domain', emoji: '🌙', means: 'night · evening · moon', opp: 'day' },
    day: { family: 'domain', emoji: '☀️', means: 'day · sun · daylight', opp: 'night' },
    travel: { family: 'domain', emoji: '🧭', means: 'journey · route · navigation' },
    music: { family: 'domain', emoji: '🎵', means: 'music · song · tune' },
    games: { family: 'domain', emoji: '🎲', means: 'games · gambling · toys' }
  },

  // A skill lets a person carry out a transformation for you, on items of the families it covers.
  // A cook can cook your fish; a smith cannot, but could mend a blade once mending exists.
  skills: {
    cook: { name: 'cooking', covers: ['food', 'drink'], transform: 'cook', price: 2, ask: 'Could you cook {T} for me?' },
    // Skills waiting for their transformations (mend, forge, heal...): what each will cover.
    smith: { name: 'smithing', covers: ['metal'] },
    mender: { name: 'mending', covers: ['cloth', 'hemp', 'leather'] },
    healer: { name: 'healing', covers: ['hurt', 'sick', 'medicine'] },
    carpenter: { name: 'carpentry', covers: ['wood'] },
    scribe: { name: 'writing', covers: ['document', 'paper'] },
    tinker: { name: 'tinkering', covers: ['machine', 'tech'] },
    brewer: { name: 'brewing', covers: ['drink', 'spirits'] },
    fisher: { name: 'fishing', covers: ['aquatic'] },
    locksmith: { name: 'lockwork', covers: ['locked', 'key'] }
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
    { id: 'kindle', when: 'fire', meets: ['wick'], unless: ['lit', 'empty'], add: ['lit'], say: '{T} takes the flame and glows.' },
    { id: 'dry-wick', when: 'fire', meets: ['wick', 'empty'], unless: ['lit'], say: 'The wick of {T} blackens and goes out. There is no oil in it.' },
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
