'use strict';
/* Play Time games. Each game plays ONE round at the level it is given and reports how many slips there were.
   A level changes one thing at a time, so each step is small. */

const lastOf = {};
const fresh = (pool, key) => { let x; do x = pick(pool); while (pool.length > 1 && x === lastOf[key]); return (lastOf[key] = x); };
const PICS = () => ['animals', 'food', 'home', 'rides'].flatMap(k => THEMES[k].items.slice(0, 9));   // simple pictures with clear outlines
const naming = (th, w) => (th.the ? 'the ' : '') + w;
const art = (th, id) => th.draw ? th.draw(id) : pic(id);
const place = (node, p) => { node.style.left = p.x + 'px'; node.style.top = p.y + 'px'; };

/* ---------- words: taught first, then found among more and more pictures ---------- */
async function teach(th, it) {
  const row = el('div', 'choices n1'), card = el('button', 'card big', art(th, it[0]) + `<b>${cap(it[1])}</b>`);
  row.append(card); stage.append(row); sfx.tap();
  await say(`Look! ${cap(it[1])}!`); await wait(250);
  await say(`Can you say ${it[1]}?`);
  await Promise.race([wait(3000), tapped(card)]);      // time for the child to say it
  W(it[0]).n = 1; WK().nw.push(it[0]); save(); row.remove();
}
function wordsGame(key) {
  const th = THEMES[key], q = th.q || (w => `Find the ${w}!`);
  return { id: 'w_' + key, name: th.name, art: th.icon ? pic(th.icon) : form('star', INK.yellow), group: 'words', max: 4, theme: key,
    play: async lvl => ({ mistakes: await asks([2, 2, 3, 4, 4][lvl], async () => {
      const it = nextWord(th.items, lastOf[key]); lastOf[key] = it[0];
      if (!W(it[0]).n) await teach(th, it);
      const n = [2, 2, 3, 4, 6][lvl] - 1;              // level 0: two pictures ... level 4: six
      let src = th, pool = unlocked(th.items).filter(x => x[0] !== it[0]);
      if (lvl === 0 && !th.draw && !th.q) {            // the first step is easy: the wrong picture is a different kind of thing
        src = THEMES[pick(['animals', 'food', 'home', 'rides'].filter(k => k !== key))]; pool = unlocked(src.items);
      }
      if (pool.length < n) { src = th; pool = th.items.filter(x => x[0] !== it[0]); }
      const items = shuffle([{ html: art(th, it[0]), ok: true }, ...shuffle(pool).slice(0, n).map(o => ({ html: art(src, o[0]), wrong: `That is ${naming(src, o[1])}.` }))]);
      const mistakes = await choose({ prompt: q(it[1]), praise: `Yes! ${cap(it[1])}!`, items });
      grade(it[0], !mistakes);
      return mistakes;
    }) }) };
}

/* ---------- who says moo? ---------- */
const soundsGame = { id: 'sounds', name: 'Who says it?', art: pic('cow'), group: 'think', max: 4,
  play: async lvl => ({ mistakes: await asks([2, 2, 3, 3, 4][lvl], () => {
    const pool = SOUNDS.slice(0, 4 + lvl * 3), t = fresh(pool, 'sounds'), n = [2, 2, 3, 3, 4][lvl];
    const opts = shuffle([t, ...shuffle(pool.filter(x => x !== t)).slice(0, n - 1)]);
    return choose({ prompt: `Who says ${t[1]}?`, praise: `Yes! The ${t[0]} says ${t[1]}!`,
      items: opts.map(o => ({ html: pic(o[0]), ok: o === t, wrong: `The ${o[0]} says ${o[1]}.` })) });
  }) }) };

