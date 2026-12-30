'use strict';
/* Play Time screens: home, today's play, the finish, the sticker book and the grown-ups' corner. */

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/* A page or an engine saved before this release can meet this script once, on the first opening after the update: fetch them afresh. */
if ((!$('#who') || typeof KIDS === 'undefined') && location.hash !== '#new') { location.hash = 'new'; location.reload(); }
let scr = '', session = null;
function show(id) {
  if (scr === 'play' && id !== 'play' && since) { D().ms += Date.now() - since; since = 0; save(); }   // minutes played today
  if (id === 'play' && scr !== 'play') since = Date.now();
  scr = id; $$('main').forEach(m => { m.hidden = m.id !== id; });
}

/* ---------- home ---------- */
const GROUPS = [['words', 'Words'], ['letters', 'Letters and sounds'], ['numbers', 'Numbers and shapes'], ['think', 'Thinking'], ['memory', 'Memory and attention'], ['hands', 'Busy hands'], ['music', 'Music and listening'], ['me', 'Feelings and me']];
const JUMP = { words: 'w_animals', letters: 'letters', numbers: 'count', think: 'puzzle', memory: 'hide', hands: 'draw', music: 'music', me: 'faces' };   // whose picture stands for a shelf in the row that jumps to it
function renderHome() {
  $('#hello').textContent = S.name ? `Hi ${S.name}!` : 'Hi there!';
  $('#todaySub').textContent = D().sessions && !kept ? 'All done today. See you tomorrow!' : 'A bit of everything, about five minutes';
  $('#whoBtn').hidden = false; $('#whoBtn').innerHTML = `<i>${pic(S.face || 'elephant')}</i><span>${esc(kept ? 'Friend' : S.name || 'Me')}</span>`;
  const shelves = $('#shelves'), jump = el('nav', 'jump'); shelves.innerHTML = ''; shelves.append(jump);
  for (const [g, title] of GROUPS) {
    const sec = el('section', 'shelf ' + g, `<h2>${title}</h2>`), row = el('div', 'tiles');
    GAMES.filter(x => x.group === g && !S.off[x.id] && forAge(x)).forEach((game, k) => {
      const b = el('button', 'block t' + k % 6, `${game.art}<b>${game.name}</b>${(game.age || 2) > S.age ? `<em class="age">${game.age}+</em>` : ''}${game.max && (S.g[game.id] || {}).plays ? `<i class="way"><i style="width:${Math.round(doneOf(game) / levelsOf(game) * 100)}%"></i></i>` : ''}`);   // a game that was begun shows how much of its road is behind the child
      b.addEventListener('click', () => openGame(game)); row.append(b);
    });
    if (!row.children.length) continue;
    sec.append(row); shelves.append(sec);
    const j = el('button', g, (GAMES.find(x => x.id === JUMP[g]) || {}).art || ''); j.setAttribute('aria-label', title); jump.append(j);
    j.addEventListener('click', () => { say(title); sec.scrollIntoView({ behavior: 'smooth' }); });
  }
}
let homeAt = 0;
function goHome() { stopAll(); session = null; homeAt = Date.now(); if (dayDone()) return showDone('sleep'); renderHome(); show('home'); }

/* ---------- the scenery behind a game: a few shapes, repeated. Each shelf has its own land and each game its own arrangement of it, the same every time.
   Nothing in it can be counted, named or asked for in a game, and the middle stays clear. ---------- */
const LAND = { words: ['hill', 'bush'], letters: ['hill', 'block'], numbers: ['wave'], think: ['peak', 'pine'], memory: ['cloud'], hands: ['hill', 'tree'], music: ['ribbon'], me: ['dune', 'bush'] };
let landOf = null;
function scenery(game) {
  let seed = [...game.id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
  const r = (a, b) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return a + (b - a) * (seed >>> 8) / 16777216; };   // the same numbers for the same game
  const w = innerWidth, u = Math.min(innerHeight, w * 1.1), h = Math.round(u * .46), [kind, prop] = LAND[game.group] || LAND.words;
  const ridge = top => {                                 // the top edge of a layer, from left to right
    if (kind === 'wave' || kind === 'cloud') {
      let d = `M${-r(0, u * .1)} ${top}`;
      for (let x = -u * .1; x < w + u * .2;) { const s = kind === 'wave' ? u * .11 : r(u * .09, u * .24); d += `a${s / 2} ${s * (kind === 'wave' ? .3 : .45)} 0 0 1 ${s} 0`; x += s; }
      return d;
    }
    if (kind === 'peak') {
      let d = `M${-u * .2} ${top + u * .1}`;
      for (let x = -u * .1, k = 0; x < w + u * .3; k++) { x += r(u * .12, u * .22); d += `L${x} ${top + (k % 2 ? r(u * .07, u * .11) : r(-u * .04, u * .02))}`; }
      return d;
    }
    const long = kind === 'ribbon' ? r(.9, 1.1) : kind === 'dune' ? r(.35, .5) : r(.55, .75), at = r(0, 6), tall = u * (kind === 'dune' ? .035 : .045), n = 48;
    return Array.from({ length: n + 1 }, (_, k) => { const x = w * k / n, a = x / (u * .16) * long + at; return `${k ? 'L' : 'M'}${x.toFixed(1)} ${(top + (Math.sin(a) + Math.sin(a * .53 + 1) * .7) * tall).toFixed(1)}`; }).join('');
  };
  const c = (x, y, s) => `<circle cx="${x}" cy="${y}" r="${s}"/>`;
  const PROP = {
    bush: (x, y, s) => c(x - s * .6, y, s * .55) + c(x, y - s * .35, s * .7) + c(x + s * .65, y, s * .5),
    tree: (x, y, s) => `<rect x="${x - s * .1}" y="${y - s}" width="${s * .2}" height="${s * 1.4}"/>` + c(x, y - s * 1.3, s * .7),
    pine: (x, y, s) => `<path d="M${x} ${y - s * 1.7}l${s * .5} ${s}h${-s}zM${x} ${y - s * 1.1}l${s * .68} ${s * 1.3}h${-s * 1.36}z" stroke-width="${s * .16}" stroke-linejoin="round"/>`,
    block: (x, y, s) => [[-1.02, -.7], [.02, -.7], [-.5 + r(-.2, .2), -1.7]].map(([l, t]) => `<rect x="${x + l * s}" y="${y + t * s}" width="${s * .96}" height="${s * .96}" rx="${s * .2}"/>`).join(''),
  };
  const layer = (cls, top, size) => {
    let s = `<path d="${ridge(top)}L${w + u * .4} ${h + 9}L${-u * .4} ${h + 9}z" stroke-width="${kind === 'peak' ? u * .05 : 0}" stroke-linejoin="round"/>`;
    if (prop && size) for (const side of [0, 1]) for (let k = 0; k < 2; k++) { const x = r(-.02, .11) * Math.max(w, u * .7); s += PROP[prop](side ? w - x : x, top + u * .03, u * size * r(.75, 1.15)); }
    return `<g class="${cls}">${s}</g>`;
  };
  landOf = game; $$('.scene').forEach(n => n.remove());
  $('#play').prepend(el('div', 'scene', `<svg viewBox="0 0 ${w} ${h}" height="${h}" aria-hidden="true">${layer('far', h - u * .27, 0)}${layer('mid', h - u * .17, .085)}${layer('near', h - u * .075, .06)}</svg>`));
}
addEventListener('resize', () => { if (scr === 'play' && landOf) scenery(landOf); });

/* ---------- playing ---------- */
const drawSteps = (done = 0) => { $('#steps').innerHTML = session ? bars(session.plan.length, done) : ''; };
const setGame = g => { $('#play').dataset.group = g.group; scenery(g); $('#bubble').textContent = ''; lastAsk = ''; };   // the repeat button must not say the last game's question
const sit = () => { if (!t0 || Date.now() - t0 > SITTING) t0 = Date.now(); };
async function openGame(game) {
  if (timeUp()) return showDone('time');
  stopAll(); sit(); session = null; setGame(game); drawSteps(); show('play');
  for (let was = null; ;) {                              // pick a level, play it until it is finished, come back to the road
    const lvl = game.max ? await pickLevel(game, was) : 0;   // a game with one level is free play
    was = snap(game);
    if (await playGame(game, lvl) === 'time') return showDone('time', game.theme, game.together);
    await whoNow();
  }
}

