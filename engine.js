'use strict';
/* Play Time engine: saving, the voice, sounds, and how words and levels grow. */

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rand = n => Math.floor(Math.random() * n), pick = a => a[rand(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s[0].toUpperCase() + s.slice(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const stage = $('#stage');

/* ---------- saved on this device only ---------- */
/* Each child has their own record. KIDS lists the records and says whose turn it is; with one child nothing more is asked. */
const KIDS = HOST ? { on: 'rsjumbo.play', list: ['rsjumbo.play'] } : (() => { try { const k = JSON.parse(localStorage.getItem('playtime.kids')); if (k && k.list.includes(k.on)) return k; } catch (e) { /* none saved yet */ } return { on: 'playtime2', list: ['playtime2'] }; })();
const KEY = KIDS.on, AGES = [2, 3, 4, 5];
const FRESH = () => ({ name: '', age: 2, face: '', all: false, cap: 10, dayCap: 20, voice: '', slow: false, sound: true, open: false, setup: false, w: {}, g: {}, days: {}, wk: {}, stickers: [], seen: {}, off: {}, used: {}, asked: {}, mind: { r: {}, q: 0, sure: '', aside: 0 } });   // used, asked: what the games have dealt and asked, so that it does not come back soon. mind: what Jumbo's brain knows
let S = FRESH();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode: play without saving */ }
if (HOST) {                                             // the page around the games knows the child, the voice, the minutes and where the screen has a notch
  if (HOST.age !== S.age) newAge(HOST.age);
  Object.assign(S, { name: HOST.name, age: HOST.age, sound: HOST.sound, voice: HOST.voice, setup: true, cap: 0, dayCap: 0 });
  const root = document.documentElement, edges = () => HOST.edges().forEach((v, k) => root.style.setProperty(['--sat', '--sar', '--sab', '--sal'][k], v));
  root.classList.add('hosted'); edges(); addEventListener('resize', () => { edges(); setTimeout(edges, 400); });
}
let kept = null;                                        // while a friend plays: the child's own record, as it was before the friend began
const save = () => { if (HOST && HOST.test) return; try { localStorage.setItem(KEY, JSON.stringify(kept || S)); } catch (e) { /* storage full or blocked */ } };
const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toLocaleDateString('en-CA'); };   // 2026-12-24
const D = () => S.days[day()] || (S.days[day()] = { ms: 0, rounds: 0, sessions: 0 });
const kidOf = key => { let s = {}; try { s = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { /* unreadable: shown as new */ } return { key, name: s.name || '', age: s.age || 2, face: s.face || '' }; };
const keepKids = () => { try { localStorage.setItem('playtime.kids', JSON.stringify(KIDS)); } catch (e) { /* private mode */ } };
function turnOf(key) {                                  // another child's turn: their own age, words, levels and stickers
  save(); KIDS.on = key; if (!KIDS.list.includes(key)) KIDS.list.push(key);
  keepKids(); try { sessionStorage.setItem('playtime.picked', '1'); } catch (e) { /* private mode */ }
  location.reload();
}
function dropKid(key) { KIDS.list = KIDS.list.filter(k => k !== key); try { localStorage.removeItem(key); } catch (e) { /* private mode */ } keepKids(); }   // not for the child who is playing: that record is in use

/* ---------- the week's record, for the grown-ups' review: what was played, how it went, what changed. Eight weeks are kept. ---------- */
const weekOf = (off = 0) => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + off * 7); return d.toLocaleDateString('en-CA'); };   // the Monday the week starts on
function WK() {
  const k = weekOf();
  if (!S.wk[k]) { S.wk[k] = { g: {}, nw: [], miss: {}, v: {} }; Object.keys(S.wk).sort().slice(0, -8).forEach(old => delete S.wk[old]); }
  return S.wk[k];
}
const rec = id => WK().g[id] || (WK().g[id] = { r: 0, c: 0, m: 0, q: 0, s: 0, up: 0, dn: 0 });   // rounds, clean, messy, left in the middle, seconds, levels up, levels down

/* ---------- words: each has a strength from 0 (new) to 4 (knows it well) ---------- */
const W = id => S.w[id] || (S.w[id] = { s: 0, n: 0, d: '' });
const startWords = () => [6, 8, 12, 16][clamp(Math.floor(rating('words')), 2, 5) - 2];   // a child who is further on knows the easy words already: more are open from the start
/* Words open a few at a time: another one arrives while fewer than three of the open ones are still shaky (strength under 2). */
function unlocked(list) {
  let n = Math.min(list.length, startWords());
  while (n < list.length && list.slice(0, n).filter(x => W(x[0]).s < 2).length < 3) n++;
  return list.slice(0, n);
}
/* A word never met comes first. Otherwise the one that is most overdue: after a slip a word waits for at least four others, and the better it is known the longer it stays away.
   at: how many questions this list had been asked when the word last came. */
