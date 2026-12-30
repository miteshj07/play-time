'use strict';
/* Play Time pack "sums": one more and one fewer, a number path, ordering by size, and shapes by their sides.
   Like every game, each plays ONE round at the level it is given and reports how many slips there were. */
(() => {
  ALL_PICS.push('peanuts', 'bowl');
  Object.assign(WORD, { peanuts: 'peanut', bowl: 'bowl' });

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const things = (n, one) => `${NUM[n]} ${one}${n === 1 ? '' : 's'}`;
  const mark = (html, ok) => `<span class="sum-in"${ok ? ' data-ok="1"' : ''}>${html}</span>`;   // the test player reads which card is right
  const numeral = n => `<b class="numeral">${n}</b>`;
  const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659];
  const img = (id, k, cls = '') => `<img class="pic ${cls}" src="${file(id)}" alt="" draggable="false" style="width:${k}%;height:${k}%">`;
  const gapTo = (pt, node) => { const c = centre(node); return Math.hypot(c.x - pt.x, c.y - pt.y); };
  const hit = (pt, nodes, pad) => nodes.filter(x => inside(pt, x, pad)).sort((a, b) => gapTo(pt, a) - gapTo(pt, b))[0];   // places stand side by side: a drop between two belongs to the nearer one
  const slips = () => { let at = 0; return () => Date.now() - at > 500 && !!(at = Date.now()); };   // a flat palm lands as several touches at once: wrong touches in the half second after a slip are not counted again
  const PIPS = [[], [[50, 50]], [[30, 30], [70, 70]], [[26, 26], [50, 50], [74, 74]], [[30, 30], [70, 30], [30, 70], [70, 70]], [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], [[30, 24], [70, 24], [30, 50], [70, 50], [30, 76], [70, 76]]];
  const dots = n => `<svg class="pic" viewBox="0 0 100 100" fill="${INK.blue}">${PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11"/>`).join('')}</svg>`;   // laid out like a dice, so the number can be seen at a glance

  /* A round that ends with answer cards: the picture on top takes the room the cards leave, and nothing jumps when the cards are dealt. */
  const cardPx = n => Math.round(Math.min(innerWidth * (n > 2 ? .27 : .36), innerHeight * .22));
  function scene(cls, cards) {
    stage.className = 'sum-top';
    const box = el('div', 'sum-scene fit ' + cls), gap = parseFloat(getComputedStyle(stage).rowGap) || 16;
    box.W = stage.clientWidth - 20; box.H = Math.max(120, stage.clientHeight * .93 - 20 - (cards ? cardPx(cards) + gap : 0));   // a strip at the bottom of the screen stays empty: wrists rest there
    box.style.width = box.W + 'px'; box.style.height = box.H + 'px';
    stage.append(box); return box;
  }
  function answers(o) {
    const done = choose(o);
    $('.choices', stage).style.setProperty('--s', cardPx(o.items.length) + 'px');
    return done;
  }
  /* Jumbo counts the things one by one and ends on how many there are: "One, two, three. Three frogs." */
  async function countUp(nodes, one, tail = '') {
    for (let k = 0; k < nodes.length; k++) { boop(nodes[k], () => sfx.key(SCALE[k % 10])); await say(cap(NUM[k + 1]) + (k < nodes.length - 1 ? ',' : '.')); }
    await say(cap(things(nodes.length, one)) + tail + '.');
  }

  /* ---------- one more: frogs on a log, then frogs under a leaf, then ducks in the reeds ---------- */
  const PETS = [['frog', 'hops', 'hop'], ['bird', 'flies', 'fly'], ['turtle', 'walks', 'walk'], ['ladybird', 'crawls', 'crawl'], ['snail', 'slides', 'slide']];   // every story has other visitors
  /* A pond with rows of five seats (six on the level that goes up to six) and room above for one that is coming or going. */
  function pond(seats, cards, cls = '') {
    const box = scene('sum-pond ' + cls, cards), per = seats > 6 ? 5 : Math.max(5, seats), rows = Math.ceil(seats / per);
    box.style.setProperty('--f', Math.floor(clamp(Math.min(box.W / (per + 1.3), box.H / (rows * 1.32 + 1.6)), 30, 150)) + 'px');
    const logs = el('div', 'sum-logs'), leaf = el('div', 'sum-leaf'); box.append(logs);
    const spots = range(0, rows * per - 1).map(k => {
      if (k % per === 0) logs.append(el('div', 'sum-log'));
      const s = el('i', 'sum-seat'); s.style.setProperty('--r', Math.floor(k / per)); logs.lastChild.append(s); return s;
    });
    logs.append(leaf);
    box.addEventListener('pointerdown', e => { const a = e.target.closest('.sum-pet'); if (a) boop(a, sfx.tap); });   // every touch does something
    return { box, leaf, put: (id, k, up) => { const a = el('span', 'sum-pet' + (up ? ' sum-up' : ''), pic(id)); spots[k].append(a); return a; } };
  }
  /* The cards for a number: its neighbours, so a child who is one out sees their answer there. */
  function near(n, cards, top) {
    if (cards === 2) return [n, n > 1 && (n === top || rand(2)) ? n - 1 : n + 1];
    const lo = clamp(n - rand(3), 1, top - 2);
    return [lo, lo + 1, lo + 2];
  }
  async function hidingDucks() {                        // a few ducks: some swim into the reeds, and the ones left show how many
    const [n, hid] = fresh([[3, 1], [3, 2], [4, 1], [4, 3], [5, 1], [5, 2], [5, 3], [5, 4], [6, 1], [6, 2], [6, 4], [6, 5]], 'ducks'), left = n - hid, P = pond(n, 3, 'sum-ducks');   // never as many hiding as there are left
    P.leaf.remove(); P.box.firstChild.append(el('div', 'sum-reeds', REEDS));
    const all = range(0, n - 1).map(k => P.put('duck', k));
    lastAsk = '';                                       // "say it again" must not cut into the story with an old question
    await say(`Look! ${cap(NUM[n])} ducks.`); await wait(300);
    const told = say('Some ducks hide in the reeds.');
    for (const d of all.slice(left)) { d.classList.add('sum-up'); sfx.tap(); await wait(600); }
    await told;
    const mistakes = await answers({ prompt: `${cap(NUM[n])} ducks. How many are hiding?`, praise: `Yes! ${cap(NUM[hid])} ${hid > 1 ? 'are' : 'is'} hiding!`,
      items: shuffle([hid, left, pick([1, 2, 3, 4].filter(k => k !== hid && k !== left))]).map(k => ({ html: mark(numeral(k), k === hid), ok: k === hid, wrong: k === left ? `${cap(things(k, 'duck'))} ${k > 1 ? 'are' : 'is'} here.` : `That is ${NUM[k]}.` })) });
    for (const d of all.slice(left)) d.classList.remove('sum-up');
    await wait(700); await countUp(all.slice(left), 'duck');
    await say(`${cap(NUM[left])} and ${NUM[hid]} make ${NUM[n]}.`);
    return mistakes;
  }
  const REEDS = `<svg viewBox="0 0 300 100" preserveAspectRatio="none">${range(0, 19).map(k => `<path d="M${k * 15 - 4} 100Q${k * 15 + 2} 40 ${k * 15 + (k % 3) * 5} ${6 + (k * 7) % 22}Q${k * 15 + 14} 44 ${k * 15 + 22} 100Z" fill="${k % 2 ? '#2A8F47' : '#3FB65F'}"/>`).join('')}<rect y="52" width="300" height="48" fill="#2A8F47"/>${range(0, 5).map(k => `<rect x="${k * 52 + 14}" y="${8 + (k % 2) * 12}" width="9" height="30" rx="4.5" fill="#9A6A45"/>`).join('')}</svg>`;
  async function frogStory(lvl) {
    const hide = lvl === 3 || lvl === 4 || lvl >= 6, by = lvl === 5 ? 2 : 1, top = [3, 4, 5, 3, 5, 6, 5, 10][lvl], low = lvl === 7 ? 5 : 1;
    const less = lvl === 2 || lvl >= 5 && fresh([true, false], 'fewer');   // where frogs both come and go, a round has one story of each
    const pool = (less ? range(Math.max(low, by + 1), top) : range(low, top - by)).map(n => [n, less ? n - by : n + by]), [start, end] = fresh(pool, 'onemore'), [pet, hops, hop] = fresh(PETS, 'pet');
    const cards = lvl ? 3 : 2, P = pond(top, cards), frogs = range(0, start - 1).map(k => P.put(pet, k));
    const look = `${cap(things(start, pet))}.`, move = `${cap(NUM[by])} ${less ? '' : 'more '}${by > 1 ? `${pet}s ${hop}` : `${pet} ${hops}`} ${less ? 'away' : hide ? 'under' : 'on'}.`, prompt = hide ? `How many ${pet}s are hiding?` : `How many ${pet}s now?`;
    lastAsk = '';                                       // "say it again" must not cut into the story with an old question
    await say('Look! ' + look); await wait(300);
    if (hide) { P.leaf.classList.add('sum-on'); sfx.drop(); await say(start > 1 ? 'They hide under the leaf.' : 'It hides under the leaf.'); }
    const told = say(move);
    for (let k = 0; k < by; k++) {
      if (less) { const f = frogs.pop(); if (hide) { f.classList.add('sum-up'); await wait(900); } f.classList.add('sum-gone'); sfx.pop(); await wait(700); }
      else { const f = P.put(pet, frogs.length, true); frogs.push(f); await wait(900); f.classList.remove('sum-up'); sfx.drop(); await wait(700); }
    }
    await told;
    const asked = answers({ prompt, praise: `Yes! ${cap(NUM[end])}!`,
      items: shuffle(near(end, cards, lvl === 7 ? 10 : 6)).map(n => ({ html: mark(lvl === 7 ? numeral(n) : dots(n), n === end), ok: n === end, wrong: `That is ${NUM[n]}.` })) });
    lastAsk = `${look} ${move} ${prompt}`;              // and once the question is out, it tells the whole story again: under the leaf there is nothing to look at
    const mistakes = await asked;
    if (hide) { P.leaf.classList.remove('sum-on'); await wait(600); }
    await countUp(frogs, pet);
    return mistakes;
  }
  const frogsGame = {
    id: 'onemore', name: 'One more', art: pic('frog'), group: 'numbers', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'One more and one fewer',
    together: ['Line up three spoons. Add one more and ask "How many now?" Then take one away and ask again.', 'Sing "Five little ducks" and fold one finger down each time a duck swims away.', 'Hide two toys under a cloth, slip one more under, and ask how many are hiding. Lift the cloth and count together.'],
    play: async lvl => ({ mistakes: await asks(lvl ? 3 : 2, () => lvl === 8 ? hidingDucks() : frogStory(lvl)) }),   // a few short stories in a round, so that one lucky tap is not enough
  };

  /* ---------- Jumbo's walk: a straight path of numbered stones, the board game that helps a child feel how big each number is ---------- */
  /* One row, left to right, where the stones stay big enough to tap; otherwise two rows of five, each left to right, joined by a dotted line.
     Jumbo and the peanut stand just above a stone, so its number is never covered. room: the height kept for what goes under the path.
     back: Jumbo walks from the last stone to the first, so the arrow on the join points up. */
  function path(parent, nums, W, H, room, back) {
    const n = nums.length, size = cols => Math.min((W - (cols - 1) * 4) / cols, (H - room) / (Math.ceil(n / cols) * 1.85), 150);
    const cols = n > 5 && size(n) < 96 && size(5) > size(n) ? 5 : n, q = Math.floor(size(cols)), box = el('div', 'sum-path fit');
    box.style.setProperty('--q', q + 'px'); box.style.setProperty('--cols', cols);
    const stones = nums.map(v => { const b = el('button', 'sum-stone', `<b>${v}</b>`); b.n = v; box.append(b); return b; });
    const jumbo = el('div', 'sum-jumbo', JUMBO), nut = el('div', 'sum-nut', pic('peanuts'));
    box.append(nut, jumbo); parent.append(box);
    if (cols < n) {
      const a = stones[cols - 1], b = stones[cols], x1 = a.offsetLeft + q / 2, y1 = a.offsetTop + q, x2 = b.offsetLeft + q / 2, y2 = b.offsetTop;
      box.prepend(el('div', 'sum-join', `<svg width="${box.offsetWidth}" height="${box.offsetHeight}"><path d="M${x1} ${y1 + (back ? 20 : 6)}V${y1 + (y2 - y1) * (back ? .8 : .2)}H${x2}V${y2 - (back ? 6 : 20)}"/><path class="sum-tip" d="${back ? `M${x1 - 12} ${y1 + 22}h24l-12 -16z` : `M${x2 - 12} ${y2 - 22}h24l-12 16z`}"/></svg>`));
    }
    let at = -1;
    return { box, stones, jumbo, nut, over: (node, k) => { node.style.left = stones[k].offsetLeft + 'px'; node.style.top = stones[k].offsetTop + 'px'; },
      stand(k) { if (at >= 0) stones[at].classList.remove('sum-here'); at = k; stones[k].classList.add('sum-here'); this.over(jumbo, k); } };
  }
  const room = () => ({ W: stage.clientWidth - 20, H: stage.clientHeight * .93 - 20 });
  const lift = node => { node.style.marginBottom = Math.round(stage.clientHeight * .07) + 'px'; return node; };   // for the lowest thing on the page: the strip that room() keeps free is all under it, where wrists rest
  async function feast(P) { P.nut.classList.add('sum-eaten'); burst(P.nut); P.jumbo.classList.add('yum'); sfx.win(); await say('Yum! Jumbo got the peanut!'); }
  /* Spin one or two, then tap each stone Jumbo hops to while he says its number, until he reaches the peanut. */
  async function stroll(nums, from, back) {
    const { W, H } = room(), d = Math.round(clamp(Math.min(W * .26, H * .22), 72, 170)), P = path(stage, nums, W, H, d + 30, back);
    const spin = el('button', 'sum-spin', '<b>1</b><b>2</b><i class="sum-needle"></i>'), goal = back ? 0 : nums.length - 1, dir = back ? -1 : 1;
    const hop = back ? 'Hop back one stone.' : 'Tap the next stone.', slip = slips();
    spin.style.setProperty('--d', d + 'px'); stage.append(spin);
    let at = from, hops = 0, busy = true, wrong = 0, mistakes = 0, turns = 0, done;
    const end = live(new Promise(r => { done = r; })), next = () => P.stones[at + dir];
    /* It is the spinner's turn, or the stones' turn: "say it again" gives the instruction for whichever it is. */
    const ready = () => { busy = false; P.box.want = hops ? next() : null; spin.classList.toggle('sum-go', !hops); if (!hops) delete spin.dataset.k; lastAsk = hops ? hop : 'Tap the spinner.'; };
    P.stand(at); P.over(P.nut, goal);
    spin.addEventListener('pointerdown', async () => {
      if (busy || hops) return sfx.tap();                 // not the spinner's turn: the touch is only play
      const k = Math.abs(goal - at) >= 2 && rand(3) ? 2 : 1;
      busy = true; spin.classList.remove('sum-go'); sfx.tap(); $('.sum-needle', spin).style.transform = `rotate(${++turns * 720 + (k === 1 ? -90 : 90)}deg)`;
      await wait(900); spin.dataset.k = k; await say(k === 1 ? 'One hop.' : 'Two hops.');
      hops = k; ready();
      if (turns === 1) { say(hop); if (novice) showHand({ tap: next() }); }   // the first spin of a round: say what the hops are for, and show a new child the stone
    });
    P.stones.forEach((s, k) => s.addEventListener('pointerdown', async () => {
      if (busy || !hops) return sfx.tap();                // not the moment for a hop: the touch is only play
      if (k !== at + dir) {
        if (slip()) { mistakes++; wrong++; wobble(s); sfx.bad(); sayGently(`That is ${NUM[s.n]}. ${hop}`); }
        if (wrong >= 2) { next().classList.add('sum-hint'); showHand({ tap: next() }); }
        return;
      }
      busy = true; P.box.want = null; wrong = 0; s.classList.remove('sum-hint'); at = k; hops--; P.stand(k); sfx.key(SCALE[(s.n - 1) % 10]);
      await say(cap(NUM[s.n]) + '.');                     // one touch, one number word
      if (at === goal) return done();
      ready();
    }));
    coach(() => !busy && at !== goal && { tap: hops ? next() : spin }, novice);
    await say(back ? `Jumbo walks back from ${NUM[nums[from]]}.` : from ? `Jumbo is on ${NUM[nums[from]]}.` : 'Jumbo wants the peanut.');
    ask('Tap the spinner.'); ready();
    await end; await feast(P);
    return { mistakes: Math.min(mistakes, 3) };
  }
  /* Tap the stone Jumbo names: three numbers in a round. hops: he says how many times he will hop, and the child works out where he lands. */
  async function nameStones(hops) {
    const { W, H } = room(), P = path(stage, range(1, 10), W, H, 0);
    let mistakes = 0;
    P.nut.remove(); P.stand(0);
    P.stones.forEach(s => s.addEventListener('pointerdown', () => (P.box.pick || sfx.tap)(s)));
    for (const n of shuffle(range(hops ? 3 : 2, 10)).slice(0, 3)) {
      const by = hops ? 2 + rand(Math.min(3, n - 2)) : 0, from = n - by;   // two, three or four hops, from stone 1 at the lowest
      if (hops) P.stand(from - 1);
      const prompt = hops ? `Jumbo is on ${NUM[from]}. He hops ${NUM[by]} times. Tap where he lands.` : `Tap number ${NUM[n]}.`, target = P.stones[n - 1]; let wrong = 0, open = S.age >= 4, hinting = false;
      ask(prompt).then(() => { open = true; });           // under four, touches made while Jumbo is still asking are play, not answers
      coach(() => P.box.want && { tap: target }, novice, 12000);
      P.box.want = target;
      await live(new Promise(res => { P.box.pick = s => {
        if (!open) return sfx.tap();
        if (s === target) return res();
        if (hinting) return;
        mistakes++; hinting = true; wobble(s); sfx.bad(); say(`That is ${NUM[s.n]}. ${prompt}`).then(() => { hinting = false; });
        if (++wrong >= 2) { target.classList.add('sum-hint'); showHand({ tap: target }); }
      }; }));
      P.box.want = P.box.pick = null; target.classList.remove('sum-hint'); if (!hops) P.stand(n - 1); sfx.good(); burst(target);
      if (hops) for (let k = from; k < n; k++) { P.stand(k); sfx.key(SCALE[k]); await say(cap(NUM[k + 1]) + '.'); }   // he hops there one stone at a time, so the answer can be seen
      await say(hops ? `Yes! He lands on ${NUM[n]}!` : `Yes! ${cap(NUM[n])}!`); await wait(300);
    }
    return { mistakes: Math.min(mistakes, 3) };
  }
  /* Three numbers have fallen off: drag each back to its blank stone. Then Jumbo walks the whole path. */
  async function mendPath() {
    const { W, H } = room(), P = path(stage, range(1, 10), W, H, Math.min(150, W / 4) + 30), q = P.stones[0].offsetWidth;
    const lost = shuffle(range(2, 10)).slice(0, 3), tray = el('div', 'row sum-tray'); let left = 3, mistakes = 0;
    tray.style.setProperty('--p', q + 'px'); stage.append(tray);
    P.stand(0); P.over(P.nut, 9);
    lost.forEach(n => P.stones[n - 1].classList.add('sum-blank'));
    ask('Put the numbers back.');
    coach(() => { const t = $('.sum-tile', tray); return t && { path: [t, P.stones[t.n - 1]] }; }, novice);
    await live(new Promise(res => shuffle(lost).forEach(n => {
      const t = el('div', 'piece sum-tile', `<b>${n}</b>`); t.n = n; tray.append(t);
      drag(t, pt => {
        const s = hit(pt, P.stones.filter(x => x.classList.contains('sum-blank')), 14);
        if (!s) return false;
        if (s.n !== n) {
          mistakes++; sfx.bad(); wobble(s); sayGently(`That is the place for ${NUM[s.n]}. Where does ${NUM[n]} go?`);
          if (mistakes >= 2) { P.stones[n - 1].classList.add('sum-hint'); showHand({ path: [t, P.stones[n - 1]] }); }
          return false;
        }
        s.classList.remove('sum-blank', 'sum-hint'); t.remove(); sfx.drop(); say(cap(NUM[n]) + '!');
        if (!--left) res();
        return true;
      });
    })));
    await wait(700);
    const told = say('One, two, three, four, five, six, seven, eight, nine, ten!');
    for (let k = 1; k < 10; k++) { await wait(380); P.stand(k); sfx.key(SCALE[k]); }
    await told; await feast(P);
    return { mistakes: Math.min(mistakes, 3) };
  }
  /* What comes after, or before, the stone Jumbo is on? That stone has lost its number. Two questions in a round. */
  async function nextDoor(before) {
    const box = scene('', 3), P = path(box, range(1, 10), box.W, box.H, 0), word = before ? 'before' : 'after';
    let mistakes = 0;
    P.nut.remove();
    for (let k = 0; k < 2; k++) {
      const n = fresh(before ? range(3, 9) : range(2, 8), 'nextdoor'), t = before ? n - 1 : n + 1, gap = P.stones[t - 1];
      $$('.choices', stage).forEach(x => x.remove());
      P.stand(n - 1); gap.classList.add('sum-blank');
      await say(`Jumbo is on ${NUM[n]}.`);
      mistakes += await answers({ prompt: `What comes ${word} ${NUM[n]}?`, praise: `Yes! ${cap(NUM[t])} comes ${word} ${NUM[n]}.`,
        items: shuffle([n - 1, n + 1, before ? n - 2 : n + 2]).map(v => ({ html: mark(numeral(v), v === t), ok: v === t, wrong: `That is ${NUM[v]}.` })) });
      gap.classList.remove('sum-blank'); P.stand(t - 1); sfx.drop(); await wait(900);
    }
    return { mistakes: Math.min(mistakes, 3) };
  }
  const walkGame = {
    id: 'walk', name: "Jumbo's walk", art: pic('peanuts'), group: 'numbers', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Number order along a path',
    together: ['Chalk or tape ten squares in a line on the floor and number them. Hop along together, saying each number as you land.', 'Play any board game with a straight track. Say the number on each square you land on, not "one, two".', 'On the stairs, say the number of each step going up, then count back on the way down.'],
    play: lvl => [() => stroll(range(1, 5), 0), () => stroll(range(1, 10), 0), nameStones, mendPath, () => nextDoor(false), () => nextDoor(true), () => stroll(range(1, 10), 9, true), () => stroll(range(11, 20), 2 + rand(3)), () => nameStones(true)][lvl](),
  };

  /* ---------- big to small: tell two sizes apart, match three, then put three, four and five in order ---------- */
  const SIZED = 'apple ball star teddy car fish duck orange cup'.split(' '), N3 = ['small', 'middle', 'big'], PCT = { 3: [50, 72, 100], 4: [42, 58, 78, 100] };
  function bigOrSmall(want) {
    const id = fresh(SIZED, 'sizes');
    return choose({ prompt: `Tap the ${want} one.`, praise: `Yes! The ${want} ${WORD[id]}!`,
      items: shuffle([[94, 'big'], [40, 'small']]).map(([k, w]) => ({ html: mark(img(id, k), w === want), ok: w === want, wrong: `That one is ${w}.` })) });
  }
  /* Pieces to put in their places. Each piece belongs to one place: a drop on another place is a slip, a drop anywhere else is nothing.
     o: n, piece(i) and slot(j) pictures, sh and ph (how tall a place and a piece are, in piece widths), ramp (show which end is small), and the words. */
  async function arrange(o) {
    const { W, H } = room(), n = o.n, sh = o.sh || 1, ph = o.ph || 1, g = n > 4 ? 4 : 8, gaps = 2 * clamp(innerHeight * .026, 12, 26) + 12;
    const p = Math.floor(Math.min((W - (n - 1) * g) / n, 190, (H - gaps) / (sh + ph + (o.ramp ? .16 : 0))));
    const all = lift(el('div', 'sum-order fit ' + (o.cls || ''))), top = el('div', 'sum-row'), tray = el('div', 'sum-row sum-loose');
    for (const [k, v] of [['--p', p + 'px'], ['--g', g + 'px'], ['--sh', sh], ['--ph', ph], ['--c', INK[pick(['red', 'blue', 'green', 'orange', 'purple'])]]]) all.style.setProperty(k, v);
    all.append(top, ...(o.ramp ? [el('i', 'sum-ramp')] : []), tray); stage.append(all);
    const slots = range(0, n - 1).map(j => { const s = el('div', 'sum-slot', (o.who ? o.who(j) : '') + `<span class="sum-spot">${o.slot ? o.slot(j) : ''}</span>`); s.j = j; top.append(s); return s; });
    let left = n, mistakes = 0, mixed;
    do mixed = shuffle(range(0, n - 1)); while (mixed.every((v, k) => v === k));   // never dealt already in order
    ask(o.prompt);
    coach(() => { const t = $('.sum-piece', tray); return t && { path: [t, slots[t.j]] }; }, novice);
    await live(new Promise(res => mixed.forEach(i => {
      const t = el('div', 'piece sum-piece', o.piece(i)); t.j = i; tray.append(t);
      drag(t, pt => {
        const s = hit(pt, slots.filter(x => !x.classList.contains('sum-full')), 12);
        if (!s) return false;
        if (s.j !== i) {
          mistakes++; sfx.bad(); wobble(s); sayGently(o.slip(i, s.j));
          if (mistakes >= 2) { slots[i].classList.add('sum-hint'); showHand({ path: [t, slots[i]] }); }
          return false;
        }
        $('.sum-spot', s).innerHTML = o.piece(i); s.classList.remove('sum-hint'); s.classList.add('sum-full'); t.remove(); sfx.drop();
        if (o.got) say(o.got(i));
        if (!--left) res();
        return true;
      });
    })));
    await wait(700); sfx.win(); await o.end(slots);
    return { mistakes: Math.min(mistakes, 3) };
  }
  const tooBig = (big, small, more, fewer) => (i, j) => i > j ? `Too ${big} for this place. Find ${fewer}.` : `Too ${small} for this place. Find ${more}.`;
  /* Number cards in a row with one missing. */
  async function missingCard() {
    const a = fresh(range(1, 6), 'run'), gone = a + rand(5), box = scene('', 3), run = el('div', 'sum-run');
    run.style.setProperty('--q', Math.floor(Math.min((box.W - 24) / 5, box.H * .8, 150)) + 'px'); box.append(run);
    range(a, a + 4).forEach(v => run.append(el('span', 'sum-stone' + (v === gone ? ' sum-blank' : ''), `<b>${v}</b>`)));
    const others = shuffle([...new Set([gone - 1, gone + 1, a - 1, a + 5])].filter(v => v >= 1 && v <= 10)).slice(0, 2);
    const mistakes = await answers({ prompt: 'Which number is missing?', praise: `Yes! ${cap(NUM[gone])}!`,
      items: shuffle([gone, ...others]).map(v => ({ html: mark(numeral(v), v === gone), ok: v === gone, wrong: `That is ${NUM[v]}.` })) });
    $('.sum-blank', run).classList.remove('sum-blank'); sfx.drop();
    await say(cap(range(a, a + 4).map(v => NUM[v]).join(', ')) + '.');
    return mistakes;
  }
  const sizesGame = {
    id: 'sizes', name: 'Big to small', art: `<span class="mini3 bs">${pic('bear')}${pic('bear')}</span>`, group: 'numbers', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Ordering by size',
    together: ['Line up three spoons or three shoes from the smallest to the biggest. Mix them up and let your child put them back.', 'Tell the story of the three bears with three bowls or cups: which one is for the big bear?', 'Build three towers of blocks, then stand them in a row from the shortest to the tallest.'],
    async play(lvl) {
      if (lvl === 0) return { mistakes: await asks(2, () => bigOrSmall(fresh(['big', 'small'], 'sizes0'))) };
      if (lvl === 7) return { mistakes: await asks(3, missingCard) };
      if (lvl === 1) return arrange({ n: 3, sh: 1.85, ph: .85, prompt: 'Give each bear its bowl.', who: j => `<span class="sum-who">${img('bear', [56, 76, 100][j])}</span>`, piece: i => img('bowl', PCT[3][i]),
        slip: (i, j) => `That bear is ${N3[j]}. This bowl is ${N3[i]}.`, got: i => `The ${N3[i]} bowl for the ${N3[i]} bear.`, end: () => say('Small, middle, big. Every bear has a bowl!') });
      if (lvl === 5) return arrange({ n: 5, sh: 2, ph: 2, ramp: 1, cls: 'sum-towers', prompt: 'Put the towers in order. Shortest first.', piece: i => `<span class="sum-stack">${'<i></i>'.repeat(i + 1)}</span>`,
        slip: tooBig('tall', 'short', 'a taller one', 'a shorter one'), end: async slots => { await countUp(slots, 'tower'); await say('From the shortest to the tallest!'); } });
      if (lvl === 6) return arrange({ n: 5, ramp: 1, cls: 'sum-cards', prompt: 'Put the cards in order. Fewest dots first.', piece: i => dots(i + 1),
        slip: tooBig('many dots', 'few dots', 'one with more', 'one with fewer'), end: slots => countUp(slots, 'card') });
      if (lvl >= 8) {                                      // five numbers with gaps between them, so counting along does not give the order; then the other way round
        const down = lvl === 9, nums = shuffle(range(1, 10)).slice(0, 5).sort((a, b) => down ? b - a : a - b);
        return arrange({ n: 5, ramp: 1, cls: 'sum-cards sum-nums' + (down ? ' sum-down' : ''), prompt: `Put the numbers in order. ${down ? 'Biggest' : 'Smallest'} first.`, piece: i => numeral(nums[i]), got: i => cap(NUM[nums[i]]) + '!',
          slip: down ? tooBig('small', 'big', 'a smaller number', 'a bigger number') : tooBig('big', 'small', 'a bigger number', 'a smaller number'),
          end: async slots => { for (const s of slots) { boop(s, () => sfx.key(SCALE[nums[s.j] - 1])); await say(cap(NUM[nums[s.j]]) + '.'); } await say(down ? 'From the biggest to the smallest!' : 'From the smallest to the biggest!'); } });
      }
      const id = fresh(SIZED, 'sizes'), n = lvl === 4 ? 4 : 3, end = () => say(n === 3 ? 'Small, middle, big!' : 'From the smallest to the biggest!');
      if (lvl === 2) return arrange({ n, prompt: `Put each ${WORD[id]} where it fits.`, slot: j => img(id, PCT[3][j], 'shade'), piece: i => img(id, PCT[3][i]), slip: (i, j) => `That place is ${N3[j]}. This one is ${N3[i]}.`, got: i => cap(N3[i]) + '!', end });
      return arrange({ n, ramp: 1, prompt: 'Put them in order. Smallest first.', piece: i => img(id, PCT[n][i]), slip: tooBig('big', 'small', 'a bigger one', 'a smaller one'), end });
    },
  };

  /* ---------- shape finder: names first, then every kind of triangle and rectangle, then sides and corners ---------- */
  const poly = pts => `<polygon points="${pts}"/>`, an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  /* Flat shapes in a 100 by 100 box, with sharp corners so they can be counted. n: straight sides (and corners); name: what it is called when that is not its key. */
  const FLAT = {
    circle: { d: '<circle cx="50" cy="50" r="42"/>', n: 0 }, oval: { d: '<ellipse cx="50" cy="50" rx="47" ry="28"/>', n: 0 },
    square: { d: '<rect x="13" y="13" width="74" height="74"/>', n: 4 }, rectangle: { d: '<rect x="5" y="27" width="90" height="46"/>', n: 4 }, long: { d: '<rect x="3" y="38" width="94" height="24"/>', n: 4, name: 'rectangle' },
    triangle: { d: poly('50,8 92,82 8,82'), n: 3 }, thin: { d: poly('50,3 65,97 35,97'), n: 3, name: 'triangle' }, right: { d: poly('14,14 14,86 86,86'), n: 3, name: 'triangle' }, flat: { d: poly('50,30 97,70 3,70'), n: 3, name: 'triangle' },
    diamond: { d: poly('50,3 80,50 50,97 20,50'), n: 4 }, hexagon: { d: poly('50,4 89.8,27 89.8,73 50,96 10.2,73 10.2,27'), n: 6 },
    slanted: { d: poly('30,27 97,27 70,73 3,73'), n: 4, why: 'That one is slanted. Its corners are not square.' }, trapezium: { d: poly('30,28 70,28 96,72 4,72'), n: 4, why: 'That one has slanted sides.' },
    half: { d: '<path d="M6 70a44 44 0 0 1 88 0z"/>', why: 'That one has a curved side.' }, slice: { d: '<path d="M50 6 88 68A50 50 0 0 1 12 68z"/>', why: 'That one has a curved side.' },
    star: { d: `<path d="${starPath}"/>` }, heart: { d: FORM.heart }, pentagon: { d: poly('50,5 95,38 78,91 22,91 5,38'), n: 5 }, cross: { d: FORM.cross }, arrow: { d: FORM.arrow },
  };
  const HUE = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'], called = k => FLAT[k].name || k;
  const flat = (kind, turn = 0, k = 1, c = INK[pick(HUE)]) => `<svg class="pic sum-flat" viewBox="0 0 100 100" fill="${c}"><g transform="rotate(${turn} 50 50) translate(50 50) scale(${k}) translate(-50 -50)">${FLAT[kind].d}</g></svg>`;
  const BASIC = ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle'];
  const TURNS = { circle: [0], square: [0, 18, -18], triangle: [180, 90, -35], star: [36, 18], heart: [25, -25], rectangle: [90, 30, -30] };   // a square is not turned on to its point: that would look like a diamond
  /* Hear a name, tap the shape. A square is never shown beside a rectangle or a diamond that is the answer: a square is one of those too. */
  function nameShape(lvl, want) {
    let others;
    if (lvl === 0) others = [pick(BASIC.filter(k => k !== want && !(want === 'rectangle' && k === 'square')))];
    else if (lvl === 6) { want = fresh(['hexagon', 'diamond', 'oval', 'pentagon', 'cross', 'arrow'], 'shape6'); others = want === 'oval' ? ['circle', pick(['hexagon', 'diamond', 'triangle'])] : shuffle(['circle', 'oval', 'triangle', 'rectangle', 'cross', 'arrow', want === 'hexagon' || want === 'pentagon' ? 'diamond' : 'hexagon'].filter(k => k !== want)).slice(0, 2); }
    else { want = fresh(BASIC, 'shape'); others = shuffle(BASIC.filter(k => k !== want && !(want === 'rectangle' && k === 'square'))).slice(0, 2); }
    const sizes = shuffle([.55, .75, 1]), fact = { hexagon: ' A hexagon has six sides.', pentagon: ' A pentagon has five sides.', diamond: ' A diamond has four sides.' }[want] || '';
    return choose({ key: want + lvl, prompt: fresh(['Tap the #.', 'Where is the #?', 'Find the #!', 'Show me the #.'], '_shape').replace('#', want), praise: `Yes! ${cap(an(want))}!${fact}`,
      items: shuffle([want, ...others]).map((k, i) => ({ html: mark(lvl === 2 ? flat(k, pick(TURNS[k]), sizes[i]) : flat(k, k === 'oval' ? pick([0, 90]) : 0), k === want), ok: k === want, wrong: `That is ${an(k)}.` })) });
  }
  const named = async lvl => ({ mistakes: await asks(lvl ? 3 : 2, () => nameShape(lvl, fresh(BASIC, 'shape0'))) });
  /* Tap every right one. A wrong tap is told what it is; after two, the ones still to find glow. Ends with a count. */
  async function hunt(prompt, nodes, one, tail, point, intro = '') {
    const want = nodes.filter(n => n.ok), found = [], slip = slips(); let mistakes = 0, open = S.age >= 4;
    ask(intro + prompt).then(() => { open = true; });       // under four, touches made while Jumbo is still asking are play, not answers
    coach(() => { const n = want.find(x => !found.includes(x)); return n && point(n); }, novice, 10000);
    await live(new Promise(res => nodes.forEach(n => n.addEventListener('pointerdown', () => {
      if (!open) return sfx.tap();
      if (found.includes(n) || found.length === want.length) return;
      if (!n.ok) {
        if (slip()) { mistakes++; wobble(n); sfx.bad(); sayGently(`${n.why} ${prompt}`); }
        if (mistakes >= 2) { const left = want.filter(x => !found.includes(x)); left.forEach(x => x.classList.add('hint')); showHand(point(left[0])); }
        return;
      }
      found.push(n); n.classList.remove('hint'); n.classList.add('yes'); sfx.good(); burst(n);
      if (found.length === want.length) res();
    }))));
    await wait(600); await countUp(found, one, tail);
    return { mistakes: Math.min(mistakes, 3) };
  }
  /* Six shapes on cards. list: [kind, turn, size, colour] for each, no colour meaning any; ok says which are right; why says what a wrong one is. */
  function sixCards(prompt, list, ok, why, one, tail) {
    const row = el('div', 'choices n6 fit sum-board'); stage.append(row);
    return hunt(prompt, shuffle(list).map(([k, turn, size, c]) => { const b = el('button', 'card', flat(k, turn, size, c)); row.append(b); return Object.assign(b, { ok: ok(k, c), why: why(k, c) }); }), one, tail, n => ({ tap: n }));
  }
  const isA = k => FLAT[k].why || `That is ${an(called(k))}.`;   // a near miss is told why it is not one
  function allTriangles() {                               // thin and upside-down ones count; every other shape has a curve
    const n = 2 + rand(3), tri = [['thin', pick([0, 180])], ['triangle', 180], ...shuffle([['right', pick([0, 90])], ['flat', 0], ['triangle', 0]])].slice(0, n);
    return sixCards('Tap all the triangles.', [...tri, ...shuffle(['circle', 'oval', 'half', 'slice', 'heart']).slice(0, 6 - n).map(k => [k, k === 'half' || k === 'slice' ? pick([0, 180]) : 0])], k => FLAT[k].n === 3, isA, 'triangle');
  }
  function allRectangles() {                              // long and tilted ones count; the slanted four-sider is always there and does not. No squares: a square is a rectangle too, and that is for later
    const n = 2 + rand(3), rect = [['long', pick([0, 90])], ['rectangle', pick([25, -25])], ...shuffle([['rectangle', 0], ['rectangle', 90], ['long', 40]])].slice(0, n);
    return sixCards('Tap all the rectangles.', [...rect, ['slanted', 0], ...shuffle(['trapezium', 'triangle', 'oval', 'half', 'hexagon', 'circle']).slice(0, 5 - n).map(k => [k, 0])], k => called(k) === 'rectangle', isA, 'rectangle');
  }
  const TRI = [['triangle', 0], ['thin', 0], ['right', 0], ['flat', 180], ['triangle', 180]], FOUR = [['square', 0], ['rectangle', 0], ['rectangle', 90], ['diamond', 0], ['slanted', 0], ['trapezium', 0]];
  const sidesOf = (k, q) => FLAT[k].n ? `That one has ${NUM[FLAT[k].n]} ${q === 3 ? 'sides' : 'corners'}.` : q === 3 ? 'That one is round. It has no straight sides.' : 'That one has no corners.';
  function byProperty() {                                 // only shapes whose sides and corners can be counted without argument: no star, heart or half circle
    const q = fresh([3, 4, 0], 'property'), n = 2 + rand(q ? 3 : 2), round = [['circle', 0], ['circle', 0, .6], ['oval', 0], ['oval', 90]];
    const yes = shuffle(q === 3 ? TRI : q === 4 ? FOUR : round).slice(0, n), no = shuffle([...(q === 3 ? [] : TRI.slice(0, 2)), ...(q === 4 ? [] : FOUR.slice(0, 4)), ...(q ? round.slice(1, 3) : []), ['hexagon', 0]]).slice(0, 6 - n);
    const tail = q ? ` with ${NUM[q]} ${q === 3 ? 'sides' : 'corners'}` : ' with no corners';
    return sixCards(`Tap all the shapes${tail}.`, [...yes, ...no], k => FLAT[k].n === q, k => sidesOf(k, q), 'shape', tail);
  }
  function twoRules() {                                   // the colour and the sides must both be right, and every wrong shape has one of the two. Red, blue and yellow: a colour-blind child can tell them apart
    const q = fresh([3, 4], 'rules'), [hue, other] = shuffle(['red', 'blue', 'yellow']), n = 2 + rand(2), near = 1 + rand(5 - n), tail = ` with ${NUM[q]} ${q === 3 ? 'sides' : 'corners'}`;
    const same = shuffle(q === 3 ? TRI : FOUR).slice(0, n + near), rest = shuffle([...shuffle(q === 3 ? FOUR : TRI).slice(0, 2), ['circle', 0], ['hexagon', 0]]).slice(0, 6 - n - near);
    const list = [...same.map(([k, turn], i) => [k, turn, 1, INK[i < n ? hue : other]]), ...rest.map(([k, turn]) => [k, turn, 1, INK[hue]])];
    return sixCards(`Tap all the ${hue} shapes${tail}.`, list, (k, c) => FLAT[k].n === q && c === INK[hue], (k, c) => c === INK[hue] ? sidesOf(k, q) : `That one is ${other}.`, `${hue} shape`, tail);
  }
  /* A picture made of shapes: tap all the squares in it. Each part: what it is, how it is drawn, and a colour when it must not change. */
  const ART = [
    { name: 'house', w: 130, h: 124, parts: [['circle', '<circle cx="112" cy="20" r="14"', INK.yellow], ['triangle', '<polygon points="6,50 49,10 92,50"'], ['square', '<rect x="14" y="50" width="70" height="70"'], ['square', '<rect x="21" y="60" width="26" height="26"'], ['rectangle', '<rect x="56" y="82" width="20" height="38"'], ['square', '<rect x="98" y="94" width="26" height="26"']] },
    { name: 'train', w: 174, h: 96, parts: [['triangle', '<polygon points="8,40 22,18 36,40"'], ['square', '<rect x="4" y="40" width="36" height="36"'], ['square', '<rect x="48" y="40" width="36" height="36"'], ['square', '<rect x="92" y="40" width="36" height="36"'], ['rectangle', '<rect x="128" y="52" width="42" height="24"'], ['rectangle', '<rect x="150" y="34" width="10" height="18"'],
      ...[13, 31, 57, 75, 101, 119, 141, 159].map(x => ['circle', `<circle cx="${x}" cy="84" r="8"`, INK.black])] },
    { name: 'lorry', w: 138, h: 96, parts: [['rectangle', '<rect x="4" y="62" width="92" height="14"'], ['square', '<rect x="8" y="34" width="28" height="28"'], ['square', '<rect x="40" y="34" width="28" height="28"'], ['triangle', '<polygon points="70,62 82,40 94,62"'], ['square', '<rect x="98" y="40" width="36" height="36"'], ['rectangle', '<rect x="112" y="44" width="18" height="10"'],   // the window sits high in the cab, so a tap on the middle of the cab lands on the square
      ...[22, 60, 116].map(x => ['circle', `<circle cx="${x}" cy="86" r="10"`, INK.black])] },
    { name: 'robot', w: 104, h: 140, parts: [['rectangle', '<rect x="2" y="60" width="12" height="42"'], ['rectangle', '<rect x="90" y="60" width="12" height="42"'], ['rectangle', '<rect x="28" y="120" width="16" height="18"', INK.brown], ['rectangle', '<rect x="60" y="120" width="16" height="18"', INK.brown],
      ['square', '<rect x="32" y="8" width="40" height="40"'], ['square', '<rect x="20" y="54" width="64" height="64"'], ['square', '<rect x="39" y="73" width="26" height="26"'], ['circle', '<circle cx="43" cy="27" r="6"', INK.black], ['circle', '<circle cx="61" cy="27" r="6"', INK.black]] },
    { name: 'castle', w: 144, h: 122, parts: [['triangle', '<polygon points="0,34 23,4 46,34"'], ['triangle', '<polygon points="98,34 121,4 144,34"'], ['square', '<rect x="5" y="36" width="36" height="36"'], ['square', '<rect x="103" y="36" width="36" height="36"'], ['rectangle', '<rect x="5" y="74" width="36" height="46"'],
      ['rectangle', '<rect x="103" y="74" width="36" height="46"'], ['square', '<rect x="44" y="64" width="56" height="56"'], ['rectangle', '<rect x="62" y="86" width="20" height="34"', INK.brown]] },
    { name: 'boat', w: 144, h: 112, parts: [['circle', '<circle cx="16" cy="18" r="13"', INK.yellow], ['triangle', '<polygon points="66,16 66,70 22,70"'], ['square', '<rect x="74" y="26" width="44" height="44"'], ['square', '<rect x="66" y="0" width="15" height="15"'], ['rectangle', '<rect x="12" y="76" width="120" height="30"'],
      ['square', '<rect x="26" y="83" width="16" height="16"', INK.white], ['circle', '<circle cx="76" cy="91" r="8"', INK.white], ['circle', '<circle cx="110" cy="91" r="8"', INK.white]] },
  ];
  function inPicture() {
    const art = fresh(ART, 'art'), { W, H } = room(), k = Math.min(W / art.w, H / art.h), hues = shuffle(HUE.filter(c => c !== 'yellow'));
    stage.append(lift(el('div', 'sum-art fit', `<svg viewBox="0 0 ${art.w} ${art.h}" width="${Math.floor(art.w * k)}" height="${Math.floor(art.h * k)}">${art.parts.map(([, d, c], i) => `${d} class="sum-part" fill="${c || INK[hues[i % 6]]}"/>`).join('')}</svg>`)));
    const parts = $$('.sum-part', stage).map((n, i) => Object.assign(n, { ok: art.parts[i][0] === 'square', why: `That is ${an(art.parts[i][0])}.` }));
    return hunt('Tap all the squares.', parts, 'square', '', n => ({ path: [n, n] }), `Look! A ${art.name}. `);   // a hand cannot be put inside a drawn shape, so it is shown gliding to it
  }
  const shapeGame = {
    id: 'shapefind', name: 'Shape finder', art: flat('triangle', 0, 1, INK.green), group: 'numbers', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Knowing shapes by their sides',
    together: ['Go on a shape hunt at home: a round plate, a square tile, a triangle of toast.', 'Cut a triangle and a rectangle from paper. Turn them round and ask "Is it still a triangle?"', 'Count the sides of a book and a door together. Then find something with no corners at all.'],
    play: lvl => [named, named, named, allTriangles, allRectangles, byProperty, named, inPicture, twoRules][lvl](lvl),
  };

  GAMES.push(frogsGame, walkGame, sizesGame, shapeGame);
})();