/* ---------- the road of levels. Jumbo stands at the level that comes next. The stops behind him can be played again; the stops ahead are locked, and finishing a level opens the next one ---------- */
const openTo = game => S.open ? game.max : topOf(G(game.id, game.max));
const snap = game => { const g = G(game.id, game.max); return { open: openTo(game), lvl: g.lvl, s0: g.s0 || 0, st: Array.from({ length: game.max + 1 }, (_, k) => starsOf(g, k)) }; };
function pickLevel(game, was) {                         // was: how the road looked before the level just played
  const now = snap(game), road = el('div', 'levels');
  stage.innerHTML = ''; stage.className = 'picking'; $('#finish').hidden = true; $('#steps').innerHTML = '';
  stage.append(el('div', 'lvhead', `${game.art}<b>${game.name}</b>`), road);
  return live(new Promise(res => {
    const openAt = Date.now() + 500;                     // a tap still on its way from the screen before does not pick a level
    /* The first stop is the level this child began at. An easier one comes before it, with Jumbo's face on it, only while it is needed (or when a grown-up opens every level). */
    const ks = now.st.map((_, k) => k).filter(k => numOf(now, k) > 0 || k === now.lvl || S.open), n = ks.length, w = road.clientWidth, h = road.clientHeight;
    const size = c => Math.min(w / c / 1.34, h / Math.ceil(n / c) / 1.66, 124), best = Math.max(...ks.map((_, c) => size(c + 1)));   // so many stops in a row that they come out as big as they can
    const most = ks.map((_, c) => c + 1).filter(c => size(c) > best - 2).pop(), s = Math.max(size(most), 40), rows = Math.ceil(n / most), cols = Math.ceil(n / rows), dx = Math.min(w / cols, s * 1.8), dy = Math.min(h / rows, s * 1.9);
    const at = ks.map((_, i) => { const r = Math.floor(i / cols); return [w / 2 + (r % 2 ? -1 : 1) * (i % cols - (cols - 1) / 2) * dx, h / 2 + ((rows - 1) / 2 - r) * dy + s * (i % 2 ? 0 : .24)].map(Math.round); });   // it starts at the bottom and winds its way up
    const bend = at.map((p, i) => { if (!i) return ''; const q = at[i - 1], a = at[i - 2] || q, d = at[i + 1] || p; return `C${q[0] + (p[0] - a[0]) / 5} ${q[1] + (p[1] - a[1]) / 5} ${p[0] - (d[0] - q[0]) / 5} ${p[1] - (d[1] - q[1]) / 5} ${p[0]} ${p[1]}`; });
    const way = (a, b) => `M${at[a][0]} ${at[a][1]}${bend.slice(a + 1, b + 1).join('')}`, reach = Math.max(0, ks.filter(k => k <= topOf({ top: S.open ? 0 : now.open, lvl: now.lvl })).length - 1);
    road.style.setProperty('--s', s + 'px');
    road.innerHTML = `<svg class="road" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="bed" d="${way(0, n - 1)}"/><path class="been" d="${way(0, reach)}"/><path class="line" d="${way(0, n - 1)}"/></svg>`;
    const cards = {}, go = k => { if (Date.now() < openAt) return; sfx.tap(); deaf = true; setTimeout(() => { deaf = false; }, 500); res(k); };
    ks.forEach((k, i) => {
      const no = numOf(now, k), shut = k > now.open, name = no > 0 ? `Level ${no}` : 'Warm-up';
      const b = el('button', `lv${no < 1 ? ' warm' : ''}${shut ? ' shut' : now.st[k] ? ' done' : ''}${k === now.lvl ? ' next' : ''}${was && !shut && k > was.open ? ' fresh' : ''}`, shut ? ICON.lock : `${no < 1 ? JUMBO : `<b>${no}</b>`}${starRow(now.st[k], was ? was.st[k] : now.st[k])}`);
      b.setAttribute('aria-label', shut ? `${name}, not open yet` : `${name}, ${now.st[k]} of 3 stars`); b.style.left = at[i][0] + 'px'; b.style.top = at[i][1] + 'px';
      b.addEventListener('pointerdown', () => {
        if (!shut) return go(k); if (Date.now() < openAt) return;
        wobble(b); sfx.bad(); sayGently('Not yet! Play this one first.'); showHand({ tap: cards[now.lvl] });
      });
      road.append(b); cards[k] = b;
    });
    const here = ks.indexOf(now.lvl), from = was ? ks.indexOf(was.lvl) : -1, walker = el('div', 'walker', JUMBO), opened = was && now.open > was.open;
    walker.style.left = at[here][0] + 'px'; walker.style.top = at[here][1] + 'px'; walker.addEventListener('pointerdown', () => go(now.lvl)); road.append(walker);
    if (from >= 0 && here === from + 1 && w) {           // the next stop opens, and Jumbo walks there
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', way(from, here)); const far = p.getTotalLength();
      walker.classList.add('walks'); walker.animate(Array.from({ length: 13 }, (_, k) => { const q = p.getPointAtLength(far * k / 12); return { transform: `translate(${q.x - at[here][0]}px, ${q.y - at[here][1]}px)` }; }), { duration: 1300, delay: 800, fill: 'backwards', easing: 'ease-in-out' });
      for (let k = 0; k < 4; k++) note(330 + k * 40, .85 + k * .32, .1, 'triangle', .12);
    }
    if (opened) sfx.up();
    const all = was && !was.st[game.max] && now.st[game.max]; if (all) party(70);
    ask(!was ? `${game.name.replace(/!$/, '')}! Tap Jumbo to play.` : all ? 'You finished every level! What a star!' : opened ? `Level ${numOf(now, now.open)} is open!` : now.lvl < was.lvl ? 'Let us try this one.' : 'Well done! Tap Jumbo to play.');
    coach(() => ({ tap: cards[now.lvl] }), !was, 6000);  // the hand points at the level Jumbo suggests
  }));
}

/* Today's play: one short turn from each shelf, about five minutes in all, and never two of a kind running: one to look and think, then one to move, sing or feel.
   The games come round by turns. The level goes by what the child can do by now: never below the one reached in that game, and higher when the rest of its shelf says so. */
const LOOK = ['words', 'numbers', 'memory', 'letters', 'think'], DOING = ['hands', 'music', 'me'];
const todayLevel = g => Math.max(G(g.id, g.max).lvl, levelFor(g, rating(g.group)));
function planToday() {
  const build = on => {
    const one = shelf => {
      const v = rating(shelf), all = GAMES.filter(g => g.group === shelf && g.max && (g.age || 2) <= Math.max(S.age, v) && on(g)), fit = all.filter(g => madeFor(g, todayLevel(g)) > v - 1), list = fit.length > 1 ? fit : all;   // fit: a game whose top level has become far too easy stays at home
      const id = list.length && fresh(list.map(g => g.id), '_' + shelf); return list.find(g => g.id === id);
    };
    const [a, b] = [LOOK, DOING].map(l => shuffle(l).map(one).filter(Boolean)), plan = [];
    while (a.length || b.length) plan.push(...a.splice(0, 1), ...b.splice(0, 1));
    return plan;
  };
  const plan = build(g => !S.off[g.id]);
  return plan.length ? plan : build(() => true);         // everything put away: play them all the same
}
async function startToday() {
  if (timeUp()) return showDone('time');
  stopAll(); sit(); const plan = planToday(); session = { plan };
  stage.innerHTML = ''; stage.className = ''; $('#finish').hidden = true; setGame(plan[0]); drawSteps(); show('play');
  for (let i = 0; i < plan.length; i++) {
    const game = plan[i]; setGame(game); drawSteps(i);
    stage.innerHTML = ''; stage.className = ''; stage.append(el('div', 'teaser', game.art));   // a glimpse of what comes next
    if (i) await wait(850); else await say(S.name ? `Hi ${S.name}! Let us play!` : 'Hi! Let us play!');
    await playGame(game, todayLevel(game), true);
    drawSteps(i + 1); sfx.up(); boop($('.guide'), () => fresh([() => party(18), () => float(9, () => '', 'bubble'), () => float(7, () => STAR, 'gold'), () => sparkAt(innerWidth / 2, innerHeight / 2, 16, 170)], '_cheer1')()); await wait(700);
    if (timeUp() || dayDone()) break;                    // the limit holds here too: finish early, still with a sticker
    await whoNow();
  }
  showDone('won', (plan.find(g => g.theme) || plan[0]).theme, plan.flatMap(g => g.together || []));
}