const GAP = [4, 7, 12, 22, 40], askedOf = list => list.reduce((n, x) => n + (S.w[x[0]] || { n: 0 }).n, 0);
function nextWord(list) {
  const open = unlocked(list), now = askedOf(list), since = x => { const at = W(x[0]).at ?? -99; return at > now ? 99 : now - at; }, rested = open.filter(x => since(x) >= Math.min(5, open.length - 1));   // at > now: the word lives in a second list too (star, orange) and was counted there
  return open.find(x => !W(x[0]).n) || shuffle(rested.length ? rested : open).sort((a, b) => since(b) - GAP[W(b[0]).s] - since(a) + GAP[W(a[0]).s])[0];
}
function grade(id, clean, list = []) {                   // a word that is right the first time it is ever asked was known already
  const w = W(id); w.s = clamp(w.s + (clean ? w.n ? 1 : 2 : -1), 0, 4); w.n++; w.d = day(); w.at = askedOf(list);
  if (!clean) WK().miss[id] = (WK().miss[id] || 0) + 1; save();
}

/* ---------- no question comes back soon ---------- */
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return (h >>> 0) % 1e6; };
const tagOf = x => hash(JSON.stringify(x, (k, v) => typeof v === 'function' ? String(v) : v));
/* Dealt from a pool: what was never dealt comes first, then what was dealt longest ago. It is remembered from day to day. */
const fresh = (pool, key) => {
  const used = S.used[key] || [], tags = pool.map(tagOf), never = pool.filter((_, k) => !used.includes(tags[k]));
  const x = never.length ? pick(never) : pool[tags.map((t, k) => [used.lastIndexOf(t), k]).sort((a, b) => a[0] - b[0])[rand(Math.ceil(pool.length / 3))][1]], t = tagOf(x);
  S.used[key] = [...used.filter(u => u !== t), t].slice(-150); return x;
};
/* A question that was asked not long ago in the same game is thrown back before the child has seen it, and the game makes another one.
   Each time that happens the look goes less far back, so a game with few questions brings the oldest one again. */
const AGAIN = {}; let tries = 0, early = false;          // early: nothing of this question has been shown or said yet
function again(what) {
  if (!cur) return;
  const l = S.asked[cur.id] || [], h = hash(what), back = Math.round(60 * .85 ** tries);
  if (early && back && l.slice(-back).includes(h)) throw AGAIN;
  S.asked[cur.id] = [...l.filter(x => x !== h), h].slice(-60);
}
async function anew(make) {
  for (tries = 0; ; tries++) { early = true; try { return await make(); } catch (e) { if (e !== AGAIN) throw e; stage.innerHTML = ''; } }
}

/* ---------- levels: three rounds finish a level, and a finished level opens the next one. Each round with no slips earns one of its three stars; one star is sure.
   Jumbo suggests a level (lvl): the next one, or the one before after two hard rounds in a row. ---------- */
const ROUNDS = 3;
/* A game that was never played begins where the child is by now (see Jumbo's brain), with five levels or more left to climb. A friend is here for a day and begins where it is not too easy. */
const startAt = (id, max) => { const g = GAMES.find(x => x.id === id); return g && g.from ? Math.min(levelFor(g, rating(g.group)), kept ? max : Math.max(g.from[3], max - 4)) : 0; };
function G(id, max = 0) {
  const g = S.g[id] || (S.g[id] = { lvl: -1, s0: -1, bad: 0, plays: 0, st: {}, run: {}, v: 2 });   // st: the stars of each finished level. run: rounds played and clean rounds of a level that is not finished
  if (g.v !== 2) {                                       // saved before levels were finished by playing them: a level that was passed had all its stars, one or two stars were one or two rounds
    const st = g.st || {}, top = topOf(g); g.v = 2; g.run = {}; g.st = {}; delete g.ok;
    for (let k = g.s0 || 0; k <= top; k++) if (k < top || st[k] === 3) g.st[k] = 3; else if (st[k]) g.run[k] = { n: st[k], c: st[k] };
  }
  if ((max || g.lvl < 0) && !g.plays && g.lvl === g.s0) g.lvl = g.s0 = startAt(id, max);   // s0: where the child began. The levels below it were skipped, not won
  for (let t = topOf(g); t < max && g.st[t]; t++) { g.top = t + 1; if (g.lvl === t) g.lvl++; }   // finished already, and an update has added levels on top
  return g;
}
/* A child's level 1 is the level they began at. The easier ones below it have no number (0 or less here): Jumbo brings one out as a warm-up when it is needed. */
const numOf = (g, k) => k - (kept ? 0 : g.s0 || 0) + 1;   // a friend sees every level, numbered from the easiest
const forAge = g => S.all || (g.age || 2) <= Math.max(S.age, rating(g.group)) || !!(S.g[g.id] || {}).plays;      // a game for older children waits until the child is that far, or a grown-up shows them all; one already played stays on the shelf
const topOf = g => Math.max(g.top || 0, g.lvl);          // the highest level opened so far: it never closes again
const starsOf = (g, k) => g.st && g.st[k] || 0;
function result(id, mistakes, max, at) {                // at: the level that was played
  const g = G(id, max), w = rec(id), here = at == null || at === g.lvl; let step = 0;
  if (at == null) at = g.lvl;
  const r = g.run[at] || (g.run[at] = { n: 0, c: 0 });
  g.plays++; w.r++; r.n++; g.top = topOf(g);
  if (!mistakes) { w.c++; r.c++; } else if (mistakes > 1) w.m++;
  if (here) g.bad = mistakes > 1 ? g.bad + 1 : 0;
  if (g.bad > 1 && g.lvl > 0) { g.lvl--; g.bad = 0; step = -1; w.dn++; }
  if (r.n >= ROUNDS) {                                   // finished
    g.st[at] = Math.max(starsOf(g, at), r.c, 1); delete g.run[at];
    if (step >= 0 && r.c && at >= g.lvl && (at <= g.top || S.open)) g.lvl = Math.min(max, at + 1);
    if (at === g.top && at < max) { g.top++; w.up++; step = 1; }
  }
  save(); return step;
}

