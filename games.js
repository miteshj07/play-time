'use strict';
/* Play Time games. Each game plays ONE round at the level it is given and reports how many slips there were.
   A level changes one thing at a time, so each step is small. */

const upTo = ([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
const PICS = () => ['animals', 'food', 'home', 'rides'].flatMap(k => THEMES[k].items.slice(0, 9));   // simple pictures with clear outlines
const naming = (th, w) => (th.the ? 'the ' : '') + w;
const art = (th, id) => th.draw ? th.draw(id) : pic(id);
const place = (node, p) => { node.style.left = p.x + 'px'; node.style.top = p.y + 'px'; };

/* ---------- words: taught first, then found among more and more pictures ---------- */
async function teach(th, it) {
  const row = el('div', 'choices n1'), card = el('button', 'card big', art(th, it[0]) + `<b>${cap(local(it[1]))}</b>`);
  row.append(card); stage.append(row); sfx.tap();
  await say(`Look! ${cap(it[1])}!`); await wait(250);
  await say(`Can you say ${it[1]}?`);
  await Promise.race([wait(3000), tapped(card)]);      // time for the child to say it
  W(it[0]).n = 1; WK().nw.push(it[0]); save(); row.remove();
}
const FIND = ['Find the #!', 'Can you find the #?', 'Show me the #!', 'Tap the #!', 'Look for the #!'];
function wordsGame(key) {
  const th = THEMES[key], q = th.q || (w => fresh(FIND, '_find').replace('#', w));
  return { id: 'w_' + key, name: th.name, art: th.icon ? pic(th.icon) : form('star', INK.yellow), group: 'words', max: 7, theme: key,
    play: async lvl => { let k = 0; return { mistakes: await asks([2, 2, 3, 4, 4, 2, 2, 2][lvl], async () => {
      if (lvl > 4) { if (k++) return riddle(key, lvl, k); lvl = 4; }   // from here on: one word as before, so that new words keep coming, then two riddles
      const it = nextWord(th.items);
      if (!W(it[0]).n && rating('words') < 3.5) await teach(th, it);   // a child who is further on is asked straight away
      const n = [2, 2, 3, 4, 6][lvl] - 1;              // level 0: two pictures ... level 4: six
      const other = x => x[0] !== it[0] && !(ALSO[it[0]] || []).includes(x[0]); let src = th, pool = unlocked(th.items).filter(other);
      if (lvl === 0 && !th.draw && !th.q) {            // the first step is easy: the wrong picture is a different kind of thing
        src = THEMES[pick(['animals', 'food', 'home', 'rides'].filter(k => k !== key))]; pool = unlocked(src.items).filter(other);
      }
      if (pool.length < n) { src = th; pool = th.items.filter(other); }
      const items = shuffle([{ html: art(th, it[0]), ok: true }, ...shuffle(pool).slice(0, n).map(o => ({ html: art(src, o[0]), wrong: `That is ${naming(src, o[1])}.` }))]);
      const mistakes = await choose({ prompt: q(it[1]), praise: `Yes! ${cap(it[1])}!`, items, key: false });   // key: nextWord() sees to it that a word does not come back soon
      grade(it[0], !mistakes, th.items);
      return mistakes;
    }, lvl > 4 ? 3 : 2) }; } };
}
/* ---------- riddles, for the top levels of the word games: which one can fly? which one cannot? it has wings, and it cannot fly: which one is it? ---------- */
const sides = c => [[c.yes, c.no, c.s], [c.no, c.yes, c.t]];   // a clue and its opposite: who it is true of, who it is not true of, how it is told
const PAIRS_OF = {};
function twoClues(key) {                                // every pair of clues that needs both: something fits the first and not the second, something else the second and not the first
  if (PAIRS_OF[key]) return PAIRS_OF[key];
  const all = CLUES[key].filter(c => !/^It do/.test(c.s)), out = [];
  all.forEach((c, i) => all.slice(i + 1).forEach(d => sides(c).forEach((a, x) => sides(d).forEach((b, y) => {
    if (x && y || x && !c.n || y && !d.n) return;        // never two "not"s
    const both = a[0].filter(id => b[0].includes(id)), one = a[0].filter(id => b[1].includes(id)), two = b[0].filter(id => a[1].includes(id));
    const others = [...new Set([...a[1], ...b[1]])];
    if (both.length && one.length && two.length && others.length > 2) out.push({ says: x ? [b[2], a[2]] : [a[2], b[2]], both, near: [one, two], others });
  }))));
  return (PAIRS_OF[key] = out);
}
function riddle(key, lvl, k) {
  const th = THEMES[key], draw = id => th.draw && key !== 'colours' ? th.draw(id) : pic(id), the = th.the || key === 'colours' ? 'the ' : '';
  const put = (prompt, id, others, html = draw) => choose({ prompt, praise: `Yes! ${cap(the + WORD[id])}!`, items: shuffle([{ html: html(id), ok: true }, ...others.map(o => ({ html: html(o), wrong: `That is ${the}${WORD[o]}.` }))]) });
  const some = (list, n) => shuffle(list).slice(0, n);
  if (key === 'feelings') {
    if (lvl === 5) { const e = fresh(EVENTS, 'event'); return put(`${e[0]} Which face is that?`, e[1], some(e[2].split(' '), 3)); }
    const t = fresh(TURNS, 'turn'), first = lvl === 7 && k === 2;   // last level: first how it began, so both have to be kept in mind; then how it ended
    return put(`${t[0]} ${t[2]} ${first ? 'How did you feel at the start?' : 'How do you feel now?'}`, t[first ? 1 : 3], [t[first ? 3 : 1], t[4]]);
  }
  if (key === 'colours' && lvl === 5) { const [what, c, not] = fresh(COLOUR_OF, 'colourof'); return put(`What colour is ${what}?`, c, some(th.items.map(x => x[0]).filter(x => x !== c && !not.split(' ').includes(x)), 3), blob); }
  if (key === 'colours' && lvl === 6) {
    const [a, b, c] = fresh(MIXES, 'mix'); stage.append(el('div', 'strip', `<span>${blob(a)}</span><b>+</b><span>${blob(b)}</span>`));
    return put(`Mix ${a} and ${b}. What colour do you get?`, c, [pick([a, b]), ...some(['orange', 'green', 'purple', 'pink', 'brown', 'black'].filter(x => x !== c), 2)], blob);
  }
  if (key === 'shapes' && lvl > 5) {                     // two things to listen for, then three: every wrong card is wrong in just one of them, or in two
    const hue = some(['red', 'blue', 'yellow', 'green', 'purple'], 2), kind = some(th.items.map(x => x[0]), 2), three = lvl === 7;
    const all = [0, 1, 2, 3, 4, 5, 6, 7].slice(0, three ? 8 : 4).map(n => ({ n, c: hue[n & 1], f: kind[n >> 1 & 1], big: !(n & 4) })), t = pick(all);
    const name = x => `${three ? (x.big ? 'big ' : 'small ') : ''}${x.c} ${WORD[x.f]}`, bits = n => [1, 2, 4].filter(b => (n ^ t.n) & b).length;
    const cards = three ? [...all.filter(x => bits(x.n) === 1), ...some(all.filter(x => bits(x.n) === 2), 2), t] : all;
    return choose({ prompt: `Find the ${name(t)}!`, praise: `Yes! The ${name(t)}!`, items: shuffle(cards).map(x => ({ html: three ? `<span class="fit1" style="width:${x.big ? 96 : 50}%">${form(x.f, INK[x.c])}</span>` : form(x.f, INK[x.c]), ok: x === t, wrong: `That is the ${name(x)}.` })) });
  }
  if (lvl === 7) {
    const p = fresh(twoClues(key), key + 7), id = pick(p.both), near = p.near.map(pick), more = some(p.others.filter(o => !near.includes(o)), 1);
    return put(`${p.says[0]}. ${p.says[1]}. Which one is it?`, id, [...near, ...more]);
  }
  const not = lvl === 6, c = fresh(not ? CLUES[key].filter(x => x.n && x.yes.length > 2) : CLUES[key], key + lvl);
  return not ? put(`Which one ${c.n}?`, pick(c.no), some(c.yes, 3)) : put(`Which one ${c.q}?`, pick(c.yes), some(c.no, 3));
}

/* Tap several pictures in the order that was asked. items: [{ html, at }], at: 0 for the first, 1 for the second; none for a picture that was not asked for. */
function inOrder({ prompt, items }) {
  return live(new Promise(res => {
    const row = el('div', 'choices n' + items.length), all = items.filter(x => x.at != null).length; let next = 0, wrong = 0, openAt = Date.now() + 500, tries = 0; stage.append(row);
    items.forEach(it => {
      const b = it.node = el('button', 'card', it.html); row.append(b);
      b.addEventListener('pointerdown', () => {
        if (b.dataset.done || next === all || Date.now() < openAt) return;
        if (it.at === next) {
          b.dataset.done = 1; b.classList.add('counted'); b.append(el('em', 'badge', String(++next))); tries = 0; sfx.good();
          if (next === all) { burst(b); wait(700).then(() => res(wrong)); }
          return;
        }
        wrong++; openAt = Date.now() + 700; wobble(b); sfx.bad(); say(prompt);
        if (++tries >= 2) showHand({ tap: items.find(x => x.at === next).node });
      });
    });
    ask(prompt); coach(() => next < all && { tap: items.find(x => x.at === next).node }, false, 14000);
  }));
}

/* ---------- who says moo? ---------- */
const soundsGame = { id: 'sounds', name: 'Who says it?', art: pic('cow'), group: 'think', max: 7,
  play: async lvl => ({ mistakes: await asks([2, 2, 3, 3, 4, 4, 4, 4][lvl], async () => {
    if (lvl > 4) {                                       // two sounds in a row, then three; last, which animal did not call
      const n = lvl === 5 ? 2 : 3, set = shuffle(SOUNDS).slice(0, 4), order = set.slice(0, n), told = order.map(x => cap(x[1])).join('. ');
      if (lvl < 7) { const m = await inOrder({ prompt: `Listen! ${told}. Tap them in that order!`, items: shuffle(set).map(x => ({ html: pic(x[0]), at: order.includes(x) ? order.indexOf(x) : null })) }); await say(order.map(x => cap(x[0])).join(', ') + '. Well done!'); return m; }
      return choose({ prompt: `Listen! ${told}. Who did not call?`, praise: `Yes! The ${set[3][0]} did not call!`, items: shuffle(set).map(x => ({ html: pic(x[0]), ok: x === set[3], wrong: `The ${x[0]} says ${x[1]}. I heard that one.` })) });
    }
    const pool = SOUNDS.slice(0, 14 + lvl * 3), t = fresh(pool, 'sounds'), n = [2, 2, 3, 3, 4][lvl];
    const opts = shuffle([t, ...shuffle(pool.filter(x => x !== t)).slice(0, n - 1)]);
    return choose({ key: t[1], prompt: fresh(['Who says #?', 'Which one goes #?', 'Listen! #! Who is that?'], '_says').replace('#', t[1]), praise: `Yes! The ${t[0]} says ${t[1]}!`,
      items: opts.map(o => ({ html: pic(o[0]), ok: o === t, wrong: `The ${o[0]} says ${o[1]}.` })) });
  }) }) };

/* ---------- drag each picture onto its shadow ---------- */
const TURNED = 'rocket helicopter cycle key umbrella scissors banana carrot giraffe duck fish butterfly spoon chair rabbit'.split(' ').map(id => [id, WORD[id]]);   // pictures whose outline can still be told when it is turned
const shadowsGame = { id: 'shadows', name: 'Shadows', art: pic('magnifier'), group: 'think', max: 7,
  play: async lvl => ({ mistakes: await asks(lvl ? 6 : 2, async () => {      // one picture and two shadows would be a coin toss: the first level asks three times
    const [k, n] = [[1, 2], [2, 3], [3, 3], [4, 4], [4, 4], [4, 5], [3, 4], [4, 5]][lvl], turned = lvl > 5;   // pictures to place, shadows shown: from the sixth level one shadow is left over
    const src = turned ? TURNED : lvl > 3 ? THEMES[pick(['animals', 'rides'])].items.slice(0, 14).filter(x => x[0] !== 'ambulance') : PICS();   // one family, so the shapes are alike (but an ambulance and a truck throw the same shadow); then shadows that lie upside down, or on their side
    const set = shuffle(src).slice(0, n), top = el('div', 'row'), bot = el('div', 'row');
    stage.append(top, bot);
    const holes = shuffle(set).map(it => { const h = el('div', 'hole', pic(it[0], 'shade')); h.dataset.id = it[0]; if (turned) h.firstChild.style.rotate = (lvl === 6 ? 180 : pick([90, 180, 270])) + 'deg'; top.append(h); return h; });
    if (n > 4) { top.classList.add('five'); bot.classList.add('five'); }
    let left = k, mistakes = 0;
    ask(turned ? 'The shadows are turned round. Put each one on its shadow.' : k > 1 ? 'Put each one on its shadow.' : 'Where is its shadow?');
    coach(() => { const p = $('.piece', bot); return p && { path: [p, holes.find(h => h.dataset.id === p.dataset.id)] }; }, novice);
    await live(new Promise(res => set.slice(0, k).forEach(it => {
      const p = el('div', 'piece', pic(it[0])); p.dataset.id = it[0]; bot.append(p);
      drag(p, pt => {
        const h = holes.find(x => !x.classList.contains('filled') && inside(pt, x, 12));
        if (!h) return false;
        if (h.dataset.id !== it[0]) { mistakes++; sfx.bad(); wobble(h); return false; }
        h.innerHTML = pic(it[0]); h.classList.add('filled'); p.remove(); sfx.drop(); say(cap(it[1]) + '!');
        if (!--left) res();
        return true;
      });
    })));
    await wait(1000); sfx.win(); if (k > 1) await say('You found every shadow!');
    return Math.min(mistakes, 3);
  }) }) };

/* ---------- sort into two bins: first by kind, then by colour, then by size ---------- */
const TOYS = { name: 'Toys', icon: 'teddy', items: ['ball', 'teddy', 'kite', 'drum', 'doll', 'robot', 'yoyo', 'balloon'].map(id => [id, WORD[id]]) };
const twoOf = list => list.flatMap((a, k) => list.slice(k + 1).map(b => [a, b]));   // every way to take two of them
const sortGame = { id: 'sort', name: 'Sort', art: pic('basket'), group: 'think', max: 8,
  async play(lvl) {
    if (lvl > 6) return sortByClue(lvl);
    const n = [3, 4, 6, 4, 6, 4, 6][lvl]; let bins;
    if (lvl < 3) bins = shuffle(fresh(twoOf(['animals', 'food', 'rides', 'clothes', 'toys']), 'sort')).map(k => THEMES[k] || TOYS).map(t => ({ title: t.name, head: pic(t.icon), things: t.items.slice(0, 14).map(x => ({ html: pic(x[0]), word: x[1] })) }));
    else if (lvl < 5) bins = shuffle(fresh(twoOf(Object.keys(HUES)), 'sorthue')).map(c => ({ title: cap(c), tint: INK[c], head: blob(c), things: HUES[c].split(' ').map(id => ({ html: pic(id), word: WORD[id] })) }));
    else { const ids = shuffle(PICS()).slice(0, n); bins = [['Big', 96], ['Small', 42]].map(([t, k]) => ({ title: t, head: `<img class="pic" src="img/box.svg" alt="" style="height:${Math.round(k * .7)}%">`, things: ids.map(x => ({ html: sized(x[0], k), word: x[1] })) })); }
    bins.forEach(b => { b.left = shuffle(b.things); });
    const list = shuffle(Array.from({ length: n }, (_, k) => { const b = bins[k % 2]; return { ...(lvl >= 5 ? b.things[k] : b.left.pop()), bin: b }; }));
    const mistakes = await sortInto(bins, list, t => lvl >= 5 ? `${t.bin.title}!` : `${cap(t.word)}. ${t.bin.title}!`);
    sfx.win(); await say('All sorted! Well done!');
    return { mistakes: Math.min(mistakes, 3) };
  } };
/* the two boxes, and one thing after another that belongs in the left one or the right one */
async function sortInto(bins, list, praise, ask0 = '') {
    stage.className = 'sorting';
    bins.forEach(b => { b.node = el('div', 'bin', `<div class="head">${b.head}<b>${b.title}</b></div><div class="tray"></div>`); if (b.tint) b.node.style.setProperty('--tint', b.tint); });
    const mid = el('div', 'mid'); stage.append(bins[0].node, mid, bins[1].node);
    let mistakes = 0;
    await ask(`${ask0}${bins[0].title} here. ${bins[1].title} there.`);
    for (const t of list) {
      const node = el('div', 'piece', t.html); mid.append(node); say(cap(t.word) + '?');
      coach(() => ({ path: [node, t.bin.node] }), novice && t === list[0]);
      await live(new Promise(res => drag(node, pt => {
        const b = bins.find(x => inside(pt, x.node, 16));
        if (!b) return false;
        if (b !== t.bin) { mistakes++; sfx.bad(); wobble(b.node); return false; }
        res(); return true;
      })));
      node.remove(); $('.tray', t.bin.node).append(el('span', 'mini', t.html)); sfx.drop();
      await say(praise(t));
    }
    return mistakes;
}
/* the top levels: sort by something that has to be known, not seen (can it fly?); then the rule changes, and the same things go another way */
async function sortByClue(lvl) {
  const title = s => cap(s.replace(/^is /, '')), two = lvl === 8;
  const fit = Object.entries(CLUES).filter(([k]) => ['animals', 'food', 'rides', 'home', 'outside'].includes(k)).flatMap(([, l]) => { const ok = l.filter(c => c.n && !/^do /.test(c.q) && c.yes.length > 2 && c.no.length > 2); return ok.flatMap(c => two ? ok.filter(d => d !== c).map(d => [c, d]) : [[c]]); });
  let rules, things = [];
  while (!things.length) {                               // three and three; or four things that split two and two both ways, and not the same way twice
    rules = pick(fit); const [c, d] = rules;
    if (!d) { things = [...shuffle(c.yes).slice(0, 3), ...shuffle(c.no).slice(0, 3)]; continue; }
    const cell = (a, b) => shuffle(a.filter(id => b.includes(id))), four = [cell(c.yes, d.yes), cell(c.yes, d.no), cell(c.no, d.yes), cell(c.no, d.no)];
    if (four.every(l => l.length)) things = four.map(l => l[0]);
  }
  let mistakes = 0;
  for (const [k, c] of rules.entries()) {
    stage.innerHTML = '';
    const bins = [[c.q, c.yes], [c.n, c.no]].map(([q, ids]) => ({ title: title(q), ids, head: pic(shuffle(ids).find(id => !things.includes(id)) || ids[0]) }));
    mistakes += await sortInto(bins, shuffle(things).map(id => ({ html: pic(id), word: WORD[id], bin: bins.find(b => b.ids.includes(id)) })), t => `${cap(t.word)}. ${t.bin.title}!`, k ? 'New rule! ' : '');
    sfx.good(); await wait(500);
  }
  sfx.win(); await say('All sorted! Well done!');
  return { mistakes: Math.min(mistakes, 3) };
}

/* ---------- feed Jumbo: counting by giving one thing at a time ---------- */
const FEED = [[1, 2], [2, 3], [2, 4], [3, 5], [4, 5]];    // how many he wants, from and to: more as the levels go up
const feedGame = { id: 'feed', name: 'Feed Jumbo', art: pic('banana'), group: 'think', max: 8,
  async play(lvl) {
    if (lvl > 4) return feedMore(lvl);
    const n = fresh(upTo(FEED[lvl]), 'feed' + lvl), two = lvl >= 2, fa = fresh(FOODS, 'food'), fb = pick(FOODS.filter(x => x !== fa));
    stage.className = 'feed';
    const eater = el('div', 'eater', `<div class="jumbo">${JUMBO}</div><div class="plate"></div>`), pile = el('div', 'pile'), plate = $('.plate', eater);
    stage.append(eater, pile);
    for (let k = 0; k < n; k++) plate.append(el('i', '', pic(fa[0], 'ghost')));
    let got = 0, mistakes = 0;
    ask(`Jumbo wants ${NUM[n]} ${n > 1 ? fa[2] : fa[1]}.`);
    coach(() => { const p = $('.piece[data-ok]', pile); return got < n && p && { path: [p, $('.jumbo', eater)] }; }, novice);
    await live(new Promise(res => shuffle([...Array(n + 1).fill(fa), ...(two ? [fb, fb] : [])]).forEach(f => {
      const p = el('div', 'piece food', pic(f[0])); if (f === fa) p.dataset.ok = 1; pile.append(p);
      drag(p, pt => {
        if (got >= n || !inside(pt, eater, 10)) return false;
        if (f !== fa) { mistakes++; sfx.bad(); wobble(eater); say(`That is a ${f[1]}. Jumbo wants ${fa[2]}.`); return false; }
        plate.children[got].innerHTML = pic(fa[0]); p.remove(); got++; sfx.drop(); say(cap(NUM[got]) + '!');
        if (got === n) res();
        return true;
      });
    })));
    await wait(800); eater.classList.add('yum'); sfx.win();
    await say(`Yum yum! ${cap(NUM[n])} ${n > 1 ? fa[2] : fa[1]}! Thank you!`);
    return { mistakes: Math.min(mistakes, 3) };
  } };

/* The higher levels: two kinds of food at once; the same with no picture of how many; then the child decides when it is enough and taps the tick; last, some are on the plate already. */
async function feedMore(lvl) {
  const fa = fresh(FOODS, 'food'), [fb, fc] = shuffle(FOODS.filter(x => x !== fa)), own = lvl > 6, all = own ? fresh(upTo(lvl === 7 ? [3, 6] : [4, 7]), 'feed' + lvl) : 0, few = lvl === 8 ? pick(upTo([Math.max(1, all - 4), Math.min(3, all - 2)])) : 0, name = (n, f) => `${NUM[n]} ${n > 1 ? f[2] : f[1]}`;
  const want = own ? [[fa, all]] : [[fa, fresh([1, 2, 3], 'feed' + lvl)], [fb, 2 + rand(2)]];
  const eater = el('div', 'eater', `<div class="jumbo">${JUMBO}</div><div class="plate many"></div>`), pile = el('div', 'pile'), plate = $('.plate', eater), tick = el('button', 'card enough', pic('check'));
  stage.className = 'feed'; stage.append(eater, pile); if (own) eater.append(tick);
  const got = new Map(want.map(([f]) => [f, 0])), spots = want.flatMap(([f, n]) => own ? [] : Array.from({ length: n }, () => { const i = el('i', '', lvl === 5 ? pic(f[0], 'ghost') : ''); i.f = f; plate.append(i); return i; }));
  const serve = f => { const i = own || lvl === 6 ? spots.find(x => !x.full) || plate.appendChild(el('i')) : spots.find(x => x.f === f && !x.full); i.innerHTML = pic(f[0]); i.full = f; got.set(f, got.get(f) + 1); return i; };
  for (let k = 0; k < few; k++) serve(fa);
  const total = want[0][1], short = own ? `Jumbo wants ${name(total, fa)}.` : `Jumbo wants ${want.map(([f, n]) => name(n, f)).join(' and ')}.`;
  const prompt = own ? `${few ? `Jumbo has ${name(few, fa)}. He wants ${NUM[total]}. Give him more,` : `Jumbo wants ${name(total, fa)}. Give them to him,`} then tap the tick!` : short;
  const right = () => want.every(([f, n]) => got.get(f) === n), piece = f => $$('.piece', pile).find(p => p.f === f);
  const next = eater.next = () => { const w = want.find(([f, n]) => got.get(f) < n); return w ? { piece: piece(w[0]) } : own ? { tick } : null; };   // the next right move, for the hand (and the test player)
  let mistakes = 0, over = false;
  await live(new Promise(res => {
    const add = f => {
      const p = el('div', 'piece food', pic(f[0])); p.f = f; pile.append(p);
      drag(p, pt => {
        if (over || !inside(pt, eater, 10) || inside(pt, tick)) return false;
        const w = want.find(x => x[0] === f);
        if (!w || !own && got.get(f) >= w[1]) { mistakes++; sfx.bad(); wobble(eater); say(w ? `That is enough ${f[2]}. ${short}` : `That is a ${f[1]}. ${short}`); return false; }
        p.remove(); serve(f); sfx.drop(); say(`${cap(own ? NUM[got.get(f)] : name(got.get(f), f))}!`);
        if (!own && right()) { over = true; res(); }
        return true;
      });
    };
    shuffle([...want.flatMap(([f, n]) => Array(own ? n - few + 2 : n + 1).fill(f)), ...(own ? [] : [fc, fc])]).forEach(add);
    tick.addEventListener('pointerdown', () => {
      const n = got.get(fa); if (over || n === few && !mistakes) return;   // nothing given yet: a stray touch, not an answer
      if (right()) { over = true; return res(); }
      mistakes++; sfx.bad(); wobble(tick);
      if (n > total) { for (let k = total; k < n; k++) { plate.lastChild.remove(); add(fa); } got.set(fa, total); say(`${cap(name(n, fa))}? That is too many. Now it is ${NUM[total]}. Tap the tick!`); }
      else say(`That is ${NUM[n]}. ${short}`);
    });
    ask(prompt); coach(() => { const m = !over && next(); return m && (m.tick ? { tap: m.tick } : { path: [m.piece, $('.jumbo', eater)] }); }, novice);
  }));
  await wait(800); eater.classList.add('yum'); sfx.win();
  await say(`Yum yum! ${cap(want.map(([f, n]) => name(n, f)).join(' and '))}! Thank you!`);
  return { mistakes: Math.min(mistakes, 3) };
}

/* ---------- count by touching; later, pick the number ---------- */
const COUNT = [[1, 2], [2, 4], [3, 5], [3, 5], [4, 6], [5, 7], [6, 10]];   // how many there are, from and to: every level counts further, or (level three) asks for the number too
const countGame = { id: 'count', name: 'Count', art: pic('abacus'), group: 'think', max: 8,
  async play(lvl) {
    if (lvl > 6) return { mistakes: await asks(3, () => countIn(lvl)) };
    const n = fresh(upTo(COUNT[lvl]), 'count' + lvl), c = fresh(COUNTABLES, 'count'), row = el('div', 'choices n' + n);
    stage.append(row); let got = 0, saying = false;
    ask(n > 1 ? `Count the ${c[2]}! Touch each one.` : `Touch the ${c[1]}.`);
    coach(() => { const b = $('.card:not(.counted)', row); return b && { tap: b }; }, true);
    await live(new Promise(res => { for (let k = 0; k < n; k++) {
      const b = el('button', 'card', pic(c[0])); row.append(b);
      b.addEventListener('pointerdown', () => {
        if (b.dataset.done || saying) return;           // one touch, one number word: wait for the word to finish
        b.dataset.done = 1; b.classList.add('counted'); got++; b.append(el('em', 'badge', String(got)));
        sfx.key(262 * Math.pow(1.122, got * 2)); saying = true;
        say(cap(NUM[got]) + '!').then(() => { saying = false; if (got === n) res(); });
      });
    } }));
    await wait(500); sfx.good(); await say(`${cap(NUM[n])} ${n > 1 ? c[2] : c[1]}!`);
    if (lvl < 3) return {};
    row.remove(); stage.append(el('div', 'strip', pic(c[0]).repeat(n)));
    const nums = lvl === 6 ? nearTo(n) : shuffle([n - 2, n - 1, n + 1, n + 2]).slice(0, lvl > 3 ? 2 : 1).concat(n);
    const mistakes = await choose({ prompt: `How many ${c[2]}?`, praise: `Yes! ${cap(NUM[n])}!`,
      items: shuffle(nums).map(k => ({ html: `<b class="numeral">${k}</b>`, ok: k === n, wrong: `That is ${NUM[k]}.` })) });
    return { mistakes };
  } };

const nearTo = n => { const from = clamp(n - rand(3), 1, 8); return [from, from + 1, from + 2]; };   // three numbers in a row, the right one among them
/* The top levels: count only one kind in a mixed crowd; then two groups, and how many there are altogether. */
function countIn(lvl) {
  const [a, b] = shuffle(COUNTABLES), sum = lvl === 8, n = fresh(upTo(sum ? [4, 9] : [3, 7]), 'count' + lvl), x = sum ? pick(upTo([Math.max(2, n - 4), Math.min(5, n - 1)])) : n, y = sum ? n - x : 3 + rand(2), many = (k, c) => `${NUM[k]} ${k > 1 ? c[2] : c[1]}`;
  const crowd = ids => `<div class="crowd">${ids.map(id => pic(id)).join('')}</div>`;
  stage.append(el('div', 'crowds fit', sum ? crowd(Array(x).fill(a[0])) + '<b>+</b>' + crowd(Array(y).fill(b[0])) : crowd(shuffle([...Array(x).fill(a[0]), ...Array(y).fill(b[0])]))));
  return choose({ cls: 'low', prompt: sum ? `${cap(many(x, a))} and ${many(y, b)}. How many altogether?` : `How many ${a[2]}?`, praise: `Yes! ${cap(sum ? NUM[n] + ' altogether' : many(n, a))}!`,
    items: nearTo(n).map(k => ({ html: `<b class="numeral">${k}</b>`, ok: k === n, wrong: `That is ${NUM[k]}.` })) });
}

/* ---------- opposites: one new pair at a time, shown and named before it is asked ---------- */
const oppGame = { id: 'opposites', name: 'Opposites', art: `<span class="mini3 bs">${pic('ball')}${pic('ball')}</span>`, group: 'think', max: OPP.length - 1,
  play: async lvl => ({ mistakes: await asks(2, async () => {
    const open = OPP.slice(0, lvl + 1), newest = open[lvl], o = S.seen['o_' + newest.a] ? fresh(open, 'opp') : newest;
    const made = o.make(), cards = [{ html: made[0], w: o.a }, { html: made[1], w: o.b }], side = rand(2), want = cards[side], cls = o.wide ? 'wide' : '';
    if (!S.seen['o_' + o.a]) {
      const row = el('div', 'choices n2 ' + cls); stage.append(row);
      const shown = cards.map(c => { const b = el('div', 'card', c.html); row.append(b); return b; });
      for (let k = 0; k < 2; k++) { shown[k].classList.add('glow'); await say(cap(cards[k].w) + '.'); await wait(450); shown[k].classList.remove('glow'); }
      row.remove(); S.seen['o_' + o.a] = 1; save();
    }
    return choose({ prompt: o.q ? o.q[side] : `Which one is ${want.w}?`, praise: `Yes! ${cap(want.w)}!`, cls,
      items: shuffle(cards).map(c => ({ html: c.html, ok: c === want, wrong: o.q ? 'Try the other one.' : `That one is ${c.w}.` })) });
  }) }) };

/* ---------- what comes next? ---------- */
const patternGame = { id: 'patterns', name: 'What comes next?', art: `<span class="mini3">${blob('red')}${blob('blue')}${blob('red')}</span>`, group: 'think', max: 7, age: 3,
  play: async lvl => ({ mistakes: await asks(lvl < 4 ? 2 : 3, async () => {   // few answers to pick from, so a round asks more than once
    if (lvl === 7) {                                     // a line that grows (or shrinks) by one each time
      const from = 1 + rand(2), up = rand(3) > 0, four = [0, 1, 2, 3].map(k => up ? from + k : from + 3 - k), want = four.pop(), others = up ? [want - 1, want === 5 ? 3 : want + 1] : [want + 1, want + 2];
      const line = el('div', 'strip', four.map(k => `<span>${tower(k)}</span>`).join('') + '<span class="q">?</span>'); stage.append(line);
      const m = await choose({ prompt: 'Look how they change! What comes next?', praise: `Yes! One ${up ? 'more' : 'fewer'} each time!`, items: shuffle([want, ...others]).map(k => ({ html: tower(k), ok: k === want, wrong: `That one has ${NUM[k]}. Look at the line again.` })) });
      $('.q', line).outerHTML = `<span class="in">${tower(want)}</span>`; await wait(700); return m;
    }
    const unit = (lvl < 5 ? ['AB', 'AB', 'AAB', 'ABB', 'ABC'][lvl] : lvl === 5 ? pick(['AAB', 'ABB', 'ABC']) : pick(['AABB', 'ABAC', 'ABCB'])).split('');
    const syms = lvl === 0 ? shuffle(['red', 'blue', 'yellow', 'green']).slice(0, 3).map(c => blob(c)) : shuffle(PICS()).slice(0, 3).map(x => pic(x[0]));
    const at = ch => syms[ch.charCodeAt(0) - 65], cut = rand(unit.length), want = at(unit[cut]);
    const cell = ch => `<span>${at(ch)}</span>`, gap = '<span class="q">?</span>', mid = lvl === 5;   // level five: the missing one is in the middle, so the line has to be read from both sides
    const strip = el('div', 'strip', mid ? [...unit, ...unit, ...unit].slice(0, 8).map((ch, k) => k === 3 + cut ? gap : cell(ch)).join('') : [...unit, ...unit, ...unit.slice(0, cut)].slice(lvl === 6 ? cut : 0).map(cell).join('') + gap);
    stage.append(strip);
    const opts = shuffle(syms.slice(0, new Set(unit).size));
    const mistakes = await choose({ prompt: mid ? 'One is missing! Which one?' : 'What comes next?', praise: mid ? 'Yes! That one was missing!' : 'Yes! That one comes next!',
      items: opts.map(o => ({ html: o, ok: o === want, wrong: 'Look at the line again.' })) });
    $('.q', strip).outerHTML = `<span class="in">${want}</span>`; await wait(700);
    return mistakes;
  }) }) };

/* ---------- where is it? a picture hides under a box; later the boxes change places: one slow change first, then more of them, then quicker ---------- */
const HIDES = [[2, 0, 0, 1], [3, 1, 2600, 1], [3, 2, 2100, 1], [3, 3, 1700, 1], [4, 3, 1500, 1], [4, 2, 1600, 2], [4, 3, 1300, 2], [5, 4, 1100, 3]];   // boxes, how often two of them change places, how long one change takes, things to keep in mind
const hideGame = { id: 'hide', name: 'Hide and find', art: pic('box'), group: 'think', max: 7,
  play: async lvl => ({ mistakes: await asks(2, async () => {
    const [n, swaps, ms, held] = HIDES[lvl], pos = [...Array(n).keys()];   // pos[k]: the place where box k stands now
    const it = fresh(PICS(), 'hide'), in_ = [it, ...shuffle(PICS().filter(x => x !== it)).slice(0, held - 1)], homes = shuffle(pos).slice(0, held), home = homes[0], thing = k => in_[homes.indexOf(k)];
    const row = el('div', 'boxes'); if (n > 4) row.style.setProperty('--s', 'min(17.5vw, 30vh)'); stage.append(row);
    const slots = pos.map(k => { const s = el('button', 'slot up', (thing(k) ? pic(thing(k)[0], 'prize') : '') + pic('box', 'lid')); row.append(s); return s; });
    const left = p => (p + .5) / n * 100 + '%', put = () => slots.forEach((s, k) => { s.style.left = left(pos[k]); });
    const glide = (s, from, to, up) => s.animate([...Array(9).keys()].map(t => ({ left: left(from + (to - from) * (1 - Math.cos(t * Math.PI / 8)) / 2), transform: `translateY(${-up * Math.sin(t * Math.PI / 8)}%)`, zIndex: up ? 2 : 1 })), { duration: ms });   // a round arc: one box over the other, so the eye can follow both
    put();
    for (const [k, x] of shuffle(in_).entries()) await say(k ? `And the ${x[1]}!` : `Look! The ${x[1]}!`);
    await wait(300);
    slots.forEach(s => s.classList.remove('up')); sfx.drop(); await wait(800);
    if (swaps) await say(fresh(['Watch the boxes!', 'Keep your eyes on it!', 'Here they go!', 'Do not lose it!'], '_watch'));
    for (let k = 0, last = ''; k < swaps; k++) {
      let a, b; do [a, b] = shuffle([...pos.keys()]); while ('' + [a, b].sort() === last || (!k && a !== home && b !== home));   // the thing asked for moves at once, and the same two never change back
      last = '' + [a, b].sort(); const [x, y] = [pos[a], pos[b]]; [pos[a], pos[b]] = [y, x]; put(); sfx.tap();
      glide(slots[a], x, y, 62); glide(slots[b], y, x, 0); await wait(ms + 250);
    }
    let mistakes = 0, busy = false;
    ask(`Where is the ${it[1]}?`);
    coach(() => !busy && { tap: slots[home] }, novice, 12000);
    await live(new Promise(res => slots.forEach((s, k) => s.addEventListener('pointerdown', () => {
      if (busy || s.classList.contains('up')) return;
      s.classList.add('up'); busy = true;
      if (k === home) { sfx.good(); burst(s); return res(); }
      mistakes++; sfx.bad(); if (thing(k)) sayGently(`That is the ${thing(k)[1]}. Where is the ${it[1]}?`); setTimeout(() => { s.classList.remove('up'); busy = false; }, 900);
    }))));
    await say(`Yes! Here is the ${it[1]}!`);
    return mistakes;
  }) }) };

/* ---------- pairs: look, remember, find two the same ---------- */
const PARTNERS = [['bee', 'honey'], ['cow', 'milk'], ['dog', 'bone'], ['mouse', 'cheese'], ['rabbit', 'carrot'], ['monkey', 'banana'], ['hen', 'egg'], ['foot', 'socks'], ['tooth', 'toothbrush'], ['rain', 'umbrella'], ['lock', 'key'], ['spider', 'web'], ['bird', 'nest']];
const pairsGame = { id: 'pairs', name: 'Pairs', art: `<span class="mini3">${pic('star')}${pic('star')}</span>`, group: 'think', max: 6, age: 3,
  async play(lvl) {
    const n = [2, 3, 4, 6, 4, 4, 4][lvl], blind = lvl === 4;   // the fifth level never shows the cards first; then the two of a pair go together but do not look the same: a bee and its honey, a number and that many stars
    const set = lvl < 5 ? shuffle(PICS()).slice(0, n) : lvl === 5 ? shuffle(PARTNERS).slice(0, n).map(p => [p, `${WORD[p[0]]} and ${WORD[p[1]]}`]) : shuffle([1, 2, 3, 4, 5, 6]).slice(0, n).map((k, i, a) => [[k, pick(['star', 'apple', 'ball'])], NUM[k]]);
    const face = (it, second) => lvl < 5 ? pic(it[0]) : lvl === 5 ? pic(it[0][+second]) : second ? bunch(it[0][1], it[0][0]) : `<b class="numeral">${it[0][0]}</b>`, grid = el('div', 'choices n' + n * 2);
    stage.append(grid);
    let open = [], done = 0, miss = 0, busy = true;
    const cards = shuffle([...set.map(it => [it, false]), ...set.map(it => [it, true])]).map(([it, second]) => { const c = el('button', 'card flip', `<span class="face">${face(it, second)}</span>`); c.it = it; grid.append(c); return c; });
    if (blind) cards.forEach(c => c.classList.add('down'));
    ask(lvl === 6 ? 'Find each number, and the picture with that many!' : lvl === 5 ? 'Find two that go together!' : blind ? 'Turn them over, and find the pairs!' : 'Look carefully. Then find the pairs!');
    if (!blind) { await wait(lvl > 4 ? 5000 : lvl ? 2600 : 3600); cards.forEach(c => c.classList.add('down')); sfx.tap(); }
    busy = false;
    coach(() => { const c = !busy && cards.find(x => x.classList.contains('down')); return c && { tap: c }; }, true);
    await live(new Promise(res => cards.forEach(c => c.addEventListener('pointerdown', () => {
      if (busy || !c.classList.contains('down')) return;
      c.classList.remove('down'); sfx.tap(); open.push(c);
      if (open.length < 2) return;
      const [a, b] = open; open = [];
      if (a.it === b.it) { a.classList.add('yes'); b.classList.add('yes'); sfx.good(); say(cap(a.it[1]) + '!'); if (++done === n) res(); return; }
      miss++; busy = true; setTimeout(() => { a.classList.add('down'); b.classList.add('down'); busy = false; }, 1100);
    }))));
    await wait(900); sfx.win(); await say('You found all the pairs!');
    return { mistakes: Math.max(0, miss - n - +blind) };          // a few misses are part of the game, and one more when the cards were never shown
  } };

/* ---------- puzzle: two pieces, then three, four, six, nine ---------- */
const WHOLE = 'apple ball orange cookie sun tomato watermelon lion tiger frog pig cow bear teddy bus car elephant cake cat fish'.split(' ');   // pictures that fill their frame, so no piece is blank
const NINTHS = 'lion frog bear teddy bus car elephant cow pig tiger cake apple'.split(' ');   // no two of their pieces look the same
const puzzleGame = { id: 'puzzle', name: 'Puzzle', art: pic('puzzle'), group: 'think', max: 6,
  async play(lvl) {
    const [cols, rows] = [[2, 1], [3, 1], [2, 2], [3, 2], [3, 3], [3, 2], [3, 3]][lvl], id = fresh(lvl > 3 ? NINTHS : WHOLE, 'puzzle'), n = cols * rows, blind = lvl > 4;   // the last two: the picture is shown first, then the board is empty
    const w = stage.clientWidth, h = stage.clientHeight, land = w > h;
    let s = Math.round(land ? Math.min(w * .38, h * .84) : Math.min(w * .8, h * .44)), bx, by, cw, ch, spots;
    const lay = () => {
    bx = (w - s) / 2; by = land ? (h - s) / 2 : h * .03; cw = s / cols; ch = s / rows;
    /* Waiting places: beside the board on a wide screen, below it on a tall one, laid out so pieces do not cover each other. */
    const areas = land ? [[14, 10, bx - 28, h - 20], [bx + s + 14, 10, bx - 28, h - 20]] : [[14, by + s + 16, w - 28, h - by - s - 26]];
    const lists = areas.map(([ax, ay, aw, ah]) => {
      const nc = Math.max(1, Math.floor(aw / (cw + 10))), nr = Math.max(1, Math.floor(ah / (ch + 10)));
      return shuffle(Array.from({ length: nc * nr }, (_, k) => ({ x: ax + (aw - nc * cw) / (nc + 1) * (k % nc + 1) + (k % nc) * cw, y: ay + (ah - nr * ch) / (nr + 1) * ((k / nc | 0) + 1) + (k / nc | 0) * ch })));
    });
    spots = lists[0].flatMap((_, i) => lists.map(l => l[i]));   // take turns between the two sides
    };
    lay(); while (spots.length < n && s > 150) { s = Math.round(s * .95); lay(); }   // nine pieces on a small screen: a smaller picture, so that each piece has its own place
    const board = el('div', 'pboard', pic(id)); board.style.cssText = `left:${bx}px;top:${by}px;width:${s}px;height:${s}px`;
    stage.append(board);
    if (blind) { board.classList.add('done'); await ask(`Look at the ${WORD[id]}! Now you make it.`); await wait(900); board.classList.remove('done'); board.classList.add('blind'); }
    let left = n, mistakes = 0;
    ask(blind ? `Make the ${WORD[id]}!` : 'Put the pieces together.');
    coach(() => { const p = $('.ppiece:not([data-done])', stage); return p && { path: [p, p.to()] }; }, novice);
    await live(new Promise(res => shuffle([...Array(n).keys()]).forEach((cell, k) => {
      const c = cell % cols, r = Math.floor(cell / cols), p = el('div', 'ppiece'), at = spots[k % spots.length];
      const tx = bx + c * cw, ty = by + r * ch;        // where this piece belongs
      p.style.cssText = `left:${at.x}px;top:${at.y}px;width:${cw}px;height:${ch}px;background-image:url(${file(id)});background-size:${s}px ${s}px;background-position:${-c * cw}px ${-r * ch}px`;
      stage.append(p);
      p.to = () => { const o = stage.getBoundingClientRect(); return { x: o.left + tx + cw / 2, y: o.top + ty + ch / 2 }; };
      drag(p, pt => {
        const o = stage.getBoundingClientRect();
        if (Math.hypot(pt.x - o.left - (tx + cw / 2), pt.y - o.top - (ty + ch / 2)) > Math.min(cw, ch) * .6) { if (inside(pt, board)) { mistakes++; sfx.bad(); } return false; }
        p.style.transition = 'none'; p.style.left = tx + 'px'; p.style.top = ty + 'px'; p.style.transform = ''; p.dataset.done = 1; sfx.drop();
        if (!--left) res();
        return true;
      });
    })));
    await wait(350); $$('.ppiece', stage).forEach(p => p.remove()); board.classList.add('done'); sfx.win();
    await say(`${cap(WORD[id])}! You made it!`);
    return { mistakes: Math.min(mistakes, 3) };
  } };

/* ---------- pop the balloons: first any, then only one colour, then faster ---------- */
const balloon = c => `<svg viewBox="0 0 100 130"><path d="M50 4C24 4 8 24 8 48c0 26 22 46 42 50 20-4 42-24 42-50C92 24 76 4 50 4z" fill="${c}"/><path d="M44 97h12l-3 9h-6z" fill="${c}"/><path class="tail" d="M50 106q-9 10 2 22" fill="none" stroke="#2B2350" stroke-opacity=".35" stroke-width="2.5"/><ellipse cx="33" cy="32" rx="9" ry="15" fill="#fff" opacity=".45" transform="rotate(-25 33 32)"/></svg>`;
const POPS = { red: ['orange', 'pink'], blue: ['purple'], yellow: ['orange'], green: [], purple: ['blue', 'pink'], orange: ['red', 'yellow'], pink: ['red', 'purple'] };   // the colours, and the ones too near to each to fly beside it
const popGame = { id: 'pop', name: 'Pop!', art: pic('balloon'), group: 'hands', max: 7,
  async play(lvl) {
    if (lvl > 4) return popRule(lvl);
    const first = fresh(Object.keys(POPS), 'pop'), cols = [first, ...shuffle(Object.keys(POPS).filter(c => !POPS[first].includes(c) && c !== first))].slice(0, [3, 2, 3, 3, 4][lvl]), target = lvl ? first : '';
    const need = lvl > 1 ? 5 : 4 + !lvl, [size, rise, gap] = [[160, 8, 1500], [150, 7.4, 1400], [140, 6.8, 1250], [126, 6, 1100], [112, 5.2, 950]][lvl];   // how big, how many seconds on the way up, how long until the next one: a little less at every level
    let got = 0, mistakes = 0;
    ask(target ? `Pop the ${target} balloons!` : 'Pop the balloons!');
    coach(() => { const b = $$('.bal', stage).find(x => !x.dataset.done && (!target || x.dataset.c === target)); return b && { tap: b }; }, true, 6000);
    const spawn = () => {
      const c = target && Math.random() < .5 ? target : pick(cols), b = el('button', 'bal', balloon(INK[c]));
      b.style.cssText = `left:calc((100% - ${size}px) * ${Math.random().toFixed(2)});width:${size}px;animation-duration:${rise}s`; b.dataset.c = c;
      b.addEventListener('pointerdown', () => {
        if (b.dataset.done) return;
        if (target && c !== target) { mistakes++; wobble(b); sfx.bad(); sayGently(`That one is ${c}. Pop the ${target} ones!`); return; }
        b.dataset.done = 1; b.classList.add('popped'); sfx.pop(); burst(b); got++; setTimeout(() => b.remove(), 250);
      });
      b.addEventListener('animationend', e => { if (e.animationName === 'rise') b.remove(); });
      stage.append(b);
    };
    while (got < need) { spawn(); await wait(gap); }
    $$('.bal', stage).forEach(b => b.remove()); sfx.win();
    await say(target ? `You popped the ${target} ones!` : 'Pop, pop, pop! Well done!');
    return { mistakes: Math.min(mistakes, 3) };
  } };

/* The higher levels are about the rule, not about speed: two colours, then every colour but one, then two colours turn by turn. */
async function popRule(lvl) {
  const five = ['red', 'blue', 'yellow', 'green', 'purple'], a = fresh(five, 'pop-a'), b = fresh(five.filter(c => c !== a), 'pop-b'), cols = [a, b, ...shuffle(five.filter(c => c !== a && c !== b)).slice(0, 2)], turns = lvl === 7, need = turns ? 6 : 5; let got = 0, mistakes = 0;
  const ok = c => lvl === 5 ? c === a || c === b : lvl === 6 ? c !== a : c === (got % 2 ? b : a);
  const rule = () => lvl === 5 ? `Pop ${a} and ${b}!` : lvl === 6 ? `Pop them all, but not ${a}!` : `Now ${got % 2 ? b : a}!`;
  ask(turns ? `First ${a}, then ${b}. Then ${a} again, then ${b}!` : rule());
  coach(() => { const n = $$('.bal', stage).find(x => !x.dataset.done && ok(x.dataset.c)); return n && { tap: n }; }, true, 6000);
  const spawn = () => {
    const c = Math.random() < .5 ? pick(cols.filter(ok)) : lvl === 6 ? a : pick(cols), n = el('button', 'bal', balloon(INK[c]));   // half of them are the ones to leave alone, or any tap would do
    n.style.cssText = `left:calc((100% - 120px) * ${Math.random().toFixed(2)});width:120px;animation-duration:7s`; n.dataset.c = c;
    n.addEventListener('pointerdown', () => {
      if (n.dataset.done || got >= need) return;
      if (!ok(c)) { mistakes++; wobble(n); sfx.bad(); sayGently(`That one is ${c}. ${rule()}`); return; }
      n.dataset.done = 1; n.classList.add('popped'); sfx.pop(); burst(n); got++; setTimeout(() => n.remove(), 250);
      if (turns && got < need) say(rule());
    });
    n.addEventListener('animationend', e => { if (e.animationName === 'rise') n.remove(); });
    stage.append(n);
  };
  while (got < need) { spawn(); await wait(1200); }
  $$('.bal', stage).forEach(n => n.remove()); sfx.win();
  await say(lvl === 6 ? `You left the ${a} ones. Well done!` : `You popped ${a} and ${b}!`);
  return { mistakes: Math.min(mistakes, 3) };
}

/* ---------- a canvas that fills the stage, for finger games ---------- */
function board() {
  const c = el('canvas'); stage.append(c);
  const w = stage.clientWidth, h = stage.clientHeight, d = window.devicePixelRatio || 1;
  c.width = w * d; c.height = h * d;
  const x = c.getContext('2d'); x.scale(d, d); x.lineCap = x.lineJoin = 'round';
  const s = Math.min(w, h) * .92;                    // shapes live in a centred square
  const map = p => ({ x: w / 2 + (p[0] - .5) * s, y: h / 2 + (p[1] - .5) * s });
  const at = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const follow = move => {                           // call move() for every touch that is down
    let down = 0;
    c.addEventListener('pointerdown', e => { down++; move(at(e)); });
    c.addEventListener('pointermove', e => {
      if (down && e.pointerType === 'mouse' && !e.buttons) { down = 0; return move(null); }   // the mouse button was let go outside the board
      if (down) move(at(e));
    });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => { down = Math.max(0, down - 1); move(null); });
  };
  const path = (pts, width, colour) => { x.strokeStyle = colour; x.lineWidth = width; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); };
  return { c, x, w, h, s, map, at, follow, path, clear: () => x.clearRect(0, 0, w, h) };
}

