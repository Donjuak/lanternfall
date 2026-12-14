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
      v: 1, rng: seed || (Date.now() & 0x7fffffff), t: M.start.t, weather: M.start.weather, place: M.start.place,
      player: clone(M.player), entities: {}, order: [], log: [], events: [], next: 1, focus: null, talk: {}, alarmed: {}
    };
    M.entities.forEach((e) => addEntity(clone(e)));
    const p = ent(S.place);
    S.visited = {}; S.visited[S.place] = 1;
    say('cmd', 'ARRIVE · ' + p.name.toUpperCase(), { cue: 'step' });
    say('text', 'You walked out of the fog an hour ago with a lantern, a cutlass and a letter that is not yours. ' + p.text);
    save();
  };
  E.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (s.v !== 1) return false;
      S = s;
      if (!S.visited) { S.visited = {}; S.visited[S.place] = 1; }
      // A newer module may add fields (a map spot, a sound profile): give them to saved entities.
      LF.MODULE.entities.forEach((m) => {
        const e = S.entities[m.id];
        if (e) Object.keys(m).forEach((k) => { if (!(k in e) || LAYOUT.indexOf(k) >= 0) e[k] = clone(m[k]); });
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
  const isOpen = (c) => c && has(c, 'container') && c.states.searched;
  function visible(e) {
    if (!e || has(e, 'hidden')) return false;
    if (e.kind === 'place') return e.id === S.place;
    if (e.loc === 'pack' || e.loc === S.place) return true;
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
      if (n.saw && (S.sawAt[n.id] == null || S.t - S.sawAt[n.id] >= 30 || weight >= 3 && S.sawAt[n.id] !== S.t)) { say('sys', n.saw); S.sawAt[n.id] = S.t; }
    });
    if (!wit.length && weight >= 2) say('sys', 'Nobody saw.');
  }

  // ---------- checks: 2d6 + approach, success at a cost ----------
  function check(approach, bonus, label) {
    const a = d6(), b = d6();
    let mod = (S.player.approaches[approach] || 0) + (bonus || 0);
    if (S.player.fed <= 0) mod -= 1;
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
      say('text', e.text + (e.outdoor && S.weather === 'rain' ? ' The rain keeps coming.' : ''));
      return 1;
    }
    if (E.tooDark() && !inPack(e)) { say('text', 'It is too dark to make anything out. You need a light.'); return 1; }
    let text = e.states.found && e.foundText ? e.foundText : e.text;
    const notes = [];
    if (has(e, 'burning')) notes.push('It is on fire.');
    else if (e.states.lit) notes.push('It is lit.');
    if (e.states.wet) notes.push('It is soaking wet.');
    if (e.states.cut) notes.push('It has been cut.');
    if (e.states.charred) notes.push('It is charred black.');
    if (e.states.dozing) notes.push('He is dozing.');
    if (isOpen(e)) {
      const inside = E.contents(e);
      notes.push(inside.length ? 'Inside: ' + inside.map(the).join(', ') + '.' : 'There is nothing inside.');
    }
    say('text', [text].concat(notes).join(' '));
    return 1;
  };

  V.talk = function (e) {
    if (e.kind !== 'npc') { say('text', cap(the(e)) + ' has nothing to say.'); return 0; }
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
    if (E.tooDark()) { say('text', 'You grope in the dark and find nothing.'); return 1; }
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
    if (has(a, 'document')) { say('text', a.text); return 2; }
    say('text', 'You turn ' + the(a) + ' over in your hands. It does nothing by itself.');
    return 1;
  }

  V.search = function (e) {
    if (E.tooDark()) { say('text', 'You search blindly in the dark and find only mud.'); return 10; }
    if (e.kind === 'place') {
      const hidden = all().filter((h) => h.loc === S.place && h.states.hidden);
      const band = check('wits', 0, 'Wits, to search ' + e.name);
      if (band === 'fail' || !hidden.length) { say('text', hidden.length ? 'You poke about, but you find nothing.' : 'You search thoroughly. Nothing is hidden here.'); return 15; }
      hidden.forEach((h) => { delete h.states.hidden; h.states.found = 1; });
      say('text', 'You find ' + hidden.map(the).join(' and ') + '.' + (band === 'cost' ? ' It takes you a long while.' : ''));
      return band === 'cost' ? 30 : 15;
    }
    if (has(e, 'container') || e.states.found) {
      e.states.searched = 1;
      const inside = E.contents(e);
      say('text', inside.length ? 'In ' + the(e) + ' you find ' + inside.map(the).join(', ') + '.' : 'You search ' + the(e) + '. Nothing.');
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
    } else say('text', 'You eat ' + the(e) + '. Hunger fades.');
    S.player.fed = Math.max(S.player.fed, 0) + 360;
    remove(e);
    return 5;
  };

  V.go = function (e) {
    if (e.kind !== 'exit') { say('text', 'You step closer to ' + the(e) + '.'); return 0; }
    if (e.blocked) { say('text', e.blocked); return 0; }
    S.place = e.to;
    S.visited[e.to] = 1;
    const p = ent(e.to);
    return { mins: e.mins, after: () => { say('cmd', 'ARRIVE · ' + p.name.toUpperCase(), { cue: 'step' }); say('text', p.text); } };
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
    say('cmd', label);
    let res = V[verb](a, b);
    let after = null;
    if (res && typeof res === 'object') { after = res.after; res = res.mins; }
    advance(res || 0);
    if (after) after();
    if (a && a.kind !== 'place' && a.kind !== 'exit' && S.entities[a.id]) S.focus = a.id;
    save();
  };
  // ---------- the map ----------
  // A place is known once you have been there, or seen a path leading to it.
  const exitsFrom = (pid) => all().filter((e) => e.kind === 'exit' && e.loc === pid && e.to && !e.blocked);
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
    if (E.tooDark()) { say('cmd', 'TRAVEL'); say('text', 'It is too dark to find the way. You need a light.'); save(); return; }
    const p = ent(to);
    say('cmd', 'TRAVEL · ' + p.name.toUpperCase() + ' · ' + mins + ' MIN', { cue: 'step' });
    S.place = to;
    S.visited[to] = 1;
    advance(mins);
    say('text', p.text);
    S.focus = null;
    save();
  };
  E.setFocus = function (id) { S.focus = id; save(); };
})();