/* ---------- Jumbo's brain: it learns how far the child is on each shelf, picks what comes next, and notices when somebody else is playing.
   It works like the rating of a chess player, and it lives on this device only. Each shelf has a number in years: 3.5 means that a game made for three and a half goes well four times in five.
   After every round what happened is compared with what was expected. Better moves the number up, worse moves it down, and the less is known the bigger the step. ---------- */
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const madeFor = (g, k) => {                              // the age, in years, that level k of a game is made for: read from where each age begins (from)
  const f = g.from, a = f.findIndex(v => v >= k), b = f.filter(v => v <= k).length - 1;
  return a < 0 ? 5 + (k - f[3]) / 2 : 2 + (f[a] === k ? (a + b) / 2 : b + (k - f[b]) / (f[a] - f[b]));
};
const levelFor = (g, years) => {                         // and back: the level for a child who is this far
  const f = g.from, v = clamp(years, 2, 9) + .01, i = Math.min(3, Math.floor(v) - 2);
  return Math.min(g.max, Math.floor(i > 2 ? f[3] + (v - 5) * 2 : f[i] + (f[i + 1] - f[i]) * (v - 2 - i)));
};
const chance = (far, made) => 1 / (1 + Math.exp(-1.4 - 1.5 * (far - made)));   // how likely a clean round is: four in five when the level is just right
function rating(shelf) {
  const r = S.mind.r; if (r[shelf]) return r[shelf].v;
  const been = GAMES.filter(g => g.group === shelf && g.from && (S.g[g.id] || {}).plays > 2).map(g => madeFor(g, S.g[g.id].lvl)).sort((a, b) => b - a);   // played before the brain came: judged by the better half of the levels reached
  if (been.length) return Math.max(S.age, mean(been.slice(0, Math.ceil(been.length / 2))));
  const known = Object.values(r).map(x => x.v - S.age);
  return S.age + (known.length ? .2 * Math.min(3, known.length) * mean(known) : 0);  // nothing played on this shelf: a child who is ahead elsewhere is probably ahead here too, but not as far. One shelf says little about the others, three say more
}
function learn(g, lvl, mistakes) {
  const r = S.mind.r, b = r[g.group] || (r[g.group] = { v: rating(g.group), n: 0, k: 0 }), step = Math.max(.2, .8 / (1 + b.n++ / 6)) * (b.k > 3 ? 2.5 : 1);   // k: clean rounds running. After four of them the child may be much further on, so the next step, up or down, is a big one
  b.v = clamp(b.v + step * (([1, .5][mistakes] || 0) - chance(b.v, madeFor(g, lvl))), 1.5, 8);
  b.k = mistakes ? 0 : b.k + 1;
  if (b.n === 6 && !b.on) { b.was = +b.v.toFixed(2); b.on = day(); }   // the first real measurement: progress is counted from here
  (WK().v || (WK().v = {}))[g.group] = +b.v.toFixed(2); save();
}
function newAge(a) {                                    // games not played yet begin where the new age begins, and the brain moves along and learns quickly again
  for (const id in S.g) if (!S.g[id].plays) delete S.g[id];
  for (const x of Object.values(S.mind.r)) { x.v = clamp(x.v + a - S.age, 1.5, 8); if (x.was) x.was += a - S.age; x.n = Math.min(x.n, 3); }
  S.age = a;
}
/* Is it still the same child? How quickly the right picture is touched tells: a child of two needs about three seconds after the question, an adult well under one.
   Each quick answer adds a little doubt, each slow one and each slip takes more away. One quick answer means nothing; seven in a row do. */
