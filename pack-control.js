'use strict';
/* Play Time pack "control": stopping, waiting, listening for who is asking, and changing the rule.
   In these games a slip is ordinary at every age (research/thinking.md), so it gets a kind word and never a penalty that grows. */
(() => {
  for (const id of ['bubbles', 'note', 'crab', 'seal', 'jellyfish', 'lobster', 'coral', 'shell', 'arrowup', 'arrowdown']) if (!ALL_PICS.includes(id)) ALL_PICS.push(id);
  Object.assign(WORD, { shark: 'shark', octopus: 'octopus', crab: 'crab', seal: 'seal', jellyfish: 'jellyfish', lobster: 'lobster' });

  /* ---------- Freeze! pop bubbles while the tune plays; hands off when it stops ---------- */
  const TUNE = [262, 330, 392, 330, 440, 392, 330, 262, 294, 330, 392, 523, 440, 392, 330, 262];
  const BEAT = 400;                                       // 150 beats a minute: a small child's own tapping pace
  const LAG = 1000;                                       // after the music stops, touches do not count for this long: a four-year-old needs about 0.6 s to react (research/senses.md), a two-year-old longer, and "Stop!" has to be heard first
  const BUBBLE = (c, full = .3) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="${c}" fill-opacity="${full}" stroke="${c}" stroke-width="5"/><ellipse cx="33" cy="31" rx="9" ry="15" fill="#fff" opacity=".85" transform="rotate(-35 33 31)"/><circle cx="68" cy="70" r="5" fill="#fff" opacity=".6"/></svg>`;
  const GOLD = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#FFC83D" stroke="#E9A400" stroke-width="5"/><path d="${starPath}" fill="#fff" opacity=".9" transform="translate(22 20) scale(.56)"/><ellipse cx="29" cy="27" rx="6" ry="11" fill="#fff" opacity=".7" transform="rotate(-35 29 27)"/></svg>`;
  const freezeGame = { id: 'freeze', name: 'Freeze!', art: pic('bubbles'), group: 'memory', max: 7, age: 2, from: [0, 1, 2, 3], skill: 'Stopping when the music stops',
    together: ['Put on a song and dance together. Stop the music now and then: everyone stands as still as a statue until it starts again.', 'On a walk, play "go" and "stop": walk when you say go, stand still when you say stop. Then let your child give the orders.'],
    async play(lvl) {
      const silly = lvl === 7, hues = lvl === 5 || lvl === 6 ? shuffle(fresh(HUE_PAIRS, 'ctl-bubs')) : null;   // sixth level: only one colour may be popped; seventh: the colour changes at every stop; eighth, silly music: wait while it plays, pop when it stops
      const hold = Math.min(lvl + 1, 5) * 1000, box = el('div', 'ctl-fz fit' + (lvl ? '' : ' ctl-gone')), band = el('div', 'ctl-band'), field = el('div', 'ctl-field');
      const tunes = [0, 1, 2, 3].map(k => el('i', 'ctl-note', pic(k % 2 ? 'notes' : 'note'))), sign = el('div', 'ctl-sign', JUMBO + pic('hand', 'ctl-palm'));
      band.append(tunes[0], tunes[1], sign, tunes[2], tunes[3]); box.append(band, field); stage.append(box);
      const w = field.clientWidth, h = field.clientHeight, cols = clamp(Math.round(w / 220), 2, 4), rows = clamp(Math.round(h / 220), 1, 3), size = Math.round(Math.min(w / cols, h / rows) * .78);
      field.style.cssText = `grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);--b:${size}px`;
      const dyes = hues && shuffle(Array.from({ length: cols * rows }, (_, k) => hues[k % 2]));
      const bubs = Array.from({ length: cols * rows }, (_, k) => { const c = hues ? dyes[k] : pick(['blue', 'pink', 'green', 'purple', 'orange']), b = el('button', 'ctl-bub', BUBBLE(INK[c], hues ? .8 : .3)); b.hue = c; b.style.setProperty('--d', -rand(3000) + 'ms'); field.append(b); return b; });
      let on = false, deaf = true, hit = false, slipped = false, slips = 0, pops = 0, beat = 0, shiny = null, want = '', strayed = false;
      const only = c => { want = box.dataset.hue = c; }, fits = b => !want || b.hue === want, them = () => want ? `the ${want} bubbles` : 'the bubbles';
      const pop = b => {
        b.dataset.out = 1; pops++; sfx.pop(); burst(b);
        if (b === shiny) { shiny = null; sfx.good(); wait(250).then(() => b.remove()); }
        else wait(900 + rand(900)).then(() => { if (on) delete b.dataset.out; });
      };
      box.addEventListener('pointerdown', e => {
        const b = e.target.closest('.ctl-bub');
        if (on && b && !b.dataset.out && !fits(b)) {      // the other colour: it counts once in each tune, however many touches follow
          wobble(b); sfx.bad(); sayGently(`Only ${them()}.`); if (!strayed) { strayed = true; slips++; }
          return;
        }
        if (on) { if (b && !b.dataset.out) pop(b); else { sparkAt(e.clientX, e.clientY, 5, 44); sfx.tap(); } return; }
        if (deaf) return;                                 // a finger that was already on its way when the music stopped
        wobble(sign);
        if (slipped) return;                              // one reminder and one fresh start for each freeze, however many touches follow
        slipped = hit = true; slips++; sfx.bad(); say(silly ? 'Wait until the music stops.' : 'Wait for the music.');
      });
      const hop = () => {
        note(TUNE[beat % TUNE.length], 0, .3, 'triangle', .16);
        tunes.forEach((t, i) => t.classList.toggle('ctl-hop', (i + beat) % 2 === 0)); sign.classList.toggle('ctl-hop', beat++ % 2 === 0);
      };
      const music = async beats => {                      // the time to pop. With silly music this is the quiet part
        const from = pops; on = true; strayed = false; box.dataset.go = 1; box.classList.remove('ctl-still'); bubs.forEach(b => delete b.dataset.out);
        for (let k = 0; k < beats || (pops === from && k < 28); k++) {   // it plays on until a bubble has been popped, so every stop interrupts real play
          if (!silly) hop();
          await wait(BEAT);
        }
        on = false; delete box.dataset.go;
      };
      const drift = () => {                               // the gold bubble floats past while hands must stay off; it can be popped once the music is back
        if (shiny) shiny.remove();
        const g = shiny = el('button', 'ctl-bub ctl-gold', GOLD); g.style.left = '8px'; field.append(g);
        void g.offsetWidth; g.style.transition = `left ${hold + LAG}ms linear`; g.style.left = w - size - 8 + 'px';
      };
      const freeze = async () => {
        let tune = silly; deaf = true; slipped = hit = false; box.classList.toggle('ctl-still', !silly); box.classList.remove('ctl-quiet'); tunes.forEach(t => t.classList.remove('ctl-hop')); sign.classList.remove('ctl-hop');
        $$('.hand', box).forEach(x => x.remove());        // a hand still pointing at a bubble would say "tap" while Jumbo says "stop"
        if (lvl < 2) say('Stop!');
        if (silly) (async () => { while (tune) { hop(); await wait(BEAT); } })();
        if (lvl >= 3 && !hues) drift();                   // not beside the colours: nobody could say whether a gold one may be popped
        await wait(LAG); deaf = false; box.dataset.hold = 1;
        for (let left = hold; left > 0; left -= 100) { await wait(100); if (hit) { hit = false; left = Math.max(hold, 1800) + 100; } }   // the fresh start is never shorter than the reminder takes to say, or the next words would cut it off
        deaf = true; delete box.dataset.hold;
        if (silly) { tune = false; box.classList.add('ctl-quiet'); tunes.forEach(t => t.classList.remove('ctl-hop')); sign.classList.remove('ctl-hop'); }
        return !slipped;
      };
      coach(() => { const b = on && bubs.find(x => !x.dataset.out && fits(x)); return b && { tap: b }; }, true, 6000);
      if (hues) only(hues[0]);
      const rule = () => silly ? 'Silly music! Hands still while it plays. When it stops, pop the bubbles!' : `Pop ${want ? 'only ' : ''}${them()}! When the music stops, stop!`;
      const told = ask(rule()); if (lvl > 4) await told;   // a new rule has to be heard before it can be kept
      for (let k = 0; k < 3; k++) {
        if (silly) { await freeze(); await music(10 + rand(4)); continue; }
        await music((k ? 8 : 14) + rand(5));              // the first tune is longer: Jumbo is still explaining
        const still = await freeze();
        if (k < 2) {
          if (still) sfx.good();
          if (lvl === 6) { only(hues[(k + 1) % 2]); lastAsk = rule(); }   // "say it again" names the new colour
          const next = say(`${still ? 'You waited! Pop' : 'Now pop'} ${them()}!`); if (lvl === 6) await next;
        }
      }
      on = true; only(''); box.classList.remove('ctl-still'); bubs.forEach(b => delete b.dataset.out);   // the bubbles can still be popped while Jumbo says well done
      sfx.win(); burst(sign);
      await say(slips ? 'Stop and go! Well done!' : silly ? 'You waited every time! Well done!' : 'You stopped every time! Well done!');
      return { mistakes: pops ? Math.max(0, slips - 1) : 1 };       // stopping is new at two: one reminder in a round costs nothing; a round nobody played earns no star
    } };

  /* ---------- Fish, not shark: one creature at a time; tap the ones to tap, let the other one swim by ---------- */
  const FRIENDS = ['turtle', 'crab', 'octopus', 'jellyfish', 'whale', 'seal'], LEAVE = ['shark', 'crab', 'octopus', 'turtle', 'jellyfish'];   // never the whale: it is as blue as the fish, and look-alikes wait for the top level
  const TWIN = { shark: 'dolphin', crab: 'lobster', octopus: 'jellyfish', jellyfish: 'octopus', whale: 'dolphin', dolphin: 'whale' };   // the one to leave, and a look-alike to tap
  const apart = (a, b) => a !== b && TWIN[a] !== b && TWIN[b] !== a && !(a === 'shark' && b === 'seal');   // the seal is as grey as the shark
  const WAVES = '<svg class="ctl-waves" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 70q25-22 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0M-35 215q25-22 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  const fishGame = { id: 'fish', name: 'Fish, not shark', art: `<span class="mini3">${pic('fish')}${pic('shark')}</span>`, group: 'memory', max: 6, age: 4, from: [0, 0, 0, 2], skill: 'Waiting and holding back',
    together: ['Play "green light, red light": walk when you say green, stand as still as a statue when you say red.', 'Say a list of words slowly. Your child claps for every animal and keeps hands still for anything else: "dog, cup, cat, shoe".'],
    async play(lvl) {
      const stay = [0, 3000, 3000, 2500, 2500, 2500, 2000][lvl];   // how long each one stays; at the first level a fish waits until it is tapped
      const no = lvl === 0 ? '' : lvl === 5 ? fresh(LEAVE, 'ctl-no') : lvl === 6 ? fresh(Object.keys(TWIN), 'ctl-no') : 'shark', go = lvl === 1 ? [] : ['fish'];
      if (lvl >= 4) go.push(lvl === 6 ? TWIN[no] : pick(FRIENDS.filter(f => apart(no, f))));
      let kinds = lvl === 0 ? Array(5).fill('fish') : lvl === 1 ? Array(3).fill(no) : [no, no, ...Array.from({ length: 6 }, (_, k) => go[k % go.length])];
      if (lvl > 1) do kinds = shuffle(kinds); while (kinds[0] === no);   // never begin with the one to leave; there are only two, so never more than two in a row
      const line = kinds.map(kind => ({ kind })), sea = el('div', 'ctl-sea fit', `<div class="ctl-net"></div>${WAVES}${pic('coral', 'ctl-weed')}${pic('shell', 'ctl-shell')}`), net = $('.ctl-net', sea);
      net.hidden = lvl === 1; stage.append(sea);
      sea.addEventListener('pointerdown', e => { if (e.target === sea) { sparkAt(e.clientX, e.clientY, 5, 44); sfx.tap(); } });
      const swim = kind => { const n = el('button', 'ctl-swim ctl-away', pic(kind)); sea.append(n); void n.offsetWidth; n.classList.remove('ctl-away'); return n; };
      const leave = async n => { n.classList.add('ctl-off'); await wait(450); n.remove(); };
      let slips = 0, bitten = 0, now = null;
      coach(() => now && now.isConnected && now.dataset.go && now.dataset.open && { tap: now }, novice);
      if (lvl >= 5) {                                     // the one to leave is new each round: show it while it is named
        const n = swim(no);
        await ask(`Look, the ${WORD[no]}. Let the ${WORD[no]} swim by. Tap all the others.`);
        await leave(n);
      } else await ask(lvl === 0 ? 'Tap every fish!' : lvl === 1 ? 'Here come the sharks. Hands still! Let them swim by.' : lvl < 4 ? 'Tap every fish. Let the shark swim by.' : `Tap the fish and the ${WORD[go[1]]}. Let the shark swim by.`);
      for (let i = 0; i < line.length; i++) {
        const t = line[i], isGo = t.kind !== no, n = now = swim(t.kind);
        let touched = false;
        if (isGo) n.dataset.go = 1;
        const caught = live(new Promise(res => n.addEventListener('pointerdown', () => {
          if (!n.dataset.open || touched) return;         // in the first 300 ms the finger was already on its way: not an answer
          touched = true;
          if (isGo) return res(true);
          slips++; bitten++; wobble(n); sfx.bad(); sayGently(`That is the ${WORD[no]}. Let it swim by.`);
        })));
        await wait(300); n.dataset.open = 1;
        if (t.back) { sayGently(`Tap the ${WORD[t.kind]}!`); showHand({ tap: n }); }   // missed the first time: the reminder waits until it is back, or it would be heard just as the next one (perhaps the shark) swims in
        const hit = await (!isGo ? wait(stay - 300) : stay ? Promise.race([caught, wait(stay - 300)]) : caught);
        delete n.dataset.open;
        if (hit) { n.dataset.done = 1; sfx.pop(); burst(n); net.append(el('i', '', pic(t.kind))); await wait(450); n.remove(); }
        else {
          if (!isGo) { if (!touched) { sfx.drop(); if (lvl === 1) say('It swam by!'); } }
          else if (t.back) slips++;                        // missed twice: it does not come round a third time
          else line.push({ kind: t.kind, back: true });
          await leave(n);
        }
        await wait(550);
      }
      sfx.win();
      await say(lvl === 0 ? 'You tapped every fish!' : bitten ? `Well done! Next time, let the ${WORD[no]} swim by.` : lvl === 1 ? 'You let the sharks swim by. Well done!' : `You let the ${WORD[no]} swim by. Well done!`);
      return { mistakes: Math.max(0, slips - 1) };       // one slip is ordinary in a stop-game: it costs nothing
    } };

  /* ---------- Jumbo says: do what Jumbo says; when Monkey says it, wait. Then opposite day, then one voice ---------- */
  const THINGS = ['ball', 'dog', 'apple', 'shoe', 'key', 'banana', 'teddy', 'duck', 'book', 'cup', 'car', 'bus', 'spoon', 'fish', 'bed'];
  const sound1 = id => WORD[id][0].replace('k', 'c');     // the two things on the cards never begin with the same sound, so the order is easy to hear
  const OPPOSITE = [                                      // for each side: the word Jumbo says, what the card is called, the picture
    () => [['sun', 'the sun', pic('sun')], ['moon', 'the moon', pic('moon')]],
    () => { const id = pick(['ball', 'apple', 'star', 'teddy']); return [['big', 'the big one', sized(id, 92)], ['small', 'the small one', sized(id, 38)]]; },
    () => [['happy', 'the happy face', pic('happy')], ['sad', 'the sad face', pic('sad')]],
    () => [['hot', 'the hot one', pic('fire')], ['cold', 'the cold one', pic('ice')]],
    () => [['up', 'the up arrow', pic('arrowup')], ['down', 'the down arrow', pic('arrowdown')]],
  ];
  const TWO_PAIRS = [[0, 2], [0, 4], [2, 3], [2, 4], [3, 4]];   // pairs of OPPOSITE that can lie side by side: no big and small (among other pictures, which one is big?), and never the sun beside the fire (both are hot)
  const saysGame = { id: 'says', name: 'Jumbo says', art: pic('monkey'), group: 'memory', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Listening for who is asking',
    together: ['Play it with two soft toys. Do what teddy says ("touch your nose"), and stay still when the other toy says it.', 'Have an opposite day: when you say "sit down" your child stands up, and when you say "stand up" your child sits down.'],
    async play(lvl) {
      const opp = lvl === 4 || lvl === 5 || lvl > 6, one = lvl === 6 || lvl === 8, four = lvl === 7, duo = lvl >= 1 && lvl <= 3, stops = [0, 1 + rand(2), 3, 3, 0, 0, 3, 0, 2][lvl];   // how many of the six orders must be left alone
      let who; do who = shuffle(Array.from({ length: 6 }, (_, k) => k >= stops)); while (!who[0] || who.some((go, k) => k > 1 && !go && !who[k - 1] && !who[k - 2]));   // the first order is Jumbo's, and never three in a row to leave alone
      const a = fresh(THINGS, 'ctl-thing'), b = pick(THINGS.filter(x => sound1(x) !== sound1(a)));
      const pairs = four ? fresh(TWO_PAIRS, 'ctl-opp2').map(k => OPPOSITE[k]()) : [opp ? fresh(OPPOSITE, 'ctl-opp')() : [a, b].map(id => [WORD[id], 'the ' + WORD[id], pic(id)])];
      const sides = shuffle(pairs.flatMap((p, pair) => p.map(([w, as, html]) => ({ w, as, html, pair })))), other = k => sides.findIndex((x, i) => i !== k && x.pair === sides[k].pair);
      const which = shuffle(four ? [0, 1, 2, 3, ...shuffle([0, 1, 2, 3]).slice(2)] : [0, 0, 0, 1, 1, 1]);
      const box = el('div', 'ctl-js fit' + (lvl >= 3 ? ' ctl-small' : '')), faces = el('div', 'ctl-faces'), row = el('div', `choices n${sides.length} ctl-cards`);
      const jumbo = el('div', 'ctl-face ctl-on', JUMBO), monkey = el('div', 'ctl-face ctl-monkey', pic('monkey'));
      const cards = sides.map(x => { const c = el('button', 'card', x.html); row.append(c); return c; });
      faces.append(jumbo); if (duo) faces.append(monkey);
      box.append(faces, row); stage.append(box);
      box.addEventListener('pointerdown', e => { if (!e.target.closest('.card')) { sparkAt(e.clientX, e.clientY, 5, 44); sfx.tap(); } });
      let slips = 0, wrong = 0, open = false, hinting = false, o = null, done = null;
      cards.forEach((c, k) => c.addEventListener('pointerdown', () => {
        if (!open) return sfx.tap();                      // still listening, or the cards are locked: a touch now is play, not an answer
        if (!o.go) { open = false; slips++; wobble(c); sfx.bad(); return done(true); }
        if (k === o.ok) { open = false; c.classList.add('yes'); sfx.good(); burst(c); return done(); }
        if (hinting) return;
        hinting = true; slips++; wobble(c); sfx.bad();
        say(opp ? `That is ${sides[k].as}. On opposite day, tap ${sides[o.ok].as}.` : `That is ${sides[k].as}. ${o.text}`).then(() => { hinting = false; });
        if (++wrong >= 2) { cards[o.ok].classList.add('hint'); showHand({ tap: cards[o.ok] }); }
      }));
      const speak = async (by, text, order) => {         // the one who is speaking stands out, and each has a call of their own before an order
        jumbo.classList.toggle('ctl-on', by === jumbo); monkey.classList.toggle('ctl-on', by === monkey); by.classList.add('talk');
        if (order) { (by === monkey ? [[784, 0], [988, .09], [784, .18]] : [[196, 0], [294, .13]]).forEach(([f, t]) => note(f, t, by === monkey ? .08 : .25, by === monkey ? 'square' : 'sawtooth', .07)); await wait(350); }
        await (order ? ask(text) : say(text)); by.classList.remove('talk');
      };
      coach(() => open && o.go && { tap: cards[o.ok] }, novice, 14000);
      if (duo) { await speak(jumbo, 'Do what Jumbo says.'); monkey.classList.add('ctl-on'); jumbo.classList.remove('ctl-on'); await say('When Monkey says it, wait!'); }
      const shown = four ? [0, 1].map(p => sides.findIndex(x => x.pair === p)) : [0, 1];   // with two pairs, one half of each is shown and the child works out the other
      if (opp) for (const k of shown) { const c = cards[other(k)]; c.classList.add('glow'); await say(`${k === shown[0] ? 'Opposite day! ' : ''}When Jumbo says ${sides[k].w}, tap ${sides[other(k)].as}.`); c.classList.remove('glow'); }
      if (one) await speak(jumbo, 'Tap only when you hear: Jumbo says.');
      for (let k = 0; k < 6; k++) {
        const go = who[k], named = sides[which[k]], by = go || !duo ? jumbo : monkey;
        const text = opp ? go ? `Jumbo says: ${named.w}.` : `${cap(named.w)}.` : `${go ? 'Jumbo says: tap' : one ? 'Tap' : 'Monkey says: tap'} ${named.as}.`, mine = o = { go, text, ok: opp ? other(which[k]) : which[k] };
        wrong = 0; hinting = false; row.dataset.go = go ? 1 : ''; cards.forEach((c, i) => { c.classList.remove('yes', 'hint'); c.dataset.ok = i === o.ok ? 1 : ''; });
        if (lvl === 4) row.classList.add('ctl-lock');
        await speak(by, text, true);
        if (lvl === 4) { [330, 392, 330].forEach((f, i) => note(f, i * .5, .4, 'sine', .12)); await wait(2000); row.classList.remove('ctl-lock'); }   // a forced pause: time to work out the opposite before a hand can answer
        open = true; row.dataset.open = 1;
        if (go) (async () => {                            // nothing touched for a while: say the order again, then show where to look
          for (let idle = 0, nudges = 0; open && o === mine;) { await wait(1000); idle = hinting ? 0 : idle + 1; if (idle >= 7 && open && o === mine) { idle = 0; if (nudges++) cards[o.ok].classList.add('hint'); else say(text); } }
        })();
        const tapped = await live(new Promise(res => { done = res; if (!go) wait(3000).then(() => res(false)); }));   // an order to leave alone: three seconds of waiting is the right answer
        open = false; delete row.dataset.open;
        if (go) await say(`Yes! ${cap(sides[o.ok].as)}!`);
        else if (tapped) await speak(jumbo, one ? 'I did not say Jumbo says. Wait for Jumbo says.' : 'That was Monkey. Only do what Jumbo says.');
        else { sfx.good(); burst(by); await speak(jumbo, one ? 'I did not say Jumbo says. You waited!' : 'That was Monkey. You waited! Well done.'); }
        await wait(400);
      }
      sfx.win();
      await say(opp ? 'That was opposite day. Well done!' : stops ? 'You listened for Jumbo. Well done!' : 'You did what Jumbo said. Well done!');
      return { mistakes: Math.max(0, slips - 1) };       // six orders in a round: one slip costs nothing
    } };

  /* ---------- Switch! sort cards into two boxes by one rule, then by another: the boxes and the cards stay the same, only the game changes ---------- */
  const HUE_PAIRS = [['red', 'blue'], ['yellow', 'blue'], ['yellow', 'purple'], ['orange', 'blue'], ['green', 'purple'], ['red', 'yellow']];   // pairs that stay apart for eyes that mix up red and green
  const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  /* Under four, a child can switch only when colour and shape are kept apart (research/thinking.md): `whole` paints the colour over the whole card and leaves the shape white. */
  const cardArt = (t, whole) => `<span class="ctl-cd${whole ? '' : ' ctl-plain'}" style="${whole ? `--ctl-ink:${INK[t.c]}` : ''}"><svg viewBox="0 0 100 100" aria-hidden="true" fill="${whole ? '#fff' : INK[t.c]}" stroke="#2B2350" stroke-opacity="${whole ? 1 : .3}" stroke-width="${whole ? 4 : 2}" stroke-linejoin="round" style="transform:scale(${t.big === false ? .5 : t.big ? 1 : .9})">${FORM[t.s]}</svg></span>`;
  /* The tile's shapes drop the class "form": app.css styles .form as the grown-ups' settings box, and its white padded square hides a small shape. */
  const switchGame = { id: 'switch', name: 'Switch!', art: `<span class="mini3">${form('star', INK.red)}${form('circle', INK.blue)}</span>`.replace(/pic form/g, 'pic'), group: 'think', max: 7, age: 3, from: [0, 0, 1, 3], skill: 'Changing the rule',
    together: ['Sort socks into two piles by colour. Then mix them up and sort the same socks by size: big ones and small ones.', 'Sort spoons and forks into two bowls. Then say "now a new game" and sort them again: shiny ones here, plastic ones there.'],
    async play(lvl) {
      const dims = [['colour'], ['shape'], ['colour', 'shape'], ['colour', 'shape'], ['colour', 'shape'], ['colour', 'shape', 'size'], ['colour', 'shape'], ['colour', 'shape']][lvl], per = [6, 6, 3, 6, 6, 4, 4, 4][lvl], mixed = lvl > 5, frames = lvl === 7, whole = lvl < 3, sizes = lvl === 5 ? shuffle([true, false]) : [];
      const [c0, c1] = shuffle(fresh(HUE_PAIRS, 'ctl-hue')), [s0, s1] = shuffle(['circle', 'square', 'triangle', 'star', 'heart']);
      const marks = [{ c: c0, s: s0, big: sizes[0] }, { c: c1, s: s1, big: sizes[1] }];   // the picture on each box
      /* The cards to sort are every mix of the two boxes' pictures: each one goes with one box by colour and with the other by shape. */
      const pool = [c0, c1].flatMap(c => [s0, s1].flatMap(s => (sizes.length ? sizes : [undefined]).map(big => ({ c, s, big })))).filter(t => !marks.some(m => m.c === t.c && m.s === t.s && m.big === t.big));
      const val = (t, d) => d === 'colour' ? t.c : d === 'shape' ? t.s : t.big, boxOf = (t, d) => val(t, d) === val(marks[0], d) ? 0 : 1;
      const goes = (t, d) => d === 'colour' ? `${cap(t.c)} goes with ${t.c}.` : d === 'shape' ? `${cap(t.s)}s go with ${t.s}s.` : t.big ? 'Big goes with big.' : 'Small goes with small.';
      const here = (t, d) => d === 'colour' ? `${an(t.c)} one` : d === 'shape' ? `a ${t.s}` : `a ${t.big ? 'big' : 'small'} one`;
      const box = el('div', 'ctl-sw fit'), mid = el('div', 'ctl-mid');
      const bins = marks.map(m => el('div', 'ctl-box', `<div class="ctl-mark">${cardArt(m, whole)}</div><div class="ctl-tray"></div>`));
      box.append(bins[0], mid, bins[1]); stage.append(box);
      let wrong = 0, first = true;
      const deal = d => {
        const sides = [0, 1].map(k => shuffle(pool.filter(t => boxOf(t, d) === k))), lead = rand(2);
        return shuffle(Array.from({ length: per }, (_, k) => { const list = sides[(k + lead) % 2]; return { t: list[(k >> 1) % list.length], d }; }));   // half for each box
      };
      let games = dims.map(deal);
      if (mixed) { let deck; do deck = shuffle(games.flat()); while (deck.some((x, k) => k > 1 && x.d === deck[k - 1].d && x.d === deck[k - 2].d)); games = [deck]; }   // the rule can change at any card, and never stays for three
      const face = (t, d) => cardArt(t, whole).replace('ctl-plain', `ctl-plain${frames && d === 'colour' ? ' ctl-frame' : ''}`);   // at the last level the card itself tells the rule: a frame means colour
      if (frames) for (const [d, text] of [['colour', 'This card has a frame. Play the colour game.'], ['shape', 'This card has no frame. Play the shape game.']]) {
        const show = el('div', 'piece', face(pool[0], d)); mid.append(show); await say(text); await wait(500); show.remove();
      }
      for (const game of games) {
        const d = game[0].d;
        if (!first) { await wait(300); bins.forEach(b => { $('.ctl-tray', b).innerHTML = ''; }); sfx.good(); }   // a new game: the boxes are emptied, so the old rule is not left on show
        if (mixed) await ask(frames ? 'Frame: colour game. No frame: shape game.' : 'Listen each time! Colour game or shape game?');
        else await ask(`${first ? 'The' : 'Switch! Now the'} ${d} game${first ? '!' : '.'} ${goes(marks[0], d)} ${goes(marks[1], d)}`);
        for (const { t, d } of game) {
          if (mixed && !frames) await ask(`${cap(d)} game!`);   // heard before the card is there to be moved
          const to = boxOf(t, d), node = el('div', 'piece', face(t, d)); let tries = 0;
          node.dataset.to = to; mid.append(node);
          if (lvl < 4) say(`${cap(d)} game. Here is ${here(t, d)}.`);   // from the fifth level the rule is said only when it changes
          coach(() => ({ path: [node, bins[to]] }), novice && first);
          first = false;
          await live(new Promise(res => drag(node, pt => {
            const k = bins.indexOf(bins.filter(b => inside(pt, b, 16)).sort((a, b) => Math.abs(centre(a).x - pt.x) - Math.abs(centre(b).x - pt.x))[0]);   // on a phone the boxes stand side by side: a drop between them counts for the nearer one
            if (k < 0) return false;
            if (k === to) { res(); return true; }
            wrong++; sfx.bad(); wobble(bins[k]); say(`${frames ? d === 'colour' ? 'It has a frame. ' : 'It has no frame. ' : ''}This is the ${d} game. ${goes(t, d)}`);
            if (++tries >= 2) { bins[to].classList.add('ctl-glow'); coach(() => ({ path: [node, bins[to]] }), true); }   // two wrong tries: show where it goes
            return false;
          })));
          node.remove(); bins[to].classList.remove('ctl-glow'); $('.ctl-tray', bins[to]).append(el('span', 'ctl-mini', face(t, d))); sfx.drop();
          await wait(450);
        }
      }
      sfx.win();
      await say(dims.length > 1 ? 'You changed the game and sorted them all. Well done!' : 'All sorted! Well done!');
      return { mistakes: Math.min(3, Math.max(0, wrong - (dims.length * per > 6 ? 1 : 0))) };   // in the long rounds one slip costs nothing: five right out of six is a pass in the research
    } };

  GAMES.push(freezeGame, fishGame, saysGame, switchGame);
})();