/* ---------- tracing: lines first, then corners and curves, the order children learn strokes; then the same on a thinner road ---------- */
const arc = (cx, cy, r, a, b) => Array.from({ length: 41 }, (_, k) => { const t = a + (b - a) * k / 40; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const PATHS = [
  [[.5, .14], [.5, .86]],                               // down
  [[.12, .5], [.88, .5]],                               // across
  [[.18, .2], [.82, .82]],                              // slanting down
  [[.18, .82], [.82, .2]],                              // slanting up
  [[.22, .18], [.22, .8], [.82, .8]],                   // a corner
  [[.1, .3], [.37, .74], [.63, .3], [.9, .74]],         // zigzag
  arc(.5, .72, .36, Math.PI, 2 * Math.PI),              // a hill
  arc(.5, .5, .34, -Math.PI / 2, 1.5 * Math.PI - .5),   // a circle
];
const TRIPS = [['car', 'house'], ['bee', 'flower'], ['monkey', 'banana'], ['rocket', 'moon'], ['mouse', 'cheese'], ['rabbit', 'carrot'], ['bird', 'tree'], ['dog', 'ball'], ['ant', 'cake'], ['spider', 'web'], ['bus', 'school'], ['snail', 'mushroom'], ['fireengine', 'fire'], ['penguin', 'ice'], ['plane', 'cloud'], ['chick', 'hen']];
function dense(pts, step) {      // add points so none are more than `step` apart
  const out = [pts[0]];
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let j = 1; j <= n; j++) out.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n });
  }
  return out;
}
/* move along the path only while the finger is near the next point: no jumping ahead */
function advance(i, pts, p, R) { while (i < pts.length - 1 && Math.hypot(pts[i + 1].x - p.x, pts[i + 1].y - p.y) < R) i++; return i; }
const traceGame = { id: 'trace', name: 'Trace', art: pic('pencil'), group: 'hands', max: 11,
  async play(lvl) {
    const B = board(), thin = lvl >= 8, road = thin ? 46 : 66, R = Math.max(thin ? 42 : 54, B.s * (thin ? .065 : .085));
    const pts = dense(PATHS[thin ? lvl - 4 : lvl].map(B.map), 6), [a, b] = fresh(TRIPS, 'trace');
    const goal = el('div', 'tok', pic(b)), mover = el('div', 'tok pulse', pic(a));
    let i = 0;
    stage.append(goal, mover); place(goal, pts[pts.length - 1]);
    const paint = () => {
      B.clear(); B.path(pts, road + 12, 'rgba(43,35,80,.14)'); B.path(pts, road, '#fff');
      for (let k = 16; k < pts.length - 12; k += 15) {   // arrows on the road show which way to go
        const p = pts[k], q = pts[k + 1];
        B.x.save(); B.x.translate(p.x, p.y); B.x.rotate(Math.atan2(q.y - p.y, q.x - p.x)); B.path([{ x: -8, y: -13 }, { x: 6, y: 0 }, { x: -8, y: 13 }], 8, 'rgba(43,35,80,.32)'); B.x.restore();
      }
      if (i) B.path(pts.slice(0, i + 1), road, '#FFC83D'); place(mover, pts[i]);
    };
    paint(); ask(`Take the ${WORD[a]} to the ${WORD[b]}!`);
    coach(() => {
      if (i === pts.length - 1) return null;
      const o = B.c.getBoundingClientRect(), every = Math.ceil((pts.length - i) / 24);
      return { path: pts.filter((_, k) => k >= i && ((k - i) % every === 0 || k === pts.length - 1)).map(p => ({ x: o.left + p.x, y: o.top + p.y })) };
    }, true, 6000);
    await live(new Promise(res => B.follow(p => {
      if (!p || i === pts.length - 1) return;
      const n = advance(i, pts, p, R);
      if (n === i) return;
      i = n; mover.classList.remove('pulse'); paint();
      if (i === pts.length - 1) res();
    })));
    sfx.win(); burst(goal); await say('You did it!');
    return {};
  } };