const SURE = 8, bell = (x, m, s) => -((x - m) ** 2) / (2 * s * s) - Math.log(s);
let doubt = 0, mark = '', last8 = [], lost = 0;          // mark: the record as it was when the doubt began. lost: hard rounds in a row while a friend plays
function quick(ms) {
  const M = S.mind, x = Math.log(clamp(ms, 250, 20000)), usual = M.q || Math.log([3200, 2600, 2000, 1700][clamp(S.age, 2, 5) - 2]);
  last8 = [...last8, x].slice(-8);
  if (!kept) doubt = Math.max(0, doubt + clamp(bell(x, 6.5, .4) - bell(x, usual, .55), -2, 1.2));
  if (doubt < 3) { M.q = usual + .08 * (x - usual); WK().ms = Math.round(Math.exp(M.q)); }
}
const played = s => Object.values(s.g).reduce((n, g) => n + (g.plays || 0), 0);
/* A friend, a sister or a parent plays: the child's record goes back to where the doubt began and waits there. The friend gets every game and every level, and nothing of it is kept but the minutes. */
function friend(older) {
  if (kept) backAgain();
  const was = doubt >= SURE && mark ? JSON.parse(mark) : S; was.mind.aside += played(S) - played(was); was.days = S.days;
  kept = was; S = Object.assign(JSON.parse(JSON.stringify(was)), { name: '', face: older ? 'giraffe' : 'chick', open: true, all: true, g: {}, stickers: [], days: was.days, mind: { ...FRESH().mind, r: Object.fromEntries(GAMES.map(g => [g.group, { v: older ? 6.5 : S.age, n: 0, k: 0 }])) } });
  doubt = lost = 0; save();
}
function backAgain() { S = kept; kept = null; doubt = lost = 0; }

/* ---------- leaving a game cancels everything it was waiting for ---------- */
let run = 0;
const live = p => { const r = run; return new Promise((res, rej) => p.then(v => { if (r === run) res(v); }, e => { if (r === run) rej(e); })); };
const wait = ms => (early = false, live(new Promise(r => setTimeout(() => document.hidden ? document.addEventListener('visibilitychange', r, { once: true }) : r(), ms))));   // locked, or another app in front: the game holds where it is
const tapped = node => live(new Promise(r => node.addEventListener('pointerdown', r, { once: true })));

/* ---------- the voice: one sentence at a time, never talking over itself ---------- */
const synth = window.speechSynthesis;
const ODD = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
const NICE = ['samantha', 'ava', 'allison', 'susan', 'zoe', 'google uk english female', 'google us english', 'karen', 'moira', 'tessa', 'veena', 'rishi', 'daniel', 'aria', 'jenny', 'zira'];
const voiceList = () => {   // voices made on the device come first: with those, nothing that is spoken leaves it
  const all = (synth ? synth.getVoices() : []).filter(v => /^en[-_]/i.test(v.lang) && !ODD.test(v.name)), local = all.filter(v => v.localService);
  return local.length ? local : all;
};
function bestVoice() {
  const list = voiceList(); if (!list.length) return null;
  const score = v => { const n = v.name.toLowerCase(), i = NICE.findIndex(k => n.includes(k)), fine = /enhanced|premium/.test(n);
    return (i < 0 ? 0 : 20 - i) + (fine ? 30 : 0) + (fine && /IN/.test(v.lang) ? 10 : 0) + (v.localService ? 5 : 0); };   // a high-quality Indian English voice wins if the device has one
  return list.find(v => v.name === S.voice) || list.slice().sort((a, b) => score(b) - score(a))[0];
}
if (synth) synth.getVoices();   // some browsers only load the list after the first ask
let speaking = null;
const YES = ['Yes!', 'Yes!', 'That is right!', 'You got it!', 'Well done!', 'Hooray!'];
function say(text) {            // resolves when the words are finished
  const guide = $('.guide');
  if (text) { early = false; text = text.replace(/^Yes!(?= )/, () => pick(YES)); }   // praised in other words each time
  if (text) $('#bubble').textContent = text = local(text);
  return live(new Promise(res => {
    if (!text) return res();
    const quiet = Math.min(2200, 400 + text.length * 40);          // with no voice: time to read the words instead
    if (!synth || !S.sound || document.hidden) return setTimeout(res, quiet);
    const u = new SpeechSynthesisUtterance(text), v = bestVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = HOST ? 'en-GB' : 'en-US';
    u.rate = S.slow ? .72 : .9; u.pitch = 1.08; u.onstart = () => { spoke = true; };
    let over = false, began = 0;
    const end = () => { if (over) return; over = true; clearTimeout(t); if (speaking === u) guide.classList.remove('talk'); res(); };
    const t = setTimeout(end, 2000 + text.length * 120);   // some browsers never say when they have finished
    u.onend = u.onerror = () => speaking === u && Date.now() - began < 120 ? setTimeout(end, quiet) : end();   // a voice that finishes at once did not speak
    const go = () => { if (speaking !== u) return end(); began = Date.now(); guide.classList.add('talk'); synth.speak(u); };
    speaking = u;                                          // the newest sentence wins; an older one waiting to start gives way
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 70); } else go();   // Safari drops a sentence spoken straight after a cancel
  }));
}
let lastAsk = '';
const ask = t => { lastAsk = t; return say(t); };
let saidAt = 0;
const sayGently = t => { if (Date.now() - saidAt > 2500) { saidAt = Date.now(); say(t); } };   // for hints that could repeat quickly
let cur = null;                                         // the round being played, so that leaving in the middle of it can be recorded
const secs = t => Math.min(180, Math.round((Date.now() - t) / 1000));   // ponytail: a round left open in the background counts as three minutes at most
function stopAll() {
  run++; speaking = null; if (synth) synth.cancel(); $('.guide').classList.remove('talk'); coach(null); if (lifted) lifted.off();
  if (cur) { const w = rec(cur.id); if (cur.q) w.q++; w.s += secs(cur.t); cur = null; save(); }
}