/* ---------- the finish: a sticker, and something to do together away from the screen ---------- */
let doneKind = '', doneAt = 0, doneDay = '';
function showDone(kind, themeKey, ideas = []) {         // won: Today's play is finished. time: this sitting is over. sleep: today's play time is used up. ideas: things to do together that go with the games just played
  if (HOST && kind === 'time' && HOST.going()) return HOST.close();   // the bus is here: straight back to Jumbo's street
  stopAll(); if (kind === 'time' && dayDone()) kind = 'sleep';
  /* stickers: the special ones first, then pictures from the word games; after that they come again */
  const won = kind === 'won', sleep = kind === 'sleep'; let st = 'elephant';
  if (won) { const fresh = l => l.filter(s => !S.stickers.includes(s)); st = pick([fresh(STICKERS), fresh(['animals', 'rides', 'food', 'outside'].flatMap(k => THEMES[k].items.map(x => x[0]))), STICKERS].find(l => l.length)); S.stickers.push(st); if (!kept) D().sessions++; save(); }
  $('#prize').innerHTML = won ? pic(st) : JUMBO; $('#prize').classList.toggle('asleep', !won && !HOST); $('#done').classList.toggle('night', sleep);
  $('#doneTitle').textContent = won ? 'All done for today!' : HOST ? 'Time to stop' : sleep ? 'Jumbo is sleeping' : 'Jumbo is having a rest';
  $('#doneMore').textContent = HOST ? 'Back to Jumbo' : sleep ? 'Grown-ups: wake Jumbo' : 'Grown-ups: back to the games';
  $('#together').textContent = local(pick([...ideas, ...(TOGETHER[themeKey] || (ideas.length ? [] : TOGETHER[pick(Object.keys(TOGETHER))]))]));
  $('#doneWho').hidden = KIDS.list.length < 2;
  doneKind = kind; doneAt = Date.now(); doneDay = day();
  session = null; show('done');
  if (won) { party(60); sfx.up(); }
  say(won ? 'All done! Here is your sticker.' + (HOST ? '' : ' See you tomorrow!') : HOST ? 'Time to stop. Now let us play for real!' : sleep ? 'Jumbo is sleepy. He is going to sleep now. Bye bye, Jumbo! See you tomorrow!' : 'Jumbo is tired. Time for a break. Now let us play for real!');
}
/* ---------- who is playing? A friend's play is kept apart, so that the child's own levels and progress stay right ---------- */
function showWho(on) {                                  // on: in the middle of play it looks like somebody else. If it is the same child or friend after all, the play goes on with on()
  if (!on) stopAll();
  $('#who h1').textContent = !on ? 'Who is playing?' : kept ? 'Who is playing now?' : `Is it still you${S.name ? ', ' + S.name : ''}?`; $('#kids').innerHTML = '';
  const card = (face, name, now, go) => { const b = el('button', 'kid' + (now ? ' on' : ''), `${pic(face)}<b>${esc(name)}</b>`); b.addEventListener('click', go); $('#kids').append(b); return b; };
  const goOn = () => { doubt = lost = 0; show('play'); on(); };
  let me;
  for (const k of KIDS.list.map(key => key === KEY ? { ...kept || S, key } : kidOf(key))) {
    const b = card(k.face || 'elephant', k.name || (KIDS.list.length > 1 || kept ? 'Player' : 'Me'), k.key === KEY && !kept, () => {
      if (k.key !== KEY) return turnOf(k.key);
      if (kept) backAgain(); else if (on) { S.mind.sure = day(); S.mind.q = mean(last8); return goOn(); }   // still the same child, only quicker than thought: Jumbo learns that, and does not ask again today
      if (S.setup) goHome(); else show('welcome');
    });
    if (k.key === KEY) me = b;
  }
  if (S.setup) for (const [face, name, older] of [['chick', 'Little friend', false], ['giraffe', 'Big friend', true]]) card(face, name, kept && S.face === face, () => { if (on && kept && S.face === face) return goOn(); friend(older); goHome(); });
  show('who'); say($('#who h1').textContent);
  if (on) { const r = run; setTimeout(() => { if (scr === 'who' && r === run) me.click(); }, 15000); }   // nobody answers: then it is the child
}
/* Asked between two games: when the answers have become far too quick for this child, or when a friend's games have become far too hard. */
const whoNow = () => (kept ? lost > 2 : doubt >= SURE && S.mind.sure !== day()) ? live(new Promise(showWho)) : null;
function showBook() {
  stopAll();
  $('#bookTitle').textContent = (S.name ? S.name + "'s" : 'My') + ' stickers';
  $('#bookCount').textContent = S.stickers.length ? '' : "Finish Today's play and your first sticker lands here.";
  $('#album').innerHTML = S.stickers.map((s, k) => `<span class="stk t${k % 6}">${pic(s)}</span>`).join('');   // only stickers already won: no empty places to chase
  show('book');
}