/* ---------- join the dots ---------- */
/* three pictures for each level, so that a level's three rounds are three different ones. close: the last dot joins up with the first.
   alone, in the last two levels: the next dot no longer lights up, its number has to be found. No two dots closer than about a quarter of the board, or they touch on a phone. */
const SHAPES = [
  [{ n: 'A line!', p: [[.2, .5], [.8, .5]] }, { n: 'A line!', p: [[.5, .15], [.5, .85]] }, { n: 'A slide!', p: [[.2, .2], [.8, .8]] }],
  [{ n: 'A mountain!', p: [[.15, .8], [.5, .2], [.85, .8]] }, { n: 'The letter V!', p: [[.18, .18], [.5, .82], [.82, .18]] }, { n: 'The letter L!', p: [[.28, .15], [.28, .82], [.78, .82]] }],
  [{ n: 'A triangle!', close: 1, p: [[.5, .16], [.82, .8], [.18, .8]] }, { n: 'A sail!', close: 1, p: [[.26, .12], [.8, .82], [.26, .82]] }, { n: 'A flag!', close: 1, p: [[.2, .16], [.84, .48], [.2, .8]] }],
  [{ n: 'A square!', close: 1, p: [[.24, .2], [.76, .2], [.76, .82], [.24, .82]] }, { n: 'A door!', close: 1, p: [[.3, .08], [.7, .08], [.7, .92], [.3, .92]] }, { n: 'A bowl!', close: 1, p: [[.08, .34], [.92, .34], [.7, .74], [.3, .74]] }],
  [{ n: 'A diamond!', close: 1, p: [[.5, .12], [.82, .5], [.5, .88], [.18, .5]] }, { n: 'A kite!', close: 1, p: [[.5, .08], [.82, .36], [.5, .92], [.18, .36]] }, { n: 'The letter Z!', p: [[.2, .18], [.8, .18], [.2, .82], [.8, .82]] }],
  [{ n: 'A house!', close: 1, p: [[.5, .12], [.82, .42], [.82, .86], [.18, .86], [.18, .42]] }, { n: 'The letter M!', p: [[.14, .85], [.14, .18], [.5, .6], [.86, .18], [.86, .85]] }, { n: 'The letter W!', p: [[.08, .2], [.29, .82], [.5, .34], [.71, .82], [.92, .2]] }],
  [{ n: 'A crown!', p: [[.1, .82], [.1, .24], [.3, .52], [.5, .18], [.7, .52], [.9, .24], [.9, .82], [.5, .82]] }, { n: 'An arrow!', p: [[.06, .36], [.5, .36], [.5, .08], [.94, .5], [.5, .92], [.5, .64], [.06, .64]] },
    { n: 'A tree!', p: [[.5, .06], [.94, .62], [.65, .62], [.65, .92], [.35, .92], [.35, .62], [.06, .62]] }].map(x => ({ ...x, close: 1, alone: 1 })),
  [{ n: 'A star!', p: Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? .2 : .44, a = Math.PI * k / 5 - Math.PI / 2; return [.5 + r * Math.cos(a), .52 + r * Math.sin(a)]; }) },
    { n: 'A castle!', p: [[.06, .9], [.06, .14], [.35, .14], [.35, .44], [.65, .44], [.65, .14], [.94, .14], [.94, .9], [.65, .9], [.35, .9]] },
    { n: 'A rocket!', p: [[.5, .04], [.68, .28], [.68, .6], [.94, .9], [.64, .9], [.36, .9], [.06, .9], [.32, .6], [.32, .28]] }].map(x => ({ ...x, close: 1, alone: 1 })),
];
const dotsGame = { id: 'dots', name: 'Join the dots', art: `<span class="mini3"><i class="d1">1</i><i class="d1">2</i></span>`, group: 'hands', max: SHAPES.length - 1, age: 3,
  async play(lvl) {
    const B = board(), R = Math.max(54, B.s * .085), sh = fresh(SHAPES[lvl], 'dots' + lvl), pts = sh.p.map(B.map);
    let got = -1, fin = false;
    const ds = pts.map((p, n) => { const d = el('div', 'dot', String(n + 1)); place(d, p); stage.append(d); return d; });
    const paint = finger => {
      B.clear();
      ds.forEach((d, n) => { d.classList.toggle('on', n <= got); d.classList.toggle('next', n === got + 1 && (!sh.alone || got < 0)); });
      if (got < 0) return;
      if (fin && sh.close) { B.x.fillStyle = 'rgba(255,200,61,.4)'; B.x.beginPath(); pts.forEach((p, k) => k ? B.x.lineTo(p.x, p.y) : B.x.moveTo(p.x, p.y)); B.x.fill(); }
      B.path(fin && sh.close ? [...pts, pts[0]] : pts.slice(0, got + 1), 14, '#E5604B');
      if (finger && !fin) B.path([pts[got], finger], 8, 'rgba(229,96,75,.45)');
    };
    paint(); ask(sh.alone ? 'Touch dot one. Then find the next number!' : 'Touch dot one. Then join the dots!');
    coach(() => fin ? null : got < 0 ? { tap: ds[0] } : { path: [ds[got], ds[got + 1]] }, true, sh.alone ? 9000 : 6000);
    await live(new Promise(res => B.follow(p => {
      if (fin) return;
      const nx = pts[got + 1];
      if (p && Math.hypot(nx.x - p.x, nx.y - p.y) < R) {
        got++; say(cap(NUM[got + 1]) + '!'); sfx.key(330 + got * 70);
        if (got === pts.length - 1) { fin = true; paint(); return res(); }
      }
      paint(p);
    })));
    await wait(900); sfx.win(); await say(sh.n);
    return {};
  } };

