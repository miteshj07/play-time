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
const FRESH = () => ({ name: '', age: 2, face: '', all: false, cap: 10, dayCap: 20, voice: '', slow: false, sound: true, open: false, setup: false, w: {}, g: {}, days: {}, wk: {}, stickers: [], seen: {}, off: {} });
let S = FRESH();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode: play without saving */ }
if (HOST) {                                             // the page around the games knows the child, the voice, the minutes and where the screen has a notch
  if (HOST.age !== S.age) for (const id in S.g) if (!S.g[id].plays) delete S.g[id];   // games not played yet begin where the new age begins
  Object.assign(S, { name: HOST.name, age: HOST.age, sound: HOST.sound, voice: HOST.voice, setup: true, cap: 0, dayCap: 0 });
  const root = document.documentElement, edges = () => HOST.edges().forEach((v, k) => root.style.setProperty(['--sat', '--sar', '--sab', '--sal'][k], v));
  root.classList.add('hosted'); edges(); addEventListener('resize', () => { edges(); setTimeout(edges, 400); });
}
const save = () => { if (HOST && HOST.test) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };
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
  if (!S.wk[k]) { S.wk[k] = { g: {}, nw: [], miss: {} }; Object.keys(S.wk).sort().slice(0, -8).forEach(old => delete S.wk[old]); }
  return S.wk[k];
}
const rec = id => WK().g[id] || (WK().g[id] = { r: 0, c: 0, m: 0, q: 0, s: 0, up: 0, dn: 0 });   // rounds, clean, messy, left in the middle, seconds, levels up, levels down

/* ---------- words: each has a strength from 0 (new) to 4 (knows it well) ---------- */
const W = id => S.w[id] || (S.w[id] = { s: 0, n: 0, d: '' });
const startWords = () => [3, 4, 10, 14][clamp(S.age, 2, 5) - 2];   // four and five year olds know the easy words already: more are open from the start
/* Words open one at a time: the next arrives only when every word before it is solid (strength 2 or more). */
function unlocked(list) {
  let n = Math.min(list.length, startWords());
  while (n < list.length && list.slice(0, n).every(x => W(x[0]).s >= 2)) n++;
  return list.slice(0, n);
}
function weighted(list, wts) {
  let r = Math.random() * wts.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((r -= wts[i]) < 0) return list[i];
  return list[list.length - 1];
}
/* A word never taught comes first. Otherwise weak words, and words not seen today, come back more often. */
function nextWord(list, lastId) {
  const open = unlocked(list), fresh = open.find(x => !W(x[0]).n);
  if (fresh) return fresh;
  const pool = open.length > 1 ? open.filter(x => x[0] !== lastId) : open;
  return weighted(pool, pool.map(x => 5 - W(x[0]).s + (W(x[0]).d !== day() ? 1 : 0)));
}
function grade(id, clean) { const w = W(id); w.n++; w.d = day(); w.s = clamp(w.s + (clean ? 1 : -1), 0, 4); if (!clean) WK().miss[id] = (WK().miss[id] || 0) + 1; save(); }

/* ---------- levels: a clean round earns one of a level's three stars, and the third star opens the next level.
   Jumbo suggests a level (lvl): the next one after the third star or three clean rounds, the one before after two messy rounds in a row. ---------- */
/* A game says where each age begins (from: [age 2, 3, 4, 5]): an older child skips the first steps, which come back only as a warm-up. */
const startAt = (id, max) => { const g = GAMES.find(x => x.id === id), f = g && g.from; return Math.min(max, f ? f[clamp(S.age, 2, 5) - 2] || 0 : S.age >= 3 && max >= 2 ? 1 : 0); };
function G(id, max = 0) {
  const g = S.g[id] || (S.g[id] = { lvl: startAt(id, max), s0: startAt(id, max), ok: 0, bad: 0, plays: 0 });   // s0: the levels below it were skipped for the child's age, not won
  if (g.lvl < max && g.lvl === topOf(g) && g.st && g.st[g.lvl] === 3) { g.lvl++; g.ok = g.bad = 0; }   // every star was won, and an update has since added levels on top
  return g;
}
/* A child's level 1 is the level they began at. The easier ones below it have no number (0 or less here): Jumbo brings one out as a warm-up when it is needed. */
const numOf = (g, k) => k - (g.s0 || 0) + 1;
const forAge = g => S.all || (g.age || 2) <= S.age || !!(S.g[g.id] || {}).plays;      // a game for older children waits until the age goes up, or a grown-up shows them all; one already played stays on the shelf
const topOf = g => Math.max(g.top || 0, g.lvl);          // the highest level opened so far: it never closes again
const starsOf = (g, k) => k >= (g.s0 || 0) && k < topOf(g) ? 3 : g.st && g.st[k] || 0;
function result(id, mistakes, max, at) {                // at: the level that was played, when it was lifted from the cards
  const g = G(id, max), w = rec(id), here = at == null || at === g.lvl; let step = 0;
  if (at == null) at = g.lvl;
  g.plays++; w.r++;
  if (!mistakes) {
    const st = g.st || (g.st = {}), third = st[at] === 2;
    st[at] = Math.min(3, (st[at] || 0) + 1); w.c++;
    if (here) g.bad = 0;
    if (at < max && (third && at >= g.lvl || here && ++g.ok >= 3)) { g.lvl = at + 1; g.ok = g.bad = 0; step = 1; w.up++; }
  } else if (mistakes >= 2) {
    w.m++;
    if (here) { g.ok = 0; if (++g.bad >= 2 && g.lvl > 0) { g.lvl--; g.bad = 0; step = -1; w.dn++; } }
  } else if (here) g.bad = 0;
  g.top = topOf(g);
  save(); return step;
}

