// Lanternfall UI: draws the engine's state and turns clicks into actions. No rules live here.
(function () {
  const LF = window.LF, CORE = LF.CORE, E = LF.Engine;
  const AU = () => LF.Audio;
  let SCALE = 6; // scene pixels to screen pixels: 6 on desktop, fitted to the width on a phone
  const ui = { verb: 'look', pending: null, tab: 'story', flash: '', ptab: 'pack', phone: false, map: false, mapNote: '' };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pos = (i, n) => (n < 2 ? 0 : (i / (n - 1)) * 100).toFixed(3) + '%';
  const verbDef = (id) => CORE.verbs.find((x) => x.id === id);

  // ---------- sprites ----------
  function glyphOf(e) {
    const list = E.shownTags(e).concat(e.tags);
    for (const t of list) { const d = CORE.tags[t]; if (d && d.glyph) return d.glyph; }
    return null;
  }
  function glyphHTML(g, px) {
    const i = CORE.glyphs.indexOf(g);
    if (i < 0) return '';
    return '<span class="sp tg" style="width:' + px + 'px;height:' + px + 'px;background-position:' + pos(i, CORE.glyphs.length) + ' 0" aria-hidden="true"></span>';
  }
  function iconHTML(e, px) {
    if (e.kind === 'exit') {
      const i = CORE.verbIcons.indexOf('go');
      return '<span class="gbox" style="width:' + px + 'px;height:' + px + 'px"><span class="sp vb" style="width:' + Math.round(px * 0.6) + 'px;height:' + Math.round(px * 0.6) + 'px;background-position:' + pos(i, CORE.verbIcons.length) + ' 0"></span></span>';
    }
    if (e.icon) {
      const i = CORE.icons.indexOf(e.icon);
      return '<span class="sp it" style="width:' + px + 'px;height:' + px + 'px;background-position:' + pos(i, CORE.icons.length) + ' 0" aria-hidden="true"></span>';
    }
    if (e.portrait) return '<img class="pt" src="assets/' + e.portrait + '" alt="" style="width:' + px + 'px;height:' + px + 'px">';
    const g = glyphOf(e);
    return '<span class="gbox" style="width:' + px + 'px;height:' + px + 'px">' + (g ? glyphHTML(g, Math.round(px * 0.56)) : '') + '</span>';
  }
  const STATE_CHIPS = { burning: 'burning', lit: 'lit', wet: 'wet', charred: 'charred', broken: 'broken', dozing: 'dozing', cut: 'cut' };
  function stateChips(e) {
    return Object.keys(e.states).filter((s) => STATE_CHIPS[s]).map((s) => '<span class="mini ' + s + '">' + STATE_CHIPS[s] + '</span>').join('');
  }

  // ---------- header ----------
  function renderHeader() {
    const S = E.state(), p = E.place();
    $('place-name').textContent = p.name;
    $('version').textContent = 'v' + LF.VERSION;
    $('clock').textContent = E.clock() + ' · ' + E.partOfDay() + ' · Day ' + E.day();
    $('weather').textContent = p.outdoor ? (S.weather === 'rain' ? 'Rain' : 'Clear') : 'Indoors';
    let pips = '';
    for (let i = 0; i < 5; i++) pips += '<span class="pip' + (i < S.player.harm ? ' hurt' : '') + '"></span>';
    $('harm').innerHTML = pips;
    $('hunger').hidden = S.player.fed > 0;
    $('sick').hidden = !(S.player.sick > 0);
    const silver = E.pack().find((e) => e.stack === 'silver');
    $('silver').textContent = silver ? silver.count : 0;
    const snd = AU() && AU().enabled();
    $('sound-btn').textContent = snd ? 'Sound' : 'Muted';
    $('sound-btn').setAttribute('aria-pressed', !!snd);
    $('sound-btn').classList.toggle('on', !!snd);
    $('map-btn').setAttribute('aria-pressed', ui.map);
    $('map-btn').classList.toggle('on', ui.map);
  }

  // ---------- scene ----------
  function rect(h) { return 'left:' + h.x * SCALE + 'px;top:' + h.y * SCALE + 'px;width:' + h.w * SCALE + 'px;height:' + h.h * SCALE + 'px'; }
  function renderScene() {
    const S = E.state(), p = E.place();
    const sc = $('scene');
    sc.style.width = 192 * SCALE + 'px';
    sc.style.height = 72 * SCALE + 'px';
    const pic = p.litScene && S.flags['light-lit'] ? p.litScene : p.scene;
    let html = '<img class="scene-img" src="assets/' + pic + '" alt="' + esc(p.name) + '" data-id="' + p.id + '">';
    (p.glows || []).forEach((g) => {
      const r = g.r * SCALE * 2;
      html += '<div class="glow" style="left:' + (g.x * SCALE - r / 2) + 'px;top:' + (g.y * SCALE - r / 2) + 'px;width:' + r + 'px;height:' + r + 'px"></div>';
    });
    const ents = E.here();
    // Painted things: clickable areas over the picture.
    ents.filter((e) => e.hot).forEach((e) => {
      const fx = e.states.burning != null ? '<span class="flames"></span>' : e.states.charred ? '<span class="char"></span>' : '';
      const always = e.kind === 'exit' ? ' always' + (e.hot.x < 48 ? ' edge-l' : e.hot.x > 144 ? ' edge-r' : '') : '';
      html += '<button class="hot' + (e.kind === 'npc' ? ' npc' : '') + (ui.pending === e.id ? ' pending' : '') + (S.focus === e.id ? ' focus' : '') + '" data-id="' + e.id + '" style="' + rect(e.hot) + '" aria-label="' + esc(e.name) + '">' + fx +
        '<span class="lbl' + always + '">' + (e.kind === 'exit' ? '→ ' : '') + esc(e.name) + '</span></button>';
    });
    // Loose items: drawn as icons on the scene.
    const ip = Math.max(28, Math.round(8 * SCALE));
    ents.filter((e) => e.kind === 'item' && e.spot).forEach((e) => {
      const fx = e.states.burning != null ? '<span class="flames"></span>' : '';
      html += '<button class="drop-item' + (ui.pending === e.id ? ' pending' : '') + (S.focus === e.id ? ' focus' : '') + '" data-id="' + e.id + '" style="left:' + e.spot.x * SCALE + 'px;top:' + (e.spot.y * SCALE - ip / 4) + 'px;width:' + ip + 'px;height:' + ip + 'px" aria-label="' + esc(e.name) + '">' +
        iconHTML(e, ip) + fx + '<span class="lbl">' + esc(e.name) + '</span></button>';
    });
    if (p.outdoor && S.weather === 'rain') html += '<div class="rain"></div>';
    const dark = E.darkness();
    if (dark > 0) {
      const lit = E.pack().some((e) => E.has(e, 'light'));
      const k = SCALE / 4;
      const bg = lit
        ? 'radial-gradient(circle at 50% 78%, rgba(255,200,120,0.10) 0, rgba(8,10,30,' + (dark * 0.4) + ') ' + 90 * k + 'px, rgba(8,10,30,' + dark + ') ' + 260 * k + 'px)'
        : 'rgba(8,10,30,' + dark + ')';
      html += '<div class="night" style="background:' + bg + '"></div>';
    }
    sc.innerHTML = html;
  }

  // ---------- the map ----------
  function renderMap() {
    const box = $('map');
    box.hidden = !ui.map;
    if (!ui.map) return;
    const M = LF.MODULE.map, S = E.state(), known = E.known();
    const places = Object.keys(known).map(E.ent).filter((p) => p && p.map);
    let k;
    if (ui.phone) k = (box.clientWidth - 24) / M.w;
    else k = Math.max(1, Math.min(Math.floor((box.clientWidth - 300) / M.w), Math.floor((box.clientHeight + 4) / M.h)));
    let pins = '';
    const marks = (M.marks || []).filter((m) => !known[m.id]);
    places.forEach((p) => {
      const cls = p.id === S.place ? 'cur' : known[p.id] === 1 ? 'visited' : 'seen';
      pins += '<button class="pin ' + cls + '" data-travel="' + p.id + '" style="left:' + p.map.x * k + 'px;top:' + p.map.y * k + 'px" aria-label="' + esc(p.name) + '">' +
        '<span class="dot"></span><span class="pl px">' + esc(p.name.replace(/^The /, '')) + '</span></button>';
    });
    marks.forEach((m) => {
      pins += '<button class="pin fog" data-mark="' + m.id + '" style="left:' + m.x * k + 'px;top:' + m.y * k + 'px" aria-label="' + esc(m.name) + '">' +
        '<span class="dot">?</span><span class="pl px">' + esc(m.name) + '</span></button>';
    });
    const rows = places.sort((a, b) => (E.route(a.id) || 0) - (E.route(b.id) || 0)).map((p) => {
      if (p.id === S.place) return '<div class="leg cur"><span class="dot"></span><span>' + esc(p.name) + '</span><span class="mins">you are here</span></div>';
      const mins = E.route(p.id);
      return '<button class="leg" data-travel="' + p.id + '"><span class="dot ' + (known[p.id] === 1 ? 'visited' : 'seen') + '"></span><span>' + esc(p.name) + '</span><span class="mins">' + (mins == null ? 'no way' : mins + ' min') + '</span></button>';
    }).join('') + marks.map((m) => '<button class="leg fog" data-mark="' + m.id + '"><span class="dot">?</span><span>' + esc(m.name) + '</span><span class="mins">in the fog</span></button>').join('');
    box.innerHTML = '<div class="map-legend"><div class="map-title px">' + esc(LF.MODULE.title) + '</div><div class="map-sub">' + esc(LF.MODULE.shard) + '</div>' +
      '<div class="legs">' + rows + '</div><div class="map-note">' + esc(ui.mapNote || 'Pick a place to travel there. The walk takes time.') + '</div>' +
      '<button id="map-close" class="btn px">Close map</button></div>' +
      '<div class="map-canvas" style="width:' + M.w * k + 'px;height:' + M.h * k + 'px"><img src="assets/' + M.image + '" alt="Map of ' + esc(LF.MODULE.title) + '">' + pins + '</div>';
  }

  // ---------- conversation ----------
  const APPR = { might: 'Might', grace: 'Grace', wits: 'Wits', heart: 'Heart' };
  function rollHTML(l) {
    const sign = l.mod >= 0 ? '+' : '−';
    return '<div class="l-roll px"><span class="die">' + l.dice[0] + '</span><span class="die">' + l.dice[1] + '</span>' +
      '<span>' + APPR[l.approach] + ' 2d6 ' + sign + Math.abs(l.mod) + ' = ' + l.total + '</span><span class="band ' + l.band + '">' + BAND[l.band] + '</span></div>';
  }
  function renderTalk() {
    const box = $('talk'), C = E.convo();
    box.hidden = !C;
    if (!C) return;
    const npc = E.ent(C.npc), S = E.state();
    // What happened since your last reply: dice, news, purchases (shown here so a phone needs no story log).
    const log = S.log.filter((l) => !l.silent);
    let lastYou = -1;
    for (let i = log.length - 1; i >= 0; i--) if (log[i].k === 'you') { lastYou = i; break; }
    const since = lastYou >= 0 ? log.slice(lastYou + 1) : [];
    const notes = since.filter((l) => l.k === 'roll' || l.k === 'sys' || l.k === 'text').map((l) => l.k === 'roll' ? rollHTML(l) : '<div class="talk-note">' + esc(l.text) + '</div>').join('');
    const replies = E.replies().map((r, i) => {
      const badge = r.check ? '<span class="rb chk px">' + APPR[r.check] + '</span>'
        : r.kind === 'buy' || r.kind === 'service' ? '<span class="rb price px">' + (r.price ? r.price + ' silver' : 'free') + '</span>' : '';
      const cls = 'reply ' + r.kind + (r.asked ? ' asked' : '') + (r.afford === false ? ' poor' : '');
      return '<button class="' + cls + '" data-reply="' + i + '"' + (r.afford === false ? ' disabled' : '') + '><span class="rn px">' + (i + 1) + '</span><span class="rt">' + esc(r.text) + '</span>' + badge + '</button>';
    }).join('');
    const att = E.attitude(npc.id);
    let pips = '';
    for (let a = -3; a <= 3; a++) pips += '<span class="ap' + (a === 0 ? ' mid' : '') + (att !== 0 && (a > 0 ? a <= att : a >= att) ? (att > 0 ? ' up' : ' down') : '') + '"></span>';
    box.innerHTML = '<div class="talk-who">' + (npc.portrait ? '<img class="pt" src="assets/' + npc.portrait + '" alt="Portrait of ' + esc(npc.name) + '">' : '') +
      '<div class="talk-id"><div class="talk-name px">' + esc(npc.name) + '</div><div class="talk-role">' + esc(npc.role || '') + '</div>' +
      '<div class="talk-att"><span class="att-pips">' + pips + '</span><span class="px">' + E.attitudeName(npc.id) + '</span></div></div></div>' +
      '<div class="talk-main"><div class="talk-line">' + esc(C.line) + '</div>' + (notes ? '<div class="talk-notes">' + notes + '</div>' : '') +
      '<div class="talk-replies">' + replies + '</div></div>';
  }

  // ---------- story log and chronicle ----------
  const BAND = { full: 'Full success', cost: 'Success at a cost', fail: 'Failure' };
  const APPROACH = { might: 'Might', grace: 'Grace', wits: 'Wits', heart: 'Heart' };
  function renderLog() {
    const S = E.state();
    const story = ui.tab === 'story';
    ['story', 'journal', 'chronicle'].forEach((t) => {
      $('tab-' + t).classList.toggle('on', ui.tab === t);
      $('tab-' + t).setAttribute('aria-selected', ui.tab === t);
    });
    const box = $('log');
    if (ui.tab === 'journal') {
      const goals = E.goals();
      const open = goals.filter((g) => !g.done), done = goals.filter((g) => g.done);
      const li = (g) => '<div class="goal' + (g.done ? ' done' : '') + '"><span class="tick px">' + (g.done ? '✓' : '·') + '</span><span>' + esc(g.text) + '</span></div>';
      box.innerHTML = '<div class="l-sys">What you mean to do. New aims appear as you learn more.</div>' +
        (open.length ? open.map(li).join('') : '<div class="l-text">Nothing left undone, for now.</div>') +
        (done.length ? '<div class="goal-h px">Done</div>' + done.map(li).join('') : '');
      box.scrollTop = 0;
      return;
    }
    if (story) {
      box.innerHTML = S.log.filter((l) => !l.silent).map((l) => {
        if (l.k === 'cmd') return '<div class="l-cmd px">' + esc(l.text) + '</div>';
        if (l.k === 'npc') return '<div class="l-npc"><span class="who px">' + esc(l.who) + '</span> ' + esc(l.text) + '</div>';
        if (l.k === 'sys') return '<div class="l-sys">' + esc(l.text) + '</div>';
        if (l.k === 'you') return '<div class="l-you"><span class="who px">You</span> ' + esc(l.text) + '</div>';
        if (l.k === 'roll') {
          const sign = l.mod >= 0 ? '+' : '−';
          return '<div class="l-roll px"><span class="die">' + l.dice[0] + '</span><span class="die">' + l.dice[1] + '</span>' +
            '<span>' + APPROACH[l.approach] + ' 2d6 ' + sign + Math.abs(l.mod) + ' = ' + l.total + '</span>' +
            '<span class="band ' + l.band + '">' + BAND[l.band] + '</span>' + (l.text ? '<span class="why">' + esc(l.text) + '</span>' : '') + '</div>';
        }
        return '<div class="l-text">' + esc(l.text) + '</div>';
      }).join('');
      box.scrollTop = box.scrollHeight;
    } else {
      const ev = S.events.slice().reverse();
      box.innerHTML = '<div class="l-sys">Everything the world will remember. In later milestones, people act on it.</div>' +
        (ev.length ? ev.map((e) => '<div class="ev"><span class="px when">Day ' + e.day + ' ' + e.time + ' · ' + esc(e.place) + '</span>' +
          '<span>' + esc(e.what) + '.</span><span class="seen">' + (e.seen.length ? 'Seen by ' + esc(e.seen.join(', ')) : 'Nobody saw') + '</span></div>').join('')
          : '<div class="l-text">Nothing yet. You have only just arrived.</div>');
      box.scrollTop = 0;
    }
  }

  function renderPrompt() {
    const v = verbDef(ui.verb);
    let text;
    if (ui.flash) text = ui.flash;
    else if (ui.pending) text = '<b>' + v.label + ' · ' + esc(E.ent(ui.pending).name) + '</b> — ' + v.hint2;
    else text = '<b>' + v.label + '</b> — ' + v.hint;
    $('prompt').innerHTML = '&gt; ' + text + (ui.pending ? ' <button id="cancel" class="link">cancel</button>' : '');
  }

  function renderVerbs() {
    $('verbs').innerHTML = CORE.verbs.map((v) => {
      const i = CORE.verbIcons.indexOf(v.id);
      return '<button class="verb' + (ui.verb === v.id ? ' on' : '') + '" data-verb="' + v.id + '" aria-pressed="' + (ui.verb === v.id) + '">' +
        '<span class="sp vb" style="background-position:' + pos(i, CORE.verbIcons.length) + ' 0" aria-hidden="true"></span><span class="px">' + v.label + '</span></button>';
    }).join('');
  }

  // ---------- side panels ----------
  function row(e, indent) {
    const role = e.role ? '<span class="role">' + esc(e.role) + '</span>' : '';
    return '<button class="row' + (indent ? ' indent' : '') + (ui.pending === e.id ? ' pending' : '') + (E.state().focus === e.id ? ' focus' : '') + '" data-id="' + e.id + '">' +
      iconHTML(e, 28) + '<span class="nm">' + esc(e.name) + (e.count > 1 ? ' ×' + e.count : '') + role + '</span><span class="chips">' + stateChips(e) + '</span></button>';
  }
  function renderHere() {
    const ents = E.here();
    const people = ents.filter((e) => e.kind === 'npc');
    const things = ents.filter((e) => e.kind === 'item' || e.kind === 'fixture' || e.kind === 'scenery');
    const paths = ents.filter((e) => e.kind === 'exit');
    let html = '';
    const thingRows = (list) => list.map((e) => row(e) + (e.states.searched ? E.contents(e).map((c) => row(c, true)).join('') : '')).join('');
    if (people.length) html += '<div class="grp px">PEOPLE</div>' + people.map((e) => row(e)).join('');
    if (things.length) html += '<div class="grp px">THINGS</div>' + thingRows(things);
    if (paths.length) html += '<div class="grp px">PATHS</div>' + paths.map((e) => row(e)).join('');
    if (E.tooDark()) html = '<div class="l-sys" style="padding:8px 2px">It is too dark to see what is here. You need a light.</div>' + (paths.length ? '<div class="grp px">PATHS</div>' + paths.map((e) => row(e)).join('') : '');
    $('here').innerHTML = (ui.phone ? '' : '<div class="panel-h px">Here</div>') + html;
  }

  function renderPack() {
    const S = E.state(), items = E.pack();
    let html = '';
    for (let i = 0; i < 16; i++) {
      const e = items[i];
      if (!e) { html += '<div class="slot empty"></div>'; continue; }
      html += '<button class="slot' + (ui.pending === e.id ? ' pending' : '') + (S.focus === e.id ? ' focus' : '') + '" data-id="' + e.id + '" aria-label="' + esc(e.name) + '">' +
        iconHTML(e, 32) + (e.count > 1 ? '<span class="count px">' + e.count + '</span>' : '') + (e.states.lit ? '<span class="lit-dot"></span>' : '') + (e.states.burning != null ? '<span class="flames"></span>' : '') + '</button>';
    }
    $('pack').innerHTML = html;
    const a = S.player.approaches;
    $('pack-meta').textContent = 'Might ' + a.might + ' · Grace ' + a.grace + ' · Wits ' + a.wits + ' · Heart ' + a.heart + ' · Weight ' + E.packWeight() + '/' + S.player.carry;
  }

  function renderInspector() {
    const S = E.state();
    const e = (S.focus && S.entities[S.focus]) || E.place();
    const big = e.portrait ? '<img class="pt" src="assets/' + e.portrait + '" alt="Portrait of ' + esc(e.name) + '" style="width:96px;height:96px">' : e.kind === 'place' ? '' : iconHTML(e, 64);
    const sub = (e.role ? e.role + (e.kind === 'npc' && E.has(e, 'person') ? ' \u00b7 ' + E.attitudeName(e.id) : '') : '') || (e.kind === 'place' ? LF.MODULE.shard + ' · ' + LF.MODULE.title : e.kind === 'item' ? (e.loc === 'pack' ? 'In your pack' : 'Here') + (e.weight != null ? ' · weight ' + e.weight : '') + (e.value ? ' · worth ' + e.value + ' silver' : '') : '');
    const chips = E.shownTags(e).map((t) => {
      const d = CORE.tags[t];
      return '<span class="chip' + (d.family === 'state' ? ' st' : '') + '">' + (d.glyph ? glyphHTML(d.glyph, 18) : '') + esc(t) + '</span>';
    }).join('');
    const text = e.states.found && e.foundText ? e.foundText : e.text;
    $('inspector').innerHTML = '<div class="ins-head">' + (big ? '<div class="ins-icon">' + big + '</div>' : '') +
      '<div><div class="ins-name px">' + esc(e.name) + '</div><div class="ins-sub">' + esc(sub) + '</div></div></div>' +
      (chips ? '<div class="ins-chips">' + chips + '</div>' : '') + '<p class="ins-text">' + esc(text || '') + '</p>';
  }

  // On a phone, Here, Pack and Info share one tab strip. On desktop, Here always shows,
  // and Pack and Info share the second column.
  function renderPtabs() {
    if (!ui.phone && ui.ptab === 'here') ui.ptab = 'pack';
    document.querySelectorAll('.ptab').forEach((b) => { const on = b.dataset.ptab === ui.ptab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('shown', p.dataset.pane === ui.ptab || (!ui.phone && p.dataset.pane === 'here')));
  }

  // ---------- the end of a chapter ----------
  function renderEnding() {
    const box = $('ending'), D = E.ending();
    box.hidden = !D || !!D.closed;
    if (box.hidden) return;
    const done = D.goals.filter((g) => g.done).length;
    box.innerHTML = '<div class="end-card">' +
      '<div class="end-k px">Chapter one · Port Vael</div><h2 class="end-t px">' + esc(D.title) + '</h2>' +
      D.lines.map((l) => '<p>' + esc(l) + '</p>').join('') +
      '<div class="end-stats px"><span>Day ' + D.day + ', ' + esc(D.time) + '</span><span>' + done + ' of ' + D.goals.length + ' aims</span><span>' + D.events + ' things remembered</span></div>' +
      '<div class="end-people">' + D.people.map((n) => '<span><b>' + esc(n.name) + '</b> ' + esc(n.att) + '</span>').join('') + '</div>' +
      '<p class="end-next">' + esc(D.next) + '</p>' +
      '<div class="end-btns"><button id="end-stay" class="btn px">Keep exploring</button><button id="end-new" class="btn px">New game</button></div></div>';
  }

  function render() {
    renderPtabs();
    renderHeader(); renderScene(); renderMap(); renderTalk(); renderEnding(); renderLog(); renderPrompt(); renderVerbs(); renderHere(); renderPack(); renderInspector();
    if (AU()) { AU().sync(); AU().cues(E.state().log); }
  }

  // ---------- input ----------
  // The chosen verb stays selected until you pick another, so you can take or look at several things in a row.
  function clickEntity(id) {
    const e = E.ent(id);
    if (!e) return;
    ui.flash = '';
    const v = verbDef(ui.verb);
    if (v.two) {
      if (!ui.pending) {
        if (e.kind === 'place') { ui.flash = 'Pick a thing first, then what to ' + (ui.verb === 'throw' ? 'throw it at' : 'use it on') + '.'; render(); return; }
        if (ui.verb === 'throw' && e.loc !== 'pack') { ui.flash = 'You can only throw what is in your pack.'; render(); return; }
        ui.pending = id;
        if (e.kind !== 'exit') E.setFocus(id);
        render();
        return;
      }
      E.act(ui.verb, ui.pending, id);
      ui.pending = null;
      render();
      return;
    }
    E.act(ui.verb, id);
    if (ui.verb === 'look' && e.kind !== 'place' && e.kind !== 'exit' && !ui.phone) ui.ptab = 'info';
    render();
  }

  function pickVerb(id) {
    const v = verbDef(id);
    ui.flash = ''; ui.pending = null;
    if (AU()) AU().sfx('click');
    if (v.instant) E.act(v.id);
    else {
      ui.verb = v.id;
      if (['use', 'throw', 'drop', 'eat'].indexOf(v.id) >= 0) ui.ptab = 'pack';
    }
    render();
  }

  function bind() {
    document.addEventListener('click', (ev) => {
      const t = ev.target.closest('[data-reply],[data-id],[data-verb],[data-ptab],[data-travel],[data-mark],#cancel,#tab-story,#tab-journal,#tab-chronicle,#end-stay,#end-new,#new-game,#map-btn,#map-close,#sound-btn');
      if (!t) return;
      if (t.dataset.reply != null) { if (!t.disabled) { E.reply(+t.dataset.reply); render(); } return; }
      if (t.dataset.travel) { const to = t.dataset.travel; ui.map = false; ui.mapNote = ''; E.travel(to); render(); return; }
      if (t.dataset.mark) { const m = LF.MODULE.map.marks.find((x) => x.id === t.dataset.mark); ui.mapNote = m.text; renderMap(); return; }
      if (t.id === 'map-btn' || t.id === 'map-close') { ui.map = !ui.map && t.id === 'map-btn'; ui.mapNote = ''; render(); return; }
      if (t.id === 'sound-btn') { AU().toggle(); renderHeader(); return; }
      if (t.dataset.ptab) { ui.ptab = t.dataset.ptab; renderPtabs(); return; }
      if (t.id === 'cancel') { ui.pending = null; ui.flash = ''; render(); return; }
      if (t.id === 'tab-story') { ui.tab = 'story'; renderLog(); return; }
      if (t.id === 'tab-chronicle') { ui.tab = 'chronicle'; renderLog(); return; }
      if (t.id === 'tab-journal') { ui.tab = 'journal'; renderLog(); return; }
      if (t.id === 'end-stay') { E.dismissEnding(); render(); return; }
      if (t.id === 'end-new') {
        if (window.confirm('Start a new game? This one will be lost.')) { E.newGame(); ui.verb = 'look'; ui.pending = null; ui.tab = 'story'; ui.map = false; render(); }
        return;
      }
      if (t.id === 'new-game') {
        if (window.confirm('Start a new game? This one will be lost.')) { E.newGame(); ui.verb = 'look'; ui.pending = null; ui.tab = 'story'; ui.map = false; render(); }
        return;
      }
      if (t.dataset.verb) { pickVerb(t.dataset.verb); return; }
      if (t.dataset.id) clickEntity(t.dataset.id);
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === 'Escape') { if (ui.map) ui.map = false; else if (E.convo()) E.endTalk(); else { ui.pending = null; ui.flash = ''; } render(); }
      else if (E.convo() && !ui.map && /^[1-9]$/.test(ev.key)) { const b = document.querySelector('[data-reply="' + (+ev.key - 1) + '"]'); if (b && !b.disabled) { E.reply(+ev.key - 1); render(); } }
      else if (ev.key === 'm' || ev.key === 'M') { ui.map = !ui.map; ui.mapNote = ''; render(); }
    });
    window.addEventListener('resize', () => { fit(); render(); });
  }

  // Desktop: the fixed 1280 x 800 stage is scaled to fit the window, and the scene is drawn at 6x.
  // Phone held upright: a real column layout, with the scene fitted to the screen width.
  function fit() {
    const fr = $('frame'), W = fr.clientWidth, H = fr.clientHeight;
    const st = $('stage');
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const phone = W < 760 && H > W;
    if (phone !== ui.phone && phone && ui.ptab === 'pack') ui.ptab = 'here';
    ui.phone = phone;
    document.body.classList.toggle('phone', phone);
    $('rotate').hidden = !(touch && !phone && H < 500);
    if (phone) {
      st.style.transform = ''; st.style.left = '0'; st.style.top = '0';
      SCALE = $('scene-wrap').clientWidth / 192;
      return;
    }
    SCALE = 6;
    const s = Math.min(W / 1280, H / 800);
    st.style.transform = 'scale(' + s + ')';
    st.style.left = Math.max(0, (W - 1280 * s) / 2) + 'px';
    st.style.top = Math.max(0, (H - 800 * s) / 2) + 'px';
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (!E.load()) E.newGame();
    if (AU()) AU().skipCues(E.state().log);
    bind();
    fit();
    render();
  });
  LF.UI = { render: render, ui: ui };
})();