/* ---------- free drawing ---------- */
const PENS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'black'];
const drawGame = { id: 'draw', name: 'Draw', art: pic('crayon'), group: 'hands', max: 0,
  async play() {
    stage.className = 'paper';
    const B = board(), last = {}; let ink = INK.blue, drawn = false;
    const seg = (a, b) => B.path([a, b], 16, ink);
    B.c.addEventListener('pointerdown', e => { const p = B.at(e); last[e.pointerId] = p; seg(p, p); drawn = true; });
    B.c.addEventListener('pointermove', e => { const a = last[e.pointerId]; if (!a) return; const p = B.at(e); seg(a, p); last[e.pointerId] = p; });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) B.c.addEventListener(k, e => { delete last[e.pointerId]; });
    const pal = el('div', 'pal');
    PENS.forEach(c => {
      const b = el('button', 'ink' + (INK[c] === ink ? ' sel' : '')); b.style.background = INK[c];
      b.addEventListener('pointerdown', () => { ink = INK[c]; $$('.ink', pal).forEach(x => x.classList.toggle('sel', x === b)); sfx.tap(); });
      pal.append(b);
    });
    const wipe = el('button', 'ink wipe', 'Wipe'); wipe.addEventListener('pointerdown', B.clear); pal.append(wipe);
    stage.append(pal); ask('Draw anything you like!');
    coach(() => { if (drawn) return null; const o = B.c.getBoundingClientRect(), q = (x, y) => ({ x: o.left + B.w * x, y: o.top + B.h * y }); return { path: [q(.3, .55), q(.42, .35), q(.55, .6), q(.7, .4)] }; }, true);
    $('#finish').hidden = false; await Promise.race([tapped($('#finish')), (async () => { while (!timeUp() && !dayDone()) await wait(5000); })()]);   // a drawing has no end of its own, so the limit ends it
    sfx.win(); party(16); await say('What a lovely picture!');
    return {};
  } };

