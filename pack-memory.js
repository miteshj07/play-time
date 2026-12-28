'use strict';
/* Play Time memory pack: four games that practise holding something in mind for a few seconds.
   Fireflies (where it was), Cups (where it went), Shopping list (what was said), Who is missing? (who was there). */
(() => {
  ALL_PICS.push(...['hippo', 'donut', 'shoppingbags', 'question'].filter(id => !ALL_PICS.includes(id)));
  Object.assign(WORD, { panda: 'panda', hippo: 'hippo', cupcake: 'cupcake', lollipop: 'lollipop', donut: 'doughnut' });

  /* The biggest square cells that hold n things in a space w wide and h high: c columns of side s. A short last row counts against a layout (v), so rows come out even when they can. */
  const cells = (n, w, h) => { let best = { v: 0 }; for (let c = 1; c <= n; c++) { const s = Math.min(w / c, h / Math.ceil(n / c)), v = s * (n % c ? .8 : 1); if (v > best.v) best = { c, s, v }; } return best; };
  const room = () => ({ w: stage.clientWidth - 20, h: stage.clientHeight - 20 });   // the stage keeps 10px clear on every side

  /* ---------- fireflies: lily pads stay in view; fireflies light up on some, go dark, and the child taps where they were ---------- */
  const PAD = '<path d="M50 50 91.7 33.1A45 45 0 1 0 94 59.4Z" fill="#3FB65F"/><path d="M50 50 20 28M50 50 16 62M50 50 48 90" fill="none" stroke="#2A8F47" stroke-width="3" stroke-linecap="round"/>';
  const BUG = '<circle class="mem-halo" cx="50" cy="60" r="40" fill="#FFE98A" opacity=".3"/><circle class="mem-halo" cx="50" cy="60" r="28" fill="#FFE98A" opacity=".5"/>'
    + '<ellipse cx="31" cy="36" rx="18" ry="10" fill="#fff" opacity=".9" transform="rotate(28 31 36)"/><ellipse cx="69" cy="36" rx="18" ry="10" fill="#fff" opacity=".9" transform="rotate(-28 69 36)"/>'
    + '<ellipse cx="50" cy="48" rx="11" ry="16" fill="#2B2350"/><circle cx="50" cy="27" r="9" fill="#2B2350"/><ellipse cx="50" cy="66" rx="14" ry="15" fill="#FFC83D"/><ellipse cx="46" cy="61" rx="4" ry="6" fill="#fff" opacity=".6"/>'
    + '<circle cx="46.5" cy="26" r="2.2" fill="#fff"/><circle cx="53.5" cy="26" r="2.2" fill="#fff"/>';
  /* pads, fireflies, tapped in order?, how long the pads stay dark. A row of lights is asked for straight away, as in the tap-in-order tasks the levels come from. */
  const NIGHTS = [[4, 1, 0, 2000], [6, 1, 0, 4000], [6, 2, 0, 4000], [6, 2, 1, 2000], [8, 3, 0, 4000], [8, 3, 1, 2000], [9, 4, 1, 2000]];
  const fireflyGame = { id: 'firefly', name: 'Fireflies', art: `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${PAD}<g transform="translate(12 6) scale(.76)">${BUG}</g></svg>`,
    group: 'memory', max: 6, age: 3, from: [0, 0, 2, 4], skill: 'Remembering where things were',
    together: ['Put four cushions on the floor. Touch one, cover your eyes together and count to three, then ask which one it was.', 'Hide a toy under one of three cushions while your child watches. Wait a moment, then ask where it is.', 'Tap two things in the room, one after the other. Can your child tap them in the same order?'],
    async play(lvl) { const [n, k, inOrder, dark] = NIGHTS[lvl]; let nth = 0; return { mistakes: await asks(k > 1 ? 6 : 3, async () => {   // one firefly is one tap: too short a round and too easy a star, so those levels ask twice
      const { w, h } = room(), g = cells(n, w - 16, h - 16);
      const pond = el('div', 'mem-pond fit'); pond.style.cssText = `--c:${g.c};--s:${Math.floor(g.s * .88)}px`;
      const pads = Array.from({ length: n }, () => { const p = el('button', 'mem-pad', `<svg class="mem-leaf" viewBox="0 0 100 100"><g transform="rotate(${rand(360)} 50 50)">${PAD}</g></svg><svg class="mem-bug" viewBox="0 0 100 100">${BUG}</svg>`); pond.append(p); return p; });
      stage.append(pond);
      pond.addEventListener('pointerdown', e => { if (e.target === pond) { sparkAt(e.clientX, e.clientY, 5, 44); sfx.tap(); } });   // the water answers a touch too
      const seq = shuffle(pads).slice(0, k); seq.forEach((p, i) => { p.turn = i; });   // turn: this pad's place in the row of lights (the test player reads it)
      let open = false, got = 0, wrong = 0, shows = 0, helped = false, rest = 0;
      const left = () => seq.filter(p => !p.classList.contains('mem-found'));
      const light = (p, on) => p.classList.toggle('mem-lit', on), tone = i => sfx.key(392 * Math.pow(1.19, i));
      const taps = on => { open = on; pond.classList.toggle('mem-go', on); };
      const q = inOrder ? 'Tap them in the same order.' : k > 1 ? 'Where were the fireflies?' : 'Where was the firefly?';
      const show = async (words, gap) => {             // the fireflies not found yet light up and go dark; then the question
        if (!inOrder) left().forEach(p => light(p, true));
        await ask(words);                              // asked, so that "say it again" during the lights never repeats an old question
        if (inOrder) for (const p of left()) { light(p, true); tone(p.turn); await wait(1200); light(p, false); await wait(350); }
        else { await wait(3500); left().forEach(p => light(p, false)); }
        await wait(gap);
        const asked = ask(q); if (S.age < 4) await asked;   // under four, touches made while Jumbo is still asking are play, not answers
        taps(true);
      };
      const hint = () => { const l = left(); (inOrder ? l.slice(0, 1) : l).forEach(p => p.classList.add('mem-hint')); showHand({ tap: l[0] }); };
      coach(() => open && { tap: left()[0] }, novice && !nth++, 12000);   // a new player is shown the move once in a round, not at every question
      const found = live(new Promise(res => pads.forEach(p => p.addEventListener('pointerdown', () => {
        if (!open || p.classList.contains('mem-found') || Date.now() < rest) return sfx.tap();
        if (inOrder ? p === seq[got] : seq.includes(p)) {
          p.classList.remove('mem-hint'); p.classList.add('mem-lit', 'mem-found'); tone(got++); burst(p);
          if (got === k) { taps(false); return res(); }
          if (helped) hint();
          return;
        }
        wrong++; rest = Date.now() + 500; sfx.bad(); wobble(p); sayGently(seq.includes(p) ? 'That one comes later.' : 'No firefly there.');   // rest: a flat palm lands on several pads at once, and counts as one try
        if (wrong % 2) return;
        if (shows++) { helped = true; return hint(); }   // the second pair of wrong pads: the answer glows, and stays
        taps(false); wait(700).then(() => show('Watch again.', Math.min(dark, 2000)));   // the first pair: the lights play once more
      }))));
      await show(inOrder ? 'Watch. One by one.' : k > 1 ? 'Look! Fireflies!' : 'Look! A firefly!', dark);
      await found;
      await wait(500); sfx.win(); await say(k > 1 ? 'You found the fireflies!' : 'You found the firefly!');
      return Math.min(wrong, 2);                         // playing the lights again costs nothing more
    }) }; } };

  /* ---------- cups: a treat goes under a cup. Nothing moves at first: a two-year-old cannot yet follow a hiding place that moves. ---------- */
  const TREATS = [['strawberry', 'a strawberry'], ['cupcake', 'a cupcake'], ['lollipop', 'a lollipop'], ['cake', 'a cake'], ['banana', 'a banana'], ['mango', 'a mango'], ['apple', 'an apple'], ['icecream', 'an ice cream'], ['donut', 'a doughnut']];
  const cupArt = (c, cls = 'mem-cup') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M27 6h46a5 5 0 0 1 5 4l13 78a6 6 0 0 1-6 7H15a6 6 0 0 1-6-7L22 10a5 5 0 0 1 5-4z" fill="${c}"/><path d="M17 40h66l2.7 16H14.3z" fill="#fff" opacity=".4"/><path d="M10.3 80h79.4L91 88a6 6 0 0 1-6 7H15a6 6 0 0 1-6-7z" fill="#2B2350" opacity=".2"/></svg>`;
  /* cups, time behind the curtain, moves (e: the two empty cups swap, h: the hiding cup swaps, a: any two swap), time for one swap */
  const TABLES = [[2, 2000, '', 0], [3, 4000, '', 0], [3, 0, 'e', 1300], [2, 0, 'h', 1300], [3, 0, 'h', 1300], [3, 0, 'ha', 1300], [3, 0, 'haa', 800], [4, 0, 'haa', 800]];
  const cupsGame = { id: 'cups', name: 'Cups', art: cupArt(INK.red, 'pic'), group: 'memory', max: 7, age: 2, from: [0, 1, 3, 5], skill: 'Keeping track of a hidden thing',
    together: ['Hide a small toy under one of two cups while your child watches. Count to three together, then ask where it is.', 'With three cups, slide the two empty ones slowly. Which cup still hides the toy?', 'Take turns: let your child hide the toy and move the cups for you.'],
    async play(lvl) { const [n, hide, moves, ms] = TABLES[lvl]; let nth = 0; return { mistakes: await asks(Math.min(n, 3), async () => {   // one lucky lift must not earn a star: two cups are asked three times in a round, three or four cups twice
      const it = fresh(TREATS, 'cups'), word = WORD[it[0]], home = rand(n), { w, h } = room();
      const s = Math.floor(Math.min(240, w / (n + .5), h / 1.9)), ink = INK[fresh(['red', 'blue', 'green', 'purple', 'orange'], 'cupink')];   // every cup the same colour: only its place tells them apart
      const table = el('div', 'mem-table fit'); table.style.cssText = `--s:${s}px;--t:${ms}ms;--w:${100 / n}%;width:${Math.floor(s * (n + .5))}px`;
      const at = [...Array(n).keys()], others = at.filter(k => k !== home);   // at[k]: the place where cup k stands now
      const slots = at.map(k => { const b = el('button', 'mem-slot mem-up', (k === home ? pic(it[0], 'mem-treat') : '') + cupArt(ink)); b.ok = k === home; table.append(b); return b; });   // ok: the test player reads it
      const put = () => slots.forEach((b, k) => { b.style.left = at[k] / n * 100 + '%'; });
      table.append(el('i', 'mem-curtain')); stage.append(table); put();
      let open = false, wrong = 0, rest = 0;
      coach(() => open && { tap: slots[home] }, novice && !nth++, 12000);
      const found = live(new Promise(res => slots.forEach(b => b.addEventListener('pointerdown', () => {
        if (!open || b.classList.contains('mem-up') || Date.now() < rest) return sfx.tap();
        b.classList.add('mem-up');                       // a cup that was lifted stays up, so an empty place is not tried twice
        if (b.ok) { open = false; table.classList.remove('mem-go'); b.classList.remove('mem-hint'); sfx.good(); burst(b); return res(); }
        wrong++; rest = Date.now() + 500; sfx.bad(); sayGently(`Nothing here. Where is the ${word}?`);   // rest: a flat palm on two cups counts as one try
        if (wrong >= 2) { slots[home].classList.add('mem-hint'); showHand({ tap: slots[home] }); }
      }))));
      await ask(`Look! ${cap(it[1])}!`); await wait(1000);   // asked, so that "say it again" never asks for the treat of the round before; then time to look under every cup
      slots.forEach(b => b.classList.remove('mem-up')); sfx.drop(); await wait(900);
      if (hide) { table.classList.add('mem-shut'); await wait(600 + hide); table.classList.remove('mem-shut'); await wait(600); }
      let last = '';
      for (const m of moves) {
        let a, b; do [a, b] = m === 'e' ? others : m === 'h' ? [home, pick(others)] : shuffle(at.map((_, k) => k)); while ('' + [a, b].sort() === last);   // never the same two twice running: that would only undo the move
        last = '' + [a, b].sort(); [at[a], at[b]] = [at[b], at[a]];
        const over = slots[rand(2) ? a : b]; over.classList.add('mem-over'); put(); sfx.tap();   // one cup hops over while the other slides under, so the eye can tell them apart. Either may hop: the hop must not point at the treat
        await wait(ms / 2); over.classList.remove('mem-over'); await wait(ms / 2 + 250);
      }
      const asked = ask(`Where is the ${word}?`); if (S.age < 4) await asked;   // under four, touches made while Jumbo is still asking are play, not answers
      open = true; table.classList.add('mem-go');
      await found;
      await say(`Yes! Here is the ${word}!`);
      return wrong;
    }) }; } };

  /* ---------- shopping list: Jumbo says what he needs; after a pause the shelf appears ---------- */
  /* Best known first; id:article. Things that look or sound alike share a group (egg/potato, cup/cap) and never meet on one shelf. No tomato: it sounds like potato and looks like apple. */
  const SHOP = 'banana:a apple:an milk: ball:a/balloon:a/bell:a bread: egg:an/potato:a book:a cup:a/cap:a carrot:a spoon:a cheese: soap: toothbrush:a umbrella:an pencil:a candle:a mango:a/orange:an/lemon:a bucket:a kite:a broom:a'
    .split(' ').map(f => f.split('/').map(x => { const [id, a] = x.split(':'); return { id, a: (a ? a + ' ' : '') + WORD[id] }; }));
  const listed = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  /* things asked for, things on the shelf, the wait before the shelf appears, tapped in the order said? */
  const LISTS = [[1, 3, 1000, 0], [1, 4, 1000, 0], [2, 5, 1000, 0], [2, 6, 3000, 0], [3, 6, 3000, 0], [3, 6, 3000, 1], [4, 8, 3000, 0]];
  const listGame = { id: 'list', name: 'Shopping list', art: pic('shoppingbags'), group: 'memory', max: 6, age: 2, from: [0, 1, 3, 5], skill: 'Remembering what you heard',
    together: ['Ask for two things from another room: "Bring me a spoon and a cup."', 'At the shop, give your child one thing to remember. Ask for it when you reach the shelf.', 'Play shops at home: say three things, then let your child fetch them in a bag.'],
    async play(lvl) { const [k, n, pause, inOrder] = LISTS[lvl]; let nth = 0; return { mistakes: Math.min(3, await asks(k > 1 ? 6 : 3, async () => {   // one thing is one tap: too short a round and too easy a star, so those levels ask twice
      const pool = lvl < 2 ? SHOP.slice(0, 10) : SHOP, top = fresh(pool, 'list');   // the first thing on the list is never the one that was first last time
      const things = [top, ...shuffle(pool.filter(f => f !== top)).slice(0, n - 1)].map(f => lvl < 2 ? f[0] : pick(f)), need = things.slice(0, k);
      const { w, h } = room(), b = Math.round(clamp(Math.min(h * .2, w * .24), 64, 132)), g = cells(n, w, h - b - 26), s = Math.floor(Math.min(230, g.s * .84));
      const shop = el('div', 'mem-shop mem-wait fit'), shelf = el('div', 'mem-shelf'), basket = el('div', 'mem-basket', pic('basket'));
      shop.style.cssText = `--c:${g.c};--s:${s}px;--b:${b}px`;
      let open = false, got = 0, wrong = 0, helped = false, telling = false;
      const items = shuffle(things).map(t => { const i = el('button', 'mem-item', pic(t.id)), at = need.indexOf(t); if (at >= 0) i.need = at; i.thing = t; shelf.append(i); return i; });   // need: its place on the list (the test player reads it)
      const left = () => items.filter(i => i.need != null && !i.classList.contains('mem-gone')).sort((x, y) => x.need - y.need);
      const hint = () => { const l = left(); (inOrder ? l.slice(0, 1) : l).forEach(i => i.classList.add('mem-hint')); showHand({ tap: l[0] }); };
      shop.append(shelf, basket); stage.append(shop);
      coach(() => open && { tap: left()[0] }, novice && !nth++, 12000);
      const bought = live(new Promise(res => items.forEach(i => i.addEventListener('pointerdown', () => {
        if (!open || i.classList.contains('mem-gone')) return sfx.tap();
        const t = i.thing;
        if (inOrder ? i.need === got : i.need != null) {
          i.classList.remove('mem-hint'); i.classList.add('mem-gone'); basket.append(el('span', 'mem-mini', pic(t.id))); got++; sfx.drop(); say(cap(WORD[t.id]) + '!');
          if (got === k) { open = false; shop.classList.remove('mem-go'); return res(); }
          if (helped) hint();
          return;
        }
        if (telling) return sfx.tap();                   // Jumbo is still naming the last wrong thing: another must not cut him short
        wrong++; telling = true; sfx.bad(); i.classList.add('mem-back'); wait(600).then(() => i.classList.remove('mem-back'));
        say(i.need != null ? `The ${WORD[t.id]} comes later.` : `That is ${t.a}. Back on the shelf!`).then(() => { telling = false; });
        if (wrong >= 2) { helped = true; hint(); }
      }))));
      const want = lvl ? null : el('div', 'mem-want', `<div class="card">${pic(need[0].id)}</div>`);   // the first step: the picture is shown while its word is said
      if (want) { want.style.setProperty('--s', Math.floor(Math.min(w * .7, Math.ceil(n / g.c) * s * 1.1 - s * .1)) + 'px'); shop.append(want); }   // as tall as the shelf it stands in for
      await ask(`Jumbo needs ${inOrder ? need.map(t => t.a).join(', then ') : listed(need.map(t => t.a))}.`);   // "say it again" repeats the list: a reminder is help, not a slip
      if (want) { await wait(600); want.remove(); }
      await wait(pause);
      shop.classList.remove('mem-wait'); sfx.drop();
      const told = say(inOrder ? 'Find them in the same order.' : k > 1 ? 'Find them on the shelf.' : 'Find it on the shelf.'); if (S.age < 4) await told;   // under four, touches made while Jumbo is still talking are play, not answers
      open = true; shop.classList.add('mem-go');
      await bought;
      await wait(500); sfx.win(); await say(`Thank you! ${cap(listed(need.map(t => t.a)))}!`);
      return wrong;
    })) }; } };

  /* ---------- who is missing? animals sit on a rug, a cloud covers them, one slips away ---------- */
  /* Animals that look alike share a group (dog/cat are both small and orange here, goat/deer both tan with horns), and a round takes one from a group at most. */
  const ZOO = 'dog/cat cow horse/zebra pig sheep rabbit/mouse monkey lion/tiger bear/panda frog duck/rooster turtle/snake owl/penguin parrot giraffe/camel/deer/goat hippo'.split(' ').map(f => f.split('/'));
  const FIRST = new Set(THEMES.animals.items.slice(0, 19).map(x => x[0]));   // the animals a small child names first: the only ones at the first two levels
  const CROWDS = [2, 3, 4, 5, 5, 5, 6, 7];
  const goneGame = { id: 'gone', name: 'Who is missing?', art: `<span class="mini3">${pic('frog')}${pic('question')}</span>`, group: 'memory', max: 7, age: 2, from: [0, 1, 2, 3], skill: 'Noticing who has gone',
    together: ['Put three toys in a row. Cover them with a cloth, take one away, and ask who is missing.', 'Lay out four spoons, cups or toys. Your child closes their eyes while you hide one.', 'Swap over: your child hides a toy and you guess.'],
    async play(lvl) { let nth = 0; return { mistakes: await asks(lvl ? 3 : 2, async () => {   // one lucky tap must not earn a star: two answer cards are asked three times in a round, three cards twice
      const n = CROWDS[lvl], mix = lvl >= 4, lure = lvl >= 5;   // from the fifth level the ones who stay change places, so an empty seat no longer tells; from the sixth, one answer card shows an animal who is still there
      const cast = shuffle(ZOO.map(f => lvl < 2 ? f.filter(a => FIRST.has(a)) : f).filter(f => f.length)).slice(0, n + 2).map(pick);
      const here = cast.slice(0, n), gone = pick(here), stay = here.filter(a => a !== gone);
      const foils = lure ? [pick(stay), cast[n]] : cast.slice(n, n + (lvl ? 2 : 1));   // wrong answers: animals who never came; later one of them is still on the rug
      const rug = el('div', 'mem-rug fit', '<i class="mem-cloud"></i>');
      const hold = el('div', `choices n${foils.length + 1} mem-pick mem-hold`, '<div class="card"></div>');   // keeps the room the answer cards will need, so the rug does not jump when they come
      stage.append(rug, hold);
      const { w, h } = room(), g = cells(n, w - 84, (h - hold.offsetHeight - 26) * .62);   // the rug and the cards sit together in the middle, clear of the bottom edge, with room at the sides and above for the cloud
      rug.style.cssText = `--c:${g.c};--r:${Math.ceil(n / g.c)};--a:${Math.floor(Math.min(190, g.s))}px`; rug.gone = gone;   // gone: the test player reads it
      const seats = here.map(a => { const x = el('span', 'mem-seat', pic(a)); x.who = a; rug.append(x); return x; }), seat = seats.find(x => x.who === gone);
      const hello = 'Look who is here!';
      if (nth++) lastAsk = hello; else await ask(hello);   // said once in a round: the next rugs begin with the names. Either way "say it again" must not ask who is missing while everyone is still here
      for (const x of seats) { x.classList.add('mem-hi'); await say(cap(WORD[x.who]) + '.'); await wait(150); x.classList.remove('mem-hi'); }
      rug.classList.add('mem-fog'); await say('Here comes a cloud!'); await wait(600);
      if (mix) { seat.remove(); const was = seats.filter(x => x !== seat); let now; do now = shuffle(was); while (now.every((x, i) => x === was[i])); rug.append(...now); }
      else seat.classList.add('mem-away');               // the seat stays, empty
      await wait(900); rug.classList.remove('mem-fog'); await wait(800);
      hold.remove();
      const mistakes = await choose({ prompt: 'Who is missing?', praise: `Yes! The ${WORD[gone]}!`, cls: 'mem-pick',
        items: shuffle([{ html: pic(gone), ok: true }, ...foils.map(a => ({ html: pic(a), wrong: stay.includes(a) ? `The ${WORD[a]} is still here.` : `The ${WORD[a]} was not here.` }))]) });
      if (mix) rug.append(seat);
      seat.classList.remove('mem-away'); seat.classList.add('mem-hi'); sfx.pop(); await wait(900);   // back on the rug
      return mistakes;
    }) }; } };

  GAMES.push(fireflyGame, cupsGame, listGame, goneGame);
})();
