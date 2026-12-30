'use strict';
/* Busy hands pack: four games for the hand and the eye. Catch (move to meet a falling thing), Rub and find (sweep),
   Colour in (tap inside a shape), Park it (drag to a place). Each plays ONE round at the level it is given. */
(() => {
  const know = words => { for (const id in words) { if (!ALL_PICS.includes(id)) ALL_PICS.push(id); if (!WORD[id]) WORD[id] = words[id]; } };   // a word another pack has given a picture is left as it is
  know({ fallenleaf: 'leaf' });

  /* ---------- catch: a basket goes to the column the finger is in; fruit falls slowly, one column at a time ---------- */
  const FRUIT = [['apple', 'apple', 'apples'], ['banana', 'banana', 'bananas'], ['mango', 'mango', 'mangoes'], ['orange', 'orange', 'oranges'], ['pear', 'pear', 'pears'], ['lemon', 'lemon', 'lemons'], ['strawberry', 'strawberry', 'strawberries']];
  const CLEAR = FRUIT.filter(f => 'apple banana orange pear'.includes(f[0]));   // four that cannot be mixed up at a glance, for catching in order
  const STEP = 200, GRACE = 3;                         // a fall moves every 200 ms; a fruit can still be caught for three more steps on its way to the grass
  const catchGame = { id: 'catch', name: 'Catch', art: `<span class="mini3">${pic('apple')}${pic('basket')}</span>`, group: 'hands', max: 7, age: 3, from: [0, 0, 2, 3],
    skill: 'Moving a hand to a target',
    together: ['Roll a ball to each other across the floor and catch it with two hands.', 'Drop a scarf from high up and let your child catch it before it lands.', 'Hold out a bowl and let your child drop rolled-up socks into it. Then swap.'],
    async play(lvl) {
      const old = S.age >= 4;                            // letting something go by is asked only from four: a younger child gets a second kind of fruit to catch instead, and a third at the top
      const n = lvl ? 5 : 3, steps = [4600, 4200, 3800, 3600, 3400, 3200, 3000, 3000][lvl] / STEP, leafy = old && (lvl === 3 || lvl === 4), two = lvl >= 4, inOrder = old && lvl === 5, kinds = lvl > 6 && !old ? 4 : lvl > 5 ? 3 : old || lvl < 3 ? 1 : lvl < 5 ? 2 : 3;
      const not = old && lvl > 5, windy = !old && lvl > 5;   // the two top levels: every fruit but one kind, and at the last a new kind to leave half way. Under four, the wind moves the fruit instead
      const w = stage.clientWidth, h = stage.clientHeight, cw = w / n;
      const size = Math.round(clamp(Math.min(cw * .78, h * .16), 44, 108)), bs = Math.round(clamp(Math.min(cw * .92, h * .2), 64, 136));
      const ch = Math.round(clamp(h * .13, 54, 88)), y0 = ch - size * .35, yB = h - bs - Math.max(44, h * .1), yL = yB - size * .5, yG = h - size - 4;
      const field = el('div', 'hnd-sky fit', `<div class="hnd-canopy" style="height:${ch}px;--n:${n}"></div><div class="hnd-grass"></div>`);
      const basket = el('div', 'hnd-basket', pic('basket')); basket.style.cssText = `width:${bs}px;height:${bs}px;top:${yB}px`;
      const spots = Array.from({ length: n }, (_, c) => { const s = el('div', 'hnd-spot'); s.style.cssText = `left:${c * cw}px;top:${yB}px;width:${cw}px;height:${bs}px`; field.append(s); return s; });
      const fruit = fresh(FRUIT, 'catch'), four = shuffle(CLEAR); let crop = lvl > 5 ? four.slice(0, kinds) : [fruit, ...shuffle(FRUIT.filter(f => f !== fruit))].slice(0, kinds), leave = four[3];
      const leaf = 'apple strawberry orange mango'.includes(fruit[0]) ? 'leaf' : 'fallenleaf';   // green leaves with red and orange fruit, brown ones with yellow: never alike
      const later = [four[3], four[1], four[2]];         // the kinds to catch once the one to leave has changed
      const seq = inOrder ? [0, 1, 2].flatMap(() => shuffle(CLEAR).slice(0, 2)) : not ? [...crop, ...(lvl > 6 ? later : crop)] : Array.from({ length: 5 }, (_, k) => crop[k % kinds]), need = seq.length;
      const tally = el('div', 'hnd-tally', seq.map((f, k) => `<i${inOrder && k % 2 || not && k === 2 ? ' class="hnd-gap"' : ''}>${pic(f[0], 'hnd-ghost')}</i>`).join(''));
      tally.style.setProperty('--t', Math.round(clamp(ch * .5, 26, 44)) + 'px');
      field.append(basket, tally); stage.append(field);
      const air = new Set(); let col = -1, got = 0, drops = 0, misses = 0, slips = 0, over = false, pause = false, lastOther = true;
      const want = () => seq[got], other = () => leafy ? [leaf, 'leaf', 'leaves'] : inOrder ? seq[got ^ 1] : not ? leave : null;
      const wanted = kind => kinds > 1 ? crop.includes(kind) : kind === want();
      const mark = () => air.forEach(f => f.toggleAttribute('data-ok', wanted(f.kind)));
      const setCol = c => { if (c === col) return; col = c; field.dataset.col = c; basket.style.transform = `translateX(${c * cw + (cw - bs) / 2}px)`; };
      const clearAir = () => { air.forEach(f => { f.gone = true; f.remove(); }); air.clear(); };
      const toCol = e => { const r = field.getBoundingClientRect(); setCol(clamp(Math.floor((e.clientX - r.left) / r.width * n), 0, n - 1)); };
      field.addEventListener('pointerdown', toCol);
      field.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) toCol(e); });
      setCol(n >> 1);
      const told = () => not ? `${got ? 'Now catch' : 'Catch'} the fruit, but not the ${leave[2]}.` : windy ? 'Catch all the fruit! The wind will blow it.' : inOrder ? `First the ${seq[got][1]}. Then the ${seq[got + 1][1]}.` : leafy ? `Catch the ${fruit[2]}. Let the leaves go by.` : kinds > 2 ? 'Catch all the fruit!' : kinds > 1 ? `Catch the ${fruit[2]} and the ${crop[1][2]}!` : `Catch the ${fruit[2]}!`;

      async function drop(kind, c) {
        const x0 = c * cw + (cw - size) / 2; let blown = 0;
        const to = windy ? pick([c - 1, c + 1].filter(x => x >= 0 && x < n)) : c;   // the wind takes it to the next column, early enough to follow
        const f = el('div', 'hnd-fall', pic(kind[0])); f.kind = kind; f.dataset.col = c; f.at = 0;
        f.style.cssText = `width:${size}px;height:${size}px;left:${x0}px;top:${y0}px`;
        field.append(f); air.add(f); mark();
        if (wanted(kind) && misses >= 2) showHand({ tap: spots[to] });   // missed twice: the hand shows where the basket should go
        let y = 0, hit = false;
        for (let k = 1; k <= steps + GRACE && !hit; k++) {
          y = k <= steps ? (yL - y0) * k / steps : yL - y0 + (yG - yL) * (k - steps) / GRACE;
          if (c !== to && k * 3 >= steps) { blown = (to - c) * cw; c = to; f.dataset.col = c; }
          f.style.transform = `translate(${blown}px, ${y}px)`; f.at = k;
          await wait(STEP);
          if (f.gone) return;
          hit = k >= steps && col === c && (k === steps || wanted(kind));   // a leaf counts only as it passes the basket; a fruit can still be scooped up on its way down
        }
        air.delete(f); f.dataset.done = 1;
        const good = wanted(kind);
        if (hit && good) {
          f.style.transform = `translate(${blown}px, ${yB - y0 + bs * .2}px) scale(.4)`; f.classList.add('hnd-out');
          tally.children[got].innerHTML = pic(kind[0]); got++; sfx.drop(); burst(basket);
          if (got === need) { over = true; clearAir(); }   // the round is won: whatever is still falling goes, so nothing more can land in the basket
          else if (not && lvl > 6 && got === 3) { pause = true; clearAir(); crop = later; leave = four[0]; await ask(told()); pause = false; }   // the rule turns round: the kind that was left is now caught
          else if (kinds < 2 && !inOrder) say(cap(NUM[got]) + '!');
          else if (kinds > 1 || got % 2) { say(cap(kind[1]) + '!'); mark(); }
          else { pause = true; clearAir(); await say(`${cap(seq[got - 2][1])}, then ${kind[1]}!`); mark(); await ask(told()); pause = false; }
        } else if (hit) {                                // a leaf, or a fruit out of turn: a kind word, and it tumbles out again
          slips++; field.dataset.slips = slips; sfx.bad(); wobble(basket.firstChild); f.classList.add('hnd-out');
          sayGently(not ? `That is ${an(kind[1])}. Let the ${leave[2]} go by.` : leafy ? `That is a leaf. Catch the ${fruit[2]}!` : `That is the ${kind[1]}. ${got % 2 ? 'Then' : 'First'} the ${want()[1]}.`);
          if (slips >= 2) field.classList.add('hnd-show');
        } else {
          if (good) { misses++; note(196, 0, .18, 'sine', .1); }
          f.classList.add('hnd-land');
        }
        await wait(350); f.remove();
      }
      const next = () => {                               // what falls next, and where: never where the basket is waiting, never on top of another
        const o = other(), kind = o && !lastOther && Math.random() < .45 ? o : kinds > 1 ? crop[drops++ % kinds] : want(); lastOther = kind === o;   // the kinds to catch take turns, so every one comes
        const taken = [...air].map(f => +f.dataset.col), free = [...Array(n).keys()].filter(c => c !== col && !taken.includes(c));
        return [kind, pick(free.length ? free : [...Array(n).keys()].filter(c => !taken.includes(c)))];
      };
      coach(() => { const f = [...air].filter(x => x.hasAttribute('data-ok')).sort((a, b) => b.at - a.at)[0]; return f && +f.dataset.col !== col && { tap: spots[f.dataset.col] }; }, novice, 6000);
      if (inOrder || not) await ask(told()); else ask(told());
      while (!over) {
        if (!pause) { const d = drop(...next()); if (!two) await d; }
        if (!over) await wait(two ? 2000 : 500);
      }
      clearAir(); await wait(300); sfx.win();
      await say(not ? 'You caught the right fruit! Well done!' : inOrder ? 'You caught them in order! Well done!' : kinds > 2 ? 'You caught all the fruit! Well done!' : kinds > 1 ? `${cap(fruit[2])} and ${crop[1][2]}! Well done!` : `${cap(NUM[need])} ${fruit[2]}! Well done!`);
      /* One fruit on the grass is part of the game. A leaf in the basket gets a kind word and never makes a hard round; but a round with more than one is not a clean one,
         or catching everything that falls would earn the star for letting go. */
      return { mistakes: Math.min(3, Math.max(0, misses - 1) + (slips > 1 ? 1 : 0)) };
    } };

  /* ---------- rub and find: an animal hides behind clouds; rubbing clears them ---------- */
  know({ flamingo: 'flamingo', ladybird: 'ladybird', crab: 'crab', crocodile: 'crocodile', koala: 'koala', panda: 'panda', fox: 'fox' });
  const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const CLOUD = '<svg viewBox="0 -6 170 96" aria-hidden="true"><path d="M30 78a26 26 0 0 1-2-52 36 36 0 0 1 66-10 30 30 0 0 1 46 22 20 20 0 0 1 2 40z" fill="#FFFDF7"/></svg>';
  /* When the child must say who it is from a part, the pictures to choose from come from different families of colour, so any part that shows tells them apart. */
  const KIN = ['dog cat lion tiger bear horse monkey giraffe camel chick fox owl deer goat', 'fish whale dolphin', 'turtle snake crocodile', 'pig flamingo ladybird crab', 'elephant mouse koala', 'zebra cow panda penguin'].map(s => s.split(' '));
  const HERD = 'dog cat giraffe camel deer goat'.split(' ');   // all walk on four legs and are coloured alike: a patch of colour does not say which, so the head, the tail or the horns must be found
  /* Every finger that is down rubs (a mouse rubs while its button is held). on(from, to): two points, each 0 to 1 across and down the node. */
  function rub(node, on) {
    const last = new Map(), at = e => { const r = node.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    node.addEventListener('pointerdown', e => { const p = at(e); last.set(e.pointerId, p); on(p, p); });
    node.addEventListener('pointermove', e => {
      const a = last.get(e.pointerId); if (!a) return;
      if (e.pointerType === 'mouse' && !e.buttons) return last.delete(e.pointerId);
      const p = at(e); last.set(e.pointerId, p); on(a, p);
    });
    for (const k of ['pointerup', 'pointercancel']) node.addEventListener(k, e => last.delete(e.pointerId));
  }
  const wipeGame = { id: 'wipe', name: 'Rub and find', art: pic('cloud'), group: 'hands', max: 7, age: 2, from: [0, 1, 2, 3],
    skill: 'Sweeping a finger across',
    together: ['Let your child wipe the table with a damp cloth, in big sweeps from side to side.', 'Hide a toy under a cloth and ask "Who is hiding?" before your child pulls the cloth away.', 'Draw on a steamy mirror with a finger, then rub it clean together.'],
    async play(lvl) {
      const n = Math.min(lvl - 1, 4);                    // from level 3 the child says who it is: from two, three, then four pictures
      const one = () => hidden(lvl, n);
      return { mistakes: Math.min(3, n > 1 ? await asks(n, one) : await one()) };   // with two or three to choose from, more than one is found in a round, so a guess cannot earn the star
    } };
  /* One hidden picture: rub, and from level 3 say who it is. At level 6 the pictures to choose from are alike; at level 7 three animals hide and the child finds the one that does not. Gives back the number of wrong picks. */
  async function hidden(lvl, n) {
    const w = stage.clientWidth, h = stage.clientHeight, land = w > h;
    const kin = shuffle(KIN), alike = lvl === 6, trio = lvl === 7, id = alike ? fresh(HERD, 'wipe') : n > 1 ? fresh(kin[0], 'wipe') : fresh(THEMES.animals.items, 'wipe')[0], word = WORD[id];
    const others = alike ? shuffle(HERD.filter(x => x !== id)).slice(0, n - 1) : kin.slice(1, n).map(f => pick(f));
    const P = Math.floor(n > 1 ? (land ? Math.min(h - 64, w * .46) : Math.min(w - 24, h * .44)) : Math.min(w - 24, h - 64, 600));   // clear of the bottom edge
    const low = land ? '' : ';margin-bottom:34px';        // on a tall page the pictures to choose from are at the bottom: they keep clear of the edge too
    const panel = el('div', 'hnd-hide fit' + (trio ? ' hnd-trio' : ''), trio ? others.map(o => pic(o)).join('') : pic(id)), room = el('div', 'hnd-room'); panel.style.width = panel.style.height = P + 'px';
    stage.append(panel);
    let best = [1, 0, 1];                              // the pictures to choose from: as many across as gives the biggest cards in the room beside (or under) the hidden one
    if (n > 1) {
      const aw = land ? w - 46 - P : w - 20, ah = land ? h - 64 : h - 104 - P;
      for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), s = Math.floor(Math.min((aw - (cols - 1) * 16) / cols, (ah - (rows - 1) * 16) / rows, 230)); if (s > best[1]) best = [cols, s, rows]; }
      room.style.cssText = `width:${best[0] * best[1] + (best[0] - 1) * 16}px;height:${best[2] * best[1] + (best[2] - 1) * 16}px${low}`;   // their place is kept, so nothing jumps when they arrive
      if (land) stage.classList.add('hnd-row');
      stage.append(room);
    }
    ask(trio ? 'Three animals are hiding. Rub the clouds away.' : 'Who is hiding? Rub the clouds away.');
    let lift = () => {};
    if (lvl < 2) {                                     // big cloud tiles: any touch clears one, and a sweep clears every tile it crosses
      const g = lvl + 3; let left = g * g;
      const tiles = Array.from({ length: left }, (_, i) => { const t = el('div', 'hnd-tile', CLOUD); t.style.cssText = `left:${i % g * 100 / g}%;top:${(i / g | 0) * 100 / g}%;width:${100 / g}%;height:${100 / g}%`; panel.append(t); return t; });
      coach(() => { const t = tiles.find(x => !x.dataset.done); return t && { tap: t }; }, novice);
      await live(new Promise(res => rub(panel, (a, b) => {
        for (let k = 0; k <= 4; k++) {
          const x = a.x + (b.x - a.x) * k / 4, y = a.y + (b.y - a.y) * k / 4, t = x >= 0 && x < 1 && y >= 0 && y < 1 && tiles[(y * g | 0) * g + (x * g | 0)];
          if (!t || t.dataset.done) continue;
          t.dataset.done = 1; t.classList.add('hnd-gone'); sfx.pop(); if (!--left) res();
        }
      })));
    } else {
      /* Fog, kept as a grid of small cells. From level 3 only so much can be clear at one time: as new cells open the oldest mist over again,
         so every part of the picture can be looked at, a half, a quarter or a ninth at a time. */
      const G = 12, N = G * G, part = [1, .5, .25, 1 / 9][Math.min(lvl, 5) - 2], d = window.devicePixelRatio || 1, u = P * d / G;
      const c = el('canvas'); c.width = c.height = P * d; panel.append(c);
      const x = c.getContext('2d'), open = [], seen = new Set(); let opened = 0;
      const near = (a, b) => [...seen].filter(i => i % G >= a && i % G < a + 5 && (i / G | 0) >= b && (i / G | 0) < b + 5).length >= 15;   // most of one of three hiding animals has been looked at (each is about five cells across)
      const draw = () => {
        x.globalCompositeOperation = 'source-over'; x.fillStyle = '#B7CBE9'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,255,255,.5)';
        for (let k = 1; k < 15; k++) { x.beginPath(); x.arc(k * .7549 % 1 * c.width, k * .5698 % 1 * c.width, (.1 + k % 3 * .03) * c.width, 0, 7); x.fill(); }   // puffs of cloud, spread evenly
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
        for (const i of open) { x.beginPath(); x.arc((i % G + .5) * u, ((i / G | 0) + .5) * u, u * .8, 0, 7); x.fill(); }
      };
      const dab = (px, py) => {
        for (let i = 0; i < N; i++) {
          if (Math.hypot(i % G + .5 - px * G, (i / G | 0) + .5 - py * G) > 1.45) continue;
          const k = open.indexOf(i); if (k >= 0) open.splice(k, 1); else if (++opened % 5 === 0) note(740, 0, .05, 'sine', .05);
          open.push(i); seen.add(i);
        }
        while (open.length > N * part) open.shift();
      };
      lift = () => c.classList.add('hnd-lift');
      draw();
      coach(() => { const r = panel.getBoundingClientRect(), q = (a, b) => ({ x: r.left + r.width * a, y: r.top + r.height * b }); return { path: trio ? [q(.15, .25), q(.85, .25), q(.3, .75), q(.7, .75)] : [q(.2, .3), q(.8, .38), q(.2, .56), q(.8, .64)] }; }, novice);
      await live(new Promise(res => rub(panel, (a, b) => {
        const far = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * G * 2) || 1;
        for (let k = 1; k <= far; k++) dab(a.x + (b.x - a.x) * k / far, a.y + (b.y - a.y) * k / far);
        draw();
        if (trio ? near(1, 1) && near(6, 1) && near(4, 6) : n > 1 ? seen.size >= N * Math.max(part, .3) : open.length >= N * .6) res();   // most is clear: the rest fades. Or enough has been seen to say who it is
      })));
    }
    if (n < 2) {
      lift(); coach(null); await wait(500); sfx.win(); burst(panel);
      await say(`${cap(an(word))}! The ${word} was hiding.`);
      return 0;
    }
    const items = shuffle([{ html: pic(id), ok: true }, ...others.map(o => ({ html: pic(o), wrong: trio ? `The ${WORD[o]} is hiding.` : `That is the ${WORD[o]}.` }))]);
    room.remove();
    const picked = choose({ prompt: trio ? 'Who is not hiding?' : 'Who is hiding?', praise: trio ? `Yes! The ${word} is not hiding!` : `Yes! The ${word}!`, items });
    const row = $('.choices', stage), right = $$('.card', row)[items.findIndex(i => i.ok)];
    row.style.cssText = `--c:${best[0]};--s:${best[1]}px;gap:16px${low}`;
    right.dataset.ok = 1; right.addEventListener('pointerdown', () => { if (right.classList.contains('yes')) lift(); });
    const mistakes = await picked;
    lift(); await wait(900);
    return mistakes;
  }

  /* ---------- colour in: tap a colour, then tap a part of the picture ---------- */
  know({ paintbrush: 'paintbrush' });
  const INKS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
  const SKY = '<path d="M14 6h172a8 8 0 0 1 8 8v172a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8z"/>', LAND = '<path d="M6 164h188v24a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z"/>';
  const PUFF = 'stroke-width="8" d="M30 78a26 26 0 0 1-2-52 36 36 0 0 1 66-10 30 30 0 0 1 46 22 20 20 0 0 1 2 40z"';
  /* Each picture is drawn in a square of 200, back to front. A part is [its name ('' when it has no plain one), its shapes, where its dot or numeral sits,
     and what it is at the first level: 1 = one of the three big parts to colour, a colour = coloured already, 0 = left out]. */
  const ART = [
    { name: 'house', parts: [
      ['grass', LAND, [[30, 181]], '#3FB65F'],
      ['chimney', '<path d="M128 36h26v50h-26z"/>', [[141, 49]], '#9A6A45'],
      ['wall', '<path d="M40 92h120v74H40z"/>', [[57, 128]], 1],
      ['roof', '<path d="M22 96 100 28l78 68z"/>', [[100, 74]], 1],
      ['door', '<path d="M74 166v-34a22 22 0 0 1 44 0v34z"/>', [[96, 142]], 1],
      ['window', '<path d="M128 106h24v24h-24z"/>', [[140, 118]], '#BFE3FF']] },
    { name: 'fish', extra: '<circle cx="148" cy="90" r="6" fill="#2B2350"/><path d="M160 110q-8 5-14 1"/>', parts: [
      ['water', SKY, [[28, 28]], 1],
      ['sand', '<path d="M6 168q47-16 94 0t94 0v20a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z"/>', [[40, 183]], '#FFC83D'],
      ['tail', '<path d="M60 100 18 60q14 40 0 80z"/>', [[36, 100]], 1],
      ['fins', '<path d="M84 66q22-52 52-8z"/><path d="M88 134q18 54 46 2z"/>', [[108, 50], [109, 150]], '#FF8A2B'],
      ['', '<ellipse cx="112" cy="100" rx="60" ry="40"/>', [[104, 106]], 1]] },
    { name: 'flower', parts: [
      ['sun', '<circle cx="30" cy="30" r="20"/>', [[30, 30]], '#FFC83D'],
      ['leaves', '<path d="M94 146V96h12v50z"/><path d="M94 134q-36-2-42-32 34 0 42 32z"/><path d="M106 124q36-2 42-32-34 0-42 32z"/>', [[72, 117], [128, 107]], 1],
      ['pot', '<path d="M60 142h80v16H60z"/><path d="M68 158h64l-8 38H76z"/>', [[100, 178]], 1],
      ['petals', '<circle cx="100" cy="31" r="19"/><circle cx="123.4" cy="44.5" r="19"/><circle cx="123.4" cy="71.5" r="19"/><circle cx="100" cy="85" r="19"/><circle cx="76.6" cy="71.5" r="19"/><circle cx="76.6" cy="44.5" r="19"/>', [[72, 42], [128, 74]], 1],
      ['middle', '<circle cx="100" cy="58" r="17"/>', [[100, 58]], '#FFC83D']] },
    { name: 'car', parts: [
      ['road', '<path d="M6 162h188v26a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z"/>', [[100, 183]], 1],
      ['', '<path d="M22 152v-32a12 12 0 0 1 12-12h20l16-38a12 12 0 0 1 11-8h60a12 12 0 0 1 11 8l16 38h10a12 12 0 0 1 12 12v32z"/>', [[170, 121]], 1],
      ['windows', '<path d="M82 74h24v30H68z"/><path d="M114 74h26l12 30h-38z"/>', [[90, 90], [130, 90]], '#BFE3FF'],
      ['door', '<path d="M86 112h38v34H86z"/>', [[105, 129]], 0],
      ['wheels', '<circle cx="60" cy="152" r="20"/><circle cx="150" cy="152" r="20"/>', [[60, 152], [150, 152]], 1]] },
    { name: 'butterfly', extra: '<path d="M95 41q-5-16-17-18M105 41q5-16 17-18"/>', parts: [
      ['sky', SKY, [[26, 176]], 1],
      ['big wings', '<path d="M96 98C76 34 26 22 18 56c-8 34 40 50 78 42z"/><path d="M104 98c20-64 70-76 78-42 8 34-40 50-78 42z"/>', [[66, 74], [134, 74]], 1],
      ['small wings', '<path d="M96 104c-40-6-66 14-60 40 6 24 46 16 60-40z"/><path d="M104 104c40-6 66 14 60 40-6 24-46 16-60-40z"/>', [[74, 120], [126, 120]], 1],
      ['spots', '<circle cx="42" cy="58" r="12"/><circle cx="158" cy="58" r="12"/><circle cx="58" cy="138" r="12"/><circle cx="142" cy="138" r="12"/>', [[42, 58], [158, 58], [58, 138], [142, 138]], '#FFC83D'],
      ['body', '<ellipse cx="100" cy="110" rx="11" ry="46"/><circle cx="100" cy="52" r="13"/>', [[100, 112]], '#9A6A45']] },
    { name: 'boat', extra: '<path d="M100 10v106" stroke-width="5"/>', parts: [
      ['boat', '<path d="M24 116h152l-24 52H48z"/>', [[100, 132]], 1],
      ['sea', '<path d="M6 158q24-14 47 0t47 0 47 0 47 0v30a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z"/>', [[30, 180]], 1],
      ['big sail', '<path d="M106 40v68h62z"/>', [[124, 92]], 1],
      ['small sail', '<path d="M94 58v50H52z"/>', [[80, 96]], '#FFE08A'],
      ['flag', '<path d="M100 10h40l-10 13 10 13h-40z"/>', [[115, 23]], '#F0483E']] },
    { name: 'ice cream', extra: '<path d="M104 9q3-6 10-6"/>', parts: [
      ['biscuit', '<path d="M122 66 142 14l18 8-20 52z"/>', [[146, 33]], '#9A6A45'],
      ['cone', '<path d="M62 112h76l-38 84z"/>', [[100, 150]], 1],
      ['bottom scoop', '<circle cx="100" cy="94" r="36"/>', [[100, 106]], 1],
      ['top scoop', '<circle cx="100" cy="56" r="28"/>', [[100, 58]], 1],
      ['cherry', '<circle cx="100" cy="20" r="13"/>', [[100, 20]], '#F0483E']] },
    { name: 'rocket', parts: [
      ['star', `<path transform="translate(146 8) scale(.44)" stroke-width="9" d="${starPath}"/>`, [[168, 32]], '#FFC83D'],
      ['fire', '<path d="M80 158h40q-2 24-20 36-18-12-20-36z"/>', [[100, 174]], '#FF8A2B'],
      ['wings', '<path d="M64 108 28 152v18l36-14z"/><path d="M136 108l36 44v18l-36-14z"/>', [[44, 148], [156, 148]], 1],
      ['', '<path d="M64 72h72v88H64z"/>', [[100, 140]], 1],
      ['top', '<path d="M64 72q0-40 36-62 36 22 36 62z"/>', [[100, 48]], 1],
      ['window', '<circle cx="100" cy="104" r="17"/>', [[100, 104]], '#BFE3FF']] },
    { name: 'kite', extra: '<path d="M64 84h92M110 146q-10 8-8 22"/>', parts: [
      ['cloud', `<path transform="translate(8 14) scale(.5)" ${PUFF}/>`, [[48, 40]], 1],
      ['sun', '<circle cx="166" cy="34" r="22"/>', [[166, 34]], '#FFC83D'],
      ['', '<path d="M110 30 64 84l46 62z"/>', [[92, 104]], 1],
      ['', '<path d="M110 30l46 54-46 62z"/>', [[128, 104]], 1],
      ['bow', '<path d="M102 170l-30-18v36zM102 170l30-18v36z"/>', [[82, 170], [122, 170]], '#F0483E']] },
    { name: 'tree', parts: [
      ['grass', LAND, [[170, 181]], 1],
      ['sun', '<circle cx="172" cy="30" r="18"/>', [[172, 30]], '#FFC83D'],
      ['trunk', '<path d="M66 176v-66h40v66z"/>', [[86, 148]], 1],
      ['leaves', '<path d="M42 120a32 32 0 0 1-12-60 34 34 0 0 1 60-36 34 34 0 0 1 56 32 32 32 0 0 1-10 62z"/>', [[84, 90]], 1],
      ['apples', '<circle cx="62" cy="70" r="11"/><circle cx="104" cy="54" r="11"/><circle cx="118" cy="96" r="11"/>', [[62, 70], [104, 54], [118, 96]], '#F0483E']] },
  ];
  const those = n => /s$/.test(n) && n !== 'grass';       // "Those are the wheels." but "That is the grass."
  const paintGame = { id: 'paint', name: 'Colour in', art: pic('paintbrush'), group: 'hands', max: 7, age: 2, from: [0, 0, 2, 3],
    skill: 'Colouring inside shapes',
    together: ['Colour a picture together with crayons and name each colour as you pick it up.', 'Draw a big circle on paper and ask your child to colour inside it.', 'Give your child a brush and a cup of plain water to paint a wall or the floor outside.'],
    async play(lvl) {
      const few = lvl === 0 || lvl === 7, own = lvl === 4 || lvl === 5 || lvl === 7;   // few: only the three big parts are left to colour. own: each part has a colour of its own. The kite has too few parts with a name for the top levels
      const art = fresh(lvl > 5 ? ART.filter(a => a.name !== 'kite') : ART, 'paint'), w = stage.clientWidth, h = stage.clientHeight, land = w > h, cols = land && h >= 420 ? 2 : 3, rows = 6 / cols;
      let sw = clamp(Math.floor(land ? (h - 64 - (rows - 1) * 12) / rows : Math.min(w, h) * .15), 64, 100);
      const side = Math.floor(land ? Math.min(h - 64, w - 68 - cols * sw - (cols - 1) * 12) : Math.min(w - 24, h - 104 - 2 * sw));
      if (!land) sw = clamp(Math.floor(Math.min((h - side - 100) / 2, (w - 48) / 3)), sw, 100);   // on a tall page the colours take the room that is left
      const parts = art.parts.map(([n, d, at, first]) => ({ n, d, at, first, open: !few || first === 1 })).filter(p => !few || p.first !== 0);
      const toFill = parts.filter(p => p.open), hues = shuffle(INKS);
      if (own) toFill.forEach((p, i) => { p.want = hues[i % 6]; });   // each part asks for its own colour: shown as a dot, then as a numeral, then only for a moment at the start
      const mark = p => !p.want || lvl === 7 ? '' : p.at.map(([x, y]) => `<g class="hnd-mark"><circle cx="${x}" cy="${y}" r="8.5" fill="#fff" stroke-width="1.5"/>${lvl === 4 ? `<circle cx="${x}" cy="${y}" r="5.5" fill="${INK[p.want]}" stroke="none"/>`
        : `<text x="${x}" y="${y + 4.6}" text-anchor="middle" font-size="13" font-weight="700" fill="#2B2350" stroke="none">${INKS.indexOf(p.want) + 1}</text>`}</g>`).join('');
      const box = el('div', 'hnd-paint fit' + (land ? '' : ' hnd-tall')), pal = el('div', 'hnd-pal');
      const card = el('div', 'hnd-card', `<svg viewBox="0 0 200 200" stroke="#2B2350" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${parts.map((p, i) => `<g data-r="${i}" fill="${p.open ? '#fff' : p.first}">${p.d}${mark(p)}</g>`).join('')}<g class="hnd-deco" fill="none">${art.extra || ''}</g></svg>`);
      card.style.width = card.style.height = side + 'px'; pal.style.cssText = `--c:${cols};--sw:${sw}px`;
      parts.forEach((p, i) => { p.g = $(`[data-r="${i}"]`, card); });
      let ink = '', mistakes = 0, openAt = 0, hinting = false, asking = false, job = null, over = false, looking = false, done;
      const sws = {}, setInk = c => { ink = c; INKS.forEach(k => sws[k].classList.toggle('hnd-on', k === c)); };
      const point = p => { const r = $('svg', card).getBoundingClientRect(); return { x: r.left + p.at[0][0] / 200 * r.width, y: r.top + p.at[0][1] / 200 * r.height }; };
      /* What is under a point: [the part, whether the shape touched is a small one]. A small shape is caught by a touch a little way outside it as well. */
      const R = Math.max(14, side * .04), small = clamp(side * .18, 64, 96), ring = [[0, 0], ...Array.from({ length: 8 }, (_, k) => [R * Math.cos(k * Math.PI / 4), R * Math.sin(k * Math.PI / 4)])];
      const under = (x, y) => { const n = document.elementFromPoint(x, y), g = n && card.contains(n) && n.closest('[data-r]'), b = g && n.getBoundingClientRect(); return g ? [parts[g.dataset.r], Math.min(b.width, b.height) < small] : []; };
      const right = p => p && p.open && !p.lock && (job ? job.todo.some(t => t.p === p) : !p.want || p.want === ink);
      const slip = (words, p, c) => {                    // a kind word; after two slips on the same part, the part and its colour glow and the hand shows the way
        mistakes++; box.dataset.slips = mistakes; hinting = true; openAt = Date.now() + 500; sfx.bad(); wobble(card);
        say(words).then(() => { hinting = false; });
        if ((p.miss = (p.miss || 0) + 1) >= 2) { p.g.classList.add('hnd-glow'); sws[c].classList.add('hnd-glow'); showHand({ path: [sws[c], point(p)] }); }
      };
      const touch = p => {
        if (over || Date.now() < openAt) return;
        if (looking || !p || !p.open || p.lock) return sfx.tap();
        if ((job || p.want) && asking) return sfx.tap();   // under four, touches made while Jumbo is still asking are play, not answers
        const task = job && (job.todo.find(t => t.p === p) || job.todo[0]);
        if (job && (p !== task.p || ink !== task.c)) {
          if (!hinting) slip(`${p !== task.p ? `${those(p.n) ? 'Those are' : 'That is'} the ${p.n || art.name}.` : `That is ${ink}.`} ${job.say}`, task.p, task.c);
          return;
        }
        if (p.want && ink !== p.want) {
          if (!hinting) slip(lvl === 7 ? (p.miss ? `The ${p.n || art.name} ${those(p.n) ? 'were' : 'was'} ${p.want}.` : `That is ${ink}. Try another colour.`) : lvl === 4 ? `That is ${ink}. This part is ${p.want}.` : `That is number ${NUM[INKS.indexOf(ink) + 1]}. This part is number ${NUM[INKS.indexOf(p.want) + 1]}.`, p, p.want);
          return;
        }
        p.c = ink; p.g.setAttribute('fill', INK[ink]); p.g.classList.remove('hnd-glow'); sws[ink].classList.remove('hnd-glow'); $$('.hnd-mark', p.g).forEach(m => m.remove()); sfx.drop();
        if (job || p.want) p.lock = true;
        if (job) { job.todo = job.todo.filter(t => t !== task); if (!job.todo.length) job.done(); return; }
        if (toFill.every(x => x.c)) { over = true; done(); }
      };
      INKS.forEach((c, k) => {
        const b = sws[c] = el('button', 'hnd-sw', blob(c) + (lvl === 5 ? `<b>${k + 1}</b>` : '')); let from = null;
        b.setAttribute('aria-label', c);
        b.addEventListener('pointerdown', e => { setInk(c); sfx.tap(); from = { x: e.clientX, y: e.clientY }; try { b.setPointerCapture(e.pointerId); } catch (err) { /* a touch is captured anyway */ } });
        b.addEventListener('pointerup', e => { const [p] = from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 24 ? under(e.clientX, e.clientY) : []; from = null; if (p) touch(p); });   // the finger slid from the colour onto the picture: that part is coloured too
        pal.append(b);
      });
      card.addEventListener('pointerdown', e => {          // a touch just outside the part that is asked for (or, in free colouring, just outside a small part with no colour yet) counts for it
        const strict = job || own, good = ([p, tiny]) => right(p) && (strict || tiny && !p.c), [hit, ...near] = ring.map(([dx, dy]) => under(e.clientX + dx, e.clientY + dy));
        touch((good(hit) ? hit : near.find(good) || hit)[0]);
      });
      const next = (k = 0) => {                          // the next right move, for the pointing hand (and the test player, which may start with the second of two)
        const t = job && (job.todo[k] || job.todo[0]), p = job ? t.p : toFill.find(x => !x.c); if (!p || over || looking) return null;
        const c = job ? t.c : p.want || INKS.find(k => !toFill.some(x => x.c === k)) || ink;   // free colouring: the hand suggests a colour not used yet
        return { sw: sws[c], at: point(p), strict: !!(job || p.want) };
      };
      box.next = next; box.append(card, pal); stage.append(box); setInk(pick(INKS));
      const finished = live(new Promise(res => { done = res; })), tell = async t => { asking = S.age < 4; await ask(t); asking = false; };
      coach(() => { const m = next(); return m && { path: [m.sw, m.at] }; }, novice, lvl === 7 ? 12000 : 7000);
      const each = lvl === 6 ? 2 : 1, jobs = lvl === 2 || lvl === 3 || lvl === 6 ? shuffle(toFill.filter(p => p.n)).slice(0, [1, 3, 0, 0, 4][lvl - 2]) : [], used = [];
      for (let k = 0; k < jobs.length; k += each) {      // "Colour the roof red.": always a colour that is not the one in hand, so a colour must be chosen first
        const todo = jobs.slice(k, k + each).map(p => { const c = pick(INKS.filter(x => x !== ink && !used.includes(x))); used.push(c); return { p, c }; });   // at level 6 two parts in one sentence, done in either order
        await live(new Promise(res => { job = { todo, say: `Colour ${todo.map(t => `the ${t.p.n} ${t.c}`).join(' and ')}.`, done: res }; tell(job.say); }));
        job = null;
      }
      if (lvl === 7) {                                    // the finished picture is shown for a moment, then its colours go: the child puts them back from memory
        const show = on => toFill.forEach(p => p.g.setAttribute('fill', on ? INK[p.want] : '#fff'));
        looking = true; show(true); await ask('Look at the colours. Remember them.'); await wait(4000); show(false); sfx.tap(); looking = false;
      }
      tell(lvl === 7 ? 'Colour it the same again.' : jobs.length ? 'Now colour the rest.' : lvl === 4 ? 'Look at the dots. Colour each part.' : lvl === 5 ? 'Look at the numbers. Colour each part.' : `Colour the ${art.name}.`);
      await finished;
      coach(null); await wait(500); sfx.win(); burst(card);
      await say(`What a lovely ${art.name}!`);
      return { mistakes: Math.min(3, mistakes) };
    } };

  /* ---------- park it: drag each vehicle into a bay, which snaps it in ---------- */
  know({ suv: 'car', lorry: 'lorry' });
  const RIDES = 'car bus cycle auto taxi police tractor ambulance fireengine scooter suv lorry'.split(' ');
  const PAINT = { car: 'red', suv: 'blue', taxi: 'yellow', tractor: 'green' };   // the vehicles that are plainly one colour
  const SIZES = [['bus', 'lorry', 'fireengine'], ['car', 'suv', 'taxi', 'auto', 'police'], ['cycle', 'scooter', 'bike']];   // long ones, middling ones, small ones
  const parkGame = { id: 'park', name: 'Park it', art: pic('taxi'), group: 'hands', max: 7, age: 2, from: [0, 1, 2, 3],
    skill: 'Dragging to a place',
    together: ['Draw parking bays on paper and park toy cars in them, one car in each bay.', 'When you park, let your child spot the space where your car, scooter or cycle will go.', 'Put the shoes away together: each pair goes back in its own place.'],
    async play(lvl) {
      const like = lvl > 5 ? lvl - 2 : lvl;               // the two top levels use the parks of levels 4 and 5 again, with a harder sentence: 'not' at 6, two at once at 7
      const w = stage.clientWidth, h = stage.clientHeight, side = like === 5 && w > h, called = c => c.name || (c.id === 'suv' ? 'car' : WORD[c.id]);
      /* Each vehicle has a home bay from level 2 (by colour, by size, by number, by its neighbour); before that any bay will do. */
      const homes = shuffle([0, 1, 2]), marks = shuffle(['bus', 'tractor', 'lorry', 'ambulance', 'fireengine']);
      const ids = [[fresh(['car', 'taxi', 'bus', 'tractor', 'suv', 'auto'], 'park')], shuffle(RIDES).slice(0, 3), shuffle(Object.keys(PAINT)).slice(0, 3), SIZES.map(pick),
        shuffle(['bus', 'car', 'tractor', 'cycle', 'lorry', 'ambulance', 'fireengine']).slice(0, 3), [...shuffle(['car', 'suv']), 'cycle']][like];   // at the top the two cars come first, so the colour word matters
      const cars = ids.map((id, k) => ({ id, f: lvl === 3 ? [1.35, 1, .7][k] : lvl ? 1 : 1.3, home: lvl < 2 ? null : homes[k], name: like === 5 && PAINT[id] && PAINT[id] + ' car' }));
      const bays = cars.map((_, i) => {
        const c = cars.find(x => x.home === i) || cars[0], node = el('div', 'hnd-bay', like === 4 ? `<span class="hnd-sign"><b>${i + 1}</b>${'<i></i>'.repeat(i + 1)}</span>` : '');
        node.style.setProperty('--f', c.f);
        if (lvl === 2) { node.classList.add('hnd-hue'); node.style.setProperty('--k', INK[PAINT[c.id]]); }
        if (like === 4) node.classList.add('hnd-num');
        return { node, i, f: c.f, hue: PAINT[c.id], mark: WORD[marks[i]] };
      });
      const u = Math.floor(Math.min(150, lvl === 0 ? Math.min((h - 64) / 3.7, (w - 24) / 1.9) : like === 5 ? (side ? Math.min((h - 64) / 4.8, (w - 24) / 4.6) : Math.min((h - 64) / 6.3, (w - 24) / 3.6))
        : Math.min((w - 24) / 4.3, (h - 64) / (lvl === 3 ? 3.8 : like === 4 ? 3.5 : 3))));
      const park = el('div', 'hnd-park fit' + (side ? ' hnd-side' : '')), lots = el('div', 'hnd-lots'), kerb = el('div', 'hnd-kerb');
      park.style.setProperty('--u', u + 'px');
      if (like === 5) bays.forEach((b, i) => { const lot = el('div', 'hnd-lot', `<div class="hnd-bay">${pic(marks[i])}</div>`); lot.append(b.node); lots.append(lot); });   // three little car parks, each with one vehicle in it already
      else { const lot = el('div', 'hnd-lot'); bays.forEach(b => lot.append(b.node)); lots.append(lot); }
      let left = cars.length, mistakes = 0, hinting = false, asking = false, job = null, finish;
      const move = (k = 0) => { const t = job && (job.todo[k] || job.todo[0]), c = job ? t && t.c : cars.find(x => !x.node.dataset.done); return c && !c.node.dataset.done && { c, b: job ? t.b : c.home === null ? bays.find(x => !x.full) : bays[c.home] }; };   // the next right move
      const drop = (c, pt) => {
        const far = b => { const m = centre(b.node); return Math.hypot(m.x - pt.x, m.y - pt.y); };
        const b = bays.filter(x => !x.full && inside(pt, x.node, u * (lvl ? .3 : .5))).sort((p, q) => far(p) - far(q))[0];   // near a bay is near enough, and nearer still will do when there is only one
        if (!b) return false;
        const task = job && (job.todo.find(t => t.c === c) || job.todo[0]);
        if (job ? c !== task.c || b !== task.b : c.home !== null && c.home !== b.i) {
          sfx.bad(); wobble(b.node);
          if (asking || hinting) return false;           // under four, a drop made while Jumbo is still asking is play, not an answer
          const want = task || { c, b: bays[c.home] };
          mistakes++; park.dataset.slips = mistakes; hinting = true;
          say(lvl === 2 ? `That one is ${b.hue}. The ${called(c)} is ${PAINT[c.id]}.` : lvl === 3 ? `That one is too ${b.f > c.f ? 'big' : 'small'} for the ${called(c)}.`
            : `${c !== task.c ? `That is the ${called(c)}.` : like === 4 ? `That is number ${NUM[b.i + 1]}.` : `That is next to the ${b.mark}.`} ${job.say}`).then(() => { hinting = false; });
          if ((want.c.miss = (want.c.miss || 0) + 1) >= 2) { want.b.node.classList.add('hnd-glow'); showHand({ path: [want.c.stand, want.b.node] }); }   // after two slips the bay glows and the hand shows the way
          return false;
        }
        b.full = true; b.node.classList.remove('hnd-glow'); c.node.dataset.done = 1; c.node.style.transition = 'none'; c.node.style.transform = ''; b.node.append(c.node);
        sfx.drop(); burst(b.node); left--;
        if (job) { job.todo = job.todo.filter(t => t !== task); if (!job.todo.length) job.done(); } else if (left) say(lvl === 2 ? `${cap(b.hue)}!` : lvl === 3 ? 'Just right!' : `${cap(called(c))}!`);
        if (!left) finish();
        return true;
      };
      shuffle([...cars]).forEach(c => {
        const big = Math.max(1, c.f);                    // a small vehicle still has a full-sized place to hold it by
        c.stand = el('div', 'hnd-stand'); c.node = el('div', 'piece hnd-car', pic(c.id));
        c.stand.style.setProperty('--f', big); c.node.style.setProperty('--p', `calc(var(--u) * ${big})`); c.node.firstChild.style.width = c.node.firstChild.style.height = c.f / big * 100 + '%';
        c.stand.append(c.node); kerb.append(c.stand); drag(c.node, pt => drop(c, pt));
      });
      park.next = k => { const m = move(k), no = m && lvl > 1 && bays.find(x => x !== m.b && !x.full); return m && { car: m.c.node, bay: m.b.node, wrong: no && no.node }; };   // for the test player
      park.append(lots, kerb); stage.append(park);
      const all = live(new Promise(res => { finish = res; })); let told = 0;
      const tell = async t => { const k = ++told; asking = S.age < 4; await ask(t); if (k === told) asking = false; };   // a question cut short by the next one must not end the next one's quiet time
      coach(() => { const m = move(); return m && { path: [m.c.stand, m.b.node] }; }, novice);
      if (lvl < 4) tell([`Park the ${called(cars[0])}.`, 'Park all three.', 'Park each one on its own colour.', 'Find the place that fits. Park each one.'][lvl]);
      else for (let k = 0; k < cars.length;) {
        const todo = cars.slice(k, lvl === 7 && !k ? 2 : k + 1).map(c => ({ c, b: bays[c.home] })), { c, b } = todo[0]; k += todo.length;
        const no = bays.filter(x => !x.full && x !== b).map(x => 'number ' + NUM[x.i + 1]).join(' or ');   // at level 6 Jumbo only says where it does not go
        const where = lvl === 6 ? `the ${called(c)}${no && `, but not in ${no}`}` : like === 4 ? `the ${called(c)} in number ${NUM[b.i + 1]}` : todo.map(t => `the ${called(t.c)} next to the ${t.b.mark}`).join(' and ');
        await live(new Promise(res => { job = { todo, done: res, say: `Park ${where}.` }; tell(job.say); }));
      }
      await all;
      coach(null); await wait(600); sfx.win();
      await say([`You parked the ${called(cars[0])}!`, 'All three are parked! Well done!', 'Every one is on its own colour!', 'Every one fits just right!'][lvl] || 'All three are parked! Well done!');
      return { mistakes: Math.min(3, mistakes) };
    } };

  GAMES.push(catchGame, wipeGame, paintGame, parkGame);
})();