/* ---------- music: free play first, then copy one note, two, three ---------- */
const NOTES = [262, 294, 330, 392, 440, 523];
const musicGame = { id: 'music', name: 'Music', art: pic('notes'), group: 'hands', max: 7,
  async play(lvl) {
    const n = [5, 3, 3, 5, 5, 5, 3, 3][lvl], len = [0, 1, 2, 2, 3, 4, 2, 3][lvl], ear = lvl > 5, at = k => ear ? [0, 3, 5][k] : k, xy = el('div', 'xylo'); stage.append(xy);
    const bars = Array.from({ length: n }, (_, k) => { const b = el('button', 'bar-key'); b.style.cssText = `background:${INK[PENS[at(k)]]};height:${94 - at(k) * 9}%`; b.f = NOTES[at(k)]; xy.append(b); return b; });
    const hit = (k, dark) => { sfx.key(bars[k].f); if (dark) return; bars[k].classList.remove('ring'); void bars[k].offsetWidth; bars[k].classList.add('ring'); };
    if (!len) {
      let taps = 0; ask('Play some music! Tap the colours.');
      coach(() => taps < 10 && { tap: bars[taps % n] }, true, 6000);
      await live(new Promise(res => bars.forEach((b, k) => b.addEventListener('pointerdown', () => { hit(k); if (++taps === 10) res(); }))));
      await wait(600); sfx.win(); await say('What lovely music!');
      return {};
    }
    const seq = Array.from({ length: len }, () => rand(n)); if (ear && new Set(seq).size < 2) seq[0] = (seq[0] + 1) % n;   // by ear: a high, a middle and a low note, and never the same one all the way
    let i = 0, mine = false, mistakes = 0;
    const demo = async () => { mine = false; const dark = ear && mistakes < 2; if (dark) await say('This time no bar lights up.'); await say('Listen.'); for (const k of seq) { hit(k, dark); await wait(800); } i = 0; mine = true; ask('Your turn!'); };
    const played = live(new Promise(res => bars.forEach((b, k) => b.addEventListener('pointerdown', () => {
      if (!mine) return i === seq.length ? hit(k) : sfx.tap();   // Jumbo's turn: only a tick. Once the tune is done the bars play on
      hit(k);
      if (k === seq[i]) { if (++i === seq.length) { mine = false; res(); } }
      else { mistakes++; mine = false; wobble(b); wait(1000).then(demo); }
    }))));
    coach(() => mine && { tap: bars[seq[i]] }, novice);
    await demo(); await played;
    await wait(600); sfx.win(); await say('You played it!');
    return { mistakes: Math.min(mistakes, 3) };
  } };