/* ---------- grown-ups: a sum keeps small fingers out ---------- */
function gate(then) {                                  // three numbers, written as words, tapped in order: reading is the lock
  const want = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), box = $('#gateOpts'); let at = 0;
  $('#gateQ').textContent = `Tap these in order: ${want.map(n => NUM[n]).join(', ')}.`; box.innerHTML = '';
  for (let v = 1; v <= 9; v++) {
    const btn = el('button', 'chip', String(v));
    btn.addEventListener('click', () => {
      if (v !== want[at]) { $('#gate').hidden = true; return; }
      btn.classList.add('on'); if (++at === 3) { $('#gate').hidden = true; then(); }
    });
    box.append(btn);
  }
  $('#gate').hidden = false; say('This part is for grown-ups.');
}
function picker(node, options, current, onPick) {      // a row of choices where one is on
  options.forEach(([label, value]) => {
    const b = el('button', 'chip' + (value === current ? ' on' : ''), label);
    b.addEventListener('click', () => { $$('.chip', node).forEach(x => x.classList.toggle('on', x === b)); onPick(value); save(); });
    node.append(b);
  });
}
/* ---------- the weekly review: what was played, how it went and what Play Time changed by itself. key: the Monday of the week ---------- */
const levelOf = (game, k) => { const n = numOf(G(game.id, game.max), k); return n > 0 ? `level ${n}` : 'warm-up'; }, levelsOf = game => numOf(G(game.id, game.max), game.max), doneOf = game => { const g = G(game.id, game.max); return Object.keys(g.st).filter(k => numOf(g, +k) > 0).length; };   // the numbers on the cards the child sees
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/* What the brain knows, in words and bars a parent can use. A score is told as the age the games are made for, to the nearest half: closer than that nobody can say. */
const half = v => { const h = Math.round(clamp(v, 2, 8) * 2) / 2; return Math.floor(h) + (h % 1 ? '½' : ''); }, tenths = ms => (ms / 1000).toFixed(1), dated = (d, month = 'long') => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month });
const skills = () => GROUPS.map(([k, title]) => { const r = S.mind.r[k] || {}; return { title, v: rating(k), sure: r.n > 5, was: r.was, on: r.on, plays: GAMES.reduce((n, g) => n + (g.group === k && S.g[g.id] ? S.g[g.id].plays : 0), 0) }; });
const slower = () => { const k = Object.keys(S.wk).sort().find(k => S.wk[k].ms); return k && k !== weekOf() && S.wk[k].ms > Math.exp(S.mind.q) * 1.1 ? k : ''; };   // the first week that was timed, if answers have become quicker since
function noticed() {
  const all = skills(), good = all.filter(x => x.sure).sort((a, b) => b.v - a.v), low = good[good.length - 1], out = [], lower = t => t[0].toLowerCase() + t.slice(1), who = S.name || 'your child';
  if (!good.length) return [`Jumbo is still getting to know ${who}. After six rounds on a shelf, this page says how it is going there.`];
  const up = good.filter(x => x.was && x.v - x.was > .3 && half(x.v) !== half(x.was)).sort((a, b) => b.v - b.was - a.v + a.was)[0], slow = slower(), rest = all.filter(x => !x.plays).map(x => lower(x.title));
  out.push(`Strongest at the moment: ${lower(good[0].title)}. Games made for about age ${half(good[0].v)} go well.`);
  if (up) out.push(`Moved on most: ${lower(up.title)}, from about age ${half(up.was)} to about ${half(up.v)} since ${dated(up.on)}.`);
  if (good[0].v - low.v > .7) out.push(`Takes more time: ${lower(low.title)}. Jumbo keeps those games easier for now.`);
  if (slow) out.push(`Answers come quicker: ${tenths(Math.exp(S.mind.q))} seconds now, ${tenths(S.wk[slow].ms)} in the week of ${dated(slow)}.`);
  if (rest.length && rest.length < 5) out.push(`Not tried yet: ${rest.join(', ')}.`);
  if (S.mind.aside) out.push(`${plural(S.mind.aside, 'round')} looked like somebody older playing. ${S.mind.aside > 1 ? 'They are' : 'It is'} not counted here.`);
  return out;
}
function skillBars() {
  const at = v => ((clamp(v, 1.5, 8) - 1.5) / 6.5 * 100).toFixed(1) + '%';
  return `<div class="bars skills"><div class="ages"><span>Games made for age</span><i>${[2, 3, 4, 5, 6, 7].map(a => `<small style="left:${at(a)}">${a}</small>`).join('')}</i></div>${skills().map(x => {
    const gain = x.sure && x.was && x.v - x.was > .1;
    return `<div><span>${x.title}<small>${!x.plays ? 'not played yet' : !x.sure ? `just begun, ${plural(x.plays, 'round')}` : `${plural(x.plays, 'round')}${gain && half(x.was) !== half(x.v) ? `, was about ${half(x.was)} on ${dated(x.on, 'short')}` : ''}`}</small></span>`
      + `<i>${x.plays ? `<b style="width:${at(gain ? x.was : x.v)}"></b>${gain ? `<b class="gain" style="left:${at(x.was)};width:calc(${at(x.v)} - ${at(x.was)})"></b>` : ''}` : ''}<u style="left:${at(S.age)}"></u></i><em>${x.sure ? 'about ' + half(x.v) : ''}</em></div>`;
  }).join('')}</div>`;
}
function review(key) {
  const w = S.wk[key] || { g: {}, nw: [], miss: {} }, at = k => { const d = new Date(key + 'T12:00'); d.setDate(d.getDate() + k); return d; };
  const days = Array.from({ length: 7 }, (_, k) => S.days[at(k).toLocaleDateString('en-CA')]).filter(d => d && d.rounds);
  const mins = Math.round(days.reduce((a, d) => a + d.ms, 0) / 60000), todays = days.reduce((a, d) => a + (d.sessions || 0), 0);
  const rows = GAMES.filter(g => w.g[g.id]).map(g => ({ g, lvl: levelOf(g, G(g.id, g.max).lvl), ...w.g[g.id] })).sort((a, b) => b.r - a.r);
  const list = (f, say = x => x.g.name) => rows.filter(f).map(say).join(', ');
  const idle = rows.length ? GAMES.filter(g => !w.g[g.id] && !S.off[g.id] && forAge(g)).map(g => g.name) : [];
  const slips = Object.entries(w.miss).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `${WORD[id] || id} (${n})`).join(', ');
  const lines = [
    ['', `Played on ${days.length} of 7 days, ${plural(mins, 'minute')} in all. Today's play finished ${plural(todays, 'time')}.${w.ms ? ` The right picture was usually found in ${tenths(w.ms)} seconds.` : ''}`],
    ['Level by skill, as the age the games are made for', GROUPS.filter(([k]) => w.v && w.v[k]).map(([k, t]) => `${t} about ${half(w.v[k])}`).join(', ')],
    ['Going well', list(x => x.r >= 3 && x.c >= x.r * .7)],
    ['Finding it hard', list(x => x.r >= 3 && x.m && x.m >= x.c)],
    ['Moved up a level', list(x => x.up, x => `${x.g.name} (now ${x.lvl})`)],
    ['Made easier', list(x => x.dn)],
    ['Left in the middle', list(x => x.q >= 2, x => `${x.g.name} (${plural(x.q, 'time')})`)],
    ['Not opened', idle.length > 8 ? `${idle.length} games` : idle.join(', ')],
    ['New words', w.nw.map(id => WORD[id] || id).join(', ')],
    ['Slipped on', slips],
  ].filter(l => l[1]);
  const per = x => `${x.g.max ? `${x.lvl} of ${levelsOf(x.g)}, ` : ''}${plural(x.r, 'round')}, ${x.c} with no slips${x.m ? `, ${x.m} hard` : ''}${x.q ? `, left in the middle ${plural(x.q, 'time')}` : ''}, ${plural(Math.max(1, Math.round(x.s / 60)), 'minute')}`;
  const title = `Week of ${at(0).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  return {
    html: rows.length ? `${lines.map(([h, t]) => `<p class="fact">${h ? `<b>${h}:</b> ` : ''}${esc(t)}</p>`).join('')}<div class="wkrows">${rows.map(x => `<div><span>${x.g.name}</span><em>${per(x)}</em></div>`).join('')}</div>` : '<p class="fact">Nothing was played in this week.</p>',
    text: [`${HOST ? 'Playground' : 'Play Time'} review. ${title}. Age ${S.age}.`, ...lines.map(([h, t]) => (h ? h + ': ' : '') + t), '', 'Game by game:', ...rows.map(x => `${x.g.name}: ${per(x)}`)].join('\n'),
  };
}
function showGrown() {
  stopAll(); if (kept) backAgain(); save();
  const known = [], learning = [], shaky = [];
  for (const t of Object.values(THEMES)) for (const [id, w] of t.items) {
    const x = S.w[id]; if (!x || !x.n) continue;
    (x.s >= 3 ? known : learning).push(w); if (x.s <= 1 && x.n >= 3) shaky.push(w);
  }
  const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); const rec = S.days[day(k - 6)]; return `<span class="dayc${rec && rec.rounds ? ' on' : ''}"><i></i>${'SMTWTFS'[d.getDay()]}</span>`; }).join('');
  const mins = Math.round(D().ms / 60000), daysOn = Array.from({ length: 7 }, (_, k) => S.days[day(-k)]).filter(d => d && d.rounds).length, played = GAMES.filter(g => S.g[g.id] && S.g[g.id].plays);
  const recent = Object.entries(S.w).filter(([, x]) => x.n && x.d).sort((a, b) => (a[1].d < b[1].d ? 1 : -1)).slice(0, 3).map(([id]) => WORD[id]).filter(Boolean);
  const tips = recent.length ? [
    `Latest words: ${recent.map(w => `"${w}"`).join(', ')}. Use each one a few times today: at a meal, in the bath, on a walk.`,
    'Ask a question with one of them, then wait five seconds before helping. The waiting is where the talking starts.',
    'When your child points at something, say its name slowly, then say it again in a short sentence.',
  ] : ['Play a first session together, and ideas to try at home will appear here.'];
  $('#report').innerHTML = local(`
    <h1>${esc(S.name || 'Your child')}: how it is going</h1>
    <div class="week">${week}</div>
    <p class="fact">Played on ${daysOn} of the last 7 days. ${S.dayCap ? `${mins} of ${S.dayCap} minutes` : `${mins} minute${mins === 1 ? '' : 's'}`} today.</p>
    <h2>What Jumbo noticed</h2>
    ${noticed().map(t => `<p class="fact">${esc(t)}</p>`).join('')}
    <div class="figs"><div><b>${known.length}</b><span>words understood</span><small>${learning.length ? `${learning.length} more on the way` : 'counted in the word games'}</small></div>
    <div><b>${S.mind.q ? tenths(Math.exp(S.mind.q)) + ' s' : '&ndash;'}</b><span>to find the right picture</span><small>${!S.mind.q ? 'measured after a few questions' : slower() ? `${tenths(S.wk[slower()].ms)} s in the week of ${dated(slower())}` : 'the usual time, once the question is asked'}</small></div></div>
    <h2>Skills</h2>
    ${skillBars()}
    <p class="fact">A bar shows how hard the games are that go well about four times in five. The dark line is your child's age. The darker end of a bar is what has been gained since the first measurement. This is about the games: it is not a test of your child.</p>
    <p class="fact"><b>Speaking</b> is not measured, because the app does not listen to your child. It can only tell which words are understood. To hear how speaking comes on, point at something from the words below, ask "What is this?", and wait five seconds.</p>
    <h2>Words</h2>
    ${known.length ? `<details><summary>${plural(known.length, 'word')} known well</summary><p class="chips good">${known.map(w => `<span>${w}</span>`).join('')}</p></details>` : ''}
    ${learning.length ? `<details><summary>${plural(learning.length, 'word')} still learning</summary><p class="chips">${learning.map(w => `<span>${w}</span>`).join('')}</p></details>` : '<p class="fact">The words your child meets in the games will be listed here.</p>'}
    ${shaky.length ? `<p class="fact">Needs more practice: ${shaky.join(', ')}.</p>` : ''}
    <h2>Games</h2>
    ${played.length ? `<details><summary>${plural(played.length, 'game')} played, level by level</summary>` + GROUPS.map(([k, title]) => { const list = played.filter(g => g.group === k); return list.length ? `<h3>${title}</h3><div class="bars">${list.map(g => `<div><span>${g.name}${g.skill ? `<small>${g.skill}</small>` : ''}</span><i><b style="width:${g.max ? Math.round(numOf(S.g[g.id], topOf(S.g[g.id])) / levelsOf(g) * 100) : 100}%"></b></i><em>${g.max ? `Level ${numOf(S.g[g.id], topOf(S.g[g.id]))} of ${levelsOf(g)}` : 'Free play'}</em></div>`).join('')}</div>` : ''; }).join('') + '</details>' : '<p class="fact">No games played yet.</p>'}
    <h2>How the games adjust</h2>
    <p class="fact">Jumbo keeps a score for each skill, much like the rating of a chess player. After every round it moves: up when the answers were right, and most when the game was hard for your child; down when it did not go well. Today's play, and every game opened for the first time, begin at the level your child should manage about four times in five. That is hard enough to learn from and easy enough to enjoy.</p>
    <p class="fact">Three rounds finish a level and open the next one, and the stars show how many of them had no slips. After two hard rounds in a row Jumbo goes back a level. A question does not come back until the others in that game have been asked, and a missed word comes back sooner than a known one.</p>
    <p class="fact">Somebody much quicker at the same screen? Jumbo asks "Is it still you?". A friend or a parent gets levels of their own, and their play stays out of these scores. Before they begin, tap the round picture on the first page and choose a friend.</p>
    <h2>Weekly review</h2>
    <div class="pickrow" id="weekPick"></div>
    <div id="weekBox"></div>
    <div class="pickrow"><button class="chip" id="copyWeek">Copy this review</button></div>
    <textarea id="weekText" readonly hidden></textarea>
    <p class="fact">The record stays on this device. Nothing is sent anywhere unless you copy it yourself.</p>
    <h2>Try at home</h2>
    <ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>
    <h2>Play together, away from the screen</h2>
    <ul id="ideas"></ul>
    <button class="chip" id="moreIdeas">Show other ideas</button>
    <h2>Choose the games</h2>
    <p class="fact">Tap a game to put it away. Games that are put away are also left out of Today's play. Games for older children are listed too: they appear when your child is far enough, or when Games for older children is switched on in Settings.</p>
    <p class="chips toggles" id="gameList"></p>
    <h2 class="solo">Children on this device</h2>
    <div class="wkrows solo" id="kidList"></div>
    <div class="pickrow solo"><button class="chip" id="addKid">Add a child</button></div>
    <p class="fact solo">Each child has their own age, levels, words and stickers. With more than one child, Play Time asks who is playing when it opens. There is no account and no password, and the records stay on this device.</p>
    <h2>Settings</h2>
    <div class="form">
      <label class="solo">Child's name <input id="setName" maxlength="16" autocomplete="off"></label>
      <div class="pickrow solo" id="setAge"><span>Age</span></div>
      <p class="fact solo">The age is only where Jumbo starts from. After that, your child's own play decides which games appear and how hard they are. Levels already reached are kept when you change it.</p>
      <div class="pickrow" id="setAll"><span>Games for older children</span></div>
      <div class="pickrow" id="setOpen"><span>Levels</span></div>
      <div class="pickrow solo" id="setCap"><span>Play time in one sitting</span></div>
      <div class="pickrow solo" id="setDay"><span>Play time in one day</span></div>
      <div class="pickrow solo" id="setSound"><span>Sound</span></div>
      <div class="pickrow" id="setSlow"><span>Voice speed</span></div>
      <label class="solo">Voice <select id="setVoice"></select></label>
      <div class="pickrow solo"><button class="chip" id="testVoice">Test the sound</button><button class="chip danger" id="wipeAll">Erase all progress</button></div>
      <p class="fact solo" id="soundSays">No sound on an iPhone or iPad? Turn silent mode off (the switch on the side, or the bell in Control Centre) and turn the volume up.</p>
    </div>
    ${HOST || navigator.standalone || matchMedia('(display-mode: standalone)').matches ? '' : `<h2>Keep it on the Home Screen</h2>
    <p class="fact">iPad or iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open the Chrome menu, then Add to Home screen. After that it opens like any other app and works with no internet.</p>`}
    <h2 class="solo">When the other choice is videos</h2>
    <p class="fact solo">Play Time is made to be easy to stop: short sittings, a daily limit, and Jumbo goes to sleep when the time is used up. It will not out-shout short videos and it does not try. What helps at this age: play at the same time each day, sit alongside, and keep video apps off the device your child uses.</p>
    <p class="fact solo">To keep an iPad or iPhone on Play Time: open Settings, then Accessibility, then Guided Access, and turn it on. Open Play Time, press the top or side button three times (the Home button on older devices) and tap Start. On Android, look for App pinning in Settings.</p>
    <p class="credit solo">Free, with no ads and no account. Progress is stored on this device only. <a href="privacy.html">Privacy</a><br>Pictures: Fluent Emoji by Microsoft (MIT licence). Lettering: Fredoka (Open Font Licence). Jumbo and the scenery were drawn for Play Time.</p>`);
  const ideas = () => { $('#ideas').innerHTML = shuffle(Object.values(TOGETHER).flat()).slice(0, 4).map(t => `<li>${local(t)}</li>`).join(''); };
  ideas(); $('#moreIdeas').addEventListener('click', ideas);
  GAMES.forEach(g => {
    const b = el('button', 'chip' + (S.off[g.id] ? '' : ' on'), g.name);
    b.addEventListener('click', () => { if (S.off[g.id]) delete S.off[g.id]; else S.off[g.id] = 1; b.classList.toggle('on', !S.off[g.id]); save(); });
    $('#gameList').append(b);
  });
  $('#setName').value = S.name;
  $('#setName').addEventListener('input', e => { S.name = e.target.value.trim(); save(); });
  picker($('#setAge'), AGES.map(a => [`${a} years`, a]), S.age, newAge);
  picker($('#setAll'), [['Hidden', false], ['Shown', true]], S.all, v => { S.all = v; });
  KIDS.list.map(kidOf).forEach(k => {
    const me = k.key === KEY, row = el('div', '', `<span>${esc(k.name || 'No name yet')}, ${k.age} years</span>`), b = el(me ? 'em' : 'button', me ? '' : 'chip danger', me ? 'playing now' : 'Remove');
    if (!me) b.addEventListener('click', () => { if (confirm(`Remove ${k.name || 'this child'} and all their progress from this device?`)) { dropKid(k.key); showGrown(); } });
    row.append(b); $('#kidList').append(row);
  });
  $('#addKid').hidden = KIDS.list.length >= 6;
  $('#addKid').addEventListener('click', () => turnOf('playtime2.' + Date.now().toString(36)));   // a new, empty record: the welcome screen asks the name and age
  picker($('#setOpen'), [['Open one by one', false], ['All open', true]], S.open, v => { S.open = v; });
  let shown = weekOf();
  const weeks = [...new Set([weekOf(), ...Object.keys(S.wk).sort().reverse()])];
  const drawWeek = k => { shown = k; $('#weekBox').innerHTML = local(review(k).html); $('#copyWeek').textContent = 'Copy this review'; $('#weekText').hidden = true; };
  picker($('#weekPick'), weeks.map(k => [k === weekOf() ? 'This week' : k === weekOf(-1) ? 'Last week' : 'Week of ' + new Date(k + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), k]), shown, drawWeek);
  drawWeek(shown);
  $('#copyWeek').addEventListener('click', async () => {
    const t = local(review(shown).text);
    try { await navigator.clipboard.writeText(t); $('#copyWeek').textContent = 'Copied'; }
    catch (e) { const box = $('#weekText'); box.hidden = false; box.value = t; box.select(); }   // no clipboard here: the words are shown to copy by hand
  });
  picker($('#setCap'), [['10 minutes', 10], ['15 minutes', 15], ['20 minutes', 20], ['No limit', 0]], S.cap, v => { S.cap = v; });
  picker($('#setDay'), [['20 minutes', 20], ['30 minutes', 30], ['45 minutes', 45], ['No limit', 0]], S.dayCap, v => { S.dayCap = v; });
  picker($('#setSound'), [['On', true], ['Off', false]], S.sound, v => { S.sound = v; });
  picker($('#setSlow'), [['Normal', false], ['Slow', true]], S.slow, v => { S.slow = v; });
  const sel = $('#setVoice'), best = bestVoice();
  sel.append(new Option(best ? `Automatic (${best.name})` : 'Automatic', ''));
  voiceList().forEach(v => sel.append(new Option(`${v.name} (${v.lang})`, v.name)));
  sel.value = S.voice; sel.addEventListener('change', () => { S.voice = sel.value; save(); });
  $('#testVoice').addEventListener('click', () => {      // say what this device did, so a silent phone can be told from a broken one
    spoke = false; sfx.good(); for (const t of [.6, 1, 1.4]) sfx.drum(1.6, t); say('Hello! I am Jumbo. Can you hear my drum?');
    setTimeout(() => { $('#soundSays').textContent = (!synth ? 'This browser has no voice.' : spoke ? 'The voice started.' : 'The voice did not start.') + (AC && AC.state === 'running' ? ' The sounds are on: a chime and three drum beats.' : ' The sounds did not start.') + ' Heard nothing, or only the voice? Turn silent mode off (the switch on the side, or the bell in Control Centre), check that the page or tab is not muted, turn the volume up, or open Play Time in Safari.'; }, 1500);
  });
  $('#wipeAll').addEventListener('click', () => { if (confirm(`Erase ${S.name || 'this child'}'s words, levels, stickers and settings?${KIDS.list.length > 1 ? " The other children's records stay." : ''}`)) { S = FRESH(); save(); location.reload(); } });
  show('grown'); $('#grown').scrollTop = 0;
}

