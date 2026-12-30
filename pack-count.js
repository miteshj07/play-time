'use strict';
/* Pack "count": four number games.
   Quick look (seeing how many without counting), Who has more? (comparing), Numbers (the written numbers) and Fair shares (dealing out equally).
   The ladders follow research/maths.md: small numbers first, a numeral never alone before it is known, six or more only ever as groups. */
(() => {
  for (const id of ['eyes', 'football']) if (!ALL_PICS.includes(id)) ALL_PICS.push(id);
  Object.assign(WORD, { panda: 'panda', fox: 'fox', koala: 'koala' });

  const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
  const named = (n, t) => `${cap(NUM[n])} ${n === 1 ? t[1] : t[2]}`;                 // "Three ducks"
  const room = () => ({ W: stage.clientWidth - 20, H: stage.clientHeight - 20, gap: clamp(innerWidth * .02, 12, 24) });   // the play area inside its padding, and the space between two cards
  const px = v => Math.round(v * 10) / 10;
  const put = (id, [x, y, s], cls = '') => `<img class="pic ${cls}" src="${file(id)}" alt="" draggable="false" style="left:${px(x - s / 2)}px;top:${px(y - s / 2)}px;width:${px(s)}px;height:${px(s)}px">`;
  const tag = ok => ok ? ' data-ok="1"' : '';                                        // the right card says so, for the test player
  /* choose(), with cards of a size worked out from the play area */
  const cards = (o, s) => { const p = choose(o); $('.choices', stage).style.setProperty('--s', s + 'px'); return p; };

  /* While Jumbo tells the start of a question, an empty strip keeps the room of the cards to come, so nothing jumps when they are dealt. */
  async function before(s, talk) { const hold = el('div'); hold.style.height = s + 'px'; stage.append(hold); await talk(); hold.remove(); }
  const cardSize = ({ W, H, gap }, nc) => Math.floor(Math.min((W - gap * (nc - 1)) / nc, H * .36, 240));   // answer cards with a picture above them

  /* Jumbo counts: each thing lights up as its number is said, and the count ends with the total and the thing. */
  async function countUp(nodes, t) {
    for (let k = 0; k < nodes.length; k++) { nodes[k].classList.add('cnt-on'); await say(cap(NUM[k + 1]) + '.'); }
    await say(named(nodes.length, t) + '.');
  }

  /* ---------- dots and numerals ---------- */
  const DICE = [[], [[50, 50]], [[30, 30], [70, 70]], [[24, 24], [50, 50], [76, 76]], [[28, 28], [72, 28], [28, 72], [72, 72]], [[24, 24], [76, 24], [50, 50], [24, 76], [76, 76]]];   // where the spots of a dice sit, in hundredths of a square
  const LINE = n => span(1, n).map(k => [50 + (k - (n + 1) / 2) * 30, 50]);
  const dotCard = (pts, ok) => `<svg class="pic cnt-dots" viewBox="0 0 100 100"${tag(ok)}>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</svg>`;
  const pips = n => `<span class="cnt-pips" style="grid-template-columns:repeat(${Math.min(n, 5)},auto)">${'<i></i>'.repeat(n)}</span>`;   // five to a row, like a ten-frame
  const numCard = (n, dots, ok) => `<span class="cnt-num${dots ? ' cnt-dotted' : ''}"${tag(ok)}><b class="numeral${n > 9 ? ' cnt-two' : ''}">${n}</b>${dots ? pips(n) : ''}</span>`;

  /* ---------- Quick look: how many, at a glance ---------- */
  const TWOS = [[['redheart', 'blueheart'], 'heart', 'hearts'], [['yellowheart', 'purpleheart'], 'heart', 'hearts'], [['apple', 'greenapple'], 'apple', 'apples'], [['greenheart', 'orangeheart'], 'heart', 'hearts'], [['taxi', 'police'], 'car', 'cars'], [['chick', 'duck'], 'bird', 'birds'], [['rose', 'sunflower'], 'flower', 'flowers'], [['basketball', 'football'], 'ball', 'balls'], [['banana', 'orange'], 'fruit', 'fruits']];   // one kind of thing in two colours
  const LEAF = '<div class="cnt-leaf"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-4 104 104 -4M20 80Q14 62 22 46M20 80Q38 86 54 78M44 56Q38 38 46 22M44 56Q62 62 78 54M68 32Q62 16 70 2M68 32Q84 38 98 30"/></svg></div>';
  /* Where n things sit in a box w wide and h tall: [x, y, size] for each. */
  function spots(kind, n, w, h) {
    const sq = Math.min(w, h);
    if (kind === 'line') { const s = Math.min(w / (n + .5), h * .7, 170); return span(1, n).map(k => [w / 2 + (k - (n + 1) / 2) * s * 1.12, h / 2, s]); }
    if (kind === 'scatter') {
      const base = Math.min(sq * .27, 120), sizes = shuffle([1.2, .75, 1, .85, 1.1]).slice(0, n).map(k => k * base);
      const ww = Math.min(w, h * 1.6), x0 = (w - ww) / 2;   // scattered, but in the middle of a wide box: one glance must take them all in
      for (let tries = 0; tries < 40; tries++) {
        const out = [];
        for (const s of sizes) {
          let p = null;
          for (let k = 0; k < 60 && !p; k++) { const x = x0 + s / 2 + 6 + Math.random() * (ww - s - 12), y = s / 2 + 6 + Math.random() * (h - s - 12); if (out.every(([a, b, t]) => Math.hypot(a - x, b - y) > (s + t) * .56)) p = [x, y, s]; }
          if (!p) break;
          out.push(p);
        }
        if (out.length === n) return out;
      }
    }
    return DICE[n].map(([x, y]) => [(w - sq) / 2 + x / 100 * sq, (h - sq) / 2 + y / 100 * sq, Math.min(sq * .3, 150)]);   // dice; also where a scatter that found no room ends up
  }
  const quickGame = { id: 'quick', name: 'Quick look', art: pic('eyes'), group: 'numbers', max: 10, age: 2, from: [0, 2, 4, 6], skill: 'Seeing how many at a glance',
    together: ['Hold up one, two or three fingers, hide them again, and ask how many there were.', 'Put two or three spoons under a cloth, lift it for a moment, and ask how many are hiding.', 'Roll a dice together and say the number without counting the spots.'],
    play: async lvl => ({ mistakes: await asks(lvl ? 3 : 2, async () => {
      const [lo, hi] = [[1, 2], [1, 3], [1, 3], [1, 4], [1, 4], [1, 5], [5, 7], [6, 10], [1, 5], [2, 5], [4, 7]][lvl], nc = lvl ? 3 : 2, hide = lvl >= 2;
      const n = fresh(span(lo, hi), 'quick' + lvl), two = lvl === 6 && fresh(TWOS, 'quick2'), thing = two || fresh(COUNTABLES, 'quickt'), t = lvl === 8 ? [thing[0], 'empty place', 'empty places'] : thing;
      const ten = lvl === 7 || lvl === 8, full = lvl === 8 ? 10 - n : n;   // a ten-frame; at level 8 the question is about the places with nothing in them
      const u = lvl === 9 && pick(COUNTABLES.filter(x => x !== t)), m = u ? pick(span(2, 5).filter(k => k !== n)) : 0, last = u && rand(2);   // level 9: a second kind of thing, m of them; last: the kind that is asked about comes second
      const { W, H, gap } = room(), s = cardSize({ W, H, gap }, nc), w = Math.min(W, 900), h = Math.round(Math.min(H * .9 - s - 28, w * 1.15));   // not the whole height: the cards below must sit clear of the bottom edge
      const a = u ? last ? m : n : lvl === 10 ? pick(span(Math.max(2, n - 4), Math.min(4, n - 2))) : Math.ceil(n / 2), wide = w >= h, hw = wide ? w / 2 : w, hh = wide ? h : h / 2;   // levels 6, 9 and 10: two groups, the first of them a, side by side or one above the other
      const cell = Math.min(w / 5.4, h / 2.4, 150), x0 = w / 2 - cell * 2.5, y0 = h / 2 - cell;   // levels 7 and 8: a ten-frame
      const pts = lvl === 6 || lvl > 8 ? [...spots('dice', a, hw, hh), ...spots('dice', n + m - a, hw, hh).map(([x, y, z]) => wide ? [x + hw, y, z] : [x, y + hh, z])]
        : ten ? span(0, full - 1).map(k => [x0 + (k % 5 + .5) * cell, y0 + (Math.floor(k / 5) + .5) * cell, cell * .74])
        : spots(['line', 'line', 'line', 'dice', 'scatter', 'scatter'][lvl], n, w, h);
      const frame = ten ? span(0, 9).map(k => `<i class="cnt-cell" style="left:${px(x0 + k % 5 * cell)}px;top:${px(y0 + Math.floor(k / 5) * cell)}px;width:${px(cell)}px;height:${px(cell)}px"></i>`).join('') : '';
      const box = el('div', 'cnt-pond fit', frame + pts.map((p, k) => put(two ? two[0][k < a ? 0 : 1] : u && k < a === !!last ? u[0] : t[0], p)).join('') + LEAF);
      box.style.cssText = `width:${w}px;height:${h}px`; stage.append(box);
      if (hide) {                                          // a look of about two seconds, then the leaf comes down
        const look = async words => { await say(words); await wait(2000); box.classList.add('cnt-hid'); sfx.drop(); await wait(600); };
        const only = f => $$('.pic', box).forEach((x, k) => { x.style.visibility = f(k) ? '' : 'hidden'; });
        if (lvl > 7) lastAsk = '';                         // "say it again" must not cut into the look with an old question
        await before(s, async () => {
          if (lvl < 10) return look(lvl === 8 ? 'Look for the empty places.' : u ? `Look! ${cap((last ? u : t)[2])} and ${(last ? t : u)[2]}.` : 'Look!');
          only(k => k < a); await look(`Look! Some ${t[2]}.`);   // two looks, one group in each: the first has to be kept in mind
          only(k => k >= a); box.classList.remove('cnt-hid'); await wait(500); await look(`Look! More ${t[2]}.`);
          only(() => true);
        });
      }
      const first = clamp(n - rand(nc), lo, hi - nc + 1);  // the cards are numbers next to each other, the right one among them
      const face = (k, ok) => lvl < 3 ? dotCard(LINE(k), ok) : lvl < 5 ? dotCard(DICE[k], ok) : numCard(k, true, ok);
      const nums = u ? [n, m, pick([n - 1, n + 1].filter(k => k !== m))] : span(first, first + nc - 1);   // level 9: how many there were of the other kind is always one of the cards
      const done = cards({ prompt: `How many ${t[2]}${lvl === 10 ? ' altogether' : ''}?`, praise: `Yes! ${cap(NUM[n])}!`,
        items: shuffle(nums).map(k => ({ html: face(k, k === n), ok: k === n, wrong: u && k === m ? `There are ${NUM[m]} ${u[2]}.` : `That is ${NUM[k]}.` })) }, s);
      /* a slip lifts the leaf, so the next try is made with the things in view */
      $$('.choices .card', stage).forEach(b => b.addEventListener('pointerdown', () => { if (b.classList.contains('no')) box.classList.remove('cnt-hid'); }));
      const mistakes = await done;
      box.classList.remove('cnt-hid'); await wait(hide ? 600 : 250);
      await countUp(lvl === 8 ? $$('.cnt-cell', box).slice(full) : last ? $$('.pic', box).slice(m) : $$('.pic', box).slice(0, n), t);
      if (lvl === 8) await say(`${cap(NUM[full])} and ${NUM[n]} make ten.`);
      if (lvl === 10) await say(`${cap(NUM[a])} and ${NUM[n - a]} make ${NUM[n]}.`);
      return mistakes;
    }) }) };

  /* ---------- Who has more? two friends, a plate each ---------- */
  const FRIENDS = parse('bear panda fox koala rabbit monkey pig mouse cat dog lion tiger');
  const FOOD = [['apple', 'apple', 'apples'], ['banana', 'banana', 'bananas'], ['mango', 'mango', 'mangoes'], ['carrot', 'carrot', 'carrots'], ['strawberry', 'strawberry', 'strawberries'], ['pear', 'pear', 'pears'], ['orange', 'orange', 'oranges'], ['cookie', 'biscuit', 'biscuits']];
  const PAIRS = [[[1, 4], [1, 5], [1, 6]], [[2, 4], [3, 6], [2, 5]], [[1, 2], [2, 3], [1, 3]], [[2, 3], [3, 5], [2, 4]], [[3, 4], [3, 5], [4, 6]], [[2, 4], [3, 5], [2, 5]], [[6, 7], [7, 8], [8, 9], [9, 10]]];   // fewer and more, level by level
  const BLOCK = n => n <= 3 ? [n, 1] : n === 4 ? [2, 2] : n <= 6 ? [3, 2] : [5, 2];   // a neat block: how many in a line, how many lines
  /* The biggest size at which a block of n fits a plate P wide and Q tall, and whether its lines then run down the plate. */
  function fitBlock(n, P, Q) {
    const [a, b] = BLOCK(n), f = (x, y) => Math.min(P / (x * 1.12 + .1), Q / (y * 1.12 + .1)), flat = f(a, b), tall = f(b, a);
    return tall > flat ? [tall, true] : [flat, false];
  }
  function block(n, P, Q, s, tall, pitch = 1.12, a = BLOCK(n)[0]) {
    const along = Math.min(a, n), lines = Math.ceil(n / a);
    return span(0, n - 1).map(k => {
      const u = (k % a - (along - 1) / 2) * s * pitch, v = (Math.floor(k / a) - (lines - 1) / 2) * s * pitch;
      return [P / 2 + (tall ? v : u), Q / 2 + (tall ? u : v), s];
    });
  }
  const apart = (n, P, Q, s) => { const m = s / 2 + 6; return n === 3 ? [[P / 2, m, s], [m, Q - m, s], [P - m, Q - m, s]] : [[m, m, s], [P - m, m, s], [m, Q - m, s], [P - m, Q - m, s]]; };   // three or four things spread to the edges of the plate
  const MORE_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="28" width="42" height="44" rx="11" fill="#fff"/><rect x="55" y="28" width="42" height="44" rx="11" fill="#fff"/><g fill="${INK.red}"><circle cx="24" cy="50" r="8"/><circle cx="67" cy="41" r="7.5"/><circle cx="85" cy="41" r="7.5"/><circle cx="67" cy="59" r="7.5"/><circle cx="85" cy="59" r="7.5"/></g></svg>`;
  /* How many more? Two lines of food that start level, so the ones with no partner stand out at the end. */
  async function howManyMore() {
    const d = fresh([1, 2, 3], 'moreby'), lo = 2 + rand(6 - d), hi = lo + d, who = shuffle(FRIENDS).slice(0, 2), f = fresh(FOOD, 'moref'), up = rand(2);   // who[0] has more; up: whether that one is on top
    const R = room(), s = cardSize(R, 3), w = Math.min(R.W, 900), c = Math.min(w / (hi + 1.8), (R.H * .9 - s - 28) / 2.5, 130), x0 = (w - c * (hi + 1.4)) / 2;
    const line = (it, n, y) => put(it[0], [x0 + c / 2, y, c * .96]) + span(0, n - 1).map(k => put(f[0], [x0 + c * (k + 1.9), y, c * .84], k < lo ? '' : 'cnt-extra')).join('');
    const box = el('div', 'cnt-pond fit', line(who[0], hi, c * (up ? .7 : 1.8)) + line(who[1], lo, c * (up ? 1.8 : .7)));
    box.style.cssText = `width:${w}px;height:${Math.floor(c * 2.5)}px`; stage.append(box); lastAsk = '';
    await before(s, () => say(`The ${who[0][1]} has ${NUM[hi]} ${f[2]}. The ${who[1][1]} has ${NUM[lo]}.`));
    const mistakes = await cards({ prompt: `How many more does the ${who[0][1]} have?`, praise: `Yes! ${cap(NUM[d])} more!`,   // one card is all that the friend has: the usual mix-up
      items: shuffle([d, hi, d > 1 && rand(2) ? d - 1 : d + 1]).map(k => ({ html: numCard(k, true, k === d), ok: k === d, wrong: k === hi ? `The ${who[0][1]} has ${NUM[hi]} altogether.` : `That is ${NUM[k]}.` })) }, s);
    await countUp($$('.cnt-extra', box), f);
    await say(`${cap(NUM[hi])} is ${NUM[d]} more than ${NUM[lo]}.`);
    return mistakes;
  }
  const moreGame = { id: 'more', name: 'Who has more?', art: MORE_ART, group: 'numbers', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Comparing amounts',
    together: ['Put two biscuits on one plate and five on another. Ask who has more.', 'At snack time, ask who has more grapes. Then count both lots together.', 'Build two towers of blocks and ask which one has fewer.'],
    async play(lvl) {
      if (lvl === 9) return { mistakes: await asks(3, howManyMore) };
      let asked = 0; return { mistakes: await asks(lvl === 8 ? 3 : 2, async () => {
      const far = 1 + rand(2), low = 1 + rand(10 - far);   // level 7: two numbers from 1 to 10, one or two apart
      const least = 1 + rand(6), trio = lvl === 8 && shuffle(span(least, least + 4)).slice(0, 3), late = lvl >= 7;   // level 8: three friends, three numbers close together; late: numerals first, the food only after the answer
      const [lo, hi] = trio ? [Math.min(...trio), Math.max(...trio)] : lvl === 7 ? [low, low + far] : fresh(PAIRS[lvl], 'more' + lvl), few = trio ? !rand(2) : lvl >= 3 && !rand(3);
      const ns = trio || (rand(2) ? [lo, hi] : [hi, lo]), nf = ns.length, win = ns.indexOf(few ? lo : hi), word = trio ? few ? 'the fewest' : 'the most' : few ? 'fewer' : 'more', who = shuffle(FRIENDS).slice(0, nf), f = fresh(FOOD, 'moref');
      if (few && !S.seen.cnt_fewer) { S.seen.cnt_fewer = 1; save(); await say('Fewer means not so many.'); }
      const { W, H, gap } = room(), cw = Math.floor(Math.min((W - gap * (nf - 1)) / nf, 470)) - 16, ch = Math.floor(Math.min(H * .92, 600)) - 16;   // a card for each friend, side by side, clear of the bottom edge
      const ah = Math.round(Math.min(cw * .62, ch * .27)), P = cw, tray = Math.min(ch - ah - 6, Math.round(P * (trio ? 3.4 : 2.3))), top = late ? Math.round(tray * .28) : 0, Q = tray - top;   // the friend's picture, then the plate; from level 7 the numeral ends up above the food
      const [s6, tall6] = fitBlock(6, P, Q), [s3, tall3] = fitBlock(3, P, Q), [s10, tall10] = fitBlock(10, P, Q), base = Math.min(s6, 120), big = Math.min(s3, base * 1.5);
      const lay = n => lvl === 4 ? n === lo ? apart(n, P, Q, base * .8) : block(n, P, Q, base * .8, tall6, 1.03)   // the smaller set is spread wider
        : lvl === 5 ? n === lo ? block(n, P, Q, big, tall3) : block(n, P, Q, big * .45, tall6)                      // a few big things, more small ones
        : lvl >= 6 ? block(n, P, Q, Math.min(s10, 110), tall10, 1.12, 5) : block(n, P, Q, base, tall6);   // big numbers in lines of five, like a ten-frame: six is five and one
      const plate = n => lay(n).map(([x, y, s]) => put(f[0], [x, y + top, s], late ? 'cnt-late' : '')).join('') + (late ? `<b class="cnt-big" style="font-size:${Math.round(Math.min(P * .7, tray * .4))}px">${n}</b>` : '');
      /* the question names the food: with a few big pears against more small ones, "more pears" can only mean the number */
      const done = choose({ prompt: `Who has ${word} ${f[2]}?`, praise: `Yes! The ${who[win][1]} has ${word}.`, cls: 'cnt-more',
        items: ns.map((_, k) => ({ ok: k === win, wrong: `The ${who[k][1]} has ${NUM[ns[k]]}.`,
          html: `<span class="cnt-side"${tag(k === win)} style="width:${cw}px"><span class="cnt-face" style="height:${ah}px">${pic(who[k][0])}</span><span class="cnt-plate" style="height:${tray}px">${plate(ns[k])}</span></span>` })) });
      const sides = $$('.choices .card', stage), mistakes = await done;
      const full = lo + hi <= 10 || ++asked === 3 || mistakes;   // big plates are counted one by one after a slip and at the end of the round; in between their totals are named, or three long counts would fill the round. With three friends only the answer is counted
      await wait(300);
      if (late) { sides.forEach(c => c.classList.add('cnt-shown')); await wait(600); }   // the numbers turn into food, and that is counted like any other plate
      for (const [k, c] of sides.entries()) {
        const things = $$('.cnt-plate .pic', c);
        if (trio ? k === win : full) await countUp(things, f); else { things.forEach(x => x.classList.add('cnt-on')); await say(named(ns[k], f) + '.'); }
        await wait(250);
      }
      await say(trio ? `${cap(NUM[ns[win]])} is ${word}.` : few ? `${cap(NUM[lo])} is less than ${NUM[hi]}.` : `${cap(NUM[hi])} is more than ${NUM[lo]}.`);
      return mistakes;
    }) }; } };

  /* ---------- Numbers: hear a number and find it; later, put it with the group that has that many ---------- */
  const NUM_ART = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><text y="71" font-size="56" font-weight="700" text-anchor="middle"><tspan x="18" fill="${INK.red}">1</tspan><tspan x="49" fill="${INK.blue}">2</tspan><tspan x="82" fill="${INK.green}">3</tspan></text></svg>`;
  const heap = (id, n) => DICE[n].map(([x, y]) => `<img class="pic" src="${file(id)}" alt="" draggable="false" style="left:${x - 15}%;top:${y - 15}%">`).join('');
  const tenFrame = n => `<svg class="cnt-frame" viewBox="0 0 104 44" aria-hidden="true">${span(0, 9).map(k => `<rect x="${2 + k % 5 * 20}" y="${2 + Math.floor(k / 5) * 20}" width="20" height="20"/>${k < n ? `<circle cx="${12 + k % 5 * 20}" cy="${12 + Math.floor(k / 5) * 20}" r="7"/>` : ''}`).join('')}</svg>`;
  /* Three groups and three numbers: each number is dragged (or tapped, then sent) to the group that has that many. */
  async function matchRound(tens) {
    const ns = shuffle(span(1, tens ? 10 : 5)).slice(0, 3), t = fresh(COUNTABLES, 'numt');
    const wrap = el('div', 'cnt-match fit'), top = el('div', 'cnt-groups'), bot = el('div', 'cnt-tiles');
    wrap.append(top, bot); stage.append(wrap);
    const groups = ns.map(n => { const g = el('div', 'cnt-group', tens ? tenFrame(n) : heap(t[0], n)); g.dataset.n = n; top.append(g); return g; });
    let left = ns.length, mistakes = 0, turn = 0, counting = Promise.resolve();
    const count = g => {                                   // counted aloud; a newer move cuts the count short, so two counts never talk over each other
      const my = ++turn, things = $$('.pic', g);
      counting = (async () => {
        for (let k = 0; k < things.length && my === turn; k++) { things[k].classList.add('cnt-on'); await say(cap(NUM[k + 1]) + '.'); }
        things.forEach(x => x.classList.add('cnt-on'));
        if (my === turn) await say(named(things.length, t) + '.');
      })();
    };
    ask(tens ? 'Put each number with its dots.' : `Put each number with its ${t[2]}.`);
    coach(() => { const p = $$('.cnt-tile', bot).find(x => !x.dataset.done); return p && { path: [p, groups.find(g => g.dataset.n === p.dataset.n)] }; }, novice);
    await live(new Promise(res => shuffle(ns).forEach(n => {
      const p = el('div', 'piece cnt-tile', `<b class="numeral${n > 9 ? ' cnt-two' : ''}">${n}</b>`); p.dataset.n = n; bot.append(p);
      drag(p, pt => {
        const g = groups.find(x => !x.classList.contains('cnt-done') && inside(pt, x, 12));
        if (!g) return false;
        if (+g.dataset.n !== n) {
          turn++; sfx.bad(); wobble(g); sayGently(`That is ${NUM[g.dataset.n]}. Find ${NUM[n]}.`);
          if (++mistakes >= 2) { const home = groups.find(x => +x.dataset.n === n); home.classList.add('cnt-hint'); showHand({ path: [p, home] }); }   // two slips: show where this one goes
          return false;
        }
        g.className = 'cnt-group cnt-done'; g.append(el('em', 'badge', String(n))); p.dataset.done = 1; p.style.visibility = 'hidden'; sfx.drop();   // the tile keeps its place, unseen, so the others do not shift
        if (tens) { turn++; say(cap(NUM[n]) + '!'); } else count(g);
        if (!--left) res();
        return true;
      });
    })));
    await counting; await wait(600); sfx.win(); await say('You matched them all!');
    return { mistakes: Math.min(mistakes, 3) };
  }
  const numbersGame = { id: 'numbers', name: 'Numbers', art: NUM_ART, group: 'numbers', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Knowing the written numbers',
    together: ['Hunt for numbers on doors, buses and clocks, and say each one aloud.', 'Write 1, 2 and 3 on bits of paper and put that many spoons on each.', 'Say a number and ask your child to hold up that many fingers.'],
    async play(lvl) {
      if (lvl === 3 || lvl === 5) return matchRound(lvl === 5);
      if (lvl === 7) return { mistakes: await asks(3, async () => {   // one to ten in a row, and one of them is missing
        const n = fresh(span(2, 9), 'num7'), first = clamp(n - rand(3), 1, 8);
        const line = el('div', 'cnt-line fit', span(1, 10).map(k => k === n ? '<span class="cnt-gap">?</span>' : `<span>${k}</span>`).join(''));
        stage.append(line);
        const mistakes = await choose({ prompt: 'Which number is missing?', praise: `Yes! ${cap(NUM[n])}!`,
          items: shuffle(span(first, first + 2)).map(k => ({ html: numCard(k, false, k === n), ok: k === n, wrong: `That is ${NUM[k]}.` })) });
        const gap = $('.cnt-gap', line); gap.textContent = n; gap.className = 'cnt-in'; sfx.drop();
        await say(`${cap(NUM[n - 1])}, ${NUM[n]}, ${NUM[n + 1]}.`);
        return mistakes;
      }) };
      if (lvl === 8) return { mistakes: await asks(3, async () => {   // a full ten-frame and some more: a teen number is ten and a bit
        const n = fresh(span(11, 19), 'num8'), first = clamp(n - rand(3), 11, 17), R = room(), s = cardSize(R, 3), free = R.H * .9 - s - 28, shape = 104 / 44;
        const side = Math.min((R.W - R.gap) / 2, free * shape, 420), pile = Math.min(R.W, (free - R.gap) / 2 * shape, 420);   // the two frames side by side or one above the other, whichever is bigger
        const box = el('div', 'cnt-tens fit', tenFrame(10) + tenFrame(n - 10));
        box.style.cssText = `flex-direction:${side > pile ? 'row' : 'column'};gap:${R.gap}px;--w:${Math.floor(Math.max(side, pile))}px`; stage.append(box); lastAsk = '';
        await before(s, () => say('Ten dots, and more.'));
        const mistakes = await cards({ prompt: 'How many dots altogether?', praise: `Yes! ${cap(NUM[n])}!`,
          items: shuffle(span(first, first + 2)).map(k => ({ html: numCard(k, false, k === n), ok: k === n, wrong: `That is ${NUM[k]}.` })) }, s);
        const all = $$('circle', box);                     // counted on from ten, not from one
        all.slice(0, 10).forEach(x => x.classList.add('cnt-on')); await say('Ten.');
        for (let k = 10; k < n; k++) { all[k].classList.add('cnt-on'); await say(cap(NUM[k + 1]) + '.'); }
        await say(`${cap(NUM[n])} dots. Ten and ${NUM[n - 10]} make ${NUM[n]}.`);
        return mistakes;
      }) };
      const [lo, hi, nc] = { 0: [1, 3, 2], 1: [1, 5, 3], 2: [1, 5, 3], 4: [1, 10, 4], 6: [11, 20, 4] }[lvl], dots = lvl < 2;   // below level 2 every numeral carries its dots
      return { mistakes: await asks(Math.min(nc, 3), async () => {   // four cards are asked twice too: one tap is too short a round, and too easy a star
        const n = fresh(span(lo, hi), 'num' + lvl);
        const mistakes = await choose({ key: `n${n}`, prompt: fresh(['Tap number #.', 'Where is number #?', 'Find number #!', 'Can you see number #?'], '_num').replace('#', NUM[n]), praise: `Yes! ${cap(NUM[n])}!`,
          items: shuffle([n, ...shuffle(span(lo, hi).filter(k => k !== n)).slice(0, nc - 1)]).map(k => ({ html: numCard(k, dots, k === n), ok: k === n, wrong: `That is ${NUM[k]}.` })) });
        if (dots) await countUp($$('.card.yes .cnt-pips i', stage), ['dot', 'dot', 'dots']);
        return mistakes;
      }) };
    } };

  /* ---------- Fair shares: deal the food out until every friend has the same ----------
     Any friend takes a piece, so a share can come out unequal. Then the plates are read out side by side and the child puts it right:
     only the fullest plate gives, so every move is a step towards equal. Nothing is ever called wrong. */
  const SHARES = [[[2, 2]], [[4, 2]], [[6, 2]], [[6, 3]], [[4, 2], [6, 2]], [[8, 2], [9, 3]], [[5, 2], [7, 2]]];   // how many things, between how many friends, level by level
  const shareGame = { id: 'share', name: 'Fair shares', art: `<span class="mini3">${pic('cookie')}${pic('cookie')}</span>`, group: 'numbers', max: 6, age: 4, from: [0, 0, 0, 2], skill: 'Sharing out equally',
    together: ['Share six grapes between two plates: one for you, one for me, until they are gone.', 'Let your child give out the spoons at dinner, one for each person.', 'Share five biscuits between the two of you, and talk about the one left over.'],
    async play(lvl) {
      const [total, nf] = fresh(SHARES[lvl], 'share' + lvl);
      const fair = Math.floor(total / nf), over = total % nf, most = fair + 1, f = fresh(FOOD, 'sharef'), who = shuffle(FRIENDS).slice(0, nf), dealt = lvl !== 4;   // level 4 starts with the food already on the plates, unequal
      const { W, H } = room(), across = r => Math.ceil(total / r), fit = r => Math.min(W / across(r), H * .3 / r, 110), rows = fit(2) > fit(1) ? 2 : 1, b = Math.floor(fit(rows));   // the pile lies in one row or two, whichever makes the pieces bigger
      const pileH = dealt ? rows * b + 12 : 0, cols = nf + (over ? 1 : 0), fw = Math.floor(Math.min((W - 8 * (cols - 1)) / cols, 300)), Hf = H * .9 - pileH - (dealt ? 14 : 0), fh =Math.round(Math.min(fw * .7, Hf * .28)), dh = Hf - fh - 18;
      let dc = 1, ds = 0;                                  // a plate holds one more than a fair share, in the grid that keeps the pieces biggest
      for (let c = 1; c <= most; c++) { const s = Math.min((fw - 4) / c, dh / Math.ceil(most / c)); if (s > ds) { ds = s; dc = c; } }
      ds = Math.floor(Math.min(ds, b));
      const wrap = el('div', 'cnt-share fit'), pile = el('div', 'cnt-pile'), table = el('div', 'cnt-friends');
      wrap.dataset.fair = fair; pile.style.cssText = `width:${across(rows) * b + 12}px;height:${pileH}px;--p:${b}px`; table.style.setProperty('--p', ds + 'px');
      const pals = who.map(it => {
        const node = el('div', 'cnt-friend', `<span class="cnt-face" style="height:${fh}px">${pic(it[0])}</span><div class="cnt-dish"></div>`), dish = $('.cnt-dish', node);
        node.style.width = fw + 'px'; dish.style.cssText = `height:${Math.ceil(most / dc) * ds + 12}px;grid-template-columns:repeat(${dc},${ds}px);grid-auto-rows:${ds}px`;
        table.append(node); return { node, dish, word: it[1], n: () => dish.children.length };
      });
      const basket = over ? el('div', 'cnt-basket', pic('basket')) : null;
      if (basket) { basket.style.cssText = `width:${fw}px;height:${fh + 6 + Math.ceil(most / dc) * ds + 12}px`; table.insertBefore(basket, pals[1].node); }
      if (dealt) wrap.append(pile);
      wrap.append(table); stage.append(wrap);

      let mistakes = 0, fixing = !dealt, done = false, finish, sent = null;   // sent: where the last piece was let go
      const inPile = () => $$('.cnt-bis', pile), counts = () => pals.map(p => p.n()), spread = () => Math.max(...counts()) - Math.min(...counts());
      const least = () => pals.reduce((a, p) => p.n() < a.n() ? p : a), fullest = () => pals.reduce((a, p) => p.n() > a.n() ? p : a);
      const tooMany = () => counts().reduce((a, k) => a + k, 0) > fair * nf;      // more on the plates than can be shared: one has to go back
      const tell = () => pals.map(p => `The ${p.word} has ${p.n() ? NUM[p.n()] : 'none'}.`).join(' ') + (tooMany() ? ' Put one back in the basket.' : ' Make them the same.');
      const givers = () => { const left = inPile().length, top = Math.max(...counts()); pals.forEach(p => p.dish.classList.toggle('cnt-give', !done && !left && spread() > 0 && p.n() === top)); };
      const next = () => {                                 // the next right move, for the pointing hand
        const left = inPile();
        if (left.length) return [left[left.length - 1], basket && least().n() === fair ? basket : least().dish];
        return spread() ? [fullest().dish.lastChild, tooMany() ? basket : least().dish] : null;
      };
      const give = (piece, pt) => {
        sent = pt;
        if (done) return false;
        const from = piece.parentNode, was = spread(), pal = pals.find(p => inside(pt, p.node, 8)), to = basket && inside(pt, basket, 8) ? basket : pal && pal.dish;
        if (!to || to === from) return false;              // let go somewhere else: it glides home, and that is not a slip
        if (to === basket) { if ($$('.cnt-bis', basket).length >= over) return false; }
        else if (pal.n() >= most) { wobble(to); sayGently(`The ${pal.word} has ${NUM[most]}. Give the ${least().word} one.`); return false; }
        if (from === pile) piece.replaceWith(el('i', 'cnt-gone'));   // its place in the pile stays empty, so the other pieces do not shift
        piece.style.transition = 'none'; piece.style.transform = ''; to.append(piece); void piece.offsetWidth; piece.style.transition = ''; sfx.drop();
        const left = inPile().length, now = spread();
        if (!left && !now) { done = true; givers(); finish(); return true; }
        givers();
        if (!left) {                                       // not the same yet: the plates are read out, and the child puts it right
          if (!fixing || now >= was) mistakes++;
          fixing = true; ask(tell());
          if (mistakes >= 2) showHand({ path: next() });   // still not right after a second go: show the move
        }
        else if (basket && least().n() === fair) ask('One left over. Put it back in the basket.');
        else say(to === basket ? 'Back in the basket.' : `One for the ${pal.word}.`);
        return true;
      };
      /* While a share is being put right only the fullest plate gives. A touch on another friend then gets an answer, not silence
         (unless that touch was the second tap that has just sent a piece there). */
      pals.forEach(p => p.node.addEventListener('pointerdown', e => {
        if (done || inPile().length || !spread() || p.dish.classList.contains('cnt-give') || sent && sent.x === e.clientX && sent.y === e.clientY) return;
        sayGently(`Take one from the ${fullest().word}.`); showHand({ path: next() });
      }));
      const lay = home => { const p = el('div', 'piece cnt-bis', pic(f[0])); home.append(p); drag(p, pt => give(p, pt)); };
      if (dealt) for (let k = 0; k < total; k++) lay(pile);
      else shuffle([fair + 1, fair - 1]).forEach((n, i) => { for (let k = 0; k < n; k++) lay(pals[i].dish); });
      givers();
      ask(dealt ? `Share the ${f[2]}. Give everyone the same.` : tell());
      coach(() => { const m = !done && next(); return m && m[0] && { path: m }; }, novice);
      await live(new Promise(res => { finish = res; }));
      await wait(500);
      for (const p of pals) { await countUp([...p.dish.children], f); await wait(200); }   // Jumbo counts each plate
      sfx.win(); await say(over ? `${cap(NUM[fair])} each, and one left over.` : `${cap(NUM[fair])} each. That is fair!`);
      return { mistakes: Math.min(mistakes, 3) };
    } };

  GAMES.push(quickGame, moreGame, numbersGame, shareGame);
})();
