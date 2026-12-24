'use strict';
/* Play Time screens: home, today's play, the finish, the sticker book and the grown-ups' corner. */

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let scr = '', session = null;
function show(id) {
  if (scr === 'play' && id !== 'play' && since) { D().ms += Date.now() - since; since = 0; save(); }   // minutes played today
  if (id === 'play' && scr !== 'play') since = Date.now();
  scr = id; $$('main').forEach(m => { m.hidden = m.id !== id; });
}

/* ---------- home ---------- */
const GROUPS = [['words', 'Words'], ['think', 'Thinking'], ['hands', 'Hands and music']];
function renderHome() {
  $('#hello').textContent = S.name ? `Hi ${S.name}!` : 'Hi there!';
  $('#todaySub').textContent = D().sessions ? 'All done today. See you tomorrow!' : 'Five little games, about seven minutes';
  const shelves = $('#shelves'); shelves.innerHTML = '';
  for (const [g, title] of GROUPS) {
    const sec = el('section', 'shelf ' + g, `<h2>${title}</h2>`), row = el('div', 'tiles');
    GAMES.filter(x => x.group === g && !S.off[x.id]).forEach((game, k) => {
      const b = el('button', 'block t' + k % 6, `${game.art}<b>${game.name}</b>${game.age ? '<em class="age">3+</em>' : ''}`);
      b.addEventListener('click', () => openGame(game)); row.append(b);
    });
    if (row.children.length) { sec.append(row); shelves.append(sec); }
  }
}
function goHome() { stopAll(); session = null; if (dayDone()) return showDone('sleep'); renderHome(); show('home'); }

/* ---------- playing ---------- */
const drawSteps = (done = 0) => { $('#steps').innerHTML = session ? session.plan.map((_, k) => `<i class="${k < done ? 'on' : k === done ? 'now' : ''}"></i>`).join('') : ''; };
const setGame = g => { $('#play').dataset.group = g.group; $('#bubble').textContent = ''; };
const sit = () => { if (!t0 || Date.now() - t0 > SITTING) t0 = Date.now(); };
async function openGame(game) {
  if (timeUp()) return showDone('time');
  stopAll(); sit(); session = null; setGame(game); drawSteps(); show('play');
  if (await playGame(game) === 'time') showDone('time', game.theme);
}

/* Today's play: five short games that change from day to day. One for the hands, new words, two thinking games, one for fun. */
function planToday() {
  const n = Math.floor(Date.now() / 864e5) + D().sessions, older = S.age >= 3;
  const build = on => {
    const rot = (list, off = 0) => { list = list.filter(on); return list[(n + off) % list.length]; };
    const ids = [
      [rot(['pop', 'trace', older ? 'dots' : 'pop', 'trace']), 2],
      [rot(Object.keys(THEMES).map(k => 'w_' + k)), 4],
      [rot(['shadows', 'sort', 'feed', 'opposites', 'count', 'puzzle']), 3],
      [rot(older ? ['hide', 'sounds', 'patterns', 'pairs'] : ['hide', 'sounds'], 1), 3],
      [rot(['music', 'pop', 'music']), 2],
    ];
    if (ids[4][0] === ids[0][0]) ids[4][0] = on('music') ? 'music' : undefined;
    return ids.filter(x => x[0]).map(([id, rounds]) => ({ game: GAMES.find(g => g.id === id), rounds }));
  };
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
  }
  showDone('won', (plan.find(p => p.game.theme) || plan[0]).game.theme);
}