/* ---------- buttons that are always there ---------- */
$('#back').addEventListener('click', goHome);
$('#back').addEventListener('pointerup', e => { if (!e.isPrimary) goHome(); });   // a second finger makes no click while a palm rests on the screen
$('#home').addEventListener('click', e => { if (Date.now() - homeAt < 500) e.stopPropagation(); }, true);   // the second tap of a double tap on Home opens nothing
$('#again').addEventListener('click', () => say(lastAsk));
$('#today').addEventListener('click', startToday);
$('#bookBtn').addEventListener('click', showBook);
$('#whoBtn').addEventListener('click', () => showWho());
$('#doneWho').addEventListener('click', () => gate(showWho));   // or a sleeping Jumbo could be passed by playing as a brother or sister
$('#parentBtn').addEventListener('click', () => HOST ? HOST.close() : gate(showGrown));
$('#doneMore').addEventListener('click', () => HOST ? HOST.close() : gate(() => {   // a grown-up decides: one more sitting
  t0 = 0; if (dayDone()) D().more = playedToday() - S.dayCap * 60000 + (S.cap || 10) * 60000;
  save(); goHome();
}));
$('#prize').addEventListener('pointerdown', () => { if ($('#prize').classList.contains('asleep')) { note(98, 0, .7, 'sine', .12); note(78, .6, .9, 'sine', .1); say('Shh. Jumbo is sleeping.'); } });
let left = 0, rest = false, stale = false;               // when the app was last put away, whether a rest was due then, and whether another tab has saved since
window.addEventListener('storage', e => { if (e.key === KEY || e.key === 'playtime.kids') stale = true; });
document.addEventListener('visibilitychange', () => {   // leaving with the device's own Home button still counts the minutes; coming back after a real break opens the games again
  if (document.hidden) { if (synth) synth.cancel(); left = Date.now(); rest = timeUp(); if (since) { D().ms += Date.now() - since; since = 0; save(); } return; }
  if (stale) return location.reload();
  const away = left ? Date.now() - left : 0;
  if (t0 && !rest) t0 = away > 1800e3 ? Date.now() : t0 + away;   // time away is not part of the sitting; a long one starts a new sitting
  if (away > 1800e3 && (kept || KIDS.list.length > 1) && !['grown', 'welcome'].includes(scr)) { if (kept) backAgain(); return KIDS.list.length > 1 ? showWho() : goHome(); }   // it may be another child now, and a friend has gone home
  if (scr === 'play') since = Date.now();
  if (scr === 'done' && !dayDone() && !timeUp() && (day() !== doneDay || Date.now() - doneAt > 1800e3)) goHome();
});
$('#bookBack').addEventListener('click', goHome);
$('#grownBack').addEventListener('click', () => HOST ? HOST.close() : goHome());
$('#gate').addEventListener('click', e => { if (e.target.id === 'gate') $('#gate').hidden = true; });
['lion', 'rabbit', 'panda', 'fox', 'penguin', 'unicorn', 'dino', 'tiger'].forEach((f, k) => { const b = el('button', 'chip face' + (k ? '' : ' on'), pic(f)); b.dataset.face = f; b.setAttribute('aria-label', f); $('#faces').append(b); });
for (const row of ['#ages', '#faces']) $$(row + ' .chip').forEach(b => b.addEventListener('click', () => $$(row + ' .chip').forEach(x => x.classList.toggle('on', x === b))));
$('#startBtn').addEventListener('click', () => {
  S.name = $('#kid').value.trim(); S.age = +$('#ages .chip.on').dataset.age; S.face = $('#faces .chip.on').dataset.face; S.setup = true;
  if (S.age >= 4) { S.cap = 15; S.dayCap = 30; }          // older children get a little longer: still well inside one hour a day
  save();
  goHome();
});
$('#welcomeBack').hidden = KIDS.list.length < 2;        // a child added by mistake: go back to the others
$('#welcomeBack').addEventListener('click', () => { dropKid(KEY); KIDS.on = KIDS.list[0]; keepKids(); location.reload(); });
for (const k of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(k, e => e.preventDefault());
// ponytail: turning the iPad mid-round can misplace a puzzle or a tracing road until the next round; redraw on resize if that annoys.

/* ---------- start ---------- */
$$('[data-icon]').forEach(n => { n.innerHTML = ICON[n.dataset.icon]; });
$$('.jumbo, .guide').forEach(n => { n.innerHTML = JUMBO; });
const TOOT = () => { note(196, 0, .22, 'sawtooth', .1); note(294, .13, .4, 'sawtooth', .1); };
$$('.toy').forEach(n => n.addEventListener('pointerdown', () => boop(n, n.classList.contains('jumbo') ? TOOT : () => sfx.key(pick([523, 659, 784, 1047])))));
let picked = false; try { picked = !!sessionStorage.getItem('playtime.picked'); sessionStorage.removeItem('playtime.picked'); } catch (e) { /* private mode */ }   // good for one reload only: the one turnOf makes
if (HOST) {                                             // the way out is a cross, and nothing to unlock: the grown-ups' page of Ready Steady Jumbo has the settings
  $('#parentBtn').innerHTML = '<i><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 13l22 22M35 13 13 35" stroke="#2B2350" stroke-width="7" stroke-linecap="round"/></svg></i><span>Stop</span>';
  $('#parentBtn').setAttribute('aria-label', "Back to Jumbo's street"); $('#parentBtn').classList.remove('quiet'); $('#doneMore').className = 'go';
}
if (HOST && HOST.page === 'grown') showGrown(); else if (KIDS.list.length > 1 && !picked) showWho(); else if (!S.setup) show('welcome'); else goHome();
if (HOST) HOST.ready({ tell: t => !$('.guide').classList.contains('talk') && !!say(t), stop: () => { stopAll(); show(''); } });   // tell: a word about the time, unless Jumbo is talking. stop: the games are being shut

/* As a web page: keep a copy of every file so it opens with no internet. */
const ASSETS = ['font/Fredoka.ttf', ...ALL_PICS.map(file)];   // the page and its scripts are saved by sw.js
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // ask the browser not to clear the child's progress
if ('serviceWorker' in navigator && location.protocol === 'https:') {   // not on a local preview, which must always show the newest files
  const had = navigator.serviceWorker.controller;
  if (!HOST) navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && (scr === 'home' || scr === 'who')) location.reload(); });   // a new release has arrived: show it now, but never in the middle of a game
  if (!HOST) navigator.serviceWorker.register('sw.js');
  window.addEventListener('load', () => caches.open(HOST ? 'rsjumbo-pics' : 'playtime-v2').then(c => ASSETS.forEach(u => c.match(u).then(hit => hit || c.add(u).catch(() => {})))));
}

