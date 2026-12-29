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
  $('#todaySub').textContent = D().sessions ? 'All done today. See you tomorrow!' : 'Five little games, about seven minutes';
  $('#whoBtn').hidden = KIDS.list.length < 2; $('#whoBtn').innerHTML = `<i>${pic(S.face || 'elephant')}</i><span>${esc(S.name || 'Me')}</span>`;
  const shelves = $('#shelves'), jump = el('nav', 'jump'); shelves.innerHTML = ''; shelves.append(jump);
  for (const [g, title] of GROUPS) {
    const sec = el('section', 'shelf ' + g, `<h2>${title}</h2>`), row = el('div', 'tiles');
    GAMES.filter(x => x.group === g && !S.off[x.id] && forAge(x)).forEach((game, k) => {
      const b = el('button', 'block t' + k % 6, `${game.art}<b>${game.name}</b>${(game.age || 2) > S.age ? `<em class="age">${game.age}+</em>` : ''}`);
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
const drawSteps = (done = 0) => { $('#steps').innerHTML = session ? session.plan.map((_, k) => `<i class="${k < done ? 'on' : k === done ? 'now' : ''}"></i>`).join('') : ''; };
const setGame = g => { $('#play').dataset.group = g.group; scenery(g); $('#bubble').textContent = ''; lastAsk = ''; };   // the repeat button must not say the last game's question
const sit = () => { if (!t0 || Date.now() - t0 > SITTING) t0 = Date.now(); };
async function openGame(game) {
  if (timeUp()) return showDone('time');
  stopAll(); sit(); session = null; setGame(game); drawSteps(); show('play');
  for (let was = null; ;) {                              // pick a level, play it, come back to the cards
    const lvl = game.max ? await pickLevel(game, was) : undefined;   // a game with one level is free play
    was = snap(game);
    if (await playGame(game, game.max ? 3 : 0, lvl) === 'time') return showDone('time', game.theme, game.together);
  }
}

/* ---------- the level cards: any level opened so far can be played again; three stars on one turn the next one over ---------- */
const openTo = game => S.open ? game.max : topOf(G(game.id, game.max));
const snap = game => { const g = G(game.id, game.max); return { open: openTo(game), lvl: g.lvl, s0: g.s0 || 0, st: Array.from({ length: game.max + 1 }, (_, k) => starsOf(g, k)) }; };
function pickLevel(game, was) {                         // was: how the cards looked before the level just played
  const now = snap(game), deck = el('div', 'levels');
  stage.innerHTML = ''; stage.className = 'picking'; $('#finish').hidden = true; $('#steps').innerHTML = '';
  stage.append(el('div', 'lvhead', `${game.art}<b>${game.name}</b>`), deck);
  return live(new Promise(res => {
    const openAt = Date.now() + 500;                     // a tap still on its way from the screen before does not pick a level
    const cards = {};                                    // by level. The first card is the level this child began at; an easier one lies in front of it, with Jumbo on it, only while it is needed (or when a grown-up opens every level)
    now.st.forEach((n, k) => {
      const no = numOf(now, k), shut = k > now.open, name = no > 0 ? `Level ${no}` : 'Warm-up';
      if (no < 1 && k !== now.lvl && !S.open) return;
      const b = el('button', `lv t${(k - now.s0 + 60) % 6}${no < 1 ? ' warm' : ''}${shut ? ' shut' : ''}${k === now.lvl ? ' next' : ''}${was && !shut && k > was.open ? ' fresh' : ''}`, shut ? ICON.lock : `${no < 1 ? JUMBO : `<b>${no}</b>`}${starRow(n, was ? was.st[k] : n)}`);
      b.setAttribute('aria-label', shut ? `${name}, not open yet` : `${name}, ${n} of 3 stars`);
      b.addEventListener('pointerdown', () => {
        if (Date.now() < openAt) return;
        if (!shut) { sfx.tap(); deaf = true; setTimeout(() => { deaf = false; }, 500); return res(k); }
        wobble(b); sfx.bad(); sayGently('Not yet! Play this one first.'); showHand({ tap: cards[now.lvl] });
      });
      deck.append(b); cards[k] = b;
    });
    const gap = parseFloat(getComputedStyle(deck).columnGap) || 0, all = deck.children.length, wide = deck.children[0].offsetWidth + gap, fit = Math.floor((deck.clientWidth + gap) / wide);
    if (fit > 0) deck.style.maxWidth = Math.ceil(all / Math.ceil(all / fit)) * wide + 'px';   // rows of even length: seven cards lie four and three, not six and one
    const opened = was && now.open > was.open, starred = was && now.st.some((n, k) => n > was.st[k]);
    if (opened) { party(); sfx.up(); }
    ask(!was ? `${game.name.replace(/!$/, '')}! Tap a card.` : opened ? 'Wow! A new level is open!' : now.lvl < was.lvl ? 'Let us try this one.' : starred ? 'Well done! You got a star!' : 'Well done! Tap a card.');
    coach(() => ({ tap: cards[now.lvl] }), true, 8000);   // the hand points at the level Jumbo suggests
  }));
}

/* Today's play: five short games that change from day to day, one from each part of the library, all right for the child's age:
   one for the hands, one for words (letters too from age 4), one for numbers, one for thinking or memory, one to end on with music or feelings. */
const SLOTS = [[['hands'], 2], [['words'], 4], [['numbers'], 3], [['think', 'memory'], 3], [['music', 'me'], 2]];
function planToday() {
  const again = Object.values(S.days).reduce((a, d) => a + Math.max(0, (d.sessions || 0) - 1), 0) + (D().sessions ? 1 : 0);   // second goes on earlier days count too, or tomorrow would bring the same five
  const n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) + again;   // the day where the child is, not in London
  const build = on => SLOTS.map(([groups, rounds], k) => {
    if (k === 1 && S.age >= 4) groups = ['words', 'letters'];
    const list = groups.flatMap(gr => GAMES.filter(g => g.group === gr && g.max && (g.age || 2) <= S.age && on(g.id)).map((g, i, all) => ({ g, at: (i + .5) / all.length }))).sort((a, b) => a.at - b.at).map(x => x.g);   // the shelves of a slot are dealt into each other, so letters do not come eight days running
    return list.length && { game: list[(n + k) % list.length], rounds };
  }).filter(Boolean);
  const plan = build(id => !S.off[id]);
  return plan.length ? plan : build(() => true);         // everything put away: play the usual five
}
async function startToday() {
  if (timeUp()) return showDone('time');
  stopAll(); sit(); session = { plan: planToday() };
  const plan = session.plan;
  stage.innerHTML = ''; stage.className = ''; $('#finish').hidden = true; setGame(plan[0].game); drawSteps(0); show('play');
  await say(S.name ? `Hi ${S.name}! Let us play!` : 'Hi! Let us play!');
  for (let i = 0; i < plan.length; i++) {
    setGame(plan[i].game); drawSteps(i);
    await playGame(plan[i].game, plan[i].rounds);
    drawSteps(i + 1); sfx.up(); await wait(500);
    if (timeUp() || dayDone()) break;                    // the limit holds here too: finish early, still with a sticker
  }
  showDone('won', (plan.find(p => p.game.theme) || plan[0]).game.theme, plan.flatMap(p => p.game.together || []));
}

/* ---------- the finish: a sticker, and something to do together away from the screen ---------- */
let doneKind = '', doneAt = 0, doneDay = '';
function showDone(kind, themeKey, ideas = []) {         // won: Today's play is finished. time: this sitting is over. sleep: today's play time is used up. ideas: things to do together that go with the games just played
  if (HOST && kind === 'time' && HOST.going()) return HOST.close();   // the bus is here: straight back to Jumbo's street
  stopAll(); if (kind === 'time' && dayDone()) kind = 'sleep';
  /* stickers: the special ones first, then pictures from the word games; after that they come again */
  const won = kind === 'won', sleep = kind === 'sleep'; let st = 'elephant';
  if (won) { const fresh = l => l.filter(s => !S.stickers.includes(s)); st = pick([fresh(STICKERS), fresh(['animals', 'rides', 'food', 'outside'].flatMap(k => THEMES[k].items.map(x => x[0]))), STICKERS].find(l => l.length)); S.stickers.push(st); D().sessions++; save(); }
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
/* ---------- who is playing? Asked only when more than one child uses this device ---------- */
function showWho() {
  stopAll(); $('#kids').innerHTML = '';
  KIDS.list.map(kidOf).forEach(k => {
    const b = el('button', 'kid' + (k.key === KEY ? ' on' : ''), `${pic(k.face || 'elephant')}<b>${esc(k.name || 'Friend')}</b>`);
    b.addEventListener('click', () => { if (k.key !== KEY) return turnOf(k.key); if (S.setup) goHome(); else show('welcome'); });
    $('#kids').append(b);
  });
  show('who'); say('Who is playing?');
}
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
const levelOf = (game, k) => { const n = numOf(G(game.id, game.max), k); return n > 0 ? `level ${n}` : 'warm-up'; }, levelsOf = game => numOf(G(game.id, game.max), game.max);   // the numbers on the cards the child sees
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function review(key) {
  const w = S.wk[key] || { g: {}, nw: [], miss: {} }, at = k => { const d = new Date(key + 'T12:00'); d.setDate(d.getDate() + k); return d; };
  const days = Array.from({ length: 7 }, (_, k) => S.days[at(k).toLocaleDateString('en-CA')]).filter(d => d && d.rounds);
  const mins = Math.round(days.reduce((a, d) => a + d.ms, 0) / 60000), todays = days.reduce((a, d) => a + (d.sessions || 0), 0);
  const rows = GAMES.filter(g => w.g[g.id]).map(g => ({ g, lvl: levelOf(g, G(g.id, g.max).lvl), ...w.g[g.id] })).sort((a, b) => b.r - a.r);
  const list = (f, say = x => x.g.name) => rows.filter(f).map(say).join(', ');
  const idle = rows.length ? GAMES.filter(g => !w.g[g.id] && !S.off[g.id] && forAge(g)).map(g => g.name) : [];
  const slips = Object.entries(w.miss).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `${WORD[id] || id} (${n})`).join(', ');
  const lines = [
    ['', `Played on ${days.length} of 7 days, ${plural(mins, 'minute')} in all. Today's play finished ${plural(todays, 'time')}.`],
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
  stopAll(); save();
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
  const shelf = GAMES.filter(g => g.max && !S.off[g.id] && forAge(g)), full = shelf.filter(g => S.g[g.id] && starsOf(S.g[g.id], g.max) === 3);
  $('#report').innerHTML = local(`
    <h1>${esc(S.name || 'Your child')}: this week</h1>
    <div class="week">${week}</div>
    <p class="fact">Played on ${daysOn} of the last 7 days. ${S.dayCap ? `${mins} of ${S.dayCap} minutes` : `${mins} minute${mins === 1 ? '' : 's'}`} today.</p>
    <h2>Words</h2>
    <p class="fact"><b>${known.length}</b> known well, <b>${learning.length}</b> still learning.</p>
    ${known.length ? `<p class="chips good">${known.map(w => `<span>${w}</span>`).join('')}</p>` : ''}
    ${learning.length ? `<p class="chips">${learning.map(w => `<span>${w}</span>`).join('')}</p>` : ''}
    ${shaky.length ? `<p class="fact">Needs more practice: ${shaky.join(', ')}.</p>` : ''}
    <h2>Games</h2>
    ${played.length ? GROUPS.map(([k, title]) => { const list = played.filter(g => g.group === k); return list.length ? `<h3>${title}</h3><div class="bars">${list.map(g => `<div><span>${g.name}${g.skill ? `<small>${g.skill}</small>` : ''}</span><i><b style="width:${g.max ? Math.round(numOf(S.g[g.id], topOf(S.g[g.id])) / levelsOf(g) * 100) : 100}%"></b></i><em>${g.max ? `Level ${numOf(S.g[g.id], topOf(S.g[g.id]))} of ${levelsOf(g)}` : 'Free play'}</em></div>`).join('')}</div>` : ''; }).join('') : '<p class="fact">No games played yet.</p>'}
    <p class="fact">The games adjust themselves as your child plays. Every game begins at a level that suits the age you set, and that level is number 1. Each round with no slips earns a star, and three stars on a level open the next one. After two hard rounds in a row Jumbo points back to an easier level; if that is easier than level 1, it is a warm-up card with Jumbo on it. Words that were missed come back more often.</p>
    ${S.age < 5 && !S.all && full.length * 2 > shelf.length ? `<p class="fact"><b>Ready for more:</b> every star is won in ${full.length} of ${shelf.length} games. Set the age to ${S.age + 1} ${HOST ? 'on the page before this one' : 'below'} to open new ones.</p>` : ''}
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
    <p class="fact">Tap a game to put it away. Games that are put away are also left out of Today's play. Games for older children are listed too: they appear when the age, or Games for older children in Settings, allows it.</p>
    <p class="chips toggles" id="gameList"></p>
    <h2 class="solo">Children on this device</h2>
    <div class="wkrows solo" id="kidList"></div>
    <div class="pickrow solo"><button class="chip" id="addKid">Add a child</button></div>
    <p class="fact solo">Each child has their own age, levels, words and stickers. With more than one child, Play Time asks who is playing when it opens. There is no account and no password, and the records stay on this device.</p>
    <h2>Settings</h2>
    <div class="form">
      <label class="solo">Child's name <input id="setName" maxlength="16" autocomplete="off"></label>
      <div class="pickrow solo" id="setAge"><span>Age</span></div>
      <p class="fact solo">The age decides which games are on the home screen and the level each new game begins at. Levels already reached are kept when you change it, and games already played stay.</p>
      <div class="pickrow" id="setAll"><span>Games for older children</span></div>
      <div class="pickrow" id="setOpen"><span>Levels</span></div>
      <div class="pickrow solo" id="setCap"><span>Play time in one sitting</span></div>
      <div class="pickrow solo" id="setDay"><span>Play time in one day</span></div>
      <div class="pickrow solo" id="setSound"><span>Sound</span></div>
      <div class="pickrow" id="setSlow"><span>Voice speed</span></div>
      <label class="solo">Voice <select id="setVoice"></select></label>
      <div class="pickrow solo"><button class="chip" id="testVoice">Hear the voice</button><button class="chip danger" id="wipeAll">Erase all progress</button></div>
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
  picker($('#setAge'), AGES.map(a => [`${a} years`, a]), S.age, v => { S.age = v; for (const id in S.g) if (!S.g[id].plays) delete S.g[id]; });   // games not played yet begin where the new age begins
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
    spoke = false; sfx.good(); say('Hello! I am Jumbo. Can you find the dog?');
    setTimeout(() => { $('#soundSays').textContent = (!synth ? 'This browser has no voice.' : spoke ? 'The voice started.' : 'The voice did not start.') + (AC && AC.state === 'running' ? ' The sounds are on.' : ' The sounds did not start.') + ' Heard nothing? Turn silent mode off (the switch on the side, or the bell in Control Centre), turn the volume up, or open Play Time in Safari.'; }, 1500);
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
$('#whoBtn').addEventListener('click', showWho);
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
  if (away > 1800e3 && KIDS.list.length > 1 && !['grown', 'welcome'].includes(scr)) return showWho();   // it may be another child now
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
    A(unlocked(L).length === 3, 'three words are open at the start');
    A(nextWord(L)[0] === L[0][0], 'a word never taught comes first');
    L.slice(0, 3).forEach(x => { W(x[0]).n = 1; W(x[0]).s = 2; });
    A(unlocked(L).length === 4 && nextWord(L)[0] === L[3][0], 'a fourth word opens once three are solid, and is taught next');
    grade(L[0][0], false);
    A(W(L[0][0]).s === 1 && unlocked(L).length === 3, 'a slip lowers a word and holds back new ones');
    A(result('t', 0, 3) === 0 && result('t', 0, 3) === 0 && result('t', 0, 3) === 1 && G('t').lvl === 1, 'three clean rounds raise the level');
    A(result('t', 2, 3) === 0 && result('t', 3, 3) === -1 && G('t').lvl === 0, 'two messy rounds in a row lower it');
    A(result('t', 1, 3) === 0 && G('t').lvl === 0, 'one slip changes nothing');
    { const g = G('t');
    A(topOf(g) === 1 && starsOf(g, 0) === 3 && starsOf(g, 1) === 0, 'a level that was opened stays open, and the one before keeps its stars');
    A(starsOf({ lvl: 2, s0: 2 }, 1) === 0 && starsOf({ lvl: 3, s0: 2 }, 2) === 3, 'a level skipped for the age shows no stars, a level that was passed shows three');
    A(result('t', 0, 3, 1) === 0 && starsOf(g, 1) === 1 && g.lvl === 0, 'a level picked from the cards earns its own stars');
    A(result('t', 0, 3, 1) === 0 && result('t', 0, 3, 1) === 1 && g.lvl === 2 && topOf(g) === 2, 'the third star opens the next level');
    A(rec('t').r === 9 && rec('t').c === 6 && rec('t').m === 2 && rec('t').up === 2 && rec('t').dn === 1, 'the week records rounds and level changes');
    cur = { id: 't', t: Date.now(), q: true }; stopAll();
    A(rec('t').q === 1 && !cur, 'leaving in the middle of a round is recorded');
    pickLevel({ id: 't', name: 'Test', art: '', max: 3 }); coach(null);
    A($$('.levels .lv').length === 4 && $$('.lv.shut').length === 1 && $('.lv.next b').textContent === '3', 'the cards show three open levels, one shut, and suggest level 3');
    S.open = true; A(openTo({ id: 't', max: 3 }) === 3, 'a grown-up can open every level'); S.open = false;
    stage.innerHTML = ''; stage.className = '';
    result('sort', 0, 6); grade(L[1][0], false);
    const rv = review(weekOf());
    A(rv.text.includes('Sort: level 1 of 9, 1 round, 1 with no slips') && rv.text.includes(`Slipped on: ${L[0][1]} (1), ${L[1][1]} (1)`) && rv.html.includes('wkrows'), 'the weekly review lists games and missed words'); }
    const plan = planToday();
    A(plan.length === 5 && plan.every(p => p.game && p.rounds > 0), "today's play has five games");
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
    A(planToday().length && planToday().every(p => !S.off[p.game.id]), "today's play leaves out games that are put away");
    S.off = {};
    A(new Set(GAMES.map(g => g.id)).size === GAMES.length, 'game ids are unique');
    GROUPS.forEach(([g]) => A(GAMES.some(x => x.id === JUMP[g] && x.group === g), g + ' has no picture in the jump row'));
    GAMES.forEach(g => A(GROUPS.some(x => x[0] === g.group) && (!g.age || AGES.includes(g.age)) && (!g.from || g.from.length === 4 && g.from.every((v, k) => v >= 0 && v <= g.max && (!k || v >= g.from[k - 1]))), g.id + ' has a wrong shelf, age or starting level'));
    A([...Array(40)].every(() => new Set([1, 2, 3].map(() => fresh([1, 2, 3], '_test'))).size === 3), 'the same number comes up twice before the others');
    for (const T of [COUNT, FEED]) A(T.every((r, k) => !k || r[1] >= T[k - 1][1] && r[0] >= T[k - 1][0]), 'a counting level goes back to smaller numbers');
    GAMES.forEach(g => A(!g.max || g.id === 'breathe' || g.max - g.from[3] >= 4, g.id + ' leaves a five year old fewer than five levels'));   // Balloon breathing is for calming down, not for climbing
    for (const a of AGES) { S.age = a; const p = planToday(); A(p.length === 5 && p.every(x => (x.game.age || 2) <= a), "today's play suits age " + a); }
    S.age = 5; A(G('count', 5).lvl === 4 && startAt('nothing', 3) === 1 && startWords() === 14, 'an older child starts further on');
    { const game = { id: 'count', name: 'Test', art: '', max: 5 }, g = G('count', 5), faces = () => { pickLevel(game); coach(null); return $$('.levels .lv').map(b => b.matches('.shut') ? '-' : b.matches('.warm') ? 'J' : $('b', b).textContent).join(''); };
    const play = (n, slips) => { for (let k = 0; k < n; k++) result('count', slips, 5); };
    A(faces() === '1-' && $('.lv.next b').textContent === '1', 'the level a child begins at is number 1, and the easier ones are not shown');
    play(2, 2);
    A(faces() === 'J1-' && $('.lv.next').matches('.warm') && levelOf(game, g.lvl) === 'warm-up', 'two hard rounds bring out one easier card, and the numbers stay');
    play(3, 0);
    A(faces() === '1-' && g.lvl === 4, 'three clean rounds on the easier card put it away');
    play(6, 0);
    A(faces() === '12' && G('count', 7).lvl === 6 && g.st[5] === 3, 'levels added by an update open for a child who had won every star');
    S.open = true; A(faces() === 'JJJJ12', 'a grown-up who opens every level sees the easier ones too'); S.open = false; stage.innerHTML = ''; stage.className = ''; }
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