/* ---------- the finish: a sticker, and something to do together away from the screen ---------- */
let doneKind = '', doneAt = 0, doneDay = '';
function showDone(kind, themeKey) {                     // won: Today's play is finished. time: this sitting is over. sleep: today's play time is used up.
  stopAll(); if (kind === 'time' && dayDone()) kind = 'sleep';
  const won = kind === 'won', sleep = kind === 'sleep'; let st = 'elephant';
  if (won) { const left = STICKERS.filter(s => !S.stickers.includes(s)); st = pick(left.length ? left : STICKERS); if (left.length) S.stickers.push(st); D().sessions++; save(); }
  $('#prize').innerHTML = won ? pic(st) : JUMBO; $('#prize').classList.toggle('asleep', !won); $('#done').classList.toggle('night', sleep);
  $('#doneTitle').textContent = won ? 'All done for today!' : sleep ? 'Jumbo is sleeping' : 'Jumbo is having a rest';
  $('#doneMore').textContent = sleep ? 'Grown-ups: wake Jumbo' : 'Grown-ups: back to the games';
  $('#together').textContent = pick(TOGETHER[themeKey] || TOGETHER[pick(Object.keys(TOGETHER))]);
  doneKind = kind; doneAt = Date.now(); doneDay = day();
  session = null; show('done');
  if (won) { party(60); sfx.up(); }
  say(won ? 'All done! Here is your sticker. See you tomorrow!' : sleep ? 'Jumbo is sleepy. He is going to sleep now. Bye bye, Jumbo! See you tomorrow!' : 'Jumbo is tired. Time for a break. Now let us play for real!');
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
function showGrown() {
  stopAll();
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
  $('#report').innerHTML = `
    <h1>${esc(S.name || 'Your child')}: this week</h1>
    <div class="week">${week}</div>
    <p class="fact">Played on ${daysOn} of the last 7 days. ${S.dayCap ? `${mins} of ${S.dayCap} minutes` : `${mins} minute${mins === 1 ? '' : 's'}`} today.</p>
    <h2>Words</h2>
    <p class="fact"><b>${known.length}</b> known well, <b>${learning.length}</b> still learning.</p>
    ${known.length ? `<p class="chips good">${known.map(w => `<span>${w}</span>`).join('')}</p>` : ''}
    ${learning.length ? `<p class="chips">${learning.map(w => `<span>${w}</span>`).join('')}</p>` : ''}
    ${shaky.length ? `<p class="fact">Needs more practice: ${shaky.join(', ')}.</p>` : ''}
    <h2>Games</h2>
    ${played.length ? `<div class="bars">${played.map(g => `<div><span>${g.name}</span><i><b style="width:${Math.round((S.g[g.id].lvl + 1) / (g.max + 1) * 100)}%"></b></i><em>${g.max ? `Step ${S.g[g.id].lvl + 1} of ${g.max + 1}` : 'Free play'}</em></div>`).join('')}</div>` : '<p class="fact">No games played yet.</p>'}
    <h2>Try at home</h2>
    <ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>
    <h2>Play together, away from the screen</h2>
    <ul id="ideas"></ul>
    <button class="chip" id="moreIdeas">Show other ideas</button>
    <h2>Games on the home screen</h2>
    <p class="fact">Tap a game to put it away. Games that are put away are also left out of Today's play.</p>
    <p class="chips toggles" id="gameList"></p>
    <h2>Settings</h2>
    <div class="form">
      <label>Child's name <input id="setName" maxlength="16" autocomplete="off"></label>
      <div class="pickrow" id="setAge"><span>Age</span></div>
      <div class="pickrow" id="setCap"><span>Play time in one sitting</span></div>
      <div class="pickrow" id="setDay"><span>Play time in one day</span></div>
      <div class="pickrow" id="setSound"><span>Sound</span></div>
      <div class="pickrow" id="setSlow"><span>Voice speed</span></div>
      <label>Voice <select id="setVoice"></select></label>
      <div class="pickrow"><button class="chip" id="testVoice">Hear the voice</button><button class="chip danger" id="wipeAll">Erase all progress</button></div>
      <p class="fact" id="soundSays">No sound on an iPhone or iPad? Turn silent mode off (the switch on the side, or the bell in Control Centre) and turn the volume up.</p>
    </div>
    ${navigator.standalone || matchMedia('(display-mode: standalone)').matches ? '' : `<h2>Keep it on the Home Screen</h2>
    <p class="fact">iPad or iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open the Chrome menu, then Add to Home screen. After that it opens like any other app and works with no internet.</p>`}
    <h2>When the other choice is videos</h2>
    <p class="fact">Play Time is made to be easy to stop: short sittings, a daily limit, and Jumbo goes to sleep when the time is used up. It will not out-shout short videos and it does not try. What helps at this age: play at the same time each day, sit alongside, and keep video apps off the device your child uses.</p>
    <p class="fact">To keep an iPad or iPhone on Play Time: open Settings, then Accessibility, then Guided Access, and turn it on. Open Play Time, press the top or side button three times (the Home button on older devices) and tap Start. On Android, look for App pinning in Settings.</p>
    <p class="credit">Free, with no ads and no account. Progress is stored on this device only. <a href="privacy.html">Privacy</a><br>Pictures: Fluent Emoji by Microsoft (MIT licence). Lettering: Fredoka (Open Font Licence). Jumbo and the scenery were drawn for Play Time.</p>`;
  const ideas = () => { $('#ideas').innerHTML = shuffle(Object.values(TOGETHER).flat()).slice(0, 4).map(t => `<li>${t}</li>`).join(''); };
  ideas(); $('#moreIdeas').addEventListener('click', ideas);
  GAMES.forEach(g => {
    const b = el('button', 'chip' + (S.off[g.id] ? '' : ' on'), g.name);
    b.addEventListener('click', () => { if (S.off[g.id]) delete S.off[g.id]; else S.off[g.id] = 1; b.classList.toggle('on', !S.off[g.id]); save(); });
    $('#gameList').append(b);
  });
  $('#setName').value = S.name;
  $('#setName').addEventListener('input', e => { S.name = e.target.value.trim(); save(); });
  picker($('#setAge'), [['2 years', 2], ['3 years', 3]], S.age, v => { S.age = v; });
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
  $('#wipeAll').addEventListener('click', () => { if (confirm('Erase all words, levels and stickers on this device?')) { S = FRESH(); save(); location.reload(); } });
  show('grown'); $('#grown').scrollTop = 0;
}

/* ---------- buttons that are always there ---------- */
$('#back').addEventListener('click', goHome);
$('#again').addEventListener('click', () => say(lastAsk));
$('#today').addEventListener('click', startToday);
$('#bookBtn').addEventListener('click', showBook);
$('#parentBtn').addEventListener('click', () => gate(showGrown));
$('#doneMore').addEventListener('click', () => gate(() => {   // a grown-up decides: one more sitting
  t0 = 0; if (dayDone()) D().more = playedToday() - S.dayCap * 60000 + (S.cap || 10) * 60000;
  save(); goHome();
}));
$('#prize').addEventListener('pointerdown', () => { if ($('#prize').classList.contains('asleep')) { note(98, 0, .7, 'sine', .12); note(78, .6, .9, 'sine', .1); say('Shh. Jumbo is sleeping.'); } });
document.addEventListener('visibilitychange', () => {   // leaving with the device's own Home button still counts the minutes; coming back after a real break opens the games again
  if (document.hidden) { if (since) { D().ms += Date.now() - since; since = 0; save(); } return; }
  if (scr === 'play') since = Date.now();
  if (scr === 'done' && !dayDone() && !timeUp() && (day() !== doneDay || Date.now() - doneAt > 1800e3)) goHome();
});
$('#bookBack').addEventListener('click', goHome);
$('#grownBack').addEventListener('click', goHome);
$('#gate').addEventListener('click', e => { if (e.target.id === 'gate') $('#gate').hidden = true; });
$$('#ages .chip').forEach(b => b.addEventListener('click', () => $$('#ages .chip').forEach(x => x.classList.toggle('on', x === b))));
$('#startBtn').addEventListener('click', () => {
  S.name = $('#kid').value.trim(); S.age = +$('#ages .chip.on').dataset.age; S.setup = true; save(); goHome();
});
for (const k of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(k, e => e.preventDefault());
// ponytail: turning the iPad mid-round can misplace a puzzle or a tracing road until the next round; redraw on resize if that annoys.

/* ---------- start ---------- */
$$('[data-icon]').forEach(n => { n.innerHTML = ICON[n.dataset.icon]; });
$$('.jumbo, .guide').forEach(n => { n.innerHTML = JUMBO; });
const TOOT = () => { note(196, 0, .22, 'sawtooth', .1); note(294, .13, .4, 'sawtooth', .1); };
$$('.toy').forEach(n => n.addEventListener('pointerdown', () => boop(n, n.classList.contains('jumbo') ? TOOT : () => sfx.key(pick([523, 659, 784, 1047])))));
if (S.setup) goHome(); else show('welcome');

/* As a web page: keep a copy of every file so it opens with no internet. */
const ASSETS = ['./', 'app.css', 'content.js', 'engine.js', 'games.js', 'app.js', 'icon.png', 'icon-192.png', 'manifest.webmanifest', 'privacy.html', 'font/Fredoka.ttf', ...ALL_PICS.map(id => `img/${id}.svg`)];
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // ask the browser not to clear the child's progress
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js');
  window.addEventListener('load', () => caches.open('playtime-v2').then(c => ASSETS.forEach(u => c.match(u).then(hit => hit || c.add(u).catch(() => {})))));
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