/* ---------- self-check: open index.html?selftest and read the tab title ---------- */
async function selftest() {
  const A = (c, m) => { if (!c) throw new Error('selftest failed: ' + m); };
  const keep = JSON.stringify(S); S = FRESH();
  try {
    const L = THEMES.animals.items;
    { const asked = Array.from({ length: L.length }, () => { const w = nextWord(L)[0]; grade(w, true, L); return w; });
    A(new Set(asked).size === L.length, 'a child who knows the words meets every one of them before one comes back');
    for (const x of L) delete S.w[x[0]]; }
    { const slip = i => i % 3 === 0, asked = Array.from({ length: 60 }, (_, i) => { const w = nextWord(L)[0]; grade(w, !slip(i), L); return w; });
    A(asked.every((w, i) => !asked.slice(Math.max(0, i - 4), i).includes(w)), 'a word waits for four others, even after a slip');
    for (const x of L) delete S.w[x[0]]; S.wk = {}; }
    { const four = ['shapes', 'outside', 'food', 'colours'].map(k => THEMES[k].items);   // star and orange are in two of them
    for (let i = 0; i < 600; i++) { const l = four[Math.floor(i / 9) % 4], w = nextWord(l); A(w, 'a word that two lists share never leaves a list with nothing to ask'); grade(w[0], i % 4 === 0, l); }   // mostly slips: few words are open then
    S.w = {}; S.wk = {}; }
    A(unlocked(L).length === 6 && nextWord(L)[0] === L[0][0], 'six words are open at the start, and a word never met comes first');
    grade(L[0][0], false, L); A(S.w[L[0][0]].s === 0, 'a slip leaves a word shaky');
    A(result('t', 0, 3) === 0 && result('t', 1, 3) === 0 && result('t', 0, 3) === 1 && G('t').lvl === 1, 'three rounds finish a level and open the next, slips or not');
    { const g = G('t');
    A(starsOf(g, 0) === 2 && topOf(g) === 1 && !g.run[0], 'each round with no slips is a star');
    A(result('t', 2, 3) === 0 && result('t', 3, 3) === -1 && g.lvl === 0 && topOf(g) === 1, 'after two hard rounds in a row Jumbo suggests an easier level, and the open one stays open');
    A(result('t', 2, 3, 1) === 1 && starsOf(g, 1) === 1 && topOf(g) === 2 && g.lvl === 0, 'a level finished with slips still opens the next one');
    for (let k = 0; k < 3; k++) result('t', 0, 3, 0); A(starsOf(g, 0) === 3 && g.lvl === 1 && topOf(g) === 2, 'an old level played again keeps its best stars');
    A(rec('t').r === 9 && rec('t').c === 5 && rec('t').m === 3 && rec('t').up === 2 && rec('t').dn === 1, 'the week records rounds and level changes');
    S.g.old = { lvl: 4, s0: 2, plays: 9, top: 4, ok: 0, bad: 0, st: { 4: 2 } }; const o = G('old', 9);
    A(starsOf(o, 1) === 0 && starsOf(o, 2) === 3 && starsOf(o, 3) === 3 && !starsOf(o, 4) && o.run[4].n === 2 && o.lvl === 4, 'progress saved before this version is kept');
    A(result('old', 0, 9) === 1 && starsOf(o, 4) === 3 && o.lvl === 5, 'and goes on from there'); delete S.g.old;
    cur = { id: 't', t: Date.now(), q: true }; stopAll();
    A(rec('t').q === 1 && !cur, 'leaving in the middle of a round is recorded');
    g.lvl = 2; pickLevel({ id: 't', name: 'Test', art: '', max: 3 }); coach(null);
    A($$('.levels .lv').length === 4 && $$('.lv.shut').length === 1 && $('.lv.next b').textContent === '3', 'the road shows three open levels, one shut, and Jumbo at level 3');
    S.open = true; A(openTo({ id: 't', max: 3 }) === 3, 'a grown-up can open every level'); S.open = false;
    stage.innerHTML = ''; stage.className = '';
    result('sort', 0, 6); grade(L[1][0], false, L);
    const rv = review(weekOf());
    A(rv.text.includes('Sort: level 1 of 9, 1 round, 1 with no slips') && rv.text.includes(`Slipped on: ${L[0][1]} (1), ${L[1][1]} (1)`) && rv.html.includes('wkrows'), 'the weekly review lists games and missed words'); }
    { const shelves = p => p.map(g => g.group), plans = Array.from({ length: 6 }, planToday), all = plans.flat().map(g => g.id);
    A(plans.every(p => p.length === 7 && new Set(shelves(p)).size === 7 && p.every((g, k) => !k || LOOK.includes(g.group) !== LOOK.includes(p[k - 1].group))), "today's play has seven turns, each from another shelf, and never two of a kind running");
    A(new Set(all.slice(0, 21)).size === 21, "no game comes back in three of today's plays running"); }
    { /* pretend children: one who plays like a three year old, one like a six year old, both set to age 3. The brain must find out, and then ask what goes well about four times in five */
    for (const far of [2.6, 5.5]) {
      S.age = 3; S.g = {}; S.mind = FRESH().mind; let clean = 0, seen = 0;
      for (let k = 0; k < 240; k++) { const g = pick(planToday()), l = todayLevel(g), ok = Math.random() < chance(far, madeFor(g, l)); learn(g, l, ok ? 0 : 1 + rand(2)); result(g.id, ok ? 0 : 2, g.max, l); if (k > 119) { seen++; clean += ok; } }
      const found = mean(Object.values(S.mind.r).map(x => x.v));
      A(Math.abs(found - far) < 1.1, `the brain thinks ${found.toFixed(1)} of a child who is at ${far}`); A(far > 5 || clean / seen > .55 && clean / seen < .95, `a child at ${far} has ${Math.round(clean / seen * 100)} clean rounds in a hundred`);
    }
    for (const g of GAMES.filter(g => g.from)) A(AGES.every((a, k) => levelFor(g, a) === g.from[k]), g.id + ' does not begin at its own level for each age');
    S.age = 2; S.g = {}; S.mind = FRESH().mind; for (let k = 0; k <= 7; k++) for (let n = 0; n < 3; n++) { const g = GAMES.find(x => x.id === 'w_animals'); learn(g, k, 0); result(g.id, 0, g.max, k); }
    A(todayLevel(GAMES.find(g => g.id === 'w_animals')) === 7 && todayLevel(GAMES.find(g => g.id === 'w_food')) >= 2, 'a child who finished Animals starts Food further on'); }
    { /* who is playing: a slow child, then somebody quick */
    S.g = {}; S.mind = FRESH().mind; doubt = 0; for (let k = 0; k < 60; k++) quick(2000 + rand(3000)); A(doubt < SURE && S.mind.q > Math.log(2000), 'a child who takes their time is not doubted');
    mark = JSON.stringify(S); let n = 0; while (doubt < SURE && n < 30) { quick(500 + rand(400)); n++; } A(n > 5 && n < 12, `somebody quick was noticed after ${n} answers`);
    const was = S.mind.q; result('t', 0, 3); friend(true); A(kept && !played(S) && kept.mind.aside === 1 && !played(kept) && S.days === kept.days, "a friend's rounds are set aside, and the minutes are shared");
    result('t', 0, 3); A(S.open && numOf(G('count', 9), 0) === 1 && G('count', 9).lvl > 6, 'a big friend starts far up, with every level open'); backAgain(); A(!played(S) && Math.abs(S.mind.q - was) < .5 && !kept, 'the child comes back to their own record');
    S.setup = true; goHome(); homeAt = 0; $('#whoBtn').click(); const asked = $('#who h1').textContent; $('#kids .kid').click(); A(asked === 'Who is playing?' && scr === 'home', 'choosing the same child on the first page leads back to it: ' + asked + ' ' + scr); }
    /* the drum must be heard on a phone, whose speaker plays almost nothing under 400 Hz: it is played into a recording here, not aloud. The silent test in Safari has no sound machine at all */
    if (window.AudioContext) { const oc = new OfflineAudioContext(1, 22050, 44100), low = oc.createBiquadFilter(), was = AC; low.type = 'highpass'; low.frequency.value = 400; low.connect(oc.destination); S.sound = true;
    AC = { state: 'running', currentTime: 0, destination: low, createOscillator: () => oc.createOscillator(), createGain: () => oc.createGain() }; sfx.drum(); AC = was;
    const x = (await oc.startRendering()).getChannelData(0), loud = 10 * Math.log10(mean([...x.slice(0, 5512)].map(v => v * v))); A(loud > -26, `the drum is only ${loud.toFixed(1)} dB loud on a small speaker`); }
    /* and it is never dead: whatever a child plays a sound on answers every hit, also while Jumbo talks and after the last hit that was needed. Until 30 December two hits out of three on the first drum were silent */
    if (window.AudioContext) { const oc = new OfflineAudioContext(1, 1, 44100), was = [AC, say, Date.now], dead = []; let made = 0, clock = Date.now(); S.sound = true;
    AC = new Proxy(oc, { get: (o, k) => { if (/^create(Osc|BufferS)/.test(k)) made++; const v = o[k]; return k === 'state' ? 'running' : typeof v === 'function' ? v.bind(o) : v; } });
    say = () => new Promise(() => {}); Date.now = () => clock += 100;   // Jumbo starts to speak and never ends; and every hit comes a little after the one before
    for (const [id, lvl, what] of [['drum', 0, '.mus-mine .mus-drum'], ['drum', 1, '.mus-mine .mus-drum'], ['band', 0, '.mus-pick .card'], ['music', 0, '.bar-key'], ['music', 1, '.bar-key'], ['claps', 0, '.snd-drum'], ['claps', 1, '.snd-drum']]) {
      const g = GAMES.find(x => x.id === id); if (!g) continue; stage.innerHTML = ''; void g.play(lvl); const all = $$(what, stage); let n = all.length ? 0 : 16;
      for (let k = 0; k < 16 && all.length; k++) { made = 0; all[k % all.length].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); if (!made) n++; }
      if (n) dead.push(`${id} ${lvl}: ${n} of 16 hits are silent`); stopAll(); }
    [AC, say, Date.now] = was; S.sound = false; stage.innerHTML = ''; A(!dead.length, dead.join(', ')); }
    /* the progress page */
    S.g = {}; S.mind = FRESH().mind; S.wk = {}; A(/getting to know/.test(noticed()[0]) && half(1.6) === '2' && half(3.4) === '3½' && half(9) === '8', 'a new child: nothing is claimed yet');
    S.mind.r = { think: { v: 3.9, n: 20, k: 0, was: 2.2, on: day(-20) }, music: { v: 2.1, n: 9, k: 0, was: 2, on: day(-20) } }; S.mind.q = Math.log(2600); S.mind.aside = 1; S.wk[weekOf(-3)] = { g: {}, nw: [], miss: {}, v: { think: 2.2 }, ms: 3600 }; G('puzzle', 9).plays = 20;
    { const t = noticed().join(' ') + skillBars() + review(weekOf(-3)).text; A(/thinking, from about age 2 to about 4 since/.test(t) && /2\.6 seconds now, 3\.6 in/.test(t) && /Thinking about 2/.test(t) && !/undefined|NaN|null/.test(t), 'the progress page tells what moved'); }
    { let passed = 0; const wanted = () => $('#gateQ').textContent.match(/one|two|three|four|five|six|seven|eight|nine/g).map(w => NUM.indexOf(w)), key = n => $$('#gateOpts .chip')[n - 1].click();
    gate(() => passed++); wanted().forEach(key);
    A(passed === 1 && $('#gate').hidden, 'the gate opens for the three numbers in order');
    gate(() => passed++); key(wanted()[0] % 9 + 1);
    A(passed === 1 && $('#gate').hidden, 'a wrong number closes the gate'); }
  showHand({ tap: stage }); A($('#stage > .hand.tap'), 'the hand can show a tap');
    showHand({ path: [{ x: 10, y: 10 }, stage] }); A($$('.hand').length === 1 && !$('#stage .hand'), 'one hand at a time, and it can show a drag');
    coach(null); A(!$('.hand'), 'the hand leaves when the hint is cancelled');
  D().ms = 0; A(S.dayCap === 20 && !dayDone(), 'a new day is open, with a 20 minute limit');
    D().ms = 20 * 60000; A(dayDone(), "the day's play time runs out");
    D().more = 10 * 60000; A(!dayDone(), 'a grown-up can wake Jumbo for one more sitting');
    S.dayCap = 0; D().more = 0; A(!dayDone(), 'no limit means no limit'); S.dayCap = 20; D().ms = 0;
  S.off = { music: 1, pop: 1, trace: 1, w_animals: 1 };
    A(planToday().length === 7 && planToday().every(g => !S.off[g.id]), "today's play leaves out games that are put away");
    for (const g of GAMES) S.off[g.id] = 1; A(planToday().length === 7, "with every game put away, today's play still works");
    S.off = {};
    A(new Set(GAMES.map(g => g.id)).size === GAMES.length, 'game ids are unique');
    GROUPS.forEach(([g]) => A(GAMES.some(x => x.id === JUMP[g] && x.group === g), g + ' has no picture in the jump row'));
    GAMES.forEach(g => A(GROUPS.some(x => x[0] === g.group) && (!g.age || AGES.includes(g.age)) && (!g.from || g.from.length === 4 && g.from.every((v, k) => v >= 0 && v <= g.max && (!k || v >= g.from[k - 1]))), g.id + ' has a wrong shelf, age or starting level'));
    A([...Array(40)].every(() => new Set([1, 2, 3].map(() => fresh([1, 2, 3], '_test'))).size === 3), 'the same number comes up twice before the others');
    for (const T of [COUNT, FEED]) A(T.every((r, k) => !k || r[1] >= T[k - 1][1] && r[0] >= T[k - 1][0]), 'a counting level goes back to smaller numbers');
    GAMES.forEach(g => A(!g.max || g.id === 'breathe' || g.max - g.from[3] >= 4, g.id + ' leaves a five year old fewer than five levels'));   // Balloon breathing is for calming down, not for climbing
    S.g = {}; S.mind = FRESH().mind;
    for (const a of AGES) { S.age = a; const p = planToday(); A(p.length === (a > 2 ? 8 : 7) && p.every(g => (g.age || 2) <= a), `today's play at age ${a} has ${p.length} turns`); }
    S.age = 5; S.g = {}; A(G('count', 5).lvl === 4 && startAt('nothing', 3) === 0 && startWords() === 16, 'an older child starts further on');
    { const game = { id: 'count', name: 'Test', art: '', max: 5 }, g = G('count', 5), faces = () => { pickLevel(game); coach(null); return $$('.levels .lv').map(b => b.matches('.shut') ? '-' : b.matches('.warm') ? 'J' : $('b', b).textContent).join(''); };
    const play = (n, slips) => { for (let k = 0; k < n; k++) result('count', slips, 5); };
    A(faces() === '1-' && $('.lv.next b').textContent === '1', 'the level a child begins at is number 1, and the easier ones are not shown');
    play(2, 2);
    A(faces() === 'J1-' && $('.lv.next').matches('.warm') && levelOf(game, g.lvl) === 'warm-up', 'two hard rounds bring out one easier card, and the numbers stay');
    play(3, 0);
    A(faces() === '1-' && g.lvl === 4, 'three clean rounds on the easier level put it away');
    play(4, 0);
    A(faces() === '12' && G('count', 7).lvl === 6 && g.st[5] === 3, 'levels added by an update open for a child who had finished them all');
    game.max = 7; S.open = true; A(faces() === 'JJJJ1234', 'a grown-up who opens every level sees the easier ones too'); S.open = false; stage.innerHTML = ''; stage.className = ''; }
    { cur = { id: 't' }; S.asked = {}; early = true; again('one'); let back = 0; try { early = true; again('one'); } catch (e) { back = e === AGAIN; } A(back, 'a question asked a moment ago is thrown back');
    early = false; again('one'); tries = 40; early = true; again('one'); cur = null; tries = 0; }   // once it was shown, or when there is nothing else, it may be asked
    S.age = 2; delete S.g.count; A(G('count', 5).lvl === 0 && !forAge({ age: 3 }) && forAge({}), 'a two year old starts at the beginning, without the games for older children');
    A(kidOf('nobody').age === 2 && KIDS.list.includes(KEY), 'each child has a record');
    Object.entries(THEMES).forEach(([k, t]) => A(new Set(t.items.map(x => x[0])).size === t.items.length, k + ' repeats a word'));
    [...SOUNDS, ...FOODS, ...COUNTABLES, ...[...TRIPS.flat(), ...WHOLE].map(id => [id])].forEach(x => A(ALL_PICS.includes(x[0]), 'no picture listed for ' + x[0]));
    Object.values(HUES).join(' ').split(' ').forEach(id => A(WORD[id], 'no word for ' + id));
    [...TRIPS.flat(), ...WHOLE].forEach(id => A(WORD[id], 'no word for ' + id));
    const line = dense([{ x: 0, y: 0 }, { x: 100, y: 0 }], 10);
    A(line.length === 11 && advance(0, line, { x: 100, y: 0 }, 25) === 0 && advance(8, line, { x: 95, y: 5 }, 25) === 10, 'tracing cannot skip ahead');
    if (location.protocol.startsWith('http')) {
      const miss = (await Promise.all(ALL_PICS.map(id => fetch(`img/${id}.svg`, { method: 'HEAD' }).then(r => r.ok ? '' : id)))).filter(Boolean);
      A(!miss.length, 'missing pictures: ' + miss.join(' '));
    }
    return 'selftest ok';
  } finally { S = JSON.parse(keep); save(); }
}
if (location.search.includes('selftest')) selftest().then(t => { document.title = t; }, e => { document.title = e.message; });