/* ---------- sounds, made on the spot ---------- */
let AC = null;
const audio = () => {                                   // the sound machine of the page, made at the first sound
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!S.sound || !Ctx) return null;
  AC = AC || new Ctx(); if (AC.state !== 'running') AC.resume();
  return AC;
};
try { navigator.audioSession.type = 'playback'; } catch (e) { /* only Safari has this: lets sounds play with the mute switch on */ }
function note(f, t = 0, d = .25, type = 'triangle', vol = .2) {
  if (!audio()) return null;
  const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + d + .05);
  return o;
}
/* iPhone and iPad only let sound and speech start from a finished tap, so wake both on the first taps.
   After a call, another app or a locked screen a device can leave the sound machine stuck: its clock stands still and asking it to go on does nothing.
   Then Jumbo's voice is heard, but no drum and no chime. A clock that has not moved between two taps is thrown away here, and a new machine is made. */
let wakes = 0, spoke = false, clock = [0, -1], remade = 0;
function wake() {
  if (!S.sound) return;
  if (AC && AC.currentTime === clock[1] && Date.now() - clock[0] > 900 && remade++ < 5) { AC.close().catch(() => {}); AC = null; }
  if (audio() && AC.currentTime !== clock[1]) clock = [Date.now(), AC.currentTime];
  if (synth && navigator.maxTouchPoints && wakes++ < 3 && !synth.speaking && !synth.pending) synth.speak(new SpeechSynthesisUtterance(''));   // the first words must be asked for inside a tap
}
for (const k of ['pointerup', 'touchend', 'click']) document.addEventListener(k, wake, true);
const sfx = {
  tap: () => note(700, 0, .07, 'triangle', .1),
  good: () => [523, 659, 784].forEach((f, k) => note(f, k * .09, .32)),
  bad: () => { note(330, 0, .16, 'triangle', .13); note(262, .13, .26, 'triangle', .13); },
  /* a drum: the low body, and the ring of the skin above it. A phone or a laptop plays almost nothing under 300 Hz, so there the ring is what is heard */
  drum: (v = 1, t = 0, f = 220) => { for (const [from, to, d, vol] of [[f, f / 3, .35, .28], [f * 2.3, f * 1.5, .25, .25]]) { const o = note(from, t, d, 'triangle', vol * v); if (o) o.frequency.exponentialRampToValueAtTime(to, AC.currentTime + t + d * .75); } },
  drop: () => { note(392, 0, .12); note(523, .07, .16); },
  pop: () => { const o = note(880, 0, .13, 'square', .09); if (o) o.frequency.exponentialRampToValueAtTime(110, AC.currentTime + .11); },
  win: () => [523, 659, 784, 1047].forEach((f, k) => note(f, k * .11, .45, 'triangle', .22)),
  up: () => [392, 523, 659, 784, 1047, 1319].forEach((f, k) => note(f, k * .085, .42, 'triangle', .2)),
  key: f => { note(f, 0, .9, 'triangle', .28); note(f * 2, 0, .5, 'sine', .1); },   // the octave above, for small speakers
};

/* ---------- little celebrations ---------- */
const PARTY = ['#F0483E', '#FFC83D', '#3FB65F', '#3B8FF0', '#9B6BF2', '#FF8A2B'];
function party(n = 34) {
  for (let k = 0; k < n; k++) {
    const c = el('i'); c.style.cssText = `left:${rand(100)}%;background:${pick(PARTY)};animation-delay:${rand(500)}ms;animation-duration:${1300 + rand(900)}ms`;
    $('#fx').append(c); setTimeout(() => c.remove(), 2800);
  }
}
function sparkAt(x, y, n = 9, far = 110) {
  for (let k = 0; k < n; k++) {
    const c = el('b'), a = Math.PI * 2 * k / n;
    c.style.cssText = `left:${x}px;top:${y}px;background:${pick(PARTY)};--dx:${Math.cos(a) * far}px;--dy:${Math.sin(a) * far}px`;
    $('#fx').append(c); setTimeout(() => c.remove(), 700);
  }
}
function float(n, what, cls = '') {                      // things that rise from the bottom of the screen
  for (let k = 0; k < n; k++) {
    const c = el('u', cls, what()); c.style.cssText = `left:${rand(94)}%;--z:${.6 + Math.random() * .7};animation-delay:${rand(800)}ms;animation-duration:${2300 + rand(1500)}ms`;
    $('#fx').append(c); setTimeout(() => c.remove(), 4800);
  }
}
const AIR = [() => party(46), () => float(15, () => balloon(pick(PARTY))), () => float(24, () => '', 'bubble'), () => float(16, () => STAR, 'gold'),
  () => { for (let k = 0; k < 6; k++) setTimeout(() => { sparkAt(innerWidth * (.12 + Math.random() * .76), innerHeight * (.12 + Math.random() * .5), 14, 140); note(1100 + rand(500), 0, .3, 'triangle', .07); }, k * 330); }];