/* ---------- leaving a game cancels everything it was waiting for ---------- */
let run = 0;
const live = p => { const r = run; return new Promise(res => p.then(v => { if (r === run) res(v); })); };
const wait = ms => live(new Promise(r => setTimeout(() => document.hidden ? document.addEventListener('visibilitychange', r, { once: true }) : r(), ms)));   // locked, or another app in front: the game holds where it is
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
function say(text) {            // resolves when the words are finished
  const guide = $('.guide');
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
try { navigator.audioSession.type = 'playback'; } catch (e) { /* only Safari has this: lets sounds play with the mute switch on */ }
function note(f, t = 0, d = .25, type = 'triangle', vol = .2) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!S.sound || !Ctx) return null;
  AC = AC || new Ctx(); if (AC.state !== 'running') AC.resume();
  const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + d + .05);
  return o;
}
/* iPhone and iPad only let sound and speech start from a finished tap, so wake both on the first taps. */
let wakes = 0, spoke = false;
function wake() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!S.sound) return;
  if (Ctx) { AC = AC || new Ctx(); if (AC.state !== 'running') AC.resume(); }
  if (synth && navigator.maxTouchPoints && wakes++ < 3 && !synth.speaking && !synth.pending) synth.speak(new SpeechSynthesisUtterance(''));   // the first words must be asked for inside a tap
}
for (const k of ['pointerup', 'touchend', 'click']) document.addEventListener(k, wake, true);
const sfx = {
  tap: () => note(700, 0, .07, 'triangle', .1),
  good: () => [523, 659, 784].forEach((f, k) => note(f, k * .09, .32)),
  bad: () => { note(233, 0, .16, 'sine', .16); note(196, .13, .26, 'sine', .16); },
  drop: () => { note(392, 0, .12); note(523, .07, .16); },
  pop: () => { const o = note(880, 0, .13, 'square', .09); if (o) o.frequency.exponentialRampToValueAtTime(110, AC.currentTime + .11); },
  win: () => [523, 659, 784, 1047].forEach((f, k) => note(f, k * .11, .45, 'triangle', .22)),
  up: () => [392, 523, 659, 784, 1047, 1319].forEach((f, k) => note(f, k * .085, .42, 'triangle', .2)),
  key: f => note(f, 0, .9, 'triangle', .28),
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
function choose({ prompt, praise, items, cls = '' }) {
  return live(new Promise(res => {
    const row = el('div', `choices n${items.length} ${cls}`); stage.append(row);
    let wrong = 0, openAt = Date.now() + 500, hinting = false, over = false, asking = S.age < 4;   // under four, touches made while Jumbo is still asking are play, not answers
    const right = () => btns[items.findIndex(x => x.ok)];
    const btns = items.map((it, i) => {
      const b = el('button', 'card', it.html); row.append(b);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ transform: 'translateY(34px) rotate(-5deg) scale(.86)' }, { transform: 'none' }], { duration: 400, delay: i * 60, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });   // dealt onto the table, one after another
      b.addEventListener('pointerdown', async () => {
        if (over || Date.now() < openAt) return;
        if (asking) return sfx.tap();
        if (it.ok) { over = true; b.classList.add('yes'); sfx.good(); burst(b); await say(praise); return res(wrong); }
        if (hinting) return;                           // the hint is still being said: another wrong tap must not restart it
        wrong++; hinting = true; openAt = Date.now() + 500; wobble(b); sfx.bad();
        say((it.wrong ? it.wrong + ' ' : '') + prompt).then(() => { hinting = false; });
        if (wrong >= 2) { right().classList.add('hint'); showHand({ tap: right() }); }
      });
      return b;
    });
    ask(prompt).then(() => { asking = false; });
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

/* With two pictures a guess is right half the time, so a round asks three times there (twice with three or four pictures, once with more):
   one lucky tap must not earn a star. one() asks a single question on an empty stage and resolves with its wrong taps. */
async function asks(choices, one) {
  let m = 0;
  for (let k = choices <= 2 ? 3 : choices <= 4 ? 2 : 1; k--;) { stage.innerHTML = ''; m += await one(); if (k) await wait(300); }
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
async function playGame(game, rounds = 0, at) {         // rounds 0: keep going until the child leaves or time is up. at: the level lifted from the cards
  const g = G(game.id, game.max);
  for (let i = 0; !rounds || i < rounds; i++) {
    stage.innerHTML = ''; stage.className = ''; $('#finish').hidden = true;
    const lvl = at == null ? g.lvl : at, had = starsOf(g, lvl);
    if (at != null) $('#steps').innerHTML = starRow(had);   // the level's three stars stay in view while it is played
    coach(null); novice = g.plays < 3;                   // new to this game: show the move straight away
    const t = Date.now(); cur = { id: game.id, t, q: game.max > 0 };   // free play has no middle to leave in
    const res = await game.play(lvl) || {};
    rec(game.id).s += secs(t); cur = null;
    D().rounds++;
    const step = result(game.id, res.mistakes || 0, game.max, lvl), now = starsOf(g, lvl);
    if (at == null && step > 0) { party(); sfx.up(); await say('Wow! You are so good at this. Here comes something new!'); }
    if (at != null && now > had) { $('#steps').innerHTML = starRow(now, had); sfx.drop(); }
    await wait(at != null && now > had ? 900 : 450);
    if ((!rounds || at != null) && (timeUp() || dayDone())) return 'time';
    if (at != null && had < 3 && now === 3) break;        // the third star: back to the cards, where the next level opens
  }
  return 'done';
}
