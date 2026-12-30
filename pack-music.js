'use strict';
/* Play Time music pack: Drum along, Which instrument?, Loud or quiet?, Sound pairs.
   Every sound is also shown (a pulse, a wave of the instrument's colour), so each round can be finished with the sound switched off. */
(() => {
  for (const id of ['flute', 'maracas', 'trumpet', 'snail', 'piano']) if (!ALL_PICS.includes(id)) ALL_PICS.push(id);
  Object.assign(WORD, { guitar: 'guitar', flute: 'flute', maracas: 'shaker', trumpet: 'trumpet', snail: 'snail' });

  /* ---------- sounds, made on the spot like note() in engine.js ---------- */
  /* one voice. a: seconds to swell, hold: seconds held, d: seconds to die away, to: slide to this pitch, lp: soften everything above this pitch */
  function tone(f, { t = 0, a = .012, hold = 0, d = .3, type = 'sine', vol = .2, to = 0, lp = 0 } = {}) {
    const ac = audio(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t, end = s + a + hold + d;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, end - d * .3);
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(vol, s + a); g.gain.setValueAtTime(vol, s + a + hold); g.gain.exponentialRampToValueAtTime(.0001, end);
    o.connect(g);
    if (lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; g.connect(fl); fl.connect(ac.destination); } else g.connect(ac.destination);
    o.start(s); o.stop(end + .05);
  }
  let grit = null;
  function hiss(t, d, vol) {                             // a puff of noise: the shaker, and the stick on the drum skin
    const ac = audio(); if (!ac) return;
    if (!grit) { grit = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const ch = grit.getChannelData(0); for (let k = 0; k < ch.length; k++) ch[k] = Math.random() * 2 - 1; }
    const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t;
    src.buffer = grit; fl.type = 'highpass'; fl.frequency.value = 3500;
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(vol, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    src.connect(fl); fl.connect(g); g.connect(ac.destination); src.start(s); src.stop(s + d + .05);
  }
  const thump = (v = 1, t = 0, f = 220) => { sfx.drum(v, t, f); hiss(t, .05, .06 * v); };   // the drum of engine.js, and the stick on the skin

  /* ---------- what is heard is also seen ---------- */
  const flash = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
  /* choose() says its praise before it resolves: this tells the round the moment the right card is touched */
  const onRight = then => $$('.choices button.card', stage).forEach(b => b.addEventListener('pointerdown', () => { if (b.classList.contains('yes')) then(); }));
  function ripple(node, colour, size = 1) {              // a wave leaves the thing that sounded
    const r = el('i', 'mus-ring'), my = run; r.style.cssText = `--c:${colour};--k:${size}`;
    node.append(r); setTimeout(() => { if (my === run) r.remove(); }, 800);
  }

  /* ---------- drum along: free drumming, then copy how many, then long and short, then which drum. On top: play the other drum each time, then which drum and long and short together ---------- */
  const DRUMS = ['red', 'blue', 'green', 'purple', 'orange'], DUOS = [['red', 'blue'], ['blue', 'orange'], ['purple', 'yellow'], ['green', 'purple'], ['orange', 'purple']];   // two drums never look alike
  const drumArt = c => `<svg viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="103" rx="50" ry="7" fill="rgba(43,35,80,.14)"/>
<path d="M8 36v42c0 13 23 24 52 24s52-11 52-24V36z" fill="${c}"/><path d="M8 36v42c0 13 23 24 52 24s52-11 52-24V36z" fill="rgba(43,35,80,.14)"/>
<path d="M9 50 34 96 60 62 86 96 111 50" fill="none" stroke="#FFFDF7" stroke-opacity=".8" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
<ellipse cx="60" cy="36" rx="52" ry="25" fill="${c}"/><ellipse cx="60" cy="35" rx="45" ry="20" fill="#FFFDF7"/></svg>`;
  const BEAT = 500;                                      // Jumbo plays at 120 beats a minute: a small child's own pace
  const drumGame = { id: 'drum', name: 'Drum along', art: pic('drum'), group: 'music', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Keeping and copying a beat',
    together: ['Drum on a pot with a wooden spoon. Take turns: one of you plays a few beats, the other copies.', 'Clap along to a favourite song together.', 'March around the room to a steady beat: left, right, left, right.'],
    async play(lvl) {
      const two = lvl >= 5, swap = lvl === 8, uneven = lvl === 4 || lvl === 9, most = [8, 2, 3, 4, 3, 3, 4, 5, 3, 3][lvl];
      const inks = (two ? shuffle(fresh(DUOS, 'drums')) : [fresh(DRUMS, 'drum')]).map(c => INK[c]);
      const box = el('div', 'mus-drums fit' + (two ? ' mus-two' : ''));
      const kit = (tag, who) => {
        const side = el('div', who, '<div class="mus-trace"></div><div class="mus-kit"></div>');
        side.drums = inks.map((c, k) => { const d = el(tag, 'mus-drum' + (k ? ' mus-small' : ''), drumArt(c)); $('.mus-kit', side).append(d); return d; });
        box.append(side); return side;
      };
      const his = kit('div', 'mus-his'), me = kit('button', 'mus-mine'), jumbo = el('div', 'mus-jumbo', JUMBO);
      $('.mus-kit', his).prepend(jumbo); stage.append(box);
      const hit = (side, k, v = side === me ? 1.6 : 1.2) => {   // the child's own drum is the loudest thing in the game
        const d = side.drums[k]; thump(v, 0, k ? 392 : 220); flash(d, 'mus-hit'); ripple(d, inks[k]); if (side === his) flash(jumbo, 'mus-nod'); };
      const dot = (side, k, gap = 1) => { const d = el('i', k ? 'mus-small' : ''); d.style.cssText = `--c:${inks[k]};margin-left:${(gap - 1) * 1.5}em`; $('.mus-trace', side).append(d); };
      const wipe = side => { $('.mus-trace', side).innerHTML = ''; };
      his.addEventListener('pointerdown', () => { sfx.tap(); flash(jumbo, 'mus-nod'); });
      let last = 0;
      const struck = () => { const now = Date.now(), gap = now - last; if (gap < 60) return 0; last = now; return gap; };   // fingers that land together are one hit

      if (!lvl) {                                        // drum freely while Jumbo keeps a steady beat
        let taps = 0; const n = most;
        $('.mus-trace', me).innerHTML = '<i class="mus-empty"></i>'.repeat(n);
        ask('Drum with Jumbo! Tap the drum.').then(async () => { while (taps < n) { hit(his, 0, .8); await wait(BEAT); } });
        coach(() => taps < n && { tap: me.drums[0] }, true, 6000);
        await live(new Promise(res => me.drums[0].addEventListener('pointerdown', () => {
          if (!struck()) return; hit(me, 0); if (taps >= n) return;   // a drum is never dead: it sounds on while Jumbo cheers
          const d = $('.mus-empty', me); d.className = ''; d.style.setProperty('--c', inks[0]);
          if (++taps === n) res();
        })));
        await wait(600); sfx.win(); await say('Boom, boom, boom! What a drummer!');
        return {};
      }

      /* What Jumbo plays in this round, each as [how many beats, the beats to wait after each hit].
         Counting: one beat fewer and the full number, in either order, so the number has to be listened for and is not the same every time.
         Long and short: both ways round. Two drums: one pattern, or two short ones when there is a rule to keep in mind as well. */
      const plan = lvl < 4 ? shuffle([most - 1, most]).map(m => [m, Array(m - 1).fill(1)]) : uneven ? shuffle([[1, 2], [2, 1]]).map(g => [most, g]) : Array(swap ? 2 : 1).fill([most, Array(most - 1).fill(1)]);
      let n = 0, beats = [], gaps = [], mine = false, tries = 0, taps = [], goes = 0;
      const next = ([m, g]) => {
        n = m; gaps = g;
        beats = two ? shuffle([0, 1, ...Array.from({ length: n - 2 }, () => rand(2))]) : Array(n).fill(0);   // which drum each time: both drums are always used
        box.want = { beats, gaps };                      // what the child should play; also read by the test player
      };
      const turn = on => { mine = on; box.dataset.turn = on ? 'mine' : 'his'; };
      const demo = async () => {
        turn(false); wipe(his); wipe(me); $('.mus-trace', his).classList.remove('mus-gone');
        await say('Listen.');
        for (let k = 0; k < n; k++) { const d = swap ? 1 - beats[k] : beats[k]; hit(his, d); dot(his, d, k ? gaps[k - 1] : 1); await wait(k < n - 1 ? BEAT * gaps[k] : 350); }   // the turn opens before the next beat would fall: a child who copies at once must not lose the first hit
        if (tries < 2) $('.mus-trace', his).classList.add('mus-gone');   // copied from memory; after two slips what Jumbo played stays in view
        taps = []; box.dataset.go = ++goes; turn(true); ask(swap ? 'Your turn! Play the other drum each time.' : 'Your turn!');
      };
      const cheer = async () => {
        $('.mus-trace', his).classList.remove('mus-gone');
        await wait(400); sfx.good(); burst(me.drums[0]);
        await say(swap ? 'Yes! You swapped every one!' : two || uneven ? 'Yes! Just like Jumbo!' : `Yes! ${cap(NUM[n])} beat${n > 1 ? 's' : ''}!`);
      };
      coach(() => mine && { tap: me.drums[beats[Math.min(taps.length, n - 1)]] }, novice);

      const longRight = () => { const long = gaps.indexOf(2); return taps[long + 1] - taps[long] >= 1.2 * (taps[2 - long] - taps[1 - long]); };   // only the child's own two waits are compared
      if (two) {                                         // each hit is checked as it lands: the right drum, in the right order
        let won;
        me.drums.forEach((d, k) => d.addEventListener('pointerdown', () => {
          const gap = struck(); if (!gap) return;
          if (!mine) return hit(me, k, .9);
          hit(me, k);
          if (k === beats[taps.length]) {
            dot(me, k, uneven && taps.length ? clamp(gap / BEAT, 1, 3) : 1); taps.push(Date.now()); if (taps.length < n) return;
            turn(false);
            if (!uneven || tries >= 2 || longRight()) return won();
            tries++; sfx.bad(); wobble(d); say('The right drums! Now listen for the long wait.').then(demo);
            return;
          }
          sfx.bad(); wobble(d);
          if (tries >= 2) return showHand({ tap: me.drums[beats[taps.length]] });   // the answer is already in view: a slip costs nothing more
          tries++; turn(false);
          say(swap ? `Jumbo played the ${k ? 'small' : 'big'} drum. You play the ${k ? 'big' : 'small'} one!` : `That was the ${k ? 'small' : 'big'} drum.`).then(demo);
        }));
        if (swap) {                                      // the rule is said and shown before Jumbo begins
          turn(false);
          for (const k of [0, 1]) { hit(his, k); await say(`Jumbo plays ${k ? 'small' : 'big'}.`); hit(me, 1 - k); await say(`You play ${k ? 'big' : 'small'}!`); }
        }
        for (const p of plan) { next(p); const done = live(new Promise(res => { won = res; })); await demo(); await done; await cheer(); }
      } else {                                           // the count is judged a little after the last hit
        me.drums[0].addEventListener('pointerdown', () => {
          const gap = struck(); if (!gap) return;
          if (!mine || tries >= 2 && taps.length >= n) return hit(me, 0, .9);   // with help, the right number ends the turn: extra hits are only play
          hit(me, 0); dot(me, 0, taps.length ? clamp(gap / BEAT, 1, 3) : 1); taps.push(Date.now());
        });
        const rest = uneven ? 2600 : 1500;
        const heard = async () => {                      // resolves when the child has stopped drumming
          for (let c = 0, quiet = 0; ;) {
            await wait(100);
            if (taps.length !== c) { c = taps.length; quiet = 0; } else quiet += 100;
            if (tries >= 2 && c >= n || c > n + 3 || c >= n && quiet >= rest || c && quiet >= 3600) return;
            if (!c && quiet >= 10000) { await demo(); quiet = 0; }   // nothing yet: Jumbo plays it again
          }
        };
        for (const p of plan) {
          next(p); await demo();
          for (;;) {
            await heard(); turn(false);
            const c = taps.length;
            if (c === n && (!uneven || tries >= 2 || longRight())) break;
            tries++; sfx.bad(); wobble(me.drums[0]);
            await say(c !== n ? `You played ${NUM[c]}. Jumbo played ${NUM[n]}.` : 'Listen for the long wait.');
            await demo();
          }
          await cheer();
        }
      }
      return { mistakes: Math.min(tries, 3) };
    } };

  /* ---------- Jumbo's band. Each instrument has a sound of its own and a colour of its own; the colour is how its sound is shown.
     play(v, t, f): how loud, how many seconds from now and, for the ones that can play a tune, the pitch. ms: how long it sounds.
     The volumes are set so that all six seem equally loud (within about 3 dB, measured A-weighted over the loudest eighth of a second):
     a loud guitar must be louder than a quiet flute, or "loud or quiet?" has no fair answer. Change one and measure them all again. ---------- */
  const BAND = [
    { id: 'drum', ink: INK.blue, ms: 650, play: (v = 1, t = 0) => { thump(v, t); thump(v, t + .3); } },
    { id: 'bell', ink: INK.yellow, ms: 700, hi: 1, play: (v = 1, t = 0, f = 1568) => { tone(f, { t, d: .9, vol: .09 * v }); tone(f * 2.76, { t, d: .45, vol: .03 * v }); tone(f * 5.4, { t, d: .2, vol: .013 * v }); } },
    { id: 'flute', ink: INK.orange, ms: 750, hi: 1, play: (v = 1, t = 0, f = 784) => { tone(f, { t, a: .08, hold: .42, d: .18, vol: .08 * v }); tone(f * 2, { t, a: .08, hold: .42, d: .18, vol: .012 * v }); } },
    { id: 'guitar', ink: INK.green, ms: 800, play: (v = 1, t = 0, f = 196) => [1, 1.26, 1.5].forEach((k, j) => tone(f * k, { t: t + j * .13, d: .5, type: 'sawtooth', vol: .27 * v, lp: 1500 })) },
    { id: 'maracas', ink: INK.purple, ms: 650, play: (v = 1, t = 0) => { for (let k = 0; k < 4; k++) hiss(t + k * .14, .16, .3 * v); } },
    { id: 'trumpet', ink: INK.red, ms: 750, play: (v = 1, t = 0, f = 349) => { tone(f, { t, a: .03, hold: .12, d: .06, type: 'sawtooth', vol: .12 * v, lp: 2200 }); tone(f * 1.335, { t: t + .22, a: .03, hold: .3, d: .12, type: 'sawtooth', vol: .12 * v, lp: 2200 }); } },
    { id: 'piano', ink: INK.pink, ms: 850, hi: 1, play: (v = 1, t = 0) => [523, 659, 784, 1047].forEach((f, j) => { tone(f, { t: t + j * .16, a: .004, d: .42, type: 'triangle', vol: .2 * v }); tone(f * 2, { t: t + j * .16, a: .004, d: .2, vol: .04 * v }); }) },   // four quick steps up
  ];
  const FIVE = BAND.slice(0, 5);
  const face = k => `<i class="mus-frame" data-id="${k.id}" style="--c:${k.ink}"></i>${pic(k.id)}`;   // a card for an instrument, framed in its colour

  /* ---------- which instrument? free play, then one behind the curtain, then several in the order heard. On top: two at the same time, the one that did not play, and backwards ---------- */
  const bandGame = { id: 'band', name: 'Which instrument?', art: `<span class="mini3">${pic('bell')}${pic('flute')}</span>`, group: 'music', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Telling instruments apart by sound',
    together: ['Hide behind a door and shake some keys, tap a cup or crumple paper. Ask what made the sound.', 'Go on a listening walk: stop for half a minute and name every sound you can hear.', 'Tap a spoon on a cup, a plate and a pot. Then let your child close their eyes and guess which one you tapped.'],
    async play(lvl) {
      if (!lvl) {                                        // meet the band: every instrument answers a tap with its sound
        const row = el('div', 'choices n5 mus-pick'); stage.append(row);
        let taps = 0, left = FIVE.length;
        ask('Here is the band. Tap one to hear it!');
        coach(() => { const b = $('.card:not([data-heard])', row); return b && { tap: b }; }, true, 6000);
        await live(new Promise(res => shuffle(FIVE).forEach(k => {
          const b = el('button', 'card', face(k)); row.append(b);
          b.addEventListener('pointerdown', () => {
            k.play(); ripple(b, k.ink); flash(b, 'mus-hit'); if (!left || taps >= 12) return;   // nor is an instrument
            if (b.dataset.heard) sayGently(cap(WORD[k.id]) + '!'); else { b.dataset.heard = 1; left--; say(cap(WORD[k.id]) + '!'); }
            if (!left || ++taps >= 12) res();            // every one heard, or plenty of playing
          });
        })));
        await wait(1000); sfx.win(); await say('That is the whole band!');
        return {};
      }
      const curtain = () => {
        const top = el('div', 'mus-band fit'), cur = el('div', 'mus-curtain', '<div class="mus-cloth"><div class="mus-behind"></div><i class="mus-drape"></i><i class="mus-drape"></i></div><b class="mus-glow"></b>'), glow = $('.mus-glow', cur);
        top.append(cur); stage.append(top);
        const behind = (k, k2) => {                      // it plays unseen: its colour shines through the curtain. Two at once start a moment apart, which is what lets the ear tell them apart
          k.play(); if (k2) k2.play(1, .2);
          glow.style.cssText = `--c:${k2 ? `linear-gradient(90deg, ${k.ink} 50%, ${k2.ink} 50%)` : k.ink};animation-duration:${k.ms + 300}ms`; flash(glow, 'mus-on'); ripple(cur, k.ink); if (k2) ripple(cur, k2.ink, .7);
        };
        return { top, cur, behind };
      };

      if (lvl < 4) return { mistakes: await asks(lvl + 1, async () => {   // one plays behind the curtain: which one? With two or three to pick from it is asked more than once, so a lucky tap earns no star
        const { top, cur, behind } = curtain();
        const it = fresh(BAND, 'band'), others = BAND.filter(k => k !== it && (lvl > 1 || !k.hi !== !it.hi));   // with two to pick from, the other one sounds nothing like it
        const set = shuffle([it, ...shuffle(others).slice(0, lvl)]);
        let over = false, sounding = false;
        top.it = it.id; $('.mus-behind', cur).innerHTML = pic(it.id);
        const again = () => { if (over || sounding) return; sounding = true; behind(it); wait(it.ms + 200).then(() => { sounding = false; }); };   // a hand resting on the curtain does not pile sound on sound
        cur.addEventListener('pointerdown', again);
        await say('Listen.'); again(); await wait(it.ms + 400);
        (async () => { while (!over) { await wait(4200); if (!$('.guide').classList.contains('talk')) again(); } })();   // it keeps playing until it is found
        const picked = choose({ prompt: 'Which one is playing?', praise: `Yes! The ${WORD[it.id]}!`, cls: 'mus-pick',
          items: set.map(k => ({ html: face(k), ok: k === it, wrong: `That is the ${WORD[k.id]}.` })) });
        onRight(() => { over = true; cur.classList.add('mus-open'); });   // found: the curtain opens at once
        const mistakes = await picked;
        it.play(); ripple(cur, it.ink); await wait(1100);
        return mistakes;
      }) };

      const both = lvl === 7, not = lvl === 8, back = lvl === 9;
      return { mistakes: Math.min(3, await asks(both || not ? 4 : 5, async () => {   // two at once and the one left out have a single answer, so they are asked twice
        const { top, cur, behind } = curtain();
        let set = shuffle(FIVE).slice(0, 4), seq = shuffle(set).slice(0, both ? 2 : not || back ? 3 : lvl - 2);   // several play, one after another: no instrument plays twice
        if (both) { seq = shuffle([pick(FIVE.filter(k => k.hi)), pick(FIVE.filter(k => !k.hi))]); set = shuffle([...seq, ...shuffle(FIVE.filter(k => !seq.includes(k))).slice(0, 2)]); }   // one high and clear, one low or rough: two alike would melt into one sound
        const want = not ? set.filter(k => !seq.includes(k)) : back ? seq.slice().reverse() : seq, n = want.length;   // what to tap
        const slots = el('div', 'mus-slots', '<i></i>'.repeat(n)), row = el('div', 'choices n4 mus-pick');
        top.append(slots); stage.append(row);
        $('.mus-behind', cur).innerHTML = seq.map(k => pic(k.id)).join('');
        let mine = false, at = 0, mistakes = 0, replays = 0;
        top.want = want.map(k => k.id); top.any = both;  // for the test player
        const turn = on => { mine = on; top.dataset.turn = on ? 'mine' : 'his'; };
        const cards = set.map(k => { const b = el('button', 'card', face(k)); b.k = k; row.append(b); return b; });
        const right = b => both ? want.includes(b.k) : b.k === want[at], next = () => cards.find(b => !b.dataset.done && right(b));
        const slot = () => slots.children[back ? n - 1 - at : at], here = () => { if (back) slot().classList.add('mus-next'); };   // the places are in the order heard: backwards, they fill from the end
        const demo = async () => {
          turn(false); await say(both ? 'Listen. Two play together.' : not ? 'Listen. One of them does not play.' : 'Listen.');
          if (both) { behind(...seq); await wait(1300); } else for (const k of seq) { behind(k); await wait(k.ms + 400); }
          turn(true); here();
          ask(both ? (at ? 'Who else is playing?' : 'Which two are playing? Tap them both.') : not ? 'Which one did not play?' : back ? (at ? 'Who played just before that?' : 'Who played last? Tap them backwards.') : at ? 'Who played next?' : 'Who played first? Tap them in order.');
          if (mistakes >= 2) { next().classList.add('hint'); showHand({ tap: next() }); }   // after two slips the next one is shown
        };
        cur.addEventListener('pointerdown', () => { if (mine && replays++ < 2) demo(); });   // a tap on the curtain plays it again, twice at most
        coach(() => mine && { tap: next() }, novice, 12000);
        const done = live(new Promise(res => cards.forEach(b => b.addEventListener('pointerdown', () => {
          if (!mine || b.dataset.done) return sfx.tap();
          if (right(b)) {
            b.k.play(); ripple(b, b.k.ink); b.dataset.done = 1; b.classList.remove('hint'); b.classList.add('mus-used');
            const s = slot(); s.innerHTML = pic(b.k.id); s.className = 'mus-in'; s.style.setProperty('--c', b.k.ink);
            if (++at === n) { turn(false); return res(); }
            here(); if (back) ask('Who played just before that?');
            if (mistakes >= 2) next().classList.add('hint');
            return;
          }
          sfx.bad(); wobble(b);
          if (mistakes >= 2) return;                     // the answer is already glowing: a slip costs nothing more
          mistakes++; turn(false);
          say(not ? `The ${WORD[b.k.id]} did play.` : `That is the ${WORD[b.k.id]}.`).then(demo);   // what is already in place stays there
        }))));
        await demo(); await done;
        await wait(700); cur.classList.add('mus-open'); sfx.win();
        await say(both ? `Yes! The ${WORD[seq[0].id]} and the ${WORD[seq[1].id]}!` : not ? `Yes! The ${WORD[want[0].id]} did not play!` : back ? 'Yes! All the way back to the start!' : 'Yes! Just as they played!');
        return mistakes;
      })) };
    } };

  /* ---------- loud or quiet? one sound, two animals: tap the one that matches. On top, two things about one sound at once. The animals carry the words: a lion is loud, a mouse is quiet.
     is: what Jumbo says about each animal. yes: the praise. card: its picture. ---------- */
  const STAIRS = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100V84H30V68H50V52H70V36H100V100Z" fill="#C9B8F5"/></svg>';   // the top and bottom steps are wide enough for an animal to stand on
  const KINDS = {
    loud: { q: 'Loud or quiet?', is: ['The lion is loud.', 'The mouse is quiet.'], yes: ['Loud, like the lion!', 'Quiet, like the mouse!'], card: s => s ? sized('mouse', 60) : pic('lion') },
    fast: { q: 'Fast or slow?', is: ['The rabbit is fast.', 'The snail is slow.'], yes: ['Fast, like the rabbit!', 'Slow, like the snail!'], card: s => pic(s ? 'snail' : 'rabbit') },
    high: { q: 'High or low?', is: ['The bird is high up.', 'The bear is low down.'], yes: ['High, like the bird!', 'Low, like the bear!'], card: s => `<span class="mus-land mus-s${s}">${s ? '' : pic('tree')}${pic(s ? 'bear' : 'bird')}</span>` },
    both: { q: 'Loud or quiet? And fast or slow?', is: ['This is loud and fast.', 'This is loud and slow.', 'This is quiet and fast.', 'This is quiet and slow.'], yes: ['Loud and fast!', 'Loud and slow!', 'Quiet and fast!', 'Quiet and slow!'], card: s => `<span class="mus-both">${pic(s > 1 ? 'mouse' : 'lion')}${pic(s % 2 ? 'snail' : 'rabbit')}</span>` },
    up: { q: 'Going up or going down?', is: ['This one goes up.', 'This one goes down.'], yes: ['Up, up, up to the bird!', 'Down, down, down to the bear!'], card: s => `<span class="mus-land mus-stairs mus-s${s}">${STAIRS}${pic(s ? 'bear' : 'bird')}</span>` },
  };
  const LOUD = 1.6, QUIET = .3;                          // about five times apart: plainly different, the quiet one still heard on a phone, the loud one not distorted
  const CLIMB = [392, 523, 659, 880];                    // each step is four semitones or more: smaller steps are not heard as up or down at five
  const OK = '<i hidden data-ok></i>';                   // marks the right card for the test player
  const loudGame = { id: 'loud', name: 'Loud or quiet?', art: `<span class="mini3 bs">${pic('lion')}${pic('mouse')}</span>`, group: 'music', max: 7, age: 3, from: [0, 0, 1, 3], skill: 'Hearing loud, quiet, fast and slow',
    together: ['Whisper like a mouse, then roar like a lion. Take turns choosing which.', 'Walk slowly like a snail, then hop fast like a rabbit.', 'Sing a favourite song very quietly, then sing it again loudly.'],
    play: async lvl => ({ mistakes: await asks(lvl === 7 ? 4 : 2, async () => {   // two animals to pick from, so a round asks three times (twice with four): a lucky tap earns no star
      let over = false, sounding = false;
      /* plays [milliseconds to wait, what happens then] one after another; never two sounds at once, and nothing more once the answer is in */
      const once = async (list, tail = 400) => {
        if (sounding || over) return;
        sounding = true;
        for (const [gap, go] of list) { await wait(gap); if (over) break; go(); }
        await wait(tail); sounding = false;
      };
      const until = sound => { (async () => { while (!over) { await wait(4500); if (!$('.guide').classList.contains('talk')) await sound(); } })(); };   // it plays again and again until an answer is chosen
      const pulse = (node, ink, v) => { ripple(node, ink, v > 1.5 ? 2 : v < .6 ? .5 : 1); flash(node, v > 1.5 ? 'mus-hard' : v < .6 ? 'mus-soft' : 'mus-hit'); };   // a loud sound makes a big wave, a quiet one a small wave

      if (lvl === 4) {                                   // two sounds, one after the other: which was louder?
        const k = fresh(BAND, 'louder'), loud = rand(2);
        const sound = cards => once([0, 1].map(s => [s ? k.ms + 500 : 0, () => { const v = s === loud ? LOUD : .4; k.play(v); pulse(cards[s], k.ink, v); }]), k.ms);
        const row = el('div', 'choices n2 mus-duo'); stage.append(row);
        const shown = [0, 1].map(() => { const b = el('div', 'card', pic(k.id)); row.append(b); return b; });
        await say('Listen.'); await sound(shown); row.remove();
        const picked = choose({ prompt: 'Which one was louder?', praise: 'Yes! That one was louder!', cls: 'mus-duo',
          items: [0, 1].map(s => ({ html: pic(k.id) + (s === loud ? OK : ''), ok: s === loud, wrong: 'That one was quieter.' })) });
        const cards = $$('.mus-duo .card', stage);
        onRight(() => { over = true; }); until(() => sound(cards));
        return picked;
      }

      const kind = lvl < 2 ? 'loud' : lvl === 2 ? 'fast' : lvl === 3 ? fresh(['loud', 'fast'], 'lf') : lvl === 5 ? 'high' : lvl === 6 ? 'up' : 'both', K = KINDS[kind], sides = K.is.map((_, s) => s), side = pick(sides);
      const drum = kind === 'fast' || kind === 'both' || kind === 'loud' && (lvl ? lvl === 3 && rand(2) : fresh([true, false], 'louddrum'));
      const k = drum ? BAND[0] : kind === 'loud' ? fresh(BAND.slice(1), 'loud') : fresh(BAND.slice(1, 3), 'high'), low = 523;   // the same two notes whichever instrument plays: a low note of one must never sit between the low and high notes of the other
      const show = el('div', 'mus-show fit' + (kind === 'high' || kind === 'up' ? ' mus-sky' : ''), kind === 'up' ? '' : `<div class="mus-spot">${pic(k.id)}</div>`), spot = $('.mus-spot', show);
      stage.append(show);
      const hit = (v, f) => () => { if (drum) thump(v); else k.play(v, 0, f); pulse(spot, k.ink, v); };
      const sound = s => once(
        kind === 'loud' ? Array.from({ length: drum ? 3 : 2 }, (_, j) => [j ? (drum ? 450 : k.ms + 250) : 0, hit(s ? QUIET : LOUD)])
        : kind === 'fast' || kind === 'both' ? Array.from({ length: s % 2 ? 3 : 6 }, (_, j) => [j ? (s % 2 ? 800 : 200) : 0, hit(kind === 'fast' ? 1 : s > 1 ? QUIET : LOUD)])   // the beats are seen at the speed they are heard
        : kind === 'high' ? [[0, () => { show.dataset.at = s; }], ...[350, 500, 500].map(gap => [gap, hit(1, s ? low : low * 2)]), [700, () => { delete show.dataset.at; }]]   // it rises or sinks while it plays, an octave apart
        : [...(s ? CLIMB.slice().reverse() : CLIMB).map((f, j) => [j ? 420 : 0, () => {                                              // each note leaves a dot: a staircase going up or down
          const d = el('i', 'mus-step'); d.style.cssText = `--c:${k.ink};left:${8 + 24 * j}%;top:${68 - 20 * CLIMB.indexOf(f)}%`; show.append(d); k.play(1, 0, f);
        }]), [1100, () => $$('.mus-step', show).forEach(d => d.remove())]], kind === 'loud' && !drum ? k.ms : 400);

      if (!S.seen['mus_' + kind]) {                      // the first time, each animal is shown with its sound
        const row = el('div', `choices n${sides.length} mus-duo`); stage.append(row);
        for (const s of sides) {
          const b = el('div', 'card glow', K.card(s)); row.append(b);
          await say(K.is[s]); await sound(s); await wait(300); b.classList.remove('glow');
        }
        await wait(500); row.remove(); S.seen['mus_' + kind] = 1; save();
      }
      await say('Listen.'); await sound(side);
      show.addEventListener('pointerdown', () => sound(side));   // a tap on it plays it again
      const picked = choose({ prompt: kind === 'loud' || kind === 'fast' ? fresh([K.q, `Was that ${K.q.toLowerCase()}`, `Listen! ${K.q}`], '_' + kind) : K.q, praise: 'Yes! ' + K.yes[side], cls: 'mus-duo',
        items: shuffle(sides).map(s => ({ html: K.card(s) + (s === side ? OK : ''), ok: s === side, wrong: K.is[s] })) });
      onRight(() => { over = true; }); until(() => sound(side));
      return picked;
    }) }) };

  /* ---------- sound pairs: the cards are heard, not seen. A turned card shows only a wave in its sound's colour, so the pairs can still be found with the sound off. On top, one drum or one xylophone plays every card, and only the beat or the tune is different. ---------- */
  const wave = (c, humps) => `<svg class="mus-wave" viewBox="0 0 100 60" aria-hidden="true"><path d="M6 30${Array.from({ length: humps * 2 }, (_, k) => `q${22 / humps} ${k % 2 ? 44 : -44} ${44 / humps} 0`).join('')}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const NOTES4 = [[392, INK.purple, 1], [587, INK.blue, 2], [880, INK.green, 3], [1319, INK.orange, 5]];   // one instrument, four notes a fifth apart: the higher the note, the tighter its wave
  const BEATS = [[[0, .2, .4], INK.red], [[0, .5, 1], INK.blue], [[0, .7, .9], INK.green], [[0, .2, .9], INK.orange]];   // always three hits, so they cannot be told apart by counting: quick, slow, a long wait first, a long wait last
  const TUNES = [[[0, 1, 2], INK.red], [[2, 1, 0], INK.blue], [[0, 2, 0], INK.green], [[2, 0, 2], INK.orange]];   // up, down, a hill, a valley: the first note alone never tells which
  const marks = (ink, d, w) => `<svg class="mus-wave" viewBox="0 0 100 60" aria-hidden="true"><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/></svg>`;
  const pairsGame = { id: 'soundpairs', name: 'Sound pairs', art: `<span class="mini3">${pic('bell')}${pic('bell')}</span>`, group: 'music', max: 7, age: 3, from: [0, 0, 1, 3], skill: 'Remembering sounds',
    together: ['Put rice, coins or beans into pairs of small tins or cups and cover them. Shake them and find the two that sound the same.', 'Tap a spoon on a cup, then on a plate. Tap one again behind your back and ask which it was.', 'Clap a short pattern and ask your child to clap the same one back.'],
    async play(lvl) {
      const n = [2, 2, 3, 4, 6, 4, 4, 4][lvl]; let set;
      if (lvl === 5) { const k = fresh(BAND.slice(1, 3), 'pitch'); set = NOTES4.map(([f, ink, humps]) => ({ ink, html: wave(ink, humps), play: () => k.play(1, 0, f) })); }
      else if (lvl === 6) set = BEATS.map(([ts, ink]) => ({ ink, ms: 1300, html: marks(ink, ts.map(t => `M${10 + t * 80} 16v28`).join(''), 11), play: late => ts.forEach(t => thump(1, late + t)) }));   // drawn as they are spaced in time
      else if (lvl === 7) set = TUNES.map(([ps, ink]) => ({ ink, ms: 1000, html: marks(ink, ps.map((p, j) => `M${18 + j * 32} ${50 - p * 20}h.01`).join(''), 17), play: late => ps.forEach((p, j) => note(NOTES4[p][0], late + j * .3, .38, 'triangle', .24)) }));
      else {
        const pool = n < 6 ? FIVE : BAND;                // the trumpet joins only when six sounds are needed
        const far = [pick(pool.filter(k => k.hi)), pick(pool.filter(k => !k.hi))];   // two pairs: one high and clear, one low or rough, so they sound nothing alike
        set = (n === 2 ? far : shuffle(pool).slice(0, n)).map(k => ({ ink: k.ink, html: lvl ? wave(k.ink, 2) : face(k), shown: pic(k.id), word: WORD[k.id], play: () => k.play() }));
      }
      const grid = el('div', 'choices mus-pairs n' + n * 2); stage.append(grid);
      let open = [], done = 0, miss = 0, busy = false, last = 600;
      const cards = shuffle([...set, ...set]).map(it => { const c = el('button', 'card flip down', `<span class="face">${it.html}</span>`); c.it = it; grid.append(c); return c; });
      const mate = c => cards.find(x => x !== c && x.it === c.it), helping = () => miss >= n + 2;   // after plenty of misses the partner of a turned card glows
      let free = 0;                                      // when the last beat or tune ends: a second card turned quickly waits for it, or the two would be muddled
      const ring = it => { const late = it.ms ? Math.max(0, free - Date.now()) : 0; if (it.ms) free = Date.now() + late + it.ms; it.play(late / 1000); return it.ms ? late + it.ms : 0; };
      ask('Tap the cards. Find two that sound the same!');
      coach(() => { if (busy) return null; const c = open[0] ? helping() && mate(open[0]) : cards.find(x => x.classList.contains('down')); return c && { tap: c }; }, true);
      await live(new Promise(res => cards.forEach(c => c.addEventListener('pointerdown', () => {
        if (busy) return;
        const shut = c.classList.contains('down'); ripple(c, c.it.ink);
        const ends = shut || !c.it.ms || free < Date.now() ? ring(c.it) : 0;
        if (!shut) return;                               // a card that is already turned, or found, can be heard again
        c.classList.remove('down', 'hint'); open.push(c);
        if (open.length < 2) { if (helping()) mate(c).classList.add('hint'); return; }
        const [a, b] = open; open = [];
        if (a.it === b.it) {
          for (const x of [a, b]) { x.classList.add('yes'); if (a.it.shown) $('.face', x).innerHTML = a.it.shown; }   // found: now the instrument itself is shown
          burst(b); last = Math.max(600, ends); wait(last).then(() => say(a.it.word ? `Two ${a.it.word}s!` : 'The same!'));
          if (++done === n) res();
          return;
        }
        miss++; busy = true; mate(a).classList.remove('hint'); wait(Math.max(1400, ends + 300)).then(() => { a.classList.add('down'); b.classList.add('down'); busy = false; });
      }))));
      await wait(last + 1400); sfx.win(); await say('You found all the pairs!');   // time for the last pair to be named first
      return { mistakes: Math.max(0, miss - n + 1) };        // nothing is seen beforehand, so a few misses are part of the game
    } };

  GAMES.push(drumGame, bandGame, loudGame, pairsGame);
})();
