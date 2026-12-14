// Lanternfall engine: world state, tags, reactions, checks, verbs and the clock.
// The engine holds the truth. The UI only reads state and calls LF.Engine.act().
(function () {
  const LF = window.LF;
  const CORE = LF.CORE;
  const E = (LF.Engine = {});
  const SAVE_KEY = 'lanternfall-m1-save';
  // Fields about how a thing is drawn, not its story: always taken fresh from the module.
  const LAYOUT = ['hot', 'scene', 'portrait', 'map', 'sound', 'glows', 'role', 'music'];
  let S = null;

  // ---------- randomness (seeded, saved with the game) ----------
  function rand() {
    let t = (S.rng = (S.rng + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const d6 = () => 1 + Math.floor(rand() * 6);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- setup and saving ----------
  E.newGame = function (seed) {
    const M = LF.MODULE;
    S = {
      v: 2, rng: seed || (Date.now() & 0x7fffffff), t: M.start.t, weather: M.start.weather, place: M.start.place,
      player: clone(M.player), entities: {}, order: [], log: [], events: [], next: 1, focus: null, talk: {}, alarmed: {},
      att: {}, topics: {}, flags: {}, said: {}, met: {}, stock: {}, conv: null, content: LF.VERSION
    };
    S.player.sick = 0;
    S.player.harm = S.player.harm || 0;
    M.entities.forEach((e) => addEntity(clone(e)));
    all().filter((e) => e.kind === 'npc').forEach((n) => { S.att[n.id] = n.attitude || 0; });
    (M.startTopics || []).forEach((t) => { S.topics[t] = 1; });
    const p = ent(S.place);
    S.visited = {}; S.visited[S.place] = 1;
    say('cmd', 'ARRIVE · ' + p.name.toUpperCase(), { cue: 'step' });
    say('text', 'You walked out of the fog an hour ago with a lantern, a cutlass and a letter that is not yours. ' + p.text);
    noteGoals();
    save();
  };
  E.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (s.v !== 1 && s.v !== 2) return false;
      S = s;
      if (S.v === 1) { // version_3 saves: add what conversations and cooking need
        Object.assign(S, { v: 2, att: {}, topics: {}, flags: {}, said: {}, met: {}, stock: {}, conv: null });
        S.player.sick = 0;
        all().filter((e) => e.kind === 'npc').forEach((n) => { const m = LF.MODULE.entities.find((x) => x.id === n.id); S.att[n.id] = m && m.attitude || 0; });
        (LF.MODULE.startTopics || []).forEach((t) => { S.topics[t] = 1; });
        const cod = S.entities.cod;
        if (cod) { cod.name = 'Raw cod'; cod.states.raw = 1; }
      }
      if (!S.visited) { S.visited = {}; S.visited[S.place] = 1; }
      // A newer module may add whole entities (marked since: N): add those the save has never had.
      const had = S.content || 4;
      LF.MODULE.entities.forEach((m) => {
        // An entity the save already has can carry an upgrade: fields to set or drop, tags to add.
        const U = m.upgrade, e = S.entities[m.id];
        if (U && U.since > had && e) {
          Object.keys(U.set || {}).forEach((k) => { e[k] = clone(U.set[k]); });
          (U.drop || []).forEach((k) => { delete e[k]; });
          (U.tags || []).forEach((t) => { if (e.tags.indexOf(t) < 0) e.tags.push(t); });
        }
        if ((m.since || 0) > had && !S.entities[m.id]) {
          addEntity(clone(m));
          if (m.kind === 'npc') S.att[m.id] = m.attitude || 0;
        }
      });
      S.content = LF.VERSION;
      S.player.harm = S.player.harm || 0;
      // A newer module may add fields (a map spot, a sound profile): give them to saved entities.
      LF.MODULE.entities.forEach((m) => {
        const e = S.entities[m.id];
        if (e) Object.keys(m).forEach((k) => { if (k !== 'upgrade' && k !== 'since' && (!(k in e) || LAYOUT.indexOf(k) >= 0 && !(e.kept && e.kept[k]))) e[k] = clone(m[k]); });
        // Descriptive tags are safe to add to a saved thing; tags that play can change are only added to fixed things.
        const DESCRIBE = ['material', 'form', 'size', 'position', 'quantity', 'colour', 'sight', 'sense', 'texture', 'domain', 'trait', 'skill'];
        if (e) (m.tags || []).forEach((t) => {
          const d = CORE.tags[t];
          if (e.tags.indexOf(t) < 0 && (e.kind !== 'item' || d && DESCRIBE.indexOf(d.family) >= 0)) e.tags.push(t);
        });
      });
      return true;
    } catch (err) { return false; }
  };
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (err) { /* private mode */ } }
  E.state = () => S;

  // ---------- entities ----------
  function addEntity(e) {
    e.tags = e.tags || [];
    e.states = e.states || {};
    S.entities[e.id] = e;
    S.order.push(e.id);
    return e;
  }
  function spawn(tplId, loc, extra) {
    const tpl = CORE.templates[tplId] || LF.MODULE.templates[tplId];
    const e = Object.assign(clone(tpl), { id: tplId + '-' + S.next++, loc: loc }, extra || {});
    return addEntity(e);
  }
  function remove(e) {
    delete S.entities[e.id];
    S.order = S.order.filter((id) => id !== e.id);
    if (S.focus === e.id) S.focus = null;
  }
  const ent = (id) => S.entities[id];
  const list = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  // Some things read differently once the Light burns (or, for a lamp, once it is lit itself).
  const textOf = (e) => e.litText && (e.states.lit || S.flags['light-lit']) ? e.litText : e.text;
  const all = () => S.order.map(ent).filter(Boolean);
  E.ent = ent;

  // ---------- tags ----------
  function tagsOf(e) {
    const out = new Set();
    const addTag = (t) => {
      if (out.has(t)) return;
      out.add(t);
      const def = CORE.tags[t];
      (def && def.implies || []).forEach(addTag);
    };
    e.tags.forEach(addTag);
    Object.keys(e.states).forEach(addTag);
    return out;
  }
  const has = (e, t) => tagsOf(e).has(t);
  E.tagsOf = tagsOf;
  E.has = has;
  // The tags shown on a card: base tags and states, without internal ones.
  E.shownTags = function (e) {
    const list = e.tags.concat(Object.keys(e.states)).filter((t, i, a) => a.indexOf(t) === i);
    return list.filter((t) => CORE.tags[t] && !CORE.tags[t].quiet);
  };

  // ---------- where things are ----------
  function placeOf(e) {
    let cur = e, guard = 0;
    while (cur && guard++ < 8) {
      if (cur.kind === 'place') return cur.id;
      if (cur.loc === 'pack') return S.place;
      cur = ent(cur.loc);
    }
    return null;
  }
  const inPack = (e) => e.loc === 'pack';
  const isOpen = (c) => c && has(c, 'container') && (c.states.searched || has(c, 'transparent'));
  // Fog hides grey and white things lying about until someone searches.
  const fogHides = (e) => { const p = ent(e.loc); return !!(p && p.fog && e.kind === 'item' && (has(e, 'grey') || has(e, 'white')) && !e.states.found); };
  function visible(e) {
    if (!e || has(e, 'hidden')) return false;
    if (e.kind === 'place') return e.id === S.place;
    if (e.loc === 'pack') return true;
    if (e.loc === S.place) return !fogHides(e);
    const c = ent(e.loc);
    return !!c && isOpen(c) && visible(c);
  }
  E.visible = visible;
  E.here = () => all().filter((e) => e.loc === S.place && visible(e));
  E.pack = () => all().filter(inPack);
  E.contents = (c) => all().filter((e) => e.loc === c.id && !has(e, 'hidden'));
  E.place = () => ent(S.place);
  const peopleHere = () => all().filter((e) => e.kind === 'npc' && e.loc === S.place && has(e, 'person'));

  // ---------- names ----------
  function the(e) {
    if (e.proper) return e.name;
    if (e.count > 1) return e.count + ' ' + e.name.toLowerCase();
    return 'the ' + e.name.charAt(0).toLowerCase() + e.name.slice(1);
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  E.the = the;

  // ---------- time and light ----------
  const minuteOfDay = () => ((S.t % 1440) + 1440) % 1440;
  E.day = () => Math.floor(S.t / 1440) + 1;
  E.clock = function () {
    const m = minuteOfDay();
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };
  E.partOfDay = function () {
    const h = minuteOfDay() / 60;
    if (h < 5) return 'Small hours';
    if (h < 7) return 'Dawn';
    if (h < 12) return 'Morning';
    if (h < 17) return 'Afternoon';
    if (h < 20) return 'Dusk';
    return 'Night';
  };
  E.isNight = () => { const h = minuteOfDay() / 60; return h >= 20 || h < 6; };
  E.darkness = function () {
    const p = E.place();
    if (!p.outdoor) return 0;
    const h = minuteOfDay() / 60;
    if (h >= 18 && h < 20) return (h - 18) / 2 * 0.35;
    if (E.isNight()) return 0.55;
    if (h < 7) return 0.3;
    return 0;
  };
  const carriedLight = () => E.pack().some((e) => has(e, 'light'));
  E.tooDark = () => E.isNight() && E.place().outdoor && !E.place().lamp && !carriedLight();

  // ---------- the log and the event record ----------
  function say(k, text, extra) {
    S.log.push(Object.assign({ k: k, text: text, n: S.next++ }, extra || {}));
    if (S.log.length > 80) S.log.splice(0, S.log.length - 80);
  }
  E.say = (k, text) => { say(k, text); save(); };

  function witnessesFor(weight) {
    return peopleHere().filter((n) => !n.states.dozing || weight >= 2);
  }
  function event(what, weight) {
    const wit = witnessesFor(weight);
    S.events.push({ day: E.day(), time: E.clock(), place: E.place().name, what: what, weight: weight, seen: wit.map((n) => n.name) });
    S.sawAt = S.sawAt || {};
    wit.forEach((n) => {
      if (weight >= 2) S.att[n.id] = Math.max(-3, (S.att[n.id] || 0) - (weight >= 3 ? 2 : 1));
      if (n.saw && (S.sawAt[n.id] == null || S.t - S.sawAt[n.id] >= 30 || weight >= 3 && S.sawAt[n.id] !== S.t)) { say('sys', n.saw); S.sawAt[n.id] = S.t; }
    });
    if (!wit.length && weight >= 2) say('sys', 'Nobody saw.');
  }

  // ---------- checks: 2d6 + approach, success at a cost ----------
  function check(approach, bonus, label) {
    const a = d6(), b = d6();
    let mod = (S.player.approaches[approach] || 0) + (bonus || 0);
    if (S.player.fed <= 0) mod -= 1;
    if (S.player.sick > 0) mod -= 1;
    mod = Math.min(3, mod);
    const total = a + b + mod;
    const band = total >= 10 ? 'full' : total >= 7 ? 'cost' : 'fail';
    say('roll', label || '', { approach: approach, dice: [a, b], mod: mod, total: total, band: band });
    return band;
  }

  // ---------- reactions ----------
  function react(src, dst) {
    const st = tagsOf(src), dt = tagsOf(dst);
    for (const r of CORE.reactions) {
      if (!st.has(r.when)) continue;
      if (!r.meets.every((t) => dt.has(t))) continue;
      if ((r.unless || []).some((t) => dt.has(t))) continue;
      applyReaction(r, src, dst);
      return r;
    }
    return null;
  }
  function applyReaction(r, src, dst) {
    const msg = r.say.replace('{T}', the(dst)).replace('{S}', the(src));
    say('text', cap(msg));
    (r.remove || []).forEach((t) => { delete dst.states[t]; dst.tags = dst.tags.filter((x) => x !== t); });
    (r.add || []).forEach((t) => { dst.states[t] = 1; });
    if (r.burn) ignite(dst, true);
    if (r.cut) cutApart(dst);
  }
  function cutApart(e) {
    const spec = e.cutInto;
    if (!spec) { e.states.cut = 1; return; }
    for (let i = 0; i < (spec.count || 1); i++) spawn(spec.tpl, e.loc);
    remove(e);
  }

  // ---------- fire ----------
  function ignite(e, quiet) {
    e.states.burning = e.burnTime || 20;
    delete e.states.wet;
    say('sys', '', { cue: 'fire', silent: true });
    if (!quiet) say('text', cap(the(e)) + ' catches fire.');
    if (inPack(e)) {
      toGround(e);
      say('text', 'It flares up in your hands, and you drop it.');
    }
    const weight = e.kind === 'fixture' ? 3 : 1;
    event('Set fire to ' + the(e), weight);
    if (weight >= 2) raiseAlarm();
  }
  function raiseAlarm() {
    peopleHere().forEach((n) => {
      if (n.alarm && !S.alarmed[n.id + S.place]) {
        S.alarmed[n.id + S.place] = true;
        delete n.states.dozing;
        say('npc', n.alarm, { who: n.name });
      }
    });
  }
  function burnOut(e, here) {
    delete e.states.burning;
    if (e.kind === 'fixture') {
      if (here) say('text', cap(the(e)) + ' burns out, black and smoking.');
      e.states.charred = 1;
      if (!/^Charred /.test(e.name)) e.name = 'Charred ' + e.name.charAt(0).toLowerCase() + e.name.slice(1);
      E.contents(e).forEach((c) => { c.loc = e.loc; });
      return;
    }
    E.contents(e).forEach((c) => { c.loc = e.loc; });
    const spot = e.spot;
    remove(e);
    spawn('ashes', e.loc, spot ? { spot: spot } : null);
    if (here) say('text', cap(the(e)) + ' burns away to ash.');
  }
  function tickWorld(mins) {
    if (mins <= 0) return;
    const scale = Math.min(1, mins / 5);
    all().filter((e) => e.states.burning != null).forEach((e) => {
      if (!S.entities[e.id] || e.states.burning == null) return;
      const pid = placeOf(e), place = ent(pid), here = pid === S.place;
      if (place && place.outdoor && S.weather === 'rain' && !e.covered && rand() < 0.22 * scale) {
        delete e.states.burning;
        e.states.wet = 1;
        if (here) say('text', 'The rain beats out the flames on ' + the(e) + '.', { cue: 'hiss' });
        return;
      }
      all().filter((n) => n.id !== e.id && (n.loc === e.loc || n.loc === e.id || n.id === e.loc) && n.kind !== 'npc' && n.kind !== 'place' && n.kind !== 'scenery' && !n.far)
        .forEach((n) => {
          const nt = tagsOf(n);
          if (nt.has('flammable') && !nt.has('burning') && !nt.has('wet') && !nt.has('charred') && rand() < 0.3 * scale) {
            n.states.burning = n.burnTime || 20;
            if (here) say('text', 'The fire spreads to ' + the(n) + '.');
            if (n.kind === 'fixture') { event('Fire spread to ' + the(n), 3); raiseAlarm(); }
          }
        });
      e.states.burning -= mins;
      if (e.states.burning <= 0) burnOut(e, here);
    });
    // Things lying out in the rain get soaked.
    all().filter((e) => e.kind === 'item' && e.loc === S.place && !inPack(e)).forEach((e) => {
      const p = ent(e.loc);
      if (p && p.outdoor && S.weather === 'rain' && has(e, 'flammable') && !has(e, 'tar') && !has(e, 'burning') && !has(e, 'wet') && rand() < mins / 40) e.states.wet = 1;
    });
    S.player.fed -= mins;
    if (S.player.sick > 0) {
      S.player.sick -= mins;
      if (S.player.sick <= 0) { S.player.sick = 0; say('sys', 'Your stomach settles.'); }
    }
  }
  function advance(mins) {
    const before = S.player.fed;
    S.t += mins;
    tickWorld(mins);
    if (before > 0 && S.player.fed <= 0) say('sys', 'You are hungry. Checks are at -1 until you eat.');
  }

  // ---------- stacking and weight ----------
  function packWeight() { return E.pack().reduce((sum, e) => sum + (e.weight || 0), 0); }
  E.packWeight = packWeight;
  function intoPack(e) {
    if (e.stack) {
      const mine = E.pack().find((p) => p.stack === e.stack && p.id !== e.id);
      if (mine) { mine.count = (mine.count || 1) + (e.count || 1); remove(e); return mine; }
    }
    e.loc = 'pack';
    delete e.spot;
    return e;
  }
  function groundSpot() {
    const taken = E.here().filter((e) => e.spot).map((e) => e.spot.x);
    for (let x = 40; x < 176; x += 14) if (!taken.some((t) => Math.abs(t - x) < 10)) return { x: x, y: 58 };
    return { x: 20 + Math.floor(rand() * 150), y: 58 };
  }
  function toGround(e) { e.loc = S.place; e.spot = groundSpot(); }

  // ---------- verbs ----------
  const V = {};

  V.look = function (e) {
    if (e.kind === 'place') {
      say('text', e.text + (e.outdoor && S.weather === 'rain' ? ' The rain keeps coming.' : '') + senses());
      (e.learns || []).forEach(learn);
      return 1;
    }
    if (E.tooDark() && !inPack(e)) { say('text', 'It is too dark to make anything out. You need a light.'); return 1; }
    let text = e.states.found && e.foundText ? e.foundText : textOf(e);
    const notes = [];
    if (has(e, 'burning')) notes.push('It is on fire.');
    else if (e.states.lit) notes.push('It is lit.');
    if (e.states.wet) notes.push('It is soaking wet.');
    if (e.states.cut) notes.push('It has been cut.');
    if (e.states.charred) notes.push('It is charred black.');
    if (e.states.dozing) notes.push('He is dozing.');
    if (isOpen(e)) {
      const inside = E.contents(e);
      notes.push(inside.length ? 'Inside: ' + list(inside.map(the)) + '.' : 'There is nothing inside.');
    }
    say('text', [text].concat(notes).join(' '));
    (e.learns || []).forEach(learn);
    return 1;
  };

  V.talk = function (e) {
    S.conv = null;
    if (e.kind !== 'npc') { say('text', cap(the(e)) + ' has nothing to say.'); return 0; }
    if (e.loc !== S.place) { say('text', cap(the(e)) + ' is not here.'); return 0; }
    if (has(e, 'person') && dialogueOf(e)) {
      if (e.states.dozing && e.wake) { delete e.states.dozing; say('text', e.wake); }
      openTalk(e);
      return 2;
    }
    if (e.states.dozing && e.wake) { delete e.states.dozing; say('text', e.wake); return 2; }
    const i = S.talk[e.id] || 0;
    S.talk[e.id] = (i + 1) % e.greet.length;
    say(has(e, 'person') ? 'npc' : 'text', e.greet[i], { who: e.name });
    return 2;
  };

  V.take = function (e) {
    if (inPack(e)) { say('text', 'You already have it.'); return 0; }
    if (e.kind === 'npc') { say('text', has(e, 'person') ? cap(the(e)) + ' is not something you can pick up.' : 'Smudge flows out of your hands like smoke.'); return 1; }
    if (e.kind !== 'item') { say('text', 'That stays where it is.'); return 0; }
    if (E.tooDark() && !has(e, 'smelly') && !has(e, 'loud')) { say('text', 'You grope in the dark and find nothing.'); return 1; }
    if (E.tooDark()) say('text', has(e, 'smelly') ? 'You find it in the dark by its smell.' : 'You find it in the dark by its sound.');
    if (has(e, 'burning')) { say('text', 'It is on fire. You think better of it.'); return 0; }
    if (packWeight() + (e.weight || 0) > S.player.carry) { say('text', 'Your pack is too heavy. Drop something first.'); return 0; }
    const owner = e.owner && ent(e.owner);
    if (owner && owner.loc === S.place && !owner.states.dozing) {
      const band = check('grace', 0, 'Grace, to take it unseen');
      if (band === 'fail') {
        say('npc', '“Put that back.”', { who: owner.name });
        event('Tried to steal ' + the(e) + ' from ' + owner.name, 2);
        return 2;
      }
      const got = intoPack(e);
      if (band === 'cost') { say('text', 'You take ' + the(got) + ', but not quietly.'); event('Stole ' + the(got) + ' from ' + owner.name, 2); }
      else { say('text', 'You palm ' + the(got) + '. Nobody notices.'); S.events.push({ day: E.day(), time: E.clock(), place: E.place().name, what: 'Stole ' + the(got) + ' from ' + owner.name, weight: 2, seen: [] }); }
      return 2;
    }
    const got = intoPack(e);
    say('sys', '', { cue: 'pick', silent: true });
    say('text', got.stack ? 'You pocket it. You now have ' + got.count + ' ' + got.name.toLowerCase() + '.' : 'You take ' + the(got) + '.');
    if (e.owner) event('Took ' + the(got) + ' belonging to ' + (owner ? owner.name : 'someone'), 1);
    return 1;
  };

  V.drop = function (e) {
    if (!inPack(e)) { say('text', 'That is not in your pack.'); return 0; }
    toGround(e);
    say('text', 'You put down ' + the(e) + '.');
    return 1;
  };

  V.use = function (a, b) {
    if (!b || a.id === b.id) return useAlone(a);
    if (b.kind === 'npc' || a.kind === 'npc') { say('text', 'Whatever you mean to do to them, USE is not the way.'); return 0; }
    if (b.kind === 'place' || b.kind === 'exit') { say('text', 'Nothing happens.'); return 0; }
    if (E.tooDark() && !inPack(b)) { say('text', 'Too dark to see what you are doing.'); return 1; }
    if (a.far || b.far) { say('text', 'It is too far below to reach.'); return 0; }
    const lk = unlock(a, b) || unlock(b, a);
    if (lk != null) return lk;
    const fl = pour(a, b);
    if (fl != null) return fl;
    const tm = byHeat(a, b) || byHeat(b, a);
    if (tm != null) return tm;
    const r = react(a, b) || react(b, a);
    if (!r) { say('text', 'You try ' + the(a) + ' on ' + the(b) + '. Nothing comes of it.'); return 2; }
    if (r.id === 'unseal') event('Broke a Guild seal', 1);
    return 2;
  };
  function useAlone(a) {
    if (has(a, 'wick')) {
      if (a.states.lit) { delete a.states.lit; say('text', 'You shutter ' + the(a) + '. Darkness closes in.'); }
      else say('text', 'The wick is cold. You need a flame: use it on a fire.');
      return 1;
    }
    if (has(a, 'edible')) return V.eat(a);
    if (has(a, 'document')) { say('text', a.text); (a.learns || []).forEach(learn); return 2; }
    say('text', 'You turn ' + the(a) + ' over in your hands. It does nothing by itself.');
    return 1;
  }

  V.search = function (e) {
    if (E.tooDark()) { say('text', 'You search blindly in the dark and find only mud.'); return 10; }
    if (e.kind === 'place') {
      const hidden = all().filter((h) => h.loc === S.place && (h.states.hidden || fogHides(h)));
      const shiny = hidden.some((h) => has(h, 'shiny'));
      const band = check('wits', shiny ? 1 : 0, 'Wits, to search ' + e.name + (shiny ? ' (something glints: +1)' : ''));
      if (band === 'fail' || !hidden.length) { say('text', hidden.length ? 'You poke about, but you find nothing.' : 'You search thoroughly. Nothing is hidden here.'); return 15; }
      hidden.forEach((h) => { delete h.states.hidden; h.states.found = 1; });
      if (E.place().fog && hidden.some((h) => has(h, 'grey') || has(h, 'white'))) say('sys', 'Grey and white things are hard to see in fog.');
      say('text', 'You find ' + hidden.map(the).join(' and ') + '.' + (band === 'cost' ? ' It takes you a long while.' : ''));
      return band === 'cost' ? 30 : 15;
    }
    if (has(e, 'container') || e.states.found) {
      e.states.searched = 1;
      const inside = E.contents(e);
      say('text', inside.length ? 'In ' + the(e) + ' you find ' + list(inside.map(the)) + '.' : 'You search ' + the(e) + '. Nothing.');
      if (e.owner && inside.length) { const o = ent(e.owner); if (o && o.loc === S.place) say('sys', o.name + ' is watching you rummage.'); }
      return 5;
    }
    say('text', 'You search ' + the(e) + ' and find nothing hidden.');
    return 5;
  };

  V.throw = function (a, b) {
    if (!inPack(a)) { say('text', 'You can only throw what you are carrying.'); return 0; }
    const target = b && b.kind !== 'place' && b.id !== a.id ? b : null;
    const ground = () => toGround(a);
    if (target && target.far) {
      a.loc = '__sea'; remove(a);
      say('text', cap(the(a)) + ' tumbles down the cliff, and the sea takes it.');
      return 1;
    }
    if (target && has(target, 'water')) {
      remove(a);
      say('text', cap(the(a)) + ' splashes into the water and is gone.', { cue: 'splash' });
      return 1;
    }
    let hit = false;
    if (target) {
      const band = check('grace', 0, 'Grace, to hit ' + the(target));
      hit = band !== 'fail';
      if (!hit) say('text', 'You miss. ' + cap(the(a)) + ' lands on the ground.');
      else say('text', cap(the(a)) + ' hits ' + the(target) + '.' + (band === 'cost' ? ' Every head in the place turns.' : ''));
      if (target.kind === 'npc' && hit && has(target, 'person')) {
        delete target.states.dozing;
        say('npc', '“Oi! What was that for?”', { who: target.name });
        event('Hit ' + target.name + ' with ' + the(a), 3);
      } else if (band === 'cost') event('Threw ' + the(a) + ' at ' + the(target), 2);
    } else {
      say('text', 'You toss ' + the(a) + ' to the ground.');
    }
    // What happens to the thrown thing, and to what it hit.
    if (hit && has(a, 'heavy') && has(target, 'fragile')) { target.states.broken = 1; say('text', cap(the(target)) + ' breaks.'); }
    if (has(a, 'fragile')) {
      const wasLit = has(a, 'lit');
      say('text', cap(the(a)) + ' shatters.', { cue: 'glass' });
      const spot = groundSpot();
      if (a.breakInto) spawn(a.breakInto, S.place, { spot: spot });
      if (wasLit) {
        const oil = spawn('burning-oil', S.place, { spot: groundSpot() });
        oil.states.burning = oil.burnTime;
        say('text', 'Burning oil spills across the ground.');
        if (hit && target && has(target, 'flammable')) react({ name: 'Burning oil', tags: ['fire'], states: {} }, target);
        event('Smashed a burning lantern', 2);
        raiseAlarm();
      }
      remove(a);
      return 1;
    }
    ground();
    return 1;
  };

  V.eat = function (e) {
    if (!has(e, 'edible')) { say('text', 'You cannot eat ' + the(e) + '.'); return 0; }
    if (!inPack(e)) { say('text', 'Take it first.'); return 0; }
    if (e.owner && ent(e.owner) && ent(e.owner).loc === S.place) say('sys', ent(e.owner).name + ' watches you do it.');
    if (has(e, 'drink')) {
      say('text', e.icon === 'rum' ? 'You drink deep. The rum burns all the way down, and the world gets warmer.' : 'You drain ' + the(e) + '.');
      if (e.icon === 'tankard') { e.tags = e.tags.filter((t) => t !== 'drink'); e.name = 'Empty tankard'; e.text = 'Pewter, dented, empty.'; return 5; }
    } else if (has(e, 'raw')) {
      say('text', 'You eat ' + the(e) + ' raw. It is cold, slick and very fishy.');
      if (rand() < 0.6) { S.player.sick = 240; say('sys', 'Your stomach turns. Checks are at -1 for a few hours.'); }
    } else say('text', 'You eat ' + the(e) + '. Hunger fades.');
    S.player.fed = Math.max(S.player.fed, 0) + (e.fed || (has(e, 'raw') ? 180 : 360));
    remove(e);
    return 5;
  };

  V.go = function (e) {
    if (e.kind !== 'exit') { say('text', 'You step closer to ' + the(e) + '.'); return 0; }
    if (e.blocked) { say('text', e.blocked); return 0; }
    const lock = e.lockedBy && ent(e.lockedBy);
    if (lock && lock.states.locked) { say('text', cap(the(lock)) + ' is locked.' + (e.lockText ? ' ' + e.lockText : '')); return 1; }
    if (e.climb) {
      const C = e.climb;
      if (C.needs && !E.pack().some((it) => C.needs.every((t) => has(it, t)))) { say('text', C.without); return 1; }
      if (E.tooDark()) { say('text', 'Not in the dark. You would break your neck.'); return 1; }
      const band = check(C.approach, 0, C.label);
      if (band === 'fail') { say('text', C.fail); return hurt(1, C.hurtText) ? 0 : C.failMins || 20; }
      say('text', band === 'full' ? C.full : C.cost);
      if (band === 'cost' && hurt(1, C.hurtText)) return 0;
    }
    S.place = e.to;
    S.visited[e.to] = 1;
    const p = ent(e.to);
    return { mins: e.mins, after: () => { say('cmd', 'ARRIVE · ' + p.name.toUpperCase(), { cue: 'step' }); say('text', textOf(p)); arrived(p); } };
  };

  V.wait = function () {
    say('text', E.place().outdoor ? 'You wait an hour, collar up against the rain.' : 'You sit by the fire and let an hour go by.');
    return 60;
  };

  // ---------- the one entry point ----------
  // Every action: describe the command, run the verb, then advance the clock.
  E.act = function (verb, aId, bId) {
    const a = aId ? ent(aId) : null, b = bId ? ent(bId) : null;
    const vdef = CORE.verbs.find((v) => v.id === verb);
    if (!vdef) return;
    const label = verb === 'wait' ? 'WAIT · ONE HOUR'
      : vdef.label + (a ? ' · ' + a.name.toUpperCase() : '') + (b && b.id !== a.id ? (verb === 'throw' ? ' AT ' : ' ON ') + b.name.toUpperCase() : '');
    if (verb !== 'talk') S.conv = null;
    say('cmd', label);
    let res = V[verb](a, b);
    let after = null;
    if (res && typeof res === 'object') { after = res.after; res = res.mins; }
    advance(res || 0);
    if (after) after();
    if (a && a.kind !== 'place' && a.kind !== 'exit' && S.entities[a.id]) S.focus = a.id;
    if (verb === 'look' && a && a.sets) S.flags[a.sets] = 1;
    checkEnd();
    save();
  };
  // ---------- the map ----------
  // A place is known once you have been there, or seen a path leading to it.
  const exitsFrom = (pid) => all().filter((e) => e.kind === 'exit' && e.loc === pid && e.to && !e.blocked && !e.climb &&
    !(e.lockedBy && ent(e.lockedBy) && ent(e.lockedBy).states.locked));
  E.known = function () {
    const k = Object.assign({}, S.visited);
    Object.keys(S.visited).forEach((pid) => exitsFrom(pid).forEach((x) => { k[x.to] = k[x.to] || 2; }));
    return k; // 1 = visited, 2 = seen from a path
  };
  E.route = function (to) {
    const best = {}; best[S.place] = 0;
    const queue = [S.place];
    while (queue.length) {
      queue.sort((a, b) => best[a] - best[b]);
      const cur = queue.shift();
      exitsFrom(cur).forEach((x) => {
        const m = best[cur] + x.mins;
        if (best[x.to] == null || m < best[x.to]) { best[x.to] = m; queue.push(x.to); }
      });
    }
    return best[to] == null ? null : best[to];
  };
  E.travel = function (to) {
    const mins = E.route(to);
    if (mins == null || to === S.place) return;
    S.conv = null;
    if (E.tooDark()) { say('cmd', 'TRAVEL'); say('text', 'It is too dark to find the way. You need a light.'); save(); return; }
    const p = ent(to);
    say('cmd', 'TRAVEL · ' + p.name.toUpperCase() + ' · ' + mins + ' MIN', { cue: 'step' });
    S.place = to;
    S.visited[to] = 1;
    advance(mins);
    say('text', textOf(p));
    arrived(p);
    S.focus = null;
    checkEnd();
    save();
  };
  // ---------- senses: what you notice without seeing ----------
  function senses() {
    const near = all().filter((e) => e.loc === S.place && e.kind !== 'place' && e.kind !== 'exit' && !e.states.hidden);
    const smell = near.filter((e) => has(e, 'smelly')).map(the);
    const sound = near.filter((e) => has(e, 'loud')).map(the);
    if (E.tooDark()) {
      if (!smell.length && !sound.length) return ' It is too dark to see. You hear only the wind.';
      return ' It is too dark to see, but ' + [smell.length ? 'you smell ' + list(smell) : '', sound.length ? 'you hear ' + list(sound) : ''].filter(Boolean).join(', and ') + '.';
    }
    const shiny = near.filter((e) => has(e, 'shiny') && e.kind === 'item' && visible(e));
    return shiny.length ? ' ' + cap(list(shiny.map(the))) + ' catches the light.' : '';
  }

  // ---------- locks ----------
  // A locked thing names what opens it: unlockWith is an item id, or a tag such as key.
  function unlock(keyItem, lock) {
    if (!lock.states.locked || !lock.unlockWith) return null;
    const fits = keyItem.id === lock.unlockWith || keyItem.id.replace(/-\d+$/, '') === lock.unlockWith;
    if (!fits) { if (has(keyItem, 'key')) { say('text', cap(the(keyItem)) + ' does not fit.'); return 2; } return null; }
    delete lock.states.locked; lock.states.unlocked = 1;
    say('text', lock.unlockText || 'The lock turns. ' + cap(the(lock)) + ' is open.', { cue: 'pick' });
    return 3;
  }

  // ---------- fuel ----------
  // A tank (a lamp, a lantern) holds oil; empty means dry. Anything with fuel that is not empty fills it.
  function pour(src, tank) {
    if (!tank.tank || src.id === tank.id) return null;
    if (!has(src, 'fuel')) return null;
    if (!tank.states.empty) { if (has(src, 'fire')) return null; say('text', cap(the(tank)) + ' is already full of oil.'); return 1; }
    if (src.states.empty) { say('text', cap(the(src)) + ' is empty too.'); return 1; }
    delete tank.states.empty; tank.states.full = 1;
    src.states.empty = 1; delete src.states.full;
    let msg = 'You pour the oil from ' + the(src) + ' into ' + the(tank) + '.';
    if (src.states.lit) { delete src.states.lit; msg += ' Its flame gutters and dies.'; }
    if (src.emptyName) { src.fullName = src.fullName || src.name; src.name = src.emptyName; }
    if (src.emptyText) { src.fullText = src.fullText || src.text; src.text = src.emptyText; }
    if (tank.fullName) tank.name = tank.fullName;
    if (tank.fullText) tank.text = tank.fullText;
    say('text', msg);
    return 3;
  }

  // ---------- harm and defeat ----------
  // Five boxes of harm. Filling them all is a defeat with a cost, never death.
  function hurt(n, why) {
    S.player.harm = Math.min(5, (S.player.harm || 0) + n);
    say('sys', (why ? why + ' ' : '') + 'Harm ' + S.player.harm + ' of 5.');
    if (S.player.harm >= 5) { defeat(); return true; }
    return false;
  }
  function defeat() {
    const D = LF.MODULE.defeat;
    S.conv = null;
    say('sys', 'Everything goes dark.');
    const lost = Math.floor(E.silver() / 2);
    if (lost) pay(lost);
    S.place = D.place; S.visited[D.place] = 1;
    // You come round the next morning, at least a few hours later.
    let wake = Math.floor(S.t / 1440) * 1440 + (D.wakeAt || 7 * 60);
    while (wake < S.t + 240) wake += 1440;
    S.t = wake;
    S.player.harm = 2;
    S.player.fed = Math.max(S.player.fed, 120);
    say('cmd', 'WAKE · ' + ent(D.place).name.toUpperCase());
    say('text', D.text + (lost ? ' Your purse is ' + lost + ' silver lighter.' : ''));
    S.events.push({ day: E.day(), time: E.clock(), place: ent(D.place).name, what: D.event, weight: 1, seen: [] });
  }
  E.harm = () => S.player.harm || 0;

  // ---------- arriving, goals and the end ----------
  function arrived(p) {
    if (p.sets) S.flags[p.sets] = 1;
    (p.learns || []).forEach(learn);
  }
  function cond(c) {
    if (!c) return true;
    if (c.flag && [].concat(c.flag).some((f) => !S.flags[f])) return false;
    if (c.noflag && [].concat(c.noflag).some((f) => S.flags[f])) return false;
    if (c.visited && !S.visited[c.visited]) return false;
    if (c.knows && !S.topics[c.knows]) return false;
    if (c.lit && !(ent(c.lit) && ent(c.lit).states.lit)) return false;
    if (c.filled && !(ent(c.filled) && !ent(c.filled).states.empty)) return false;
    if (c.unlocked && !(ent(c.unlocked) && !ent(c.unlocked).states.locked)) return false;
    if (c.any && !c.any.some(cond)) return false;
    return true;
  }
  E.goals = function () {
    return (LF.MODULE.goals || []).filter((g) => cond(g.show) || cond(g.done)).map((g) => ({ id: g.id, text: g.text, done: cond(g.done) }));
  };
  // New and finished goals are written into the story as they happen.
  function noteGoals() {
    S.goals = S.goals || {};
    E.goals().forEach((g) => {
      const was = S.goals[g.id];
      if (!was) say('sys', (g.done ? 'Journal, done: ' : 'Journal: ') + g.text);
      else if (g.done && was !== 2) say('sys', 'Journal, done: ' + g.text, { cue: 'pick' });
      S.goals[g.id] = g.done ? 2 : 1;
    });
  }
  function checkEnd() {
    noteGoals();
    const F = LF.MODULE.finale;
    if (!F || S.ended || !cond(F.when)) return;
    S.ended = { day: E.day(), time: E.clock(), t: S.t };
    if (F.flag) S.flags[F.flag] = 1;
    S.conv = null;
    (F.lights || []).forEach((id) => { const pl = ent(id); if (pl) pl.lamp = true; });
    // A good deed, seen from every window in town: recorded, but no one thinks less of you for it.
    S.events.push({ day: E.day(), time: E.clock(), place: E.place().name, what: F.event, weight: 3, seen: [F.seenBy || 'everyone'] });
    say('sys', '', { cue: 'fire', silent: true });
    say('cmd', F.title.toUpperCase());
    F.lines.forEach((l) => { if (cond(l.if)) say('text', l.text); });
  }
  E.ending = () => S.ended ? Object.assign({}, S.ended, {
    title: LF.MODULE.finale.title, lines: LF.MODULE.finale.lines.filter((l) => cond(l.if)).map((l) => l.text),
    events: S.events.length, witnessed: S.events.filter((ev) => ev.seen.length).length, goals: E.goals(),
    people: all().filter((n) => n.kind === 'npc' && has(n, 'person')).map((n) => ({ name: n.name, att: E.attitudeName(n.id) })),
    next: LF.MODULE.finale.next
  }) : null;
  E.dismissEnding = function () { if (S.ended) S.ended.closed = true; save(); };

  // ---------- transformations: cooking and the like ----------
  // An item opts in with becomes: { cook: { full, cost, fail } } naming the templates it turns into.
  function canTransform(item, tid) {
    const T = CORE.transforms[tid];
    return !!(T && item.becomes && item.becomes[tid] && T.needs.every((t) => has(item, t)));
  }
  function transformInto(item, tid, band) {
    const tpl = item.becomes[tid][band];
    const extra = item.spot ? { spot: item.spot } : null;
    const loc = item.loc;
    remove(item);
    return tpl ? spawn(tpl, loc, extra) : null;
  }
  function byHeat(item, src) {
    for (const tid in CORE.transforms) {
      const T = CORE.transforms[tid];
      if (T.by !== 'heat' || !canTransform(item, tid) || !has(src, 'heat')) continue;
      if (!inPack(item) && item.loc !== S.place) return null;
      const band = check(T.check, 0, T.label.replace('{T}', the(item)));
      say('text', T.say[band].replace('{T}', the(item)));
      if (band === 'fail') say('sys', '', { cue: 'hiss', silent: true });
      transformInto(item, tid, band);
      return T.mins;
    }
    return null;
  }

  // ---------- topics and attitude ----------
  function learn(t) {
    if (S.topics[t]) return;
    S.topics[t] = 1;
    const def = (LF.MODULE.topics || {})[t];
    say('sys', 'New topic: ' + (def ? def.name : t) + '. You can ask people about it.', { cue: 'pick' });
  }
  E.topics = () => Object.keys(S.topics);
  const ATT = ['Hostile', 'Cold', 'Wary', 'Neutral', 'Friendly', 'Warm', 'Devoted'];
  E.attitude = (id) => S.att[id] || 0;
  E.attitudeName = (id) => ATT[Math.max(-3, Math.min(3, E.attitude(id))) + 3];
  function bump(npc, n) {
    const before = E.attitude(npc.id);
    S.att[npc.id] = Math.max(-3, Math.min(3, before + n));
    if (S.att[npc.id] !== before) say('sys', npc.name + ' seems ' + (n > 0 ? 'warmer' : 'cooler') + ' towards you. (' + E.attitudeName(npc.id) + ')');
  }

  // ---------- silver ----------
  const purse = () => E.pack().find((e) => e.stack === 'silver');
  E.silver = () => (purse() ? purse().count : 0);
  function pay(n) {
    const p = purse();
    if (!p || p.count < n) return false;
    p.count -= n;
    if (p.count <= 0) remove(p);
    return true;
  }
  function earn(n) {
    const p = purse();
    if (p) p.count += n; else spawn('silver-coins', 'pack', { count: n });
  }

  // ---------- conversations ----------
  // A module gives each person a dialogue: nodes with a line and replies, plus topics they can be asked about.
  // Every node also offers the standard replies: ask about known topics, buy, services, and leave.
  const dialogueOf = (npc) => (LF.MODULE.dialogue || {})[npc.id];
  // x names an item id, a template (its copies are id-number), or a tag.
  const isA = (e, x) => e.id === x || /^(.*)-\d+$/.test(e.id) && e.id.replace(/-\d+$/, '') === x || has(e, x);
  function packHas(x) {
    return E.pack().some((e) => isA(e, x));
  }
  function ok(npc, c) {
    if (!c) return true;
    if (c.att != null && E.attitude(npc.id) < c.att) return false;
    if (c.attBelow != null && E.attitude(npc.id) >= c.attBelow) return false;
    if (c.knows && !S.topics[c.knows]) return false;
    if (c.has && !packHas(c.has)) return false;
    if (c.lacks && packHas(c.lacks)) return false;
    if (c.flag && [].concat(c.flag).some((f) => !S.flags[f])) return false;
    if (c.noflag && [].concat(c.noflag).some((f) => S.flags[f])) return false;
    if (c.harm != null && (S.player.harm || 0) < c.harm) return false;
    if (c.night != null && E.isNight() !== c.night) return false;
    if (c.visited && !S.visited[c.visited]) return false;
    if (c.lit && !(ent(c.lit) && ent(c.lit).states.lit)) return false;
    if (c.unlit && ent(c.unlit) && ent(c.unlit).states.lit) return false;
    if (c.filled && !(ent(c.filled) && !ent(c.filled).states.empty)) return false;
    if (c.empty && !(ent(c.empty) && ent(c.empty).states.empty)) return false;
    if (c.locked && !(ent(c.locked) && ent(c.locked).states.locked)) return false;
    if (c.here && !(ent(c.here) && ent(c.here).loc === S.place)) return false;
    if (c.any && !c.any.some((x) => ok(npc, x))) return false;
    return true;
  }
  function apply(npc, d) {
    if (!d) return;
    if (d.att) bump(npc, d.att);
    (d.learn || []).forEach(learn);
    if (d.flag) [].concat(d.flag).forEach((f) => { S.flags[f] = 1; });
    if (d.take) {
      const it = E.pack().find((e) => isA(e, d.take));
      if (it) { say('text', 'You hand over ' + the(it) + '.'); remove(it); }
    }
    if (d.give) { const it = intoPack(spawn(d.give, 'pack')); say('text', npc.name + ' gives you ' + the(it) + '.', { cue: 'pick' }); }
    if (d.silver > 0) { earn(d.silver); say('text', npc.name + ' gives you ' + d.silver + ' silver.'); }
    if (d.event) event(d.event, d.weight || 1);
    if (d.hand) { const it = ent(d.hand); if (it && !inPack(it)) { delete it.owner; intoPack(it); say('text', npc.name + ' hands you ' + the(it) + '.', { cue: 'pick' }); } }
    if (d.unblock) { const x = ent(d.unblock); if (x) delete x.blocked; }
    // Fields changed by the story are kept: a newer module's layout must not undo them on load.
    const keep = (x, keys) => { x.kept = x.kept || {}; keys.forEach((k) => { x.kept[k] = 1; }); };
    if (d.set) Object.keys(d.set).forEach((id) => { const x = ent(id); if (x) { Object.assign(x, clone(d.set[id])); keep(x, Object.keys(d.set[id])); } });
    if (d.move) { const m = ent(d.move.id); if (m) { m.loc = d.move.to; if (d.move.hot) { m.hot = d.move.hot; keep(m, ['hot']); } } }
    if (d.unlock) { const g = ent(d.unlock); if (g) { delete g.states.locked; g.states.unlocked = 1; } }
    if (d.feed) { S.player.fed = Math.max(S.player.fed, 0) + d.feed; }
    if (d.heal) { S.player.harm = Math.max(0, S.player.harm - d.heal); say('sys', 'Harm ' + S.player.harm + ' of 5.'); }
    if (d.end) S.conv = null;
  }
  function nodeOf(npc, id) { const D = dialogueOf(npc); return D && D.nodes[id]; }
  function enter(npc, id) {
    const n = nodeOf(npc, id);
    if (!n) {
      S.conv.node = 'hub';
      const g = { sold: '\u201cPleasure doing business.\u201d', served: '\u201cThere you are. Mind, it\u2019s hot.\u201d', broke: '\u201cYou haven\u2019t the silver for that.\u201d' }[id];
      if (g) { S.conv.line = g; say('npc', g, { who: npc.name }); }
      return;
    }
    S.conv.node = id;
    let line = n.say;
    if (line == null) { // the hub greets with the person's rotating lines
      const i = S.talk[npc.id] || 0;
      S.talk[npc.id] = (i + 1) % npc.greet.length;
      line = npc.greet[i];
    }
    if (Array.isArray(line)) line = line[Math.floor(rand() * line.length)];
    S.conv.line = line;
    say('npc', line, { who: npc.name });
    apply(npc, n.do);
    if (n.do && n.do.end) checkEnd();
  }
  function openTalk(npc) {
    const D = dialogueOf(npc);
    S.conv = { npc: npc.id, node: 'hub', line: '' };
    let start = 'hub';
    if (E.attitude(npc.id) <= -2 && D.nodes.cold) start = 'cold';
    else if (!S.met[npc.id] && D.nodes.first) start = 'first';
    S.met[npc.id] = 1;
    enter(npc, start);
  }
  E.convo = () => S.conv;

  // The replies on offer right now, in order: this node's own, topics, buying, services, leave.
  E.replies = function () {
    if (!S.conv) return [];
    const npc = ent(S.conv.npc), D = dialogueOf(npc), n = nodeOf(npc, S.conv.node) || {};
    const out = [];
    // A node with no replies of its own falls back to the hub's, so the talk can go on.
    const hub = (nodeOf(npc, 'hub') || {}).replies || [];
    let own = n.replies || hub;
    // A first meeting offers its own openers, then the hub's other replies.
    if (S.conv.node === 'first' && n.replies) own = own.concat(hub.filter((h) => !own.some((o) => o.text === h.text)));
    own.forEach((r, i) => {
      const key = npc.id + ':' + (r.key || r.text); // the same line said in one node counts in all
      if (!ok(npc, r.if) || (r.once && S.said[key])) return;
      out.push({ kind: 'tree', key: key, text: r.text, check: r.check ? r.check.a : null, r: r });
    });
    if (!n.only) {
      Object.keys(D.asks || {}).filter((t) => S.topics[t]).forEach((t) => {
        const def = (LF.MODULE.topics || {})[t];
        out.push({ kind: 'ask', topic: t, text: 'Ask about ' + (def ? def.name : t), asked: !!S.said[npc.id + ':ask:' + t] });
      });
      (npc.sells || []).forEach((s, i) => {
        let item = s.id ? ent(s.id) : null;
        if (s.id && (!item || inPack(item) || item.owner !== npc.id)) return;
        if (s.tpl && (S.stock[npc.id + i] || 0) >= (s.stock || 99)) return;
        const T = CORE.templates[s.tpl] || LF.MODULE.templates[s.tpl];
        const name = item ? the(item) : 'a ' + T.name.charAt(0).toLowerCase() + T.name.slice(1);
        out.push({ kind: 'buy', i: i, text: 'Buy ' + name, price: s.price, afford: E.silver() >= s.price });
      });
      npc.tags.filter((t) => CORE.skills[t]).forEach((sk) => {
        const K = CORE.skills[sk];
        E.pack().filter((it) => canTransform(it, K.transform) && K.covers.some((f) => has(it, f))).forEach((it) => {
          const price = E.attitude(npc.id) >= 2 ? 0 : K.price;
          out.push({ kind: 'service', skill: sk, item: it.id, text: K.ask.replace('{T}', the(it)), price: price, afford: E.silver() >= price });
        });
      });
    }
    out.push({ kind: 'leave', text: n.leaveText || 'Leave' });
    return out;
  };

  E.reply = function (index) {
    const r = E.replies()[index];
    if (!r || !S.conv) return;
    const npc = ent(S.conv.npc), D = dialogueOf(npc);
    let mins = 1;
    if (r.kind !== 'leave') say('you', r.text);
    if (r.kind === 'tree') {
      const R = r.r;
      if (R.once) S.said[r.key] = 1;
      apply(npc, R.do);
      let go = R.go;
      if (R.check) {
        const band = check(R.check.a, R.check.bonus || 0, R.check.label || '');
        go = R.check[band];
      }
      if (R.end) { if (go) enter(npc, go); S.conv = null; }
      else enter(npc, go || 'back');
    } else if (r.kind === 'ask') {
      S.said[npc.id + ':ask:' + r.topic] = 1;
      let go = D.asks[r.topic];
      if (Array.isArray(go)) go = (go.find((g) => ok(npc, g.if)) || {}).go;
      enter(npc, go);
    } else if (r.kind === 'buy') {
      if (!pay(r.price)) { enter(npc, 'broke'); save(); return; }
      const s = npc.sells[r.i];
      let item = s.id ? ent(s.id) : spawn(s.tpl, 'pack');
      if (s.tpl) S.stock[npc.id + r.i] = (S.stock[npc.id + r.i] || 0) + 1;
      delete item.owner;
      item = intoPack(item);
      say('text', 'You buy ' + the(item) + ' for ' + r.price + ' silver.', { cue: 'pick' });
      enter(npc, 'sold');
    } else if (r.kind === 'service') {
      if (r.price && !pay(r.price)) { enter(npc, 'broke'); save(); return; }
      const K = CORE.skills[r.skill], T = CORE.transforms[K.transform], it = ent(r.item);
      say('text', T.skillSay.replace('{N}', npc.name).replace('{T}', the(it)) + (r.price ? ' It costs you ' + r.price + ' silver.' : ' She waves away your silver.'));
      transformInto(it, K.transform, 'full');
      mins = T.skillMins;
      enter(npc, 'served');
    } else {
      say('npc', (nodeOf(npc, S.conv.node) || {}).bye || D.bye || '“Mind how you go.”', { who: npc.name });
      S.conv = null;
    }
    advance(mins);
    checkEnd();
    save();
  };
  E.endTalk = function () { S.conv = null; save(); };

  E.setFocus = function (id) { S.focus = id; save(); };
})();