/* ---------- drag each picture onto its shadow ---------- */
const shadowsGame = { id: 'shadows', name: 'Shadows', art: pic('magnifier'), group: 'think', max: 4,
  play: async lvl => ({ mistakes: await asks(lvl ? 6 : 2, async () => {      // one picture and two shadows would be a coin toss: the first level asks three times
    const [k, n] = [[1, 2], [2, 3], [3, 3], [4, 4], [4, 4]][lvl];                      // pictures to place, shadows shown
    const src = lvl === 4 ? THEMES[pick(['animals', 'rides'])].items.slice(0, 14) : PICS();   // last level: one family, so the shapes are alike
    const set = shuffle(src).slice(0, n), top = el('div', 'row'), bot = el('div', 'row');
    stage.append(top, bot);
    const holes = shuffle(set).map(it => { const h = el('div', 'hole', pic(it[0], 'shade')); h.dataset.id = it[0]; top.append(h); return h; });
    let left = k, mistakes = 0;
    ask(k > 1 ? 'Put each one on its shadow.' : 'Where is its shadow?');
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
const sortGame = { id: 'sort', name: 'Sort', art: pic('basket'), group: 'think', max: 6,
  async play(lvl) {
    const n = [3, 4, 6, 4, 6, 4, 6][lvl]; let bins;
    if (lvl < 3) bins = shuffle(['animals', 'food', 'rides', 'clothes']).slice(0, 2).map(k => ({ title: THEMES[k].name, head: pic(THEMES[k].icon), things: THEMES[k].items.slice(0, 10).map(x => ({ html: pic(x[0]), word: x[1] })) }));
    else if (lvl < 5) bins = shuffle(Object.keys(HUES)).slice(0, 2).map(c => ({ title: cap(c), tint: INK[c], head: blob(c), things: HUES[c].split(' ').map(id => ({ html: pic(id), word: WORD[id] })) }));
    else { const ids = shuffle(PICS()).slice(0, n); bins = [['Big', 96], ['Small', 42]].map(([t, k]) => ({ title: t, head: `<img class="pic" src="img/box.svg" alt="" style="height:${Math.round(k * .7)}%">`, things: ids.map(x => ({ html: sized(x[0], k), word: x[1] })) })); }
    bins.forEach(b => { b.left = shuffle(b.things); });
    const list = shuffle(Array.from({ length: n }, (_, k) => { const b = bins[k % 2]; return { ...(lvl >= 5 ? b.things[k] : b.left.pop()), bin: b }; }));
    stage.className = 'sorting';
    bins.forEach(b => { b.node = el('div', 'bin', `<div class="head">${b.head}<b>${b.title}</b></div><div class="tray"></div>`); if (b.tint) b.node.style.setProperty('--tint', b.tint); });
    const mid = el('div', 'mid'); stage.append(bins[0].node, mid, bins[1].node);
    let mistakes = 0;
    await ask(`${bins[0].title} here. ${bins[1].title} there.`);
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
      await say(lvl >= 5 ? `${t.bin.title}!` : `${cap(t.word)}. ${t.bin.title}!`);
    }
    sfx.win(); await say('All sorted! Well done!');
    return { mistakes: Math.min(mistakes, 3) };
  } };

/* ---------- feed Jumbo: counting by giving one thing at a time ---------- */
const feedGame = { id: 'feed', name: 'Feed Jumbo', art: pic('banana'), group: 'think', max: 4,
  async play(lvl) {
    const n = 1 + rand([2, 3, 3, 4, 5][lvl]), two = lvl >= 2, [fa, fb] = shuffle(FOODS);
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

/* ---------- count by touching; later, pick the number ---------- */
const countGame = { id: 'count', name: 'Count', art: pic('abacus'), group: 'think', max: 5,
  async play(lvl) {
    const n = Math.max(lvl ? 2 : 1, 1 + rand([2, 3, 3, 4, 5, 5][lvl])), c = fresh(COUNTABLES, 'count'), row = el('div', 'choices n' + n);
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
    if (lvl < 3) return { mistakes: 0 };
    row.remove(); stage.append(el('div', 'strip', pic(c[0]).repeat(n)));
    const nums = shuffle([1, 2, 3, 4, 5].filter(k => k !== n)).slice(0, lvl > 3 ? 2 : 1).concat(n);
    const mistakes = await choose({ prompt: `How many ${c[2]}?`, praise: `Yes! ${cap(NUM[n])}!`,
      items: shuffle(nums).map(k => ({ html: `<b class="numeral">${k}</b>`, ok: k === n, wrong: `That is ${NUM[k]}.` })) });
    return { mistakes };
  } };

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
const patternGame = { id: 'patterns', name: 'What comes next?', art: `<span class="mini3">${blob('red')}${blob('blue')}${blob('red')}</span>`, group: 'think', max: 4, age: 3,
  play: async lvl => ({ mistakes: await asks(lvl < 4 ? 2 : 3, async () => {   // few answers to pick from, so a round asks more than once
    const unit = ['AB', 'AB', 'AAB', 'ABB', 'ABC'][lvl].split('');
    const syms = lvl === 0 ? shuffle(['red', 'blue', 'yellow', 'green']).slice(0, 3).map(c => blob(c)) : shuffle(PICS()).slice(0, 3).map(x => pic(x[0]));
    const at = ch => syms[ch.charCodeAt(0) - 65], cut = rand(unit.length), want = at(unit[cut]);
    const strip = el('div', 'strip', [...unit, ...unit, ...unit.slice(0, cut)].map(ch => `<span>${at(ch)}</span>`).join('') + '<span class="q">?</span>');
    stage.append(strip);
    const opts = shuffle(syms.slice(0, new Set(unit).size));
    const mistakes = await choose({ prompt: 'What comes next?', praise: 'Yes! That one comes next!',
      items: opts.map(o => ({ html: o, ok: o === want, wrong: 'Look at the line again.' })) });
    $('.q', strip).outerHTML = `<span class="in">${want}</span>`; await wait(700);
    return mistakes;
  }) }) };

/* ---------- where is it? a picture hides under a box; later the boxes swap places ---------- */
const hideGame = { id: 'hide', name: 'Hide and find', art: pic('box'), group: 'think', max: 4,
  play: async lvl => ({ mistakes: await asks([2, 3, 3, 3, 4][lvl], async () => {
    const [n, swaps] = [[2, 0], [3, 0], [3, 1], [3, 2], [4, 3]][lvl], it = fresh(PICS(), 'hide'), home = rand(n), pos = [...Array(n).keys()];
    const row = el('div', 'boxes'); stage.append(row);
    const slots = pos.map(k => { const s = el('button', 'slot up', (k === home ? pic(it[0], 'prize') : '') + pic('box', 'lid')); row.append(s); return s; });
    const put = () => slots.forEach((s, k) => { s.style.left = (pos[k] + .5) / n * 100 + '%'; });
    put();
    await say(`Look! The ${it[1]}!`); await wait(300);
    slots.forEach(s => s.classList.remove('up')); sfx.drop(); await wait(800);
    for (let k = 0; k < swaps; k++) { const [a, b] = shuffle(pos.map((_, i) => i)); [pos[a], pos[b]] = [pos[b], pos[a]]; put(); sfx.tap(); await wait(900); }
    let mistakes = 0, busy = false;
    ask(`Where is the ${it[1]}?`);
    coach(() => !busy && { tap: slots[home] }, novice, 12000);
    await live(new Promise(res => slots.forEach((s, k) => s.addEventListener('pointerdown', () => {
      if (busy || s.classList.contains('up')) return;
      s.classList.add('up'); busy = true;
      if (k === home) { sfx.good(); burst(s); return res(); }
      mistakes++; sfx.bad(); setTimeout(() => { s.classList.remove('up'); busy = false; }, 900);
    }))));
    await say(`Yes! Here is the ${it[1]}!`);
    return mistakes;
  }) }) };

/* ---------- pairs: look, remember, find two the same ---------- */
const pairsGame = { id: 'pairs', name: 'Pairs', art: `<span class="mini3">${pic('star')}${pic('star')}</span>`, group: 'think', max: 3, age: 3,
  async play(lvl) {
    const n = [2, 3, 4, 6][lvl], set = shuffle(PICS()).slice(0, n), grid = el('div', 'choices n' + n * 2);
    stage.append(grid);
    let open = [], done = 0, miss = 0, busy = true;
    const cards = shuffle([...set, ...set]).map(it => { const c = el('button', 'card flip', `<span class="face">${pic(it[0])}</span>`); c.it = it; grid.append(c); return c; });
    ask('Look carefully. Then find the pairs!');
    await wait(lvl ? 2600 : 3600);
    cards.forEach(c => c.classList.add('down')); sfx.tap(); busy = false;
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
    return { mistakes: Math.max(0, miss - n) };          // a few misses are part of the game
  } };

/* ---------- puzzle: two pieces, then three, four, six ---------- */
const WHOLE = 'apple ball orange cookie sun tomato watermelon lion tiger frog pig cow bear teddy bus car elephant cake cat fish'.split(' ');   // pictures that fill their frame, so no piece is blank
const puzzleGame = { id: 'puzzle', name: 'Puzzle', art: pic('puzzle'), group: 'think', max: 3,
  async play(lvl) {
    const [cols, rows] = [[2, 1], [3, 1], [2, 2], [3, 2]][lvl], id = fresh(WHOLE, 'puzzle'), n = cols * rows;
    const w = stage.clientWidth, h = stage.clientHeight, land = w > h;
    const s = Math.round(land ? Math.min(w * .38, h * .84) : Math.min(w * .8, h * .44)), bx = (w - s) / 2, by = land ? (h - s) / 2 : h * .03;
    const cw = s / cols, ch = s / rows;
    const board = el('div', 'pboard', pic(id)); board.style.cssText = `left:${bx}px;top:${by}px;width:${s}px;height:${s}px`;
    stage.append(board);
    /* Waiting places: beside the board on a wide screen, below it on a tall one, laid out so pieces do not cover each other. */
    const areas = land ? [[14, 10, bx - 28, h - 20], [bx + s + 14, 10, bx - 28, h - 20]] : [[14, by + s + 16, w - 28, h - by - s - 26]];
    const lists = areas.map(([ax, ay, aw, ah]) => {
      const nc = Math.max(1, Math.floor(aw / (cw + 10))), nr = Math.max(1, Math.floor(ah / (ch + 10)));
      return shuffle(Array.from({ length: nc * nr }, (_, k) => ({ x: ax + (aw - nc * cw) / (nc + 1) * (k % nc + 1) + (k % nc) * cw, y: ay + (ah - nr * ch) / (nr + 1) * ((k / nc | 0) + 1) + (k / nc | 0) * ch })));
    });
    const spots = lists[0].flatMap((_, i) => lists.map(l => l[i]));   // take turns between the two sides
    let left = n, mistakes = 0;
    ask('Put the pieces together.');
    coach(() => { const p = $('.ppiece:not([data-done])', stage); return p && { path: [p, p.to()] }; }, novice);
    await live(new Promise(res => shuffle([...Array(n).keys()]).forEach((cell, k) => {
      const c = cell % cols, r = Math.floor(cell / cols), p = el('div', 'ppiece'), at = spots[k % spots.length];
      const tx = bx + c * cw, ty = by + r * ch;        // where this piece belongs
      p.style.cssText = `left:${at.x}px;top:${at.y}px;width:${cw}px;height:${ch}px;background-image:url(img/${id}.svg);background-size:${s}px ${s}px;background-position:${-c * cw}px ${-r * ch}px`;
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
const popGame = { id: 'pop', name: 'Pop!', art: pic('balloon'), group: 'hands', max: 4,
  async play(lvl) {
    const cols = shuffle(['red', 'blue', 'yellow', 'green', 'purple']).slice(0, [3, 2, 3, 3, 4][lvl]), target = lvl ? cols[0] : '';
    const need = lvl > 1 ? 5 : 4 + !lvl, fast = lvl >= 3, size = fast ? 112 : 150;
    let got = 0, mistakes = 0;
    ask(target ? `Pop the ${target} balloons!` : 'Pop the balloons!');
    coach(() => { const b = $$('.bal', stage).find(x => !x.dataset.done && (!target || x.dataset.c === target)); return b && { tap: b }; }, true, 6000);
    const spawn = () => {
      const c = target && Math.random() < .5 ? target : pick(cols), b = el('button', 'bal', balloon(INK[c]));
      b.style.cssText = `left:calc((100% - ${size}px) * ${Math.random().toFixed(2)});width:${size}px;animation-duration:${fast ? 5 : 7}s`; b.dataset.c = c;
      b.addEventListener('pointerdown', () => {
        if (b.dataset.done) return;
        if (target && c !== target) { mistakes++; wobble(b); sfx.bad(); sayGently(`That one is ${c}. Pop the ${target} ones!`); return; }
        b.dataset.done = 1; b.classList.add('popped'); sfx.pop(); burst(b); got++; setTimeout(() => b.remove(), 250);
      });
      b.addEventListener('animationend', e => { if (e.animationName === 'rise') b.remove(); });
      stage.append(b);
    };
    while (got < need) { spawn(); await wait(fast ? 900 : 1300); }
    $$('.bal', stage).forEach(b => b.remove()); sfx.win();
    await say(target ? `You popped the ${target} ones!` : 'Pop, pop, pop! Well done!');
    return { mistakes: Math.min(mistakes, 3) };
  } };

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
const TRIPS = [['car', 'house'], ['bee', 'flower'], ['monkey', 'banana'], ['rocket', 'moon'], ['mouse', 'cheese'], ['rabbit', 'carrot'], ['bird', 'tree'], ['dog', 'ball']];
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
    return { mistakes: 0 };
  } };

/* ---------- join the dots ---------- */
const SHAPES = [
  { n: 'A line!', p: [[.2, .5], [.8, .5]] },
  { n: 'A line!', p: [[.5, .15], [.5, .85]] },
  { n: 'A triangle!', close: 1, p: [[.5, .16], [.82, .8], [.18, .8]] },
  { n: 'A square!', close: 1, p: [[.24, .2], [.76, .2], [.76, .82], [.24, .82]] },
  { n: 'A diamond!', close: 1, p: [[.5, .12], [.82, .5], [.5, .88], [.18, .5]] },
  { n: 'A house!', close: 1, p: [[.5, .12], [.82, .42], [.82, .86], [.18, .86], [.18, .42]] },
];
const dotsGame = { id: 'dots', name: 'Join the dots', art: `<span class="mini3"><i class="d1">1</i><i class="d1">2</i></span>`, group: 'hands', max: SHAPES.length - 1, age: 3,
  async play(lvl) {
    const B = board(), R = Math.max(54, B.s * .085), sh = SHAPES[lvl], pts = sh.p.map(B.map);
    let got = -1, fin = false;
    const ds = pts.map((p, n) => { const d = el('div', 'dot', String(n + 1)); place(d, p); stage.append(d); return d; });
    const paint = finger => {
      B.clear();
      ds.forEach((d, n) => { d.classList.toggle('on', n <= got); d.classList.toggle('next', n === got + 1); });
      if (got < 0) return;
      if (fin && sh.close) { B.x.fillStyle = 'rgba(255,200,61,.4)'; B.x.beginPath(); pts.forEach((p, k) => k ? B.x.lineTo(p.x, p.y) : B.x.moveTo(p.x, p.y)); B.x.fill(); }
      B.path(fin && sh.close ? [...pts, pts[0]] : pts.slice(0, got + 1), 14, '#E5604B');
      if (finger && !fin) B.path([pts[got], finger], 8, 'rgba(229,96,75,.45)');
    };
    paint(); ask('Touch dot one. Then join the dots!');
    coach(() => fin ? null : got < 0 ? { tap: ds[0] } : { path: [ds[got], ds[got + 1]] }, true, 6000);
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
    return { mistakes: 0 };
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
    return { mistakes: 0 };
  } };

/* ---------- music: free play first, then copy one note, two, three ---------- */
const NOTES = [262, 294, 330, 392, 440, 523];
const musicGame = { id: 'music', name: 'Music', art: pic('notes'), group: 'hands', max: 4,
  async play(lvl) {
    const n = [5, 3, 3, 5, 5][lvl], len = [0, 1, 2, 2, 3][lvl], xy = el('div', 'xylo'); stage.append(xy);
    const bars = Array.from({ length: n }, (_, k) => { const b = el('button', 'bar-key'); b.style.cssText = `background:${INK[PENS[k]]};height:${94 - k * 9}%`; xy.append(b); return b; });
    const hit = k => { sfx.key(NOTES[k]); bars[k].classList.remove('ring'); void bars[k].offsetWidth; bars[k].classList.add('ring'); };
    if (!len) {
      let taps = 0; ask('Play some music! Tap the colours.');
      coach(() => taps < 10 && { tap: bars[taps % n] }, true, 6000);
      await live(new Promise(res => bars.forEach((b, k) => b.addEventListener('pointerdown', () => { hit(k); if (++taps === 10) res(); }))));
      await wait(600); sfx.win(); await say('What lovely music!');
      return { mistakes: 0 };
    }
    const seq = Array.from({ length: len }, () => rand(n)); let i = 0, mine = false, mistakes = 0;
    const demo = async () => { mine = false; await say('Listen.'); for (const k of seq) { hit(k); await wait(800); } i = 0; mine = true; ask('Your turn!'); };
    const played = live(new Promise(res => bars.forEach((b, k) => b.addEventListener('pointerdown', () => {
      if (!mine) return;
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
