'use strict';
/* Play Time pack "plan": planning a way, planning steps, turning shapes in the head, copying where things go.
   Maze, Jumbo's path, Fit it, Copy the picture. */
(() => {
  for (const id of ['peanuts', 'rock']) if (!ALL_PICS.includes(id)) ALL_PICS.push(id);
  Object.assign(WORD, { peanuts: 'peanut', rock: 'rock' });

  /* ---------- squares on a small field: a square is one number, and `links` says which squares each one opens onto ---------- */
  const K = (r, c) => r * 8 + c, RC = k => [k >> 3, k & 7];
  const STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1]];                 // up, right, down, left
  const upright = () => stage.clientHeight > stage.clientWidth;
  const gutter = () => Math.max(24, Math.round(stage.clientHeight * .05));   // room kept free under each game: nothing to touch sits on the bottom edge of the screen
  /* ponytail: every game here has two layouts, wide and tall, sized for a tablet either way up and a phone held upright.
     On a phone held on its side the play area is only about 200 px high and things get too small to touch; that wants a lower header in the app first. */
  function route(links, from, to) {                                 // the squares to walk through to get there, nearest first
    const back = new Map([[from, from]]), q = [from];
    for (let i = 0; i < q.length && !back.has(to); i++) for (const n of links.get(q[i])) if (!back.has(n)) { back.set(n, q[i]); q.push(n); }
    const way = [];
    if (back.has(to)) for (let k = to; k !== from; k = back.get(k)) way.unshift(k);
    return way;
  }

  const put = (t, k, u) => { const [r, c] = RC(k); t.style.transform = `translate(${c * u}px,${r * u}px)`; };
  const token = (field, u, cls, html, k) => { const t = el('div', 'pln-tok ' + cls, html); t.style.width = t.style.height = u + 'px'; put(t, k, u); field.append(t); return t; };   // Jumbo, the peanut, a fruit: each lies on a square
  const square = (field, u, k, cls, tag = 'div', html) => { const [r, c] = RC(k), n = el(tag, 'pln-sq ' + cls, html); n.style.cssText = `left:${c * u}px;top:${r * u}px;width:${u}px;height:${u}px`; field.append(n); return n; };

  /* ---------- maze ---------- */
  function grow(n) {                                                // a whole maze: one way, and only one, between any two squares
    const links = new Map([[K(rand(n), rand(n)), []]]), open = [...links.keys()];
    while (open.length) {
      const i = rand(2) ? open.length - 1 : rand(open.length), [r, c] = RC(open[i]);   // half the time carry on from the newest square: lanes with some length, and plenty of forks
      const to = shuffle(STEPS).map(([dr, dc]) => [r + dr, c + dc]).find(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !links.has(K(a, b)));
      if (!to) { open.splice(i, 1); continue; }
      const k = K(to[0], to[1]); links.get(open[i]).push(k); links.set(k, [open[i]]); open.push(k);
    }
    const ends = shuffle(pick([[K(0, 0), K(n - 1, n - 1)], [K(0, n - 1), K(n - 1, 0)]]));   // from one corner to the corner across
    return { links, rows: n, cols: n, start: ends[0], goal: ends[1] };
  }
  function lane(forks, tall, across = 3 + rand(2), down = 2 + rand(2)) {   // one wide lane with one bend (none when `down` is 0), and `forks` short side lanes that end in plain view
    for (;;) {
      const way = [];
      for (let c = 0; c <= across; c++) way.push([0, c]);
      for (let r = 1; r <= down; r++) way.push([r, across]);
      const all = way.slice(), joins = way.slice(1).map((p, i) => [way[i], p]), has = (r, c) => all.some(p => p[0] === r && p[1] === c);
      let fits = true;
      for (const root of shuffle(way.slice(1, -1)).slice(0, forks)) {
        fits = shuffle(STEPS).some(([dr, dc]) => {
          const side = [];
          for (let s = 1, n = 1 + rand(2); s <= n; s++) {
            const r = root[0] + dr * s, c = root[1] + dc * s;
            if (has(r, c) || STEPS.some(([a, b]) => (a !== -dr || b !== -dc) && has(r + a, c + b))) return false;   // a side lane touches nothing but the square it grew from
            side.push([r, c]);
          }
          side.forEach((p, s) => { joins.push([s ? side[s - 1] : root, p]); });
          all.push(...side); return true;
        });
        if (!fits) break;
      }
      const r0 = Math.min(...all.map(p => p[0])), c0 = Math.min(...all.map(p => p[1]));
      const rows = Math.max(...all.map(p => p[0])) - r0 + 1, cols = Math.max(...all.map(p => p[1])) - c0 + 1;
      if (!fits || rows > 4 || cols > 5) continue;
      const fr = rand(2), fc = rand(2);                             // turned over at random, and laid upright on a tall screen
      const key = ([r, c]) => { r = fr ? rows - 1 - (r - r0) : r - r0; c = fc ? cols - 1 - (c - c0) : c - c0; return tall ? K(c, r) : K(r, c); };
      const links = new Map(all.map(p => [key(p), []]));
      joins.forEach(([a, b]) => { links.get(key(a)).push(key(b)); links.get(key(b)).push(key(a)); });
      const ends = shuffle([key(way[0]), key(way[way.length - 1])]);
      return { links, rows: tall ? cols : rows, cols: tall ? rows : cols, start: ends[0], goal: ends[1] };
    }
  }
  const FRUIT = [['banana', 'bananas'], ['mango', 'mangoes'], ['apple', 'apples'], ['pear', 'pears'], ['orange', 'oranges'], ['strawberry', 'strawberries']];
  /* A maze with two gates, each opened by the key of its colour. One gate stands on the way to the peanut; its key lies behind the other gate, and the key to that one lies free.
     So the way has to be thought out from the end: the peanut, this gate, its key, that gate, its key. `todo` is the order it can be done in. */
  function gated(n) {
    for (;;) {
      const m = grow(n), { links, start, goal } = m, all = [...links.keys()], way = route(links, start, goal), last = pick(way.slice(2, -1)); if (last == null) continue;
      const to = new Map(all.map(k => [k, route(links, start, k)])), side = all.filter(k => k !== start && !way.includes(k) && !to.get(k).includes(last));   // the side lanes on the near side of the last gate
      const first = pick(side.filter(k => links.get(k).length > 1)), lone = k => links.get(k).length === 1;
      const far = pick(side.filter(k => lone(k) && to.get(k).includes(first))), near = pick(side.filter(k => lone(k) && !to.get(k).includes(first)));
      if (far != null && near != null) return { ...m, todo: [near, far], gates: [first, last] };
    }
  }
  const LOCKS = [['orange', INK.orange], ['blue', INK.blue]];         // two colours that stay apart for colour-blind eyes
  const KEY = c => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="50" r="20"/><path d="M52 50h40v20M72 50v16"/></g></svg>`;
  const GATE = c => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="14" fill="${c}"/><path d="M26 6v88M74 6v88" stroke="#fff" stroke-opacity=".5" stroke-width="7"/><circle cx="50" cy="42" r="13" fill="#2B2350"/><path d="M50 42 61 76H39Z" fill="#2B2350"/></svg>`;
  const MAZE_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="10" y="10" width="80" height="80" rx="10" fill="#FFFCF3"/><path d="M10 37h27M37 37v26M63 10v27M63 63h27M37 90V63M63 63H50" fill="none" stroke="#2A8F47" stroke-width="7" stroke-linecap="round"/><rect x="10" y="10" width="80" height="80" rx="10" fill="none" stroke="#2A8F47" stroke-width="7"/><circle cx="24" cy="76" r="8" fill="#8EA6EE"/><circle cx="77" cy="24" r="7" fill="#D9A066"/></svg>`;
  const mazeGame = { id: 'maze', name: 'Maze', art: MAZE_ART, group: 'think', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Planning a way through',
    together: ['Lay a winding line of cushions or tape on the floor and walk a toy along it to a snack.', 'Draw a simple maze on paper. Ask your child to find the way with a finger first, then with a crayon.', 'On the way home, stop at a corner and ask: "Which way now?"'],
    async play(lvl) {
      const m = lvl < 3 ? lane(lvl, upright()) : lvl === 8 ? gated(5) : grow([4, 5, 6, 6, 6][lvl - 3]), { links, start, goal } = m;
      const under = gutter(), u = Math.floor(Math.min((stage.clientWidth - 24) / m.cols, (stage.clientHeight - 24 - under) / m.rows, 150));
      const board = el('div', 'pln-maze fit'), sq = new Map();
      board.style.cssText = `width:${m.cols * u}px;height:${m.rows * u}px;margin-bottom:${under}px`;
      let walls = '';
      for (const [k, to] of links) {
        const [r, c] = RC(k); sq.set(k, square(board, u, k, ''));
        STEPS.forEach(([dr, dc], d) => { if (!to.includes(K(r + dr, c + dc))) walls += [`M${c} ${r}h1`, `M${c + 1} ${r}v1`, `M${c} ${r + 1}h1`, `M${c} ${r}v1`][d]; });
      }
      board.insertAdjacentHTML('beforeend', `<svg class="pln-walls" viewBox="0 0 ${m.cols} ${m.rows}" aria-hidden="true"><path d="${walls}"/></svg>`);
      /* Level 6: three fruits to pick up, mostly down side lanes, so the way has to be planned and not only followed. */
      const kind = fresh(FRUIT, 'maze'), main = new Set([start, ...route(links, start, goal)]), fruit = new Map();
      if (lvl === 6) [...shuffle([...links.keys()].filter(k => !main.has(k))), ...shuffle([...main].filter(k => k !== start && k !== goal))].slice(0, 3).forEach(k => fruit.set(k, token(board, u, 'pln-food', pic(kind[0]), k)));
      /* Level 7: three different fruits, each at the end of a lane of its own, to be picked up in the order Jumbo says. Level 8: two keys and two gates. */
      const names = lvl === 7 ? shuffle(FRUIT.map(f => f[0]).filter(id => id !== 'mango')).slice(0, 3) : [];   // no mango: it looks like the orange and like the pear
      const ends = [...links.keys()].filter(k => links.get(k).length === 1 && k !== start && k !== goal), todo = m.todo || shuffle(ends).slice(0, names.length), gates = new Map();
      names.forEach((id, i) => fruit.set(todo[i], token(board, u, 'pln-food', pic(id), todo[i])));
      if (m.gates) m.gates.forEach((k, i) => {
        gates.set(k, { key: todo[i], name: LOCKS[i][0], node: token(board, u, 'pln-gate', GATE(LOCKS[i][1]), k) });
        fruit.set(todo[i], token(board, u, 'pln-food', KEY(LOCKS[i][1]), todo[i]));
      });
      const need = new Set([...main, ...[...gates.keys()].flatMap(k => route(links, start, k)), ...[...fruit.keys()].flatMap(k => route(links, start, k))]);   // every square that is on the way to something
      const nut = token(board, u, 'pln-food', pic('peanuts'), goal), jumbo = token(board, u, 'pln-me', JUMBO, start);
      stage.append(board); sq.get(start).classList.add('pln-been');
      let at = start, turns = 0, slips = 0, got = 0, knock = -1, hush = false, over = false, end;
      const target = () => todo.length ? route(links, at, todo[got] ?? goal) : fruit.size ? [...fruit.keys()].map(k => route(links, at, k)).sort((a, b) => a.length - b.length)[0] : route(links, at, goal);   // the way to the nearest fruit, then to the peanut
      const step = k => {
        if (over || !links.get(at).includes(k)) return;             // not next to him: a shut gate has just stopped him one square before
        const gate = gates.get(k);
        if (gate && fruit.has(gate.key)) {
          if (hush) return;                                         // the finger is still on the gate: Jumbo has said so once
          if (knock !== at) turns++;
          knock = at; hush = true; sfx.bad(); wobble(gate.node.firstElementChild); return sayGently(`This gate is shut. Find the ${gate.name} key!`);
        }
        if (gate) { gates.delete(k); gate.node.classList.add('pln-gone'); say(`The ${gate.name} gate is open!`); }
        knock = -1;
        if (need.has(at) && !need.has(k)) turns++;                 // a wrong turn: off the way, into a lane that leads nowhere
        at = k; put(jumbo, k, u); sq.get(k).classList.add('pln-been'); sfx.tap();
        const f = fruit.get(k);
        if (f && names.length && k !== todo[got]) {                 // a fruit out of its turn stays where it is
          slips++; sfx.bad(); wobble(f.firstElementChild); say(`Not yet. ${got ? 'Next' : 'First'}, the ${names[got]}!`);
          if (slips > 1) showHand({ path: [k, ...target().slice(0, 3)].map(x => sq.get(x)) });
          return;
        }
        if (f && todo.length) {
          fruit.delete(k); f.classList.add('pln-gone'); got++; sfx.drop();
          say(names.length ? `${cap(names[got - 1])}!${got === 3 ? ' Now the peanut!' : ''}` : `The ${LOCKS[got - 1][0]} key!`);
        } else if (f) { fruit.delete(k); f.classList.add('pln-gone'); got++; sfx.drop(); say(got < 3 ? cap(NUM[got]) + '!' : `Three! Three ${kind[1]}. Now the peanut!`); }
        if (k !== goal) {
          if (links.get(k).length === 1 && !need.has(k)) { sayGently('No way through here. Go back!'); if (turns > 1) showHand({ path: [k, ...target().slice(0, 3)].map(x => sq.get(x)) }); }   // after two wrong turns, the hand shows the way back
          return;
        }
        if (fruit.size) return sayGently(`First pick up the ${names.length ? 'fruit' : kind[1]}!`);
        over = true; end();
      };
      /* Jumbo goes to the square under the finger when it is the next one along an open lane (or the one after: a finger cuts corners). */
      const reach = (p, mid) => {
        const o = board.getBoundingClientRect(), x = (p.x - o.left) / u, y = (p.y - o.top) / u, k = K(Math.floor(y), Math.floor(x));
        if (x < 0 || y < 0 || x >= m.cols || !links.has(k) || k === at) return;
        if (Math.abs(x % 1 - .5) > mid || Math.abs(y % 1 - .5) > mid) return;   // a finger resting on the line between two squares does not flick him to and fro
        const way = route(links, at, k);
        if (way.length <= 2) way.forEach(step);
      };
      const last = {};
      board.addEventListener('pointerdown', e => { hush = false; reach(last[e.pointerId] = { x: e.clientX, y: e.clientY }, .5); });
      board.addEventListener('pointermove', e => {
        const a = last[e.pointerId]; if (!a) return;
        if (e.pointerType === 'mouse' && !e.buttons) { delete last[e.pointerId]; return; }
        const b = { x: e.clientX, y: e.clientY }, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (u / 4)));
        for (let i = 1; i <= n; i++) reach({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, .4);   // every square the finger crossed, in order
        last[e.pointerId] = b;
      });
      for (const t of ['pointerup', 'pointercancel']) board.addEventListener(t, e => { delete last[e.pointerId]; });   // lifting the finger leaves Jumbo where he is
      board.next = () => over ? null : sq.get(target()[0]);        // for the pointing hand and the test player
      board.gate = () => links.get(at).filter(k => gates.has(k) && fruit.has(gates.get(k).key)).map(k => sq.get(k))[0];   // a shut gate beside him
      board.early = () => names.length && got < 2 ? sq.get(route(links, at, todo[got + 1])[0]) : null;   // the way to a fruit whose turn has not come
      board.slips = () => slips;
      board.stray = () => { const k = !over && need.has(at) && links.get(at).find(x => !need.has(x)); return k ? sq.get(k) : null; };
      board.here = () => sq.get(at); board.goal = sq.get(goal);
      board.shut = () => { const [r, c] = RC(at); return STEPS.map(([dr, dc]) => K(r + dr, c + dc)).filter(k => links.has(k) && !links.get(at).includes(k)).map(k => sq.get(k)); };   // the squares next to him behind a hedge: the test player checks that he cannot be sent through
      ask(lvl === 6 ? `Pick up three ${kind[1]}. Then take Jumbo to the peanut!` : lvl === 7 ? `First the ${names[0]}, then the ${names[1]}, then the ${names[2]}. Then the peanut!`
        : lvl === 8 ? 'Each key opens the gate of its own colour. Take Jumbo to the peanut!' : 'Take Jumbo to the peanut!');
      coach(() => over ? null : { path: [at, ...target().slice(0, 3)].map(k => sq.get(k)) }, novice, 9000);
      await live(new Promise(res => { end = res; }));
      nut.classList.add('pln-gone'); jumbo.classList.add('yum'); sfx.win(); burst(sq.get(goal));
      await say(lvl === 6 ? `Yum! Three ${kind[1]} and the peanut!` : lvl === 7 ? `Yum! The ${names[0]}, the ${names[1]}, the ${names[2]}, and the peanut!` : lvl === 8 ? 'Yum! You opened both gates!' : 'Yum! Jumbo found the peanut!');
      return { mistakes: Math.min(3, clamp(turns - [0, 0, 0, 1, 1, 2, 2, 2, 2][lvl], 0, 3) + slips) };   // in a real maze, a look down one wrong lane is part of finding the way
    } };

  /* ---------- Jumbo's path: arrows that walk him, first one tap at a time, then as a plan laid out before he moves ---------- */
  const WAY = ['up', 'right', 'down', 'left'], TINT = [INK.blue, INK.orange, INK.purple, INK.pink];   // each arrow has its own colour: none is green, the colour of the go button
  const arrow = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><path transform="rotate(${d * 90} 50 50)" d="M50 13 87 52H64v35H36V52H13Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>`;
  const hop = (k, d) => { const [r, c] = RC(k); return K(r + STEPS[d][0], c + STEPS[d][1]); };
  function yard(rock) {                                             // three squares by three; with a rock in the middle, Jumbo and the peanut face each other across it
    const stone = rock ? K(1, 1) : -1, links = new Map(), turn = rand(2), far = rand(2) * 2, at = (r, c) => turn ? K(c, r) : K(r, c);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (K(r, c) !== stone)
      links.set(K(r, c), STEPS.map(([a, b]) => [r + a, c + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < 3 && b < 3 && K(a, b) !== stone).map(([a, b]) => K(a, b)));
    return { links, rows: 3, cols: 3, rocks: rock ? [stone] : [], start: rock ? at(1, far) : K(rand(3), rand(3)), goal: at(1, 2 - far) };
  }
  function stroll(links, from, n) {                                 // n steps over fresh squares, with a turn somewhere
    for (;;) {
      const seen = new Set([from]), ds = [];
      for (let k = from; ds.length < n;) { const d = pick([0, 1, 2, 3].filter(x => links.get(k).includes(hop(k, x)) && !seen.has(hop(k, x)))); if (d == null) break; k = hop(k, d); seen.add(k); ds.push(d); }
      if (ds.length === n && new Set(ds).size > 1) return ds;
    }
  }
  const PATH_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="29" width="42" height="42" rx="10" fill="${TINT[1]}"/><path d="M14 44h14V35l15 15-15 15v-9H14z" fill="#fff"/><rect x="53" y="29" width="42" height="42" rx="10" fill="${TINT[2]}"/><path d="M68 37h12v14h9L74 66 59 51h9z" fill="#fff"/></svg>`;
  const pathGame = { id: 'path', name: "Jumbo's path", art: PATH_ART, group: 'think', max: 6, age: 4, from: [0, 0, 0, 2], skill: 'Planning steps ahead',
    together: ['Play robots: your child steers you to a toy with one order at a time: "forward", "turn", "stop".', 'Draw arrows on three scraps of paper. Lay them in a row, then walk the way they point, one step for each.', 'Ask your child to tell teddy the way from the sofa to the door, one step at a time.'],
    async play(lvl) {
      const read = lvl === 6, plans = lvl > 2 && !read, bend = lvl % 3 === 1, W = stage.clientWidth - 24, H = stage.clientHeight - 24, wide = W > H;
      /* A line, a line with one bend, or a yard with a rock: tapped step by step at levels 0 to 2, planned at 3 to 5. On a tall screen the long side lies across. */
      const room = wide ? W * .53 : W, five = !plans || (room - 48) / 5 >= 64;   // room: the width the row of cards may take. Five cards are asked for only where five fit at a size a finger can hit
      const m = read || lvl % 3 === 2 ? yard(!read) : lane(0, wide && rand(2), bend ? 2 + (five ? rand(2) : 0) : lvl ? 3 : 3 + rand(2), bend ? 2 : 0);
      const { links, start } = m, cards = read ? stroll(links, start, 4) : [], goal = read ? cards.reduce(hop, start) : m.goal;
      const far = k => route(links, k, goal).length, n = read ? cards.length : plans ? far(start) : 0;   // n: the places in the row of arrow cards
      const way = [start, ...route(links, start, goal)], dirs = read ? [] : lvl > 1 ? [0, 1, 2, 3] : [0, 1, 2, 3].filter(d => way.some((k, i) => i && hop(way[i - 1], d) === k));   // at the first two levels, only the arrows that are needed
      /* Sizes: b an arrow button, s a card, u a square. Wide: the field on the left, cards and buttons on the right. Tall: field, cards, buttons, and room left under the lowest button. */
      const under = gutter();
      const b = Math.floor(wide ? Math.min(120, (W * .42 - 16) / 3, (H - under - (n ? 116 : 0) - 16) / 3) : clamp(Math.min((W - 16) / 3, (H * .38 - 16) / 3), 64, 120));
      const s = Math.floor(Math.min(96, wide || read ? 120 : b, (room - 16 - (n - 1) * 8) / (n || 1)));
      const beside = Math.max(read ? 0 : 3 * b + 16, n ? n * s + (n - 1) * 8 + 16 : 0);   // on a wide screen: the width of the cards and buttons beside the field
      const u = Math.floor(wide ? Math.min((W - beside - 28) / m.cols, (H - under) / m.rows, 150) : Math.min(W / m.cols, (H - under - (read ? 0 : 3 * b + 30) - (n ? s + 30 : 0)) / m.rows, 150));
      const box = el('div', 'pln-path fit' + (wide ? ' pln-wide' : '')), field = el('div', 'pln-field'), side = el('div', 'pln-side'), row = el('div', 'pln-plan'), pad = el('div', 'pln-pad');
      box.style.cssText = `--b:${b}px;--s:${s}px;padding-bottom:${under}px`; field.style.cssText = `width:${m.cols * u}px;height:${m.rows * u}px`;
      const sq = new Map([...links.keys()].map(k => [k, square(field, u, k, 'pln-stone', read ? 'button' : 'div')]));
      (m.rocks || []).forEach(k => square(field, u, k, 'pln-stone pln-rock', 'div', pic('rock')));
      const nut = token(field, u, 'pln-food' + (read ? ' pln-gone' : ''), pic('peanuts'), goal), jumbo = token(field, u, 'pln-me', JUMBO, start);   // when the plan is only read, the peanut shows at the end
      if (n) side.append(row);
      if (!read) side.append(pad);
      box.append(field, side); stage.append(box);
      let at = start, slips = 0, over = false, busy = false, end;
      const plan = read ? cards.slice() : Array(n).fill(-1);
      const good = (k, d, left) => { const to = hop(k, d); return links.get(k).includes(to) && far(to) <= left ? to : -1; };   // a step that still leaves a way to the peanut in `left` more steps
      const slots = plan.map(() => { const x = el(plans ? 'button' : 'div', 'pln-slot'); row.append(x); return x; });
      const show = i => { slots[i].innerHTML = plan[i] < 0 ? '' : `<i class="pln-card" style="background-color:${TINT[plan[i]]}">${arrow(plan[i])}</i>`; slots.forEach((x, j) => x.classList.toggle('pln-next', j === plan.indexOf(-1))); };
      plan.forEach((_, i) => show(i));
      const keys = dirs.map(d => { const x = el('button', 'pln-key', arrow(d)); x.d = d; x.setAttribute('aria-label', WAY[d]); x.style.cssText = `grid-area:${'urdl'[d]};background-color:${TINT[d]}`; pad.append(x); return x; });
      const go = el('button', 'pln-go', '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M36 24 78 50 36 76Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>');
      go.setAttribute('aria-label', 'go');
      if (plans) pad.append(go);
      const want = () => {                                          // the next right touch, for the pointing hand and the test player: a square, an arrow, a card to take out, or the go button
        if (over || busy) return null;
        if (read) return sq.get(goal);
        if (!plans) return keys.find(x => good(at, x.d, far(at) - 1) >= 0);
        for (let i = 0, k = start; i < n; i++) {
          if (plan[i] < 0) return keys.find(x => good(k, x.d, n - 1 - i) >= 0);
          if ((k = good(k, plan[i], n - 1 - i)) < 0) return slots[i];
        }
        return go;
      };
      const calm = () => $$('.pln-hint', box).forEach(x => x.classList.remove('pln-hint'));
      const help = () => { const t = slips > 1 && want(); if (t) { t.classList.add('pln-hint'); showHand({ tap: t }); } };   // after two slips, show the answer
      const bump = () => { sfx.bad(); wobble(jumbo.firstElementChild); };
      const stride = async (i, k) => { slots[i].classList.add('pln-on'); put(jumbo, k, u); sfx.tap(); await Promise.all([say(cap(WAY[plan[i]]) + '.'), wait(420)]); slots[i].classList.remove('pln-on'); };   // one card, one step, said aloud

      keys.forEach(x => x.addEventListener('pointerdown', () => {
        if (over || busy) return;
        if (plans) {                                                // the arrow goes onto the first empty place in the row
          const i = plan.indexOf(-1);
          if (i < 0) { go.classList.add('pln-hint'); return sayGently('Now tap the green button!'); }
          plan[i] = x.d; calm(); show(i); sfx.tap(); return say(cap(WAY[x.d]) + '!');
        }
        const to = hop(at, x.d);
        if (!links.get(at).includes(to)) { slips++; bump(); sayGently('Bump! Try another arrow.'); return help(); }
        const away = far(to) >= far(at);                            // a step away from the peanut: he takes it, and it counts as a slip
        at = to; put(jumbo, at, u); sfx.tap(); calm();
        if (at === goal) { over = true; return end(); }
        say(cap(WAY[x.d]) + '!');
        if (away) { slips++; help(); }
      }));
      if (plans) slots.forEach((x, i) => x.addEventListener('pointerdown', () => { if (over || busy || plan[i] < 0) return; plan[i] = -1; calm(); show(i); sfx.pop(); }));   // a tap on a card takes it out again
      go.addEventListener('pointerdown', async () => {
        if (over || busy) return;
        const gap = plan.indexOf(-1);
        if (gap >= 0) { wobble(slots[gap]); return sayGently('First line up the arrows!'); }
        busy = true; calm();
        let k = start, wrong = -1, hit = false; const back = [];
        for (let i = 0; i < n && !hit; i++) {
          if (wrong < 0 && good(k, plan[i], n - 1 - i) < 0) wrong = i;   // the first card that leaves no way to the peanut
          const to = hop(k, plan[i]);
          if (links.get(k).includes(to)) { back.unshift(k); await stride(i, k = to); } else { hit = true; bump(); await say('Bump!'); }
        }
        if (wrong < 0) { over = true; return end(); }
        slips++; if (!hit) await say('No peanut here.');
        for (const home of back) { put(jumbo, home, u); await wait(170); }   // he walks back to where he began
        sfx.bad(); wobble(slots[wrong]); await wait(500);
        plan[wrong] = -1; show(wrong); busy = false;                // the card that went wrong comes out; the others wait
        say('Put another arrow here. Then try again!'); help();
      });
      if (read) sq.forEach((x, k) => x.addEventListener('pointerdown', async () => {
        if (over || busy) return;
        if (k === start) { jumbo.classList.remove('yum'); void jumbo.offsetWidth; jumbo.classList.add('yum'); return sayGently('Where will Jumbo stop? Tap that square!'); }
        if (k !== goal) { slips++; sfx.bad(); wobble(x); say('Not there. Start at Jumbo and follow the arrows.'); return help(); }
        busy = true; calm(); x.classList.add('pln-yes'); sfx.good();
        for (let i = 0, to = start; i < n; i++) await stride(i, to = hop(to, plan[i]));   // now he walks it, card by card
        nut.classList.remove('pln-gone'); over = true; end();
      }));
      box.want = want; box.read = read;
      ask(read ? 'Follow the arrows. Where will Jumbo stop?' : plans ? 'Jumbo wants the peanut. Line up the arrows, then tap the green button!' : `Take Jumbo to the peanut. Tap the arrow${keys.length > 1 ? 's' : ''}!`);
      coach(() => { const t = want(); return t && { tap: t }; }, novice, plans || read ? 12000 : 8000);
      await live(new Promise(res => { end = res; }));
      if (read) await wait(500);
      nut.classList.add('pln-gone'); jumbo.classList.add('yum'); sfx.win(); burst(sq.get(goal));
      await say(read ? 'Yes! Jumbo stops here, at the peanut!' : plans ? 'The plan worked! Jumbo has the peanut!' : 'Yum! Jumbo has the peanut!');
      return { mistakes: Math.min(slips, 3) };
    } };

  /* ---------- Fit it: which piece fits the hole? Later the pieces are shown turned, and one is the mirror image ---------- */
  const SHAPE = {
    circle: 'M50 8A42 42 0 1 1 49.9 8Z', square: 'M13 13H87V87H13Z', triangle: 'M50 10 92 86H8Z', star: starPath,
    heart: 'M50 89C20 66 6 50 6 32 6 18 17 8 29 8c9 0 16 5 21 13 5-8 12-13 21-13 12 0 23 10 23 24 0 18-14 34-44 57z',
    house: 'M50 8 92 46H80V92H20V46H8Z', arrow: 'M50 6 90 48H66V94H34V48H10Z', notch: 'M50 8 90 45V58H62V78H90V92H10V45Z',
    tee: 'M10 12H90V38H63V90H37V38H10Z', ell: 'M24 8H50V66H80V92H24Z', step: 'M6 22H64V50H94V78H36V50H6Z', hook: 'M26 92V10H84V52H62V32H48V92Z',
    drop: 'M50 6C62 30 84 46 84 64a34 34 0 0 1-68 0C16 46 38 30 50 6Z', flag: 'M22 8H35V14L86 36 35 58V92H22Z',
  };
  const NAMED = ['circle', 'square', 'triangle', 'star', 'heart'];                                       // very different from each other, and the same on both sides, so each can be cut into two matching halves
  const KIN = [['house', 'arrow', 'notch'], ['tee', 'ell', 'step', 'hook', 'flag'], ['heart', 'drop']];   // shapes of one family look alike once they are turned: a round never shows two of a family
  const LOP = ['ell', 'step', 'hook', 'flag', 'notch'];                                                 // lopsided: no amount of turning makes one of these into its mirror image
  const cut = (id, fill, flip) => `<path d="${SHAPE[id]}" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"${flip ? ' transform="translate(100 0) scale(-1 1)"' : ''}/>`;
  const flat = (id, fill, flip) => `<svg class="pln-shape" viewBox="-20 -20 140 140" aria-hidden="true">${cut(id, fill, flip)}</svg>`;   // room all round, so a turned piece is never clipped
  /* A shape made of two pieces, and two pieces that have no part in it. Points are x then y. The sizes are chosen so that no other two of the four cover as much as the whole. */
  const arc = (x, y, rad, from, to) => Array.from({ length: 25 }, (_, k) => { const a = (from + (to - from) * k / 24) * Math.PI / 180; return [x + rad * Math.cos(a), y + rad * Math.sin(a)]; }).flat();
  const rect = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];
  const DUO = [
    ['a house', [8, 46, 50, 8, 92, 46], rect(20, 46, 60, 46), [28, 60, 50, 40, 72, 60], rect(40, 27, 20, 46)],
    ['a square', [10, 10, 90, 10, 10, 90], [90, 10, 90, 90, 10, 90], rect(28, 28, 44, 44), [28, 28, 72, 28, 28, 72]],
    ['a circle', arc(50, 50, 42, 90, 270), arc(50, 50, 42, -90, 90), arc(50, 50, 26, 90, 270), rect(38, 8, 24, 84)],
    ['a diamond', [8, 50, 50, 6, 92, 50], [8, 50, 92, 50, 50, 94], [26, 50, 50, 25, 74, 50], rect(33, 33, 34, 34)],
    ['an arrow', [8, 50, 50, 8, 92, 50], rect(34, 50, 32, 44), arc(50, 50, 24, 180, 360), rect(28, 41, 44, 18)],
    ['an ice cream', arc(50, 40, 30, 180, 360), [20, 40, 80, 40, 50, 94], rect(36, 36, 28, 28), [34, 40, 66, 40, 50, 69]],
    ['a boat', [6, 62, 94, 62, 76, 92, 24, 92], [50, 8, 80, 62, 20, 62], arc(50, 50, 20, 0, 180), rect(18, 43, 64, 14)],
    ['a big square', [10, 10, 50, 10, 50, 50, 90, 50, 90, 90, 10, 90], rect(50, 10, 40, 40), rect(37, 37, 26, 26), rect(20, 43, 60, 14)],
  ];
  const middle = pts => [0, 1].map(o => { const v = pts.filter((_, k) => k % 2 === o); return (Math.min(...v) + Math.max(...v)) / 2; });
  const slab = (pts, fill, home) => { const [x, y] = middle(pts); return `<polygon points="${pts.map(v => v.toFixed(1)).join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="4" stroke-linejoin="round"${home ? '' : ` transform="translate(${50 - x} ${50 - y})"`}/>`; };
  /* Four pieces, two of them wanted: each goes to its own place in the hole, turning upright on the way. turned: every piece lies its own way round. */
  async function twoPieces(turned) {
    const [name, ...parts] = fresh(DUO, 'fit-duo'), tint = INK[fresh(['red', 'blue', 'green', 'orange', 'purple', 'pink'], 'fit-ink')], angs = shuffle([90, 135, 180, -90, -135]);
    const W = stage.clientWidth - 24, H = stage.clientHeight - 24 - gutter(), cols = W > H ? 4 : 2, rows = 1 + 4 / cols, t = Math.floor(Math.min((W - (cols - 1) * 14) / cols, (H - (rows - 1) * 14) / rows, 250));
    const draw = inner => `<svg class="pln-shape" viewBox="-20 -20 140 140" aria-hidden="true">${inner}</svg>`;
    const wrap = el('div', 'pln-fit fit'), top = el('div', 'pln-hole', draw(slab(parts[0], '#2B2350', 1) + slab(parts[1], '#2B2350', 1))), tray = el('div', 'pln-tray');
    wrap.style.cssText = `--t:${t}px;max-width:${cols * t + (cols - 1) * 14}px;padding-bottom:${gutter()}px`; wrap.append(top, tray); stage.append(wrap);
    let slips = 0, left = 2, busy = false, end;
    const next = () => $('.pln-piece[data-ok]:not(.pln-up)', tray);
    shuffle([...parts.keys()]).forEach((i, n) => {
      const b = el('button', 'pln-piece', draw(slab(parts[i], tint))), sh = b.firstElementChild, lie = turned ? `rotate(${angs[n]}deg)` : '';
      sh.style.transform = lie; if (i < 2) b.dataset.ok = 1; tray.append(b);
      b.addEventListener('pointerdown', async () => {
        if (busy || !left || b.matches('.pln-up')) return;
        busy = true; $$('.pln-hint', tray).forEach(x => x.classList.remove('pln-hint'));
        const a = centre(b), h = centre(top), [x, y] = i < 2 ? middle(parts[i]) : [50, 50], there = `translate(${h.x - a.x + (x - 50) * t / 140}px,${h.y - a.y + (y - 50) * t / 140}px)`;
        b.classList.add('pln-up'); sh.style.transform = there; sfx.tap(); await wait(700);
        if (i < 2) { busy = false; if (--left) { sfx.drop(); return say('Yes! Now the other piece.'); } top.classList.add('pln-full'); return end(); }
        sfx.bad(); sh.animate([{ transform: there }, { transform: there + ' translateX(-9px)' }, { transform: there + ' translateX(9px)' }, { transform: there }], { duration: 420 });
        say('That piece does not belong in this shape.'); await wait(900);
        sh.style.transform = lie; await wait(450); b.classList.remove('pln-up');
        slips++; wrap.dataset.slips = slips; busy = false;
        if (slips > 1) { next().classList.add('pln-hint'); showHand({ tap: next() }); }   // after two wrong tries, show the answer
      });
    });
    ask(turned ? 'Two pieces make this shape. Turn them in your head. Tap the two!' : 'Two pieces make this shape. Which two? Tap them!');
    coach(() => !busy && left && { tap: next() }, novice, 14000);
    await live(new Promise(res => { end = res; }));
    sfx.good(); burst(top); await say(`Yes! Two pieces make ${name}!`);
    return slips;
  }
  const FIT_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="8" width="60" height="60" rx="11" fill="#FFFCF3"/><path d="M34 20 54 56H14Z" fill="#2B2350" opacity=".8"/><path d="M34 20 54 56H14Z" fill="#FF8A2B" stroke="#FF8A2B" stroke-width="3" stroke-linejoin="round" transform="translate(38 32) rotate(38 34 40)"/></svg>`;
  const fitGame = { id: 'fit', name: 'Fit it', art: FIT_ART, group: 'think', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Turning shapes in your head',
    together: ['Cut holes in a cardboard box and post lids, blocks and spoons through them. Ask which hole each one fits before trying.', 'Do a shape puzzle together and use the words turn, flip, corner and side.', 'Cut two paper shapes in half, mix up the four halves, and put the shapes back together.'],
    /* One lucky tap must not earn a star: a round asks three times with two pieces, twice with three. */
    play: async lvl => ({ mistakes: Math.min(3, await asks(lvl ? 3 : 2, async () => {
      if (lvl > 6) return twoPieces(lvl === 8);
      const halves = lvl === 2, mirror = lvl > 4, tint = INK[fresh(['red', 'blue', 'green', 'orange', 'purple', 'pink'], 'fit-ink')];
      const it = fresh(lvl < 3 ? NAMED : mirror ? LOP : KIN.flat(), 'fit');
      const others = lvl < 3 ? shuffle(NAMED.filter(x => x !== it)).slice(0, lvl ? 2 : 1).map(id => ({ id }))
        : shuffle(KIN.filter(f => !f.includes(it))).slice(0, mirror ? 1 : 2).map(f => ({ id: pick(f) })).concat(mirror ? [{ id: it, flip: true }] : []);
      const set = shuffle([{ id: it, ok: true }, ...others]);
      /* every piece is turned the same way, so being turned gives nothing away; a half turn leaves the step looking the same, so it gets a quarter turn */
      const ang = pick([[0], [0], [0], [45], [90, 135], [45], [90, 135, 180]][lvl].filter(a => a < 180 || it !== 'step')) * (rand(2) ? 1 : -1);
      const W = stage.clientWidth - 24, H = stage.clientHeight - 24 - gutter(), cols = W > H ? set.length : 2, rows = 1 + Math.ceil(set.length / cols);
      const t = Math.floor(Math.min((W - (cols - 1) * 14) / cols, (H - (rows - 1) * 14) / rows, 250));
      const box = el('div', 'pln-fit fit'), tray = el('div', 'pln-tray');
      const top = el('div', 'pln-hole' + (halves ? ' pln-two' : ''), halves
        ? `<svg class="pln-halves" viewBox="-45 -20 190 140" aria-hidden="true"><clipPath id="pln-cl"><rect x="-20" y="-20" width="70" height="140"/></clipPath><clipPath id="pln-cr"><rect x="50" y="-20" width="70" height="140"/></clipPath><g class="pln-half"><g clip-path="url(#pln-cl)">${cut(it, tint)}</g></g><g class="pln-half"><g clip-path="url(#pln-cr)">${cut(it, tint)}</g></g></svg>`
        : flat(it, '#2B2350'));
      box.style.cssText = `--t:${t}px;max-width:${cols * t + (cols - 1) * 14}px;padding-bottom:${gutter()}px`;
      box.append(top, tray); stage.append(box);
      let slips = 0, busy = false, over = false, asking = S.age < 4, end;   // under four, touches made while Jumbo is still asking are play, not answers
      const btns = set.map(p => {
        const b = el('button', 'pln-piece', flat(p.id, tint, p.flip)), sh = b.firstElementChild;
        sh.style.transform = `rotate(${ang}deg)`; if (p.ok) b.dataset.ok = 1; tray.append(b);
        b.addEventListener('pointerdown', async () => {
          if (over || busy) return;
          if (asking) return sfx.tap();
          busy = true; btns.forEach(x => x.classList.remove('pln-hint'));
          if (halves) {
            if (p.ok) { top.classList.add('pln-join'); b.classList.add('pln-yes'); sfx.drop(); await wait(750); over = true; return end(); }
            sfx.bad(); wobble(b); say(`That is a ${p.id}. Look at the two halves again.`); await wait(600);
          } else {
            const a = centre(b), h = centre(top), there = `translate(${h.x - a.x}px,${h.y - a.y}px)`;
            b.classList.add('pln-up'); sh.style.transform = there; sfx.tap(); await wait(700);   // it goes to the hole, turning upright on the way
            if (p.ok) { over = true; top.classList.add('pln-full'); return end(); }
            sfx.bad(); sh.animate([{ transform: there }, { transform: there + ' translateX(-9px)' }, { transform: there + ' translateX(9px)' }, { transform: there }], { duration: 420 });
            say(p.flip ? 'That one is flipped over. It does not fit.' : NAMED.includes(p.id) ? `That is the ${p.id}. It does not fit.` : 'That one does not fit.'); await wait(900);
            sh.style.transform = `rotate(${ang}deg)`; await wait(450); b.classList.remove('pln-up');   // and comes back
          }
          slips++; box.dataset.slips = slips; busy = false;
          if (slips > 1) { right.classList.add('pln-hint'); showHand({ tap: right }); }                // after two wrong tries, show the answer
        });
        return b;
      }), right = btns.find(b => b.dataset.ok);
      ask(halves ? 'Put the two halves together. Which one do they make?' : ang ? 'Turn them in your head. Which one fits in the hole?' : 'Which one fits in the hole?').then(() => { asking = false; });
      coach(() => !over && !busy && { tap: right }, novice, 14000);
      await live(new Promise(res => { end = res; }));
      sfx.good(); burst(top);
      await say(halves ? `Yes! The two halves make a ${it}!` : ang ? 'Yes! Turn it, and it fits!' : `Yes! The ${it} fits!`);
      return slips;
    })) }) };

  /* ---------- Copy the picture: a picture to copy, the child's own empty squares, and loose things. Each thing goes where it is in the picture. ---------- */
  const COPY_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="27" width="44" height="46" rx="9" fill="#FFFCF3" stroke="#9B6BF2" stroke-width="4"/><rect x="55" y="29" width="42" height="42" rx="9" fill="#FFFCF3"/><circle cx="15" cy="40" r="7" fill="#F0483E"/><circle cx="35" cy="60" r="7" fill="#3B8FF0"/><circle cx="66" cy="40" r="7" fill="#F0483E"/><circle cx="86" cy="60" r="6" fill="none" stroke="#3B8FF0" stroke-width="3" stroke-dasharray="4 3"/></svg>`;
  const copyGame = { id: 'copy', name: 'Copy the picture', art: COPY_ART, group: 'think', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Copying where things go',
    together: ['Put a spoon and a cup side by side on a tray. Ask your child to set up a second tray just the same.', 'Build a small pattern with three blocks. Your child builds the same one beside it.', 'Look at a picture together and ask: "What is at the top? What is on the left?"'],
    /* With only two squares the first thing lands right half the time by luck, and the second has one place left: that level is asked three times. */
    play: async lvl => ({ mistakes: Math.min(3, await asks(lvl ? 6 : 2, async () => {
      const [rows, cols, n] = [[1, 2, 2], [2, 2, 2], [2, 2, 4], [3, 3, 3], [3, 3, 5], [3, 3, 5], [3, 3, 5], [3, 3, 5], [3, 3, 5]][lvl], paint = lvl > 4, hides = lvl === 6, trade = lvl === 7, mirror = lvl === 8;
      const inks = shuffle([pick(['red', 'green']), 'blue', 'yellow']);   // never red and green together: some children cannot tell them apart
      /* Pictures that cannot be mistaken for each other: one from each kind of thing, the fifth a second thing from the home. No ball (round like the fruit), no grapes ("the grapes" would need other words). */
      const kinds = ['home', ...shuffle(['animals', 'food', 'rides'])], used = new Set(['ball', 'grapes']);
      const things = paint ? inks.flatMap((c, i) => Array(i < 2 ? 2 : 1).fill([c, c]))
        : Array.from({ length: n }, (_, i) => { const t = pick(THEMES[kinds[i % 4]].items.slice(0, 9).filter(x => !used.has(x[0]))); used.add(t[0]); return t; });
      /* trade: two colours change places on the way over. mirror: the child's squares are the other half of the picture, folded along the line between them. */
      const [c1, c2, c3] = inks, becomes = c => trade && c === c1 ? c2 : trade && c === c2 ? c1 : c;
      const across = stage.clientWidth > stage.clientHeight, fold = k => { const r = Math.floor(k / cols), c = k % cols; return !mirror ? k : across ? r * cols + cols - 1 - c : (rows - 1 - r) * cols + c; };   // side by side it folds left to right, one above the other top to bottom
      let where; do where = shuffle([...Array(rows * cols).keys()]).slice(0, n); while (mirror && where.filter((k, i) => (things[where.indexOf(fold(k))] || [])[0] !== things[i][0]).length < 4);   // a picture that looks the same in the mirror would ask nothing new
      /* Sizes: u a square, p a loose thing. Wide: the picture and the empty squares side by side. Tall: the picture, smaller, above them; with three rows of squares the loose things give up room to them on a short screen. Room is left under the lowest row. */
      const W = stage.clientWidth - 24, H = stage.clientHeight - 24, wide = W > H, under = gutter(), edge = k => (k - 1) * 6 + 16;
      const m = paint ? 3 : n, p = clamp(Math.floor(Math.min((W - (m - 1) * 6) / m, wide || rows < 3 ? 96 : H * .13)), 64, 96), lines = Math.ceil(m / Math.floor((W + 6) / (p + 6))), trayH = lines * p + (lines - 1) * 6;
      const u = Math.floor(Math.min(140, wide ? (W - (mirror ? 61 : 28) - 2 * edge(cols)) / (2 * cols) : (W - edge(cols)) / cols, (H - under - trayH - 14 - (wide ? edge(rows) : (mirror ? 33 : 14) + 2 * edge(rows))) / (rows * (wide ? 1 : mirror ? 2 : 1.6))));
      const box = el('div', 'pln-copy fit' + (wide ? ' pln-wide' : '')), grids = el('div', 'pln-grids'), model = el('div', 'pln-model'), mine = el('div', 'pln-mine'), bits = el('div', 'pln-bits');
      box.style.cssText = `--c:${cols};--u:${u}px;--p:${p}px;padding-bottom:${under}px`; model.style.setProperty('--u', (wide || mirror ? u : Math.floor(u * .6)) + 'px'); bits.style.cssText = `max-width:${W}px;height:${trayH}px`;
      const gaps = Array.from({ length: rows * cols }, (_, k) => {
        const t = things[where.indexOf(k)], w = things[where.indexOf(fold(k))], shown = el('div', 'pln-cell', t && !paint ? pic(t[0]) : ''), g = el(paint ? 'button' : 'div', 'pln-cell pln-gap');
        if (t && paint) shown.style.backgroundColor = INK[t[0]];
        if (w) g.dataset.want = becomes(w[0]);
        model.append(shown); mine.append(g); return g;
      });
      grids.append(model, mine); if (mirror) model.after(el('i', 'pln-fold')); box.append(grids, bits); stage.append(box);
      let slips = 0, left = n, over = false, ink = '', peeks = 0, end;
      const spot = k => {                                           // where a square is, in words
        const v = rows < 2 ? '' : ['at the top', rows > 2 ? 'in the middle' : 'at the bottom', 'at the bottom'][Math.floor(k / cols)], h = ['on the left', cols > 2 ? 'in the middle' : 'on the right', 'on the right'][k % cols];
        return !v ? h : v === h ? 'right in the middle' : `${v}, ${h}`;
      };
      const calm = () => $$('.pln-hint', box).forEach(x => x.classList.remove('pln-hint'));
      const home = id => gaps.find(g => !g.dataset.done && g.dataset.want === id);
      const fill = (g, text) => { g.dataset.done = 1; calm(); sfx.drop(); if (--left) return say(`${text} ${spot(gaps.indexOf(g))}.`); over = true; end(); };
      const miss = (g, text) => { slips++; box.dataset.slips = slips; sfx.bad(); wobble(g); say(text); };
      const yours = () => { sayGently(mirror ? 'That half is done. Make the other half!' : 'That is the picture to copy. Make yours in the empty squares!'); mine.classList.add('pln-hint'); wait(1600).then(() => mine.classList.remove('pln-hint')); };   // a thing put on the picture itself: not a mistake
      const cover = el('button', 'pln-cover', JUMBO);
      const peek = async () => { const k = ++peeks; model.classList.remove('pln-shut'); await wait(5000); if (k === peeks && !over) model.classList.add('pln-shut'); };   // the picture shows for five seconds more

      if (!paint) shuffle(things).forEach(([id, word]) => {
        const nest = el('div', 'pln-nest'), bit = el('div', 'piece pln-bit', pic(id));   // each thing has its own place in the tray, so the others stay put when one has gone
        bit.dataset.id = id; nest.append(bit); bits.append(nest);
        drag(bit, at => {
          const g = gaps.find(x => inside(at, x, 3));                // let go on the line between two squares: the nearer square takes it
          if (over) return false;
          if (!g || g.dataset.done) { if (inside(at, model)) yours(); return false; }   // let go anywhere else: it glides back and nothing is counted
          if (g !== home(id)) {
            miss(g, `Look at the picture. Where is the ${word}?`);
            if (slips > 1) { home(id).classList.add('pln-hint'); wait(350).then(() => bit.isConnected && showHand({ path: [bit, home(id)] })); }   // after two wrong tries, show where it goes
            return false;
          }
          bit.remove(); g.innerHTML = pic(id); fill(g, `The ${word} goes`); return true;
        });
      });
      const pots = paint ? inks.map(c => {
        const b = el('button', 'pln-pot'); b.dataset.ink = c; b.setAttribute('aria-label', c); b.style.backgroundColor = INK[c]; bits.append(b);
        b.addEventListener('pointerdown', () => { if (over) return; ink = c; calm(); pots.forEach(x => x.classList.toggle('pln-on', x === b)); sfx.tap(); say(cap(c) + '.'); });
        return b;
      }) : [];
      const want = () => home(ink) || pots.find(b => home(b.dataset.ink));   // the next right touch: a square for the colour in hand, or a colour that is still needed
      if (paint) {
        gaps.forEach(g => g.addEventListener('pointerdown', () => {
          if (over || g.dataset.done) return;
          if (!ink) { pots.forEach(b => b.classList.add('pln-hint')); return sayGently('First tap a colour!'); }
          if (g.dataset.want === ink) { g.style.backgroundColor = INK[ink]; return fill(g, cap(ink) + ','); }
          miss(g, mirror ? 'Think of a mirror. What is next to the line stays next to the line.'
            : trade && g.dataset.want && g.dataset.want !== c3 ? `That one is ${becomes(g.dataset.want)} in the picture. ${cap(c1)} and ${c2} change places!`
            : g.dataset.want ? 'Look at the picture. What colour is that square?' : 'Look at the picture. That square stays empty.');
          if (slips > 1) { if (hides) peek(); const t = want(); t.classList.add('pln-hint'); showHand({ tap: t }); }   // after two wrong tries, show the picture and the answer
        }));
        model.addEventListener('pointerdown', e => { if (!over && e.target !== cover) yours(); });
      }
      if (hides) {
        cover.setAttribute('aria-label', 'show the picture again'); model.append(cover); cover.addEventListener('pointerdown', () => { sfx.pop(); peek(); });
        box.peek = peek;                                            // for the Jumbo at the top of the screen
      }
      ask(trade ? `${cap(c1)} and ${c2} change places! ${cap(c1)} turns ${c2}, ${c2} turns ${c1}.`
        : mirror ? 'This is a mirror! Paint the other half, so that both sides match.' : hides ? 'Look carefully. The picture will hide! Tap Jumbo to see it again.' : paint ? 'Tap a colour, then a square. Make yours the same!' : 'Look at the picture. Put each thing in the same place!').then(() => hides && peek());
      coach(() => {
        if (over) return null;
        if (paint) return { tap: model.classList.contains('pln-shut') ? cover : want() };
        const bit = $('.pln-bit', bits); return bit && { path: [bit, home(bit.dataset.id)] };
      }, novice, 12000);
      await live(new Promise(res => { end = res; }));
      model.classList.remove('pln-shut'); sfx.good(); burst(mine);
      await say(trade ? `Yes! ${cap(c1)} and ${c2} changed places!` : mirror ? 'Yes! Both sides match, like in a mirror!' : 'Yes! Yours is the same as the picture!');
      return slips;
    })) }) };
  /* "Tap Jumbo to see it again": the Jumbo at the top of the screen answers too, not only the one on the hidden picture. One listener for the whole pack, so none pile up round after round. */
  $('.guide').addEventListener('pointerdown', () => { const box = $('.pln-copy', stage); if (box && box.peek) box.peek(); });

  GAMES.push(mazeGame, pathGame, fitGame, copyGame);
})();