const CHEERS = ['You did it', 'Hooray', 'Well done', 'Wonderful', 'High five', 'What a star', 'Look at you go'];
async function finale(n) {                               // a level is finished: Jumbo dances, the stars land one after another, and each time something different fills the air
  stage.innerHTML = ''; stage.className = ''; coach(null);
  const box = el('div', 'finale fit', `<div class="jumbo">${JUMBO}</div>${starRow(n, 0)}`); stage.append(box);
  $$('.star.new', box).forEach((s, k) => { s.style.animationDelay = .3 + k * .36 + 's'; note([523, 659, 784][k], .45 + k * .36, .45, 'triangle', .26); });
  await wait(600 + n * 360); box.classList.add('dance'); fresh(AIR, '_air')(); sfx.up();
  await say(fresh(CHEERS, '_cheer') + (S.name && !rand(3) ? `, ${S.name}!` : '!')); await wait(900);
}
function burst(node) { const r = node.getBoundingClientRect(); sparkAt(r.left + r.width / 2, r.top + r.height / 2); }
let deaf = false;                                       // the second tap of a double tap on a level card is not an answer
stage.addEventListener('pointerdown', e => { if (deaf) e.stopImmediatePropagation(); }, true);
/* Every touch does something: an empty part of the page answers with a few sparks. */
stage.addEventListener('pointerdown', e => { if (e.target === stage) { sparkAt(e.clientX, e.clientY, 5, 44); sfx.tap(); } });
/* Things in the scenery that answer a tap with a wiggle and a note. */
function boop(node, sound) { node.classList.remove('boop'); void node.offsetWidth; node.classList.add('boop'); sound(); }
const wobble = node => { node.classList.add('no'); setTimeout(() => node.classList.remove('no'), 550); };

/* ---------- dragging: the picture follows the finger; onDrop says whether it was accepted.
   Children under three tap more than they drag, so a piece that is tapped is lifted up too: the next touch says where it goes. ---------- */