const GAMES = [...Object.keys(THEMES).map(wordsGame), soundsGame, shadowsGame, sortGame, feedGame, countGame, oppGame, hideGame, puzzleGame, pairsGame, patternGame, popGame, traceGame, dotsGame, drawGame, musicGame];
/* The shelf each of these sits on, the level each age begins at (ages 2, 3, 4, 5), and what it builds. Newer games (the pack-*.js files) say these themselves. */
const SET = {
  sounds: ['music', [0, 1, 2, 3], 'Listening and animal sounds'], shadows: ['think', [0, 1, 2, 3], 'Matching shapes by eye'], sort: ['think', [0, 1, 3, 4], 'Sorting by kind, colour and size'],
  opposites: ['think', [0, 1, 4, 6], 'Describing words'], puzzle: ['think', [0, 1, 2, 2], 'Fitting parts into a whole'], feed: ['numbers', [0, 1, 3, 4], 'Counting out a number of things'],
  count: ['numbers', [0, 1, 3, 4], 'Counting one by one'], patterns: ['numbers', [0, 0, 1, 3], 'Seeing what repeats'], hide: ['memory', [0, 1, 2, 3], 'Remembering where a thing went'],
  pairs: ['memory', [0, 0, 1, 2], 'Remembering where things are'], pop: ['hands', [0, 1, 2, 3], 'Aiming a finger, and waiting for the right one'], trace: ['hands', [0, 2, 4, 6], 'The strokes that come before writing'],
  dots: ['hands', [0, 0, 2, 3], 'Drawing lines to a target, in number order'], draw: ['hands'], music: ['music', [0, 1, 2, 3], 'Listening and copying a tune'],
};
GAMES.forEach(g => { const [group, from, skill] = SET[g.id] || ['words', [0, 1, 2, 3], 'New words']; Object.assign(g, { group, from, skill }); });