let lifted = null;
function drag(node, onDrop) {
  let sx = 0, sy = 0, x0 = 0, y0 = 0, far = 0, id = null;
  node.classList.add('dragme');
  let lx = 0, still = 0, tilt = 0;
  const lean = dx => {                              // the picture inside trails behind the finger, and swings upright when it stops
    clearTimeout(still); tilt = dx ? clamp(tilt * .7 - dx * .9, -14, 14) : 0;
    for (const k of node.children) k.style.rotate = tilt ? tilt.toFixed(1) + 'deg' : '';
    if (dx) still = setTimeout(lean, 90, 0);
  };
  const land = () => { node.classList.add('landed'); setTimeout(() => node.classList.remove('landed'), 480); };
  node.addEventListener('pointerdown', e => {
    if (node.dataset.done || id !== null) return;
    if (lifted) lifted.off();                       // picked up again: it follows the finger, and no longer waits for a touch
    const m = new DOMMatrix(getComputedStyle(node).transform);     // if it is still gliding home, pick it up where it is
    id = e.pointerId; sx = e.clientX - m.m41; sy = e.clientY - m.m42; x0 = e.clientX; y0 = e.clientY; far = 0; lx = x0;
    try { node.setPointerCapture(id); } catch (err) { /* a touch is captured anyway */ }
    node.classList.add('held'); node.style.transition = 'none'; sfx.tap();
  });
  node.addEventListener('pointermove', e => { if (e.pointerId !== id) return; far = Math.max(far, Math.hypot(e.clientX - x0, e.clientY - y0)); node.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) scale(1.1)`; lean(e.clientX - lx); lx = e.clientX; });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; node.classList.remove('held'); lean(0);
    if (far < 10 && e.type === 'pointerup') {       // a tap, not a drag: it waits, glowing, for a touch on the place it should go
      const r0 = run, off = () => { document.removeEventListener('pointerdown', go, true); node.classList.remove('picked'); if (lifted && lifted.node === node) lifted = null; };
      const go = ev => {
        if (r0 !== run || !node.isConnected || node.dataset.done) return off();
        if (node.contains(ev.target)) return;        // touched again: still lifted up
        off();
        if (ev.target.closest && ev.target.closest('.dragme')) return;   // another piece was touched: that one is lifted up instead
        const r = node.getBoundingClientRect();
        node.style.transform = `translate(${ev.clientX - r.left - r.width / 2}px,${ev.clientY - r.top - r.height / 2}px)`;
        if (onDrop({ x: ev.clientX, y: ev.clientY })) land(); else node.style.transform = '';
      };
      node.style.transition = ''; node.style.transform = ''; if (lifted) lifted.off();
      lifted = { node, off }; node.classList.add('picked'); document.addEventListener('pointerdown', go, true);
      return;
    }
    const r = node.getBoundingClientRect(), p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };   // measured before the glide is switched back on
    node.style.transition = '';
    if (e.type === 'pointercancel' || !r.width || !onDrop(p)) node.style.transform = ''; else land();      // not accepted, or the touch was taken away, or the game was left: glide back
  };
  node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
}
const inside = (p, node, pad = 0) => { const r = node.getBoundingClientRect(); return p.x > r.left - pad && p.x < r.right + pad && p.y > r.top - pad && p.y < r.bottom + pad; };

/* ---------- show me how: a hand acts out the next move, and leaves as soon as a finger touches ---------- */
let coachN = 0, touchAt = 0, hand = null, novice = false;
const centre = n => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
document.addEventListener('pointerdown', () => { touchAt = Date.now(); if (hand) hand.remove(); }, true);
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) touchAt = Date.now(); }, true);
function showHand(m) {                                  // { tap: a thing on the page } or { path: [things or points] } to drag along
  if (hand) hand.remove();
  const h = hand = el('div', 'hand', ICON.hand);
  if (m.tap) { h.classList.add('tap'); m.tap.append(h); h.addEventListener('animationend', () => h.remove()); return; }
  const pts = m.path.map(p => p.nodeType ? centre(p) : p), far = [0];
  for (let k = 1; k < pts.length; k++) far.push(far[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  const all = far[far.length - 1] || 1, at = (p, s) => `translate(${p.x}px, ${p.y}px) scale(${s})`, end = pts[pts.length - 1];
  document.body.append(h);
  h.animate([{ transform: at(pts[0], 1.2), opacity: 0 }, { transform: at(pts[0], .9), opacity: 1, offset: .14 },
    ...pts.slice(1).map((p, k) => ({ transform: at(p, .9), opacity: 1, offset: .14 + .7 * far[k + 1] / all })),
    { transform: at(end, 1.2), opacity: 0 }],
    { duration: clamp(1100 + all * 2.4, 1700, 3400), iterations: 2, easing: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'steps(4, jump-none)' : 'ease-in-out' }).onfinish = () => h.remove();
}
/* move() says what to do next, or nothing. It is acted out at once when `soon`, and again whenever no finger has touched for a while. */
function coach(move, soon, gap = 7000) {
  const n = ++coachN, r = run, began = Date.now(); let shown = 0;
  if (hand) hand.remove();
  if (move) (function tick() {
    if (n !== coachN || r !== run) return;
    if (Date.now() - Math.max(touchAt, shown, began) >= (soon && !shown && touchAt < began ? 1300 : gap)) {
      const m = move(), things = m && (m.tap ? [m.tap] : m.path);
      if (things && things.every(x => x && (!x.nodeType || x.isConnected))) { showHand(m); shown = Date.now(); }
    }
    setTimeout(tick, 400);
  })();
}

/* ---------- tap the right picture: resolves with the number of wrong taps ---------- */
/* A row of pictures alone on the stage has four looks: cards on a table, soap bubbles that float up, a washing line, a train that rolls in. They take turns, so two questions in a row never look the same. */
const LOOKS = { '': 'translateY(34px) rotate(-5deg) scale(.86)', 'lk-bubbles': 'translateY(60vh) scale(.5)', 'lk-line': 'translateY(-80vh)', 'lk-train': 'translateX(110vw)' };
function choose({ prompt, praise, items, cls = '', key }) {   // key: what makes the question the same one again; false: the game itself takes care of that
  if (key !== false) again(key || prompt + items.find(x => x.ok).html);
  return live(new Promise(res => {
    const look = cls || stage.firstElementChild || items.length > 6 ? '' : fresh(Object.keys(LOOKS), '_look'), row = el('div', `choices n${items.length} ${cls || look}`); stage.append(row);
    let wrong = 0, openAt = Date.now() + 500, hinting = false, over = false, asking = S.age < 4, askedAt = 0;   // under four, touches made while Jumbo is still asking are play, not answers
    const right = () => btns[items.findIndex(x => x.ok)];
    const btns = items.map((it, i) => {
      const b = el('button', 'card', it.html); row.append(b);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ transform: LOOKS[look] }, { transform: 'none' }], { duration: look ? 800 : 400, delay: look === 'lk-train' ? 0 : i * 60, easing: look ? 'cubic-bezier(.2, .9, .3, 1)' : 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });   // dealt onto the table one after another; a train rolls in as one
      b.addEventListener('pointerdown', async () => {
        if (over || Date.now() < openAt) return;
        if (asking) return sfx.tap();
        if (it.ok) { over = true; if (!wrong) quick(askedAt ? Date.now() - askedAt : 0); b.classList.add('yes'); sfx.good(); burst(b); await say(praise); return res(wrong); }
        if (hinting) return;                           // the hint is still being said: another wrong tap must not restart it
        wrong++; doubt = Math.max(0, doubt - 2); hinting = true; openAt = Date.now() + 500; wobble(b); sfx.bad();
        say((it.wrong ? it.wrong + ' ' : '') + prompt).then(() => { hinting = false; });
        if (wrong >= 2) { right().classList.add('hint'); showHand({ tap: right() }); }
      });
      return b;
    });
    ask(prompt).then(() => { asking = false; askedAt = Date.now(); });
    coach(() => !over && { tap: right() }, (S.seen.taps = (S.seen.taps || 0) + 1) <= 3, 14000);   // the first three times ever, show that a picture is for tapping
    (async () => {                                     // nothing touched for a while: ask again, then show where to look
      for (let idle = 0, nudges = 0; !over;) {
        const w = wrong; await wait(1000);
        idle = hinting || w !== wrong || $('.guide').classList.contains('talk') ? 0 : idle + 1;
        if (idle >= 7 && !over) { idle = 0; if (nudges++) btns[items.findIndex(x => x.ok)].classList.add('hint'); else say(prompt); }
      }
    })();
  }));
}

/* With few pictures a guess is often right, so a round asks twice there (once with more than four): one lucky tap must not earn a star.
   one() asks a single question on an empty stage and resolves with its wrong taps. */
async function asks(choices, one, times = choices <= 4 ? 2 : 1) {
  let m = 0;
  for (let k = times; k--;) { stage.innerHTML = ''; m += await anew(one); if (k) await wait(300); }
  return m;
}

/* ---------- one game, round after round ---------- */
let t0 = 0, since = 0;                                  // when this sitting began; when the game screen was last opened
const SITTING = 2 * 3600e3;                             // a gap this long starts a new sitting
const timeUp = () => HOST ? HOST.over() : S.cap > 0 && t0 > 0 && Date.now() - t0 > S.cap * 60000 && Date.now() - t0 < SITTING;
const playedToday = () => D().ms + (since ? Date.now() - since : 0);
const dayDone = () => S.dayCap > 0 && playedToday() >= S.dayCap * 60000 + (D().more || 0);   // today's play time is used up: Jumbo sleeps until tomorrow
const STAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z"/></svg>';
const starRow = (n, from = n) => `<span class="stars">${[0, 1, 2].map(i => `<span class="star${i < n ? ' on' : ''}${i >= from && i < n ? ' new' : ''}">${STAR}</span>`).join('')}</span>`;   // stars from `from` up have just been earned
const bars = (n, done) => Array.from({ length: n }, (_, k) => `<i class="${k < done ? 'on' : k === done ? 'now' : ''}"></i>`).join('');   // how far a level, or Today's play, has come
const TURN = 14000;                                     // one turn of Today's play is one round, or two if the first was over this quickly
async function playGame(game, at, turn) {               // plays one level until it is finished, or one turn of Today's play. A game with only one level goes on until the child leaves or the time is up
  const g = G(game.id, game.max), began = Date.now(); if (at == null) at = g.lvl;
  for (let n = 1; ; n++) {
    const was = g.run[at] || { n: 0, c: 0 }, sofar = was.n, clean = was.c;
    stage.innerHTML = ''; stage.className = ''; $('#finish').hidden = true;
    if (!turn) $('#steps').innerHTML = game.max ? bars(ROUNDS, sofar) : '';
    coach(null); novice = g.plays < 3;                   // new to this game: show the move straight away
    if (!kept && doubt < 1) mark = JSON.stringify(S);
    const t = Date.now(); cur = { id: game.id, t, q: game.max > 0 };   // free play has no middle to leave in
    const res = await anew(() => game.play(at)) || {}, bad = res.mistakes || 0;
    rec(game.id).s += secs(t); cur = null; if (!kept) D().rounds++;
    result(game.id, bad, game.max, at);
    if (game.max && res.mistakes != null) learn(game, at, bad);   // a round where nothing can go wrong tells nothing about the child
    lost = kept && bad > 1 ? lost + 1 : 0;
    const over = game.max > 0 && !g.run[at];
    if (turn) { if (over || n > 1 || Date.now() - began > TURN) return; await wait(300); continue; }
    if (over) { $('#steps').innerHTML = bars(ROUNDS, ROUNDS); await finale(Math.max(1, clean + !bad)); }
    else { if (game.max) { $('#steps').innerHTML = bars(ROUNDS, sofar + 1); sfx.drop(); } await wait(600); }
    if (timeUp() || dayDone()) return 'time';
    if (over) return 'done';
  }
}
