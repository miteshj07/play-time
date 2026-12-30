'use strict';
/* Play Time pack "feel": feelings, calming down, the day's routines and helping.
   Feelings arrive in the order children learn the words: happy, sad, angry, scared, surprised. Disgusted is left out. */
(() => {
  const NEW = ('birthdaycake hug storm nightsky spider tophat hatching dash frame plate raincloud softice bandage torch rock slide question exclaim collision scared worried excited '
    + 'zzz backpack beach boot hat sandal shorts sled sunglasses swimsuit snowflake cart pan sponge toilet inbed school sunrise juice check newspaper bubbles lock fallenleaf oldwoman crying hello mirror ladder phone bin footprints gift party sandwich toothbrush glasses scissors broom key clock laughing sick bell cup chair pencil pan').split(' ');
  ALL_PICS.push(...NEW.filter(id => !ALL_PICS.includes(id)));
  const DARK = '#2B2350';

  /* ---------- six friends cut from paper. Each can show every feeling, so a child reads the face and not the animal. ---------- */
  const ear = (x, y, r, a, b) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${100 - x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="${b}"/><circle cx="${100 - x}" cy="${y}" r="${r * .55}" fill="${b}"/>`;
  const head = c => `<circle cx="50" cy="60" r="33" fill="${c}"/>`;
  const whiskers = `<path d="M7 63l13 2M7 73l13-2M93 63l-13 2M93 73l-13-2" stroke="${DARK}" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`;
  const snout = c => `<ellipse cx="50" cy="76" rx="17" ry="13" fill="${c}"/><ellipse cx="50" cy="66" rx="5.2" ry="3.7" fill="${DARK}"/>`;
  const FRIENDS = {
    cat: { name: 'Kitty', kind: 'cat', head: `<path d="M19 48 21 13 46 30zM81 48 79 13 54 30z" fill="#F08A24"/><path d="M25 40 26 23 38 31zM75 40 74 23 62 31z" fill="#FFB7C5"/>${head('#FFAB4A')}${whiskers}<path d="M46.5 64h7l-3.5 4z" fill="#F0607A"/>` },
    bear: { name: 'Teddy', kind: 'teddy', head: ear(24, 33, 12, '#A9774C', '#EBD0AE') + head('#C8955F') + snout('#EBD0AE') },
    rabbit: { name: 'Bunny', kind: 'bunny', head: `<g fill="#F6F2FC" stroke="#CDC4E4" stroke-width="2"><ellipse cx="37" cy="23" rx="9" ry="20"/><ellipse cx="63" cy="23" rx="9" ry="20"/><circle cx="50" cy="60" r="33"/></g><ellipse cx="37" cy="24" rx="4" ry="13" fill="#FFB7C5"/><ellipse cx="63" cy="24" rx="4" ry="13" fill="#FFB7C5"/><path d="M46.5 64h7l-3.5 4z" fill="#F0607A"/>` },
    dog: { name: 'Puppy', kind: 'puppy', head: `${head('#F3C98B')}<ellipse cx="14" cy="55" rx="10" ry="21" fill="#8A5A3C" transform="rotate(12 14 55)"/><ellipse cx="86" cy="55" rx="10" ry="21" fill="#8A5A3C" transform="rotate(-12 86 55)"/>${snout('#FFF3DD')}` },
    monkey: { name: 'Monkey', kind: 'monkey', head: `${ear(14, 58, 10, '#8A5A3C', '#F6D9B5')}${head('#9A6A45')}<g fill="#F6D9B5"><circle cx="38" cy="55" r="15"/><circle cx="62" cy="55" r="15"/><ellipse cx="50" cy="75" rx="21" ry="15"/></g><path d="M47 66.5h.01M53 66.5h.01" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>` },
    mouse: { name: 'Mouse', kind: 'mouse', head: `${ear(22, 34, 16, '#B5B0C8', '#FFB7C5')}${head('#D2CEDF')}${whiskers}<circle cx="50" cy="66" r="3.5" fill="#F0607A"/>` },
  };
  const WHO = Object.keys(FRIENDS), nameOf = k => FRIENDS[k].name;
  const eyes = (r, p, dy = 0) => [38, 62].map(x => `<circle cx="${x}" cy="56" r="${r}" fill="#fff"/><circle cx="${x}" cy="${56 + dy}" r="${p}" fill="${DARK}"/>`).join('');
  const line = (d, w = 3.4) => `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const drop = (x, y) => `<path d="M${x} ${y}c-4 5.4-4 10.5 0 10.5s4-5.1 0-10.5z" fill="#3B8FF0" stroke="#fff" stroke-width="1.2"/>`;
  const LOOK = {
    blank: eyes(6.5, 3.6),                               // no mouth and no brows: the child chooses the feeling
    happy: `<circle cx="27" cy="69" r="5" fill="#FF7E93" opacity=".55"/><circle cx="73" cy="69" r="5" fill="#FF7E93" opacity=".55"/>${line('M31 58q7-9 14 0M55 58q7-9 14 0')}<path d="M36 72q14 19 28 0z" fill="${DARK}"/><path d="M43.5 79.5q6.5 4.5 13 0-6.5-3.5-13 0z" fill="#FF7E93"/>`,
    sad: eyes(6.5, 3.6, 1.6) + line('M30 47l13-5M70 47l-13-5') + line('M40 83q10-9 20 0') + drop(34, 64),
    angry: `<circle cx="50" cy="60" r="33" fill="#F0483E" opacity=".2"/>${eyes(6.5, 3.3)}${line('M27 42l18 8M73 42l-18 8', 4.8)}${line('M39 83q11-9 22 0', 4)}`,
    scared: `<defs><linearGradient id="fee-chill" x2="0" y2="1"><stop stop-color="#4F9DFF"/><stop offset=".4" stop-color="#4F9DFF" stop-opacity="0"/></linearGradient></defs><circle cx="50" cy="60" r="33" fill="url(#fee-chill)"/>${eyes(8.6, 2.7)}${line('M29 44l12-5M71 44l-12-5')}${line('M37 81q3.2-6 6.5 0t6.5 0 6.5 0 6.5 0')}${drop(73, 40)}`,
    surprised: `${eyes(8.6, 4.1)}${line('M30 42q8-7 15 0M55 42q8-7 15 0', 3)}<ellipse cx="50" cy="80" rx="5.6" ry="7.2" fill="${DARK}"/>`,
    sleepy: `${line('M31 55q7 7 14 0M55 55q7 7 14 0')}<ellipse cx="50" cy="80" rx="4" ry="5" fill="${DARK}"/>`,
  };
  const face = (who, f, cls = '', more = '') => `<svg class="pic fee-face ${cls}" viewBox="0 0 100 100" aria-hidden="true">${FRIENDS[who].head}${LOOK[f]}${more}</svg>`;
  const FEEL = ['happy', 'sad', 'angry', 'scared', 'surprised'];

  /* choose(), with the right card marked for the test player, and a moment of our own at the tap that wins */
  function one(opts, onYes) {
    const done = choose(opts), b = $$('.choices', stage).pop().children[opts.items.findIndex(x => x.ok)];
    b.dataset.ok = 1;
    if (onYes) b.addEventListener('pointerdown', () => { if (onYes && b.classList.contains('yes')) { onYes(b); onYes = null; } });
    return done;
  }
  /* tap every right picture, in any order: resolves with the number of wrong taps. An item is { html, ok, yes, wrong }; `first` is a little show before the question. */
  function several({ prompt, items, cls = '', first }) {
    return live(new Promise(res => {
      const row = el('div', `choices n${items.length} ${cls}`); stage.append(row);
      let left = items.filter(x => x.ok).length, wrong = 0, miss = 0, open = false, hinting = false;
      const btns = items.map(it => { const b = el('button', 'card', it.html); if (it.ok) b.dataset.ok = 1; row.append(b); return b; });
      const next = () => btns.find(b => b.dataset.ok && !b.classList.contains('yes'));
      btns.forEach((b, i) => b.addEventListener('pointerdown', () => {
        const it = items[i];
        if (!left || b.classList.contains('yes')) return;
        if (!open) return sfx.tap();
        if (it.ok) {
          b.classList.remove('hint'); b.classList.add('yes'); sfx.good(); burst(b); miss = 0; left--;
          const said = say(typeof it.yes === 'function' ? it.yes() : it.yes);
          if (!left) said.then(() => res(wrong));
          return;
        }
        if (hinting) return;                             // the hint is still being said: another wrong tap must not restart it
        wrong++; hinting = true; wobble(b); sfx.bad(); say(`${it.wrong} ${prompt}`).then(() => { hinting = false; });
        if (++miss >= 2) { next().classList.add('hint'); showHand({ tap: next() }); }
      }));
      (async () => {
        if (first) await first(btns);
        const asked = ask(prompt); coach(() => left && { tap: next() }, false, 12000);   // the hand would point at the answer, so it waits for a child who is stuck: an older child starts here, new to the game
        await (S.age < 4 ? asked : wait(400)); open = true;   // as in choose(): under four, touches made while Jumbo is still asking are play, not answers
      })();
    }));
  }
  const two = (a, b) => `<span class="fee-two">${a}${b}</span>`, lower = t => t[0].toLowerCase() + t.slice(1);
  const OUCH = `<span class="fee-over">${pic('leg')}${pic('collision', 'fee-ouch')}</span>`;   // a hurt knee: the red star sits on the knee
  const naming = words => async btns => {                // a little show for several(): each card is lit while Jumbo says what it is
    for (let k = 0; k < btns.length; k++) { btns[k].classList.add('glow'); await say(words[k]); btns[k].classList.remove('glow'); await wait(200); }
  };
  const deal = pool => () => fresh(pool, 'deal-' + cur.id);   // dealt in turns, over the rounds and the days
  /* the picture a question is about: a friend on the left, what happened on the right */
  function scene(left, art = '') {
    const s = el('div', `fee-scene fit${art.includes('fee-two') ? ' fee-wide' : ''}`, `<span class="fee-who">${left}</span>${art && `<span>${art}</span>`}`);
    stage.append(s); return s;
  }

  /* ---------- one-line stories. `near` is the feeling a fair-minded parent might also accept, so that face is never offered with the story. ---------- */
  const NEAR = { happy: 'surprised', sad: 'angry', angry: 'sad', scared: 'surprised', surprised: 'happy' };
  const KNOCKED = `<svg class="pic" viewBox="0 0 100 100"><rect x="6" y="60" width="32" height="32" rx="6" fill="${INK.red}" transform="rotate(-9 22 76)"/><rect x="37" y="62" width="32" height="32" rx="6" fill="${INK.yellow}" transform="rotate(16 53 78)"/><rect x="60" y="30" width="32" height="32" rx="6" fill="${INK.blue}" transform="rotate(40 76 46)"/><path d="M40 24l-8-12M52 20l1-14M28 36l-14-6" stroke="#2B2350" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/></svg>`;
  const TOWER = `<svg class="pic" viewBox="0 0 100 100"><rect x="34" y="66" width="32" height="32" rx="6" fill="${INK.red}"/><rect x="34" y="34" width="32" height="32" rx="6" fill="${INK.yellow}"/><rect x="34" y="2" width="32" height="32" rx="6" fill="${INK.blue}"/></svg>`;
  const STORIES = [
    { f: 'happy', art: pic('birthdaycake'), say: n => `It is ${n}'s birthday. Here is the cake!` },
    { f: 'happy', art: pic('ball'), say: n => `${n} got a new ball.` },
    { f: 'happy', art: pic('icecream'), say: n => `${n} is eating a yummy ice cream.` },
    { f: 'happy', art: pic('hug'), say: n => `Mummy gave ${n} a big hug.`, comfort: 1 },   // a hug also comes after something sad or frightening, so it is never offered as what happened
    { f: 'sad', art: pic('softice', 'fee-fell'), say: n => `${n}'s ice cream fell on the floor.` },
    { f: 'sad', art: pic('balloon', 'fee-away'), say: n => `${n}'s balloon flew away.` },
    { f: 'sad', art: two(pic('teddy', 'fee-gone'), pic('question')), say: n => `${n}'s teddy bear is lost.`, skip: 'bear' },
    { f: 'sad', art: two(pic('raincloud'), pic('ball')), say: n => `It is raining. ${n} cannot play outside.` },
    { f: 'angry', art: two(pic('ball'), pic('dash')), say: n => `Someone took ${n}'s ball away.` },
    { f: 'angry', art: KNOCKED, say: n => `Someone knocked down ${n}'s tower.` },
    { f: 'angry', art: `<span class="fee-over">${pic('frame')}<svg viewBox="0 0 100 100"><path d="M22 30Q40 84 50 42T80 62Q58 18 30 72T76 28" fill="none" stroke="#26222E" stroke-width="6" stroke-linecap="round"/></svg></span>`, say: n => `Someone scribbled on ${n}'s picture.` },
    { f: 'angry', art: pic('plate'), say: n => `Someone ate all of ${n}'s biscuits.` },
    { f: 'scared', art: pic('storm'), say: () => 'The thunder went boom!' },
    { f: 'scared', art: two(pic('dog'), pic('exclaim')), say: n => `A big dog barked at ${n}. Woof!`, skip: 'dog' },
    { f: 'scared', art: two(pic('nightsky'), pic('exclaim')), say: n => `It is very dark. ${n} hears a loud noise.` },
    { f: 'scared', art: pic('spider'), say: n => `A big spider ran over ${n}'s foot.` },
    { f: 'surprised', art: two(pic('tophat'), pic('chick')), say: n => `${n} looked in the hat. A chick was inside!` },
    { f: 'surprised', art: two(pic('duck'), pic('sofa')), say: n => `A duck is sitting on ${n}'s sofa!` },   // a small animal: the scared face is one of the choices, and a cow indoors could frighten
    { f: 'surprised', art: two(pic('shoe'), pic('banana')), say: n => `${n} found a banana in a shoe!` },
    { f: 'surprised', art: pic('hatching'), say: () => 'The egg went crack. Out came a chick!' },
  ];
  /* two things happen, and the feeling changes: how was it first, and how is it now? */
  const CHANGES = [
    { f: ['happy', 'sad'], art: [pic('icecream'), pic('softice', 'fee-fell')], say: n => `${n} got an ice cream. Then it fell on the floor.` },
    { f: ['happy', 'angry'], art: [TOWER, KNOCKED], say: n => `${n} built a tall tower. Then someone knocked it down.` },
    { f: ['happy', 'scared'], art: [pic('kite'), pic('storm')], say: n => `${n} was flying a kite. Then the thunder went boom!` },
    { f: ['sad', 'happy'], art: [pic('balloon', 'fee-away'), pic('balloon')], say: n => `${n}'s balloon flew away. Then Mummy got ${n} a new one.` },
    { f: ['sad', 'happy'], art: [pic('raincloud'), pic('sun')], say: n => `It was raining. ${n} could not play outside. Then the sun came out!` },
    { f: ['sad', 'happy'], art: [pic('teddy', 'fee-gone'), pic('teddy')], say: n => `${n}'s teddy bear was lost. Then ${n} found it!`, skip: 'bear' },
    { f: ['scared', 'happy'], art: [pic('storm'), pic('rainbow')], say: n => `The thunder went boom! Then it stopped, and ${n} saw a rainbow.` },
  ];
  /* what would help: a feeling, why, and the kind thing. The wrong pictures are things that help nobody. */
  const HELPS = [
    { f: 'sad', art: OUCH, say: n => `${n} fell over. ${n} is sad.`, ok: ['bandage', 'A plaster'] },
    { f: 'scared', art: pic('nightsky'), say: n => `It is very dark. ${n} is scared.`, ok: ['torch', 'A torch'] },
    { f: 'sad', art: pic('softice', 'fee-fell'), say: n => `${n}'s ice cream fell on the floor. ${n} is sad.`, ok: ['icecream', 'A new ice cream'] },
    { f: 'sad', art: pic('balloon', 'fee-away'), say: n => `${n}'s balloon flew away. ${n} is sad.`, ok: ['balloon', 'A new balloon'] },
    { f: 'scared', art: pic('storm'), say: n => `The thunder went boom. ${n} is scared.`, ok: ['hug', 'A hug'] },
    { f: 'sad', art: pic('house'), say: n => `${n}'s friend went home. ${n} is sad.`, ok: ['hug', 'A hug'] },
    { f: 'scared', art: two(pic('dog'), pic('exclaim')), say: n => `A big dog barked. ${n} is scared.`, ok: ['hug', 'A hug'], skip: 'dog' },
    { f: 'sad', art: two(pic('teddy', 'fee-gone'), pic('question')), say: n => `${n}'s teddy bear is lost. ${n} is sad.`, ok: ['teddy', 'Finding the teddy'], skip: 'bear' },
    { f: 'sad', art: pic('raincloud'), say: n => `It is raining. ${n} is getting wet.`, ok: ['umbrella', 'An umbrella'] },
    { f: 'sad', art: pic('snowflake'), say: n => `It is freezing. ${n} is very cold.`, ok: ['coat', 'A warm coat'] },
    { f: 'sad', art: pic('plate'), say: n => `The plate is empty. ${n} is hungry.`, ok: ['sandwich', 'A sandwich'] },
  ];
  const NO_HELP = [['key', 'A key'], ['rock', 'A rock'], ['pencil', 'A pencil'], ['bell', 'A bell'], ['clock', 'A clock']];
  /* later words, on the clearest faces there are. Faces that could be taken for the one asked about are never shown beside it. */
  const MORE = { worried: ['sad', 'scared', 'surprised'], excited: ['happy', 'surprised', 'silly'], sleepy: ['sick'], silly: ['happy', 'excited', 'laughing'], laughing: ['happy', 'excited', 'silly'], crying: ['sad'], sick: ['sad', 'sleepy', 'worried'] };

  const facesGame = {
    id: 'faces', name: 'How do they feel?', art: face('cat', 'happy'), group: 'me', max: 9, age: 2, from: [0, 2, 3, 5], skill: 'Understanding feelings',
    together: ['Make happy, sad and angry faces at each other in a mirror, and guess each one.', 'In a picture book, stop at a face and ask: "How does she feel? Why?"', 'At bedtime, each say one thing that made you happy today.'],
    async play(lvl) {
      if (lvl === 0) return { mistakes: await asks(2, () => {   // one friend, two faces: happy or sad
        const who = fresh(WHO, 'fee-who'), a = FRIENDS[who].kind, want = pick(['happy', 'sad']);
        return one({ prompt: `Which ${a} is ${want}?`, praise: `Yes! This ${a} is ${want}!`,
          items: shuffle(['happy', 'sad']).map(f => ({ html: face(who, f), ok: f === want, wrong: `That ${a} is ${f}.` })) });
      }) };
      if (lvl === 1) {                                   // three friends: happy, sad and angry
        const next = deal(FEEL.slice(0, 3));
        return { mistakes: await asks(3, () => {
          const set = shuffle(WHO).slice(0, 3).map((who, k) => ({ who, f: FEEL[k] })), want = next(), ok = set.find(x => x.f === want);
          return one({ prompt: fresh(['Who is #?', 'Can you see who is #?', 'Who feels #?', 'Tap the one who is #.'], 'fee-ask').replace('#', want), praise: `Yes! ${nameOf(ok.who)} is ${want}.`,
            items: shuffle(set).map(x => ({ html: face(x.who, x.f), ok: x === ok, wrong: `${nameOf(x.who)} is ${x.f}.` })) });
        }) };
      }
      if (lvl <= 4) {                                    // a story: two faces, then three, then four with surprised
        const feels = FEEL.slice(0, [0, 0, 2, 4, 5][lvl]), next = deal(STORIES.filter(st => feels.includes(st.f)));
        return { mistakes: await asks(lvl, async () => {
          const st = next(), who = fresh(WHO.filter(k => k !== st.skip), 'fee-who'), n = nameOf(who);
          const others = shuffle(feels.filter(f => f !== st.f && f !== NEAR[st.f])).slice(0, lvl - 1);
          const sc = scene(face(who, 'blank'), st.art);
          const mistakes = await one({ prompt: `${st.say(n)} How does ${n} feel?`, praise: `Yes! ${n} feels ${st.f}.`, cls: 'fee-low',
            items: shuffle([st.f, ...others]).map(f => ({ html: face(who, f), ok: f === st.f, wrong: `That face is ${f}.` })) }, () => { $('.fee-who', sc).innerHTML = face(who, st.f, 'fee-pop'); });
          await wait(500);
          return mistakes;
        }) };
      }
      if (lvl === 5) {                                   // the same feeling on another friend
        const [model, ...rest] = shuffle(WHO), fs = shuffle(FEEL).slice(0, 4), want = fs[0];
        scene(face(model, want));
        return { mistakes: await one({ prompt: `${nameOf(model)} is ${want}. Who feels the same?`, praise: `Yes! ${nameOf(rest[0])} is ${want} too.`, cls: 'fee-low',
          items: shuffle(fs.map((f, k) => ({ html: face(rest[k], f), ok: !k, wrong: `${nameOf(rest[k])} is ${f}.` }))) }) };
      }
      if (lvl === 6) {                                   // what would help? The friend cheers up when the kind thing is given
        const next = deal(HELPS);
        return { mistakes: await asks(3, async () => {
          const h = next(), who = fresh(WHO.filter(k => k !== h.skip), 'fee-who'), n = nameOf(who);
          const sc = scene(face(who, h.f), h.art);
          const mistakes = await one({ prompt: `${h.say(n)} What would help?`, praise: `Yes! ${h.ok[1]} helps. Now ${n} is happy.`, cls: 'fee-low',
            items: shuffle([{ html: pic(h.ok[0]), ok: true }, ...shuffle(NO_HELP).slice(0, 2).map(x => ({ html: pic(x[0]), wrong: `${x[1]} does not help.` }))]) }, () => { $('.fee-who', sc).innerHTML = face(who, 'happy', 'fee-pop'); });
          await wait(500);
          return mistakes;
        }) };
      }
      if (lvl === 8) {                                   // the other way round: here is the feeling, what happened? One happy story, one sad or angry, one scared: no two could be mixed up
        const next = deal([0, 1, 2]);
        return { mistakes: Math.min(3, await asks(3, () => {
          const set = ['happy', pick(['sad', 'angry']), 'scared'].map(f => pick(STORIES.filter(st => st.f === f && !st.comfort))), st = set[next()], cards = shuffle(set);
          const who = fresh(WHO.filter(k => set.every(x => x.skip !== k)), 'fee-who'), n = nameOf(who);
          scene(face(who, st.f));
          return several({ prompt: `${n} is ${st.f}. What happened?`, cls: 'fee-low', first: naming(cards.map(x => x.say(n))),
            items: cards.map(x => ({ html: x.art, ok: x === st, yes: `Yes! That is why ${n} is ${st.f}.`, wrong: `That would make ${n} ${x.f}.` })) });
        })) };
      }
      if (lvl === 9) {                                   // the feeling changes: the other moment's face is always there to be mixed up with
        const next = deal(CHANGES), when = deal([0, 1]);
        return { mistakes: Math.min(3, await asks(3, async () => {
          const c = next(), now = when(), want = c.f[now], who = fresh(WHO.filter(k => k !== c.skip), 'fee-who'), n = nameOf(who);
          const other = pick(FEEL.filter(f => !c.f.includes(f) && c.f.every(x => f !== NEAR[x])));
          const sc = scene(face(who, 'blank'), two(...c.art));
          const mistakes = await one({ prompt: `${c.say(n)} ${now ? `How does ${n} feel now?` : `How did ${n} feel at first?`}`, praise: now ? `Yes! Now ${n} is ${want}.` : `Yes! At first, ${n} was ${want}.`, cls: 'fee-low',
            items: shuffle([...c.f, other]).map(f => ({ html: face(who, f), ok: f === want, wrong: f === other ? `That face is ${f}.` : now ? `${n} was ${f} at first.` : `${n} is ${f} now.` })) }, () => { $('.fee-who', sc).innerHTML = face(who, want, 'fee-pop'); });
          await wait(500);
          return mistakes;
        })) };
      }
      const want = fresh(Object.keys(MORE), 'fee-more');
      const others = shuffle([...FEEL, ...Object.keys(MORE)].filter(f => f !== want && !MORE[want].includes(f))).slice(0, 3);
      return { mistakes: await one({ prompt: `Who is ${want}?`, praise: `Yes! This face is ${want}.`,
        items: shuffle([want, ...others]).map(f => ({ html: pic(f), ok: f === want, wrong: `That face is ${f}.` })) }) };
    },
  };

  /* ---------- balloon breathing: nothing to get wrong. Jumbo breathes, the balloon shows it, and the child joins in or just watches. ---------- */
  const BALLOON = `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M50 4C25 4 9 23 9 47c0 25 21 44 41 49 20-5 41-24 41-49C91 23 75 4 50 4z" fill="${INK.blue}"/><path d="M44 95h12l-2 10h-8z" fill="#2A6FC9"/><ellipse cx="33" cy="31" rx="9" ry="15" fill="#fff" opacity=".45" transform="rotate(-25 33 31)"/></svg>`;
  const breatheGame = {
    id: 'breathe', name: 'Balloon breathing', art: `<span class="mini3">${pic('elephant')}${pic('balloon')}</span>`, group: 'me', max: 2, age: 2, from: [0, 0, 1, 2], skill: 'Calming down with slow breaths',
    together: ['Lie down together with a soft toy on your tummy, and watch it go up and down as you breathe.', 'Blow a feather or a scrap of paper across the table with one long, slow breath.', 'Take three balloon breaths together when everyone is calm, so they are ready for an upset.'],
    async play(lvl) {
      const n = 3 + lvl, flower = lvl === 2;
      const box = el('div', 'fee-breath fit', `<div class="fee-jumbo">${JUMBO}</div><svg class="fee-string" viewBox="0 0 115 100" aria-hidden="true"><path d="M35 82C48 87 66 80 71.3 57.5" fill="none" stroke="${DARK}" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"/></svg><button class="fee-balloon" aria-label="Balloon">${BALLOON}</button><span class="fee-cue"></span>`);
      const dots = el('div', 'fee-dots', '<i></i>'.repeat(n)), bal = $('.fee-balloon', box), cue = $('.fee-cue', box);
      stage.append(box, dots);
      bal.addEventListener('pointerdown', () => { bal.classList.add('fee-held'); note(330, 0, .7, 'sine', .07); });   // a resting finger makes the balloon glow: joining in, never a test
      for (const k of ['pointerup', 'pointercancel', 'pointerleave']) bal.addEventListener(k, () => bal.classList.remove('fee-held'));
      coach(() => ({ tap: bal }), novice, 60000);        // the hand shows once that the balloon may be touched, then leaves the child in peace
      await ask(flower ? 'Smell the flower. Then blow the candle.' : 'Breathe slowly with Jumbo.');
      for (let k = 1; k <= n; k++) {
        if (flower) cue.innerHTML = pic('flower');
        box.classList.add('fee-in'); say(flower ? 'Smell the flower...' : 'Breathe in...'); await wait(3000);
        if (flower) cue.innerHTML = pic('candle');
        box.classList.remove('fee-in'); say(flower ? 'Blow the candle...' : 'And out...'); await wait(4000);
        dots.children[k - 1].classList.add('on');
        if (lvl) await say(cap(NUM[k]) + '.');
      }
      cue.innerHTML = ''; sfx.good(); await say(`${cap(NUM[n])} slow breaths. Well done!`);
      return {};
    },
  };

  /* ---------- my day: what we use, what comes first, and what to wear ---------- */
  const THING = { toothbrush: 'a toothbrush', soap: 'soap', bed: 'a bed', spoon: 'a spoon', umbrella: 'an umbrella', shoe: 'a shoe', cup: 'a cup', chair: 'a chair', torch: 'a torch', scissors: 'a pair of scissors', pencil: 'a pencil', coat: 'a coat', hat: 'a hat',
    bathtub: 'a bath', key: 'a key', clock: 'a clock', broom: 'a broom', bag: 'a bag', gloves: 'a pair of gloves', socks: 'a pair of socks', glasses: 'a pair of glasses', ball: 'a ball', book: 'a book', bell: 'a bell', pan: 'a pan', bin: 'a bin', phone: 'a phone', mirror: 'a mirror', ladder: 'a ladder', candle: 'a candle' };
  const USE = [   // `no`: the things that could also be right, so they are never offered with this question
    { q: 'What do we brush our teeth with?', cue: 'tooth', ok: 'toothbrush', yes: 'A toothbrush for our teeth!' },
    { q: 'What do we wash our hands with?', cue: 'hand', ok: 'soap', yes: 'Soap for our hands!', no: 'bathtub' },
    { q: 'Where do we sleep?', cue: 'sleepy', ok: 'bed', yes: 'We sleep in a bed!' },
    { q: 'What do we eat with?', cue: 'rice', ok: 'spoon', yes: 'We eat with a spoon!', no: 'cup pan' },
    { q: 'It is raining. What do we need?', cue: 'raincloud', ok: 'umbrella', yes: 'An umbrella for the rain!', no: 'shoe coat hat' },
    { q: 'What goes on our feet?', cue: 'foot', ok: 'shoe', yes: 'Shoes go on our feet!', no: 'socks' },
    { q: 'What do we drink from?', cue: 'juice', ok: 'cup', yes: 'We drink from a cup!' },
    { q: 'Teddy wants to sit down. Where can Teddy sit?', cue: 'teddy', ok: 'chair', yes: 'Teddy sits on a chair!', no: 'bed bathtub ladder' },
    { q: 'It is dark. What helps us to see?', cue: 'nightsky', ok: 'torch', yes: 'A torch makes light!', no: 'glasses candle' },
    { q: 'What do we cut paper with?', cue: 'newspaper', ok: 'scissors', yes: 'Scissors cut paper!' },
    { q: 'What do we draw with?', cue: 'frame', ok: 'pencil', yes: 'We draw with a pencil!' },
    { q: 'It is very cold. What do we put on?', cue: 'snowman', ok: 'coat', yes: 'A coat keeps us warm!', no: 'hat shoe gloves socks' },
    { q: 'The sun is hot. What goes on our head?', cue: 'sun', ok: 'hat', yes: 'A hat goes on our head!', no: 'umbrella glasses' },
    { q: 'Where do we have a bath?', cue: 'bubbles', ok: 'bathtub', yes: 'Splash! In the bath!' },
    { q: 'The lock is shut. What opens it?', cue: 'lock', ok: 'key', yes: 'A key opens the lock!' },
    { q: 'What tells us the time?', cue: 'sunrise', ok: 'clock', yes: 'A clock tells the time!', no: 'phone bell' },
    { q: 'The floor is full of leaves. What do we sweep with?', cue: 'fallenleaf', ok: 'broom', yes: 'We sweep with a broom!', no: 'toothbrush' },
    { q: 'We bought some apples. What do we carry them in?', cue: 'apple', ok: 'bag', yes: 'We carry them in a bag!', no: 'hat pan bin cup' },
    { q: 'What keeps our hands warm?', cue: 'snowflake', ok: 'gloves', yes: 'Gloves for our hands!', no: 'coat socks cup' },
    { q: 'What goes on our feet before our shoes?', cue: 'shoe', ok: 'socks', yes: 'First the socks!', no: 'shoe' },
    { q: 'What helps Grandma to read?', cue: 'oldwoman', ok: 'glasses', yes: 'Glasses help us to see!', no: 'torch book candle' },
    { q: 'What do we kick?', cue: 'leg', ok: 'ball', yes: 'We kick a ball!' },
    { q: 'It is story time. What do we read?', cue: 'inbed', ok: 'book', yes: 'We read a book!', no: 'phone bed' },
    { q: 'What goes ding dong?', cue: 'ear', ok: 'bell', yes: 'Ding dong! A bell!', no: 'clock phone' },
    { q: 'What do we cook the egg in?', cue: 'egg', ok: 'pan', yes: 'We cook it in a pan!', no: 'cup spoon' },
    { q: 'Where does the rubbish go?', cue: 'crying', ok: 'bin', yes: 'Rubbish goes in the bin!', no: 'bag' },
    { q: 'We want to talk to Grandpa. He is far away. What do we use?', cue: 'hello', ok: 'phone', yes: 'We use the phone!', no: 'bell' },
    { q: 'What do we look in to see our own face?', cue: 'happy', ok: 'mirror', yes: 'We see our face in the mirror!', no: 'glasses' },
    { q: 'The cat is up in the tree. What do we climb?', cue: 'tree', ok: 'ladder', yes: 'We climb the ladder!', no: 'chair' },
  ];
  const PYJAMAS = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><g fill="#8CC4FF" stroke="${INK.blue}" stroke-width="2.5" stroke-linejoin="round"><path d="M33 7 11 19l7 14 10-4v21h44V29l10 4 7-14L67 7q-17 12-34 0z"/><path d="M29 56h42l4 38H54l-4-22-4 22H25z"/></g><g fill="#fff"><circle cx="38" cy="27" r="3"/><circle cx="61" cy="25" r="3"/><circle cx="50" cy="38" r="3"/><circle cx="36" cy="43" r="3"/><circle cx="64" cy="42" r="3"/><circle cx="37" cy="67" r="3"/><circle cx="63" cy="66" r="3"/><circle cx="34" cy="84" r="3"/><circle cx="66" cy="83" r="3"/></g></svg>`;
  /* Routines whose order cannot be argued with: each step needs the one before. A step is [picture, the words Jumbo says for it].
     Left out for that reason: hands and eating (many homes wash after the meal as well) and teeth and bed (in the morning bed comes first). */
  const BATH = [pic('bathtub'), 'a bath'], PJS = [PYJAMAS, 'pyjamas'], COOK = [pic('pan'), 'cooking'], EAT = [pic('plate'), 'eating'], WASHUP = [pic('sponge'), 'washing up'];
  const SUNUP = [pic('sunrise'), 'the sun comes up'], SCHOOL = [pic('school'), 'school'], MOON = [pic('moon'), 'the moon comes out'], SHOP = [pic('cart'), 'shopping'], STORY = [pic('openbook'), 'a story'], SLEEP = [pic('inbed'), 'sleep'];
  const MUDDY = [pic('footprints'), 'muddy feet'], SNOW = [pic('snowman'), 'playing in the snow'], BREAKFAST = [two(pic('bread'), pic('milk')), 'breakfast'];
  const ROUTINES = [
    [ { steps: [[pic('socks'), 'socks'], [pic('shoe'), 'shoes']], end: 'First socks, then shoes!' },
      { steps: [EAT, WASHUP], end: 'First we eat, then we wash up!' },
      { steps: [[pic('shoe'), 'shoes'], [pic('slide'), 'out to play']], end: 'First shoes, then out to play!' },
      { steps: [[pic('toilet'), 'the toilet'], [pic('soap'), 'washing hands']], end: 'First the toilet, then we wash our hands!' },
      { steps: [BATH, PJS], end: 'First a bath, then pyjamas!' },
      { steps: [COOK, EAT], end: 'First we cook, then we eat!' },
      { steps: [SHOP, COOK], end: 'First we shop, then we cook!' },
      { steps: [STORY, SLEEP], end: 'First a story, then sleep. Good night!' },
      { steps: [PJS, [pic('bed'), 'bed']], end: 'First pyjamas, then bed!' },
      { steps: [[pic('coat'), 'a coat'], SNOW], end: 'First a coat, then out in the snow!' },
      { steps: [[pic('gift'), 'a present'], [pic('teddy'), 'a new teddy']], end: 'First we open the present, then we play!' },
      { steps: [MUDDY, BATH], end: 'First muddy feet, then a bath!' },
      { steps: [SUNUP, SCHOOL], end: 'First it is morning, then we go to school!' } ],
    [ { steps: [BATH, PJS, [pic('bed'), 'bed']], end: 'A bath, pyjamas, then bed. Good night!' },
      { steps: [[pic('socks'), 'socks'], [pic('shoe'), 'shoes'], [pic('slide'), 'out to play']], end: 'Socks, shoes, then out to play!' },
      { steps: [COOK, EAT, WASHUP], end: 'Cooking, eating, then washing up. All done!' },
      { steps: [SUNUP, SCHOOL, MOON], end: 'Morning, school, then night. What a day!' },
      { steps: [PJS, STORY, SLEEP], end: 'Pyjamas, a story, then sleep. Good night!' },
      { steps: [SHOP, COOK, EAT], end: 'Shopping, cooking, then eating. Yum!' },
      { steps: [[pic('coat'), 'a coat'], SNOW, BATH], end: 'A coat, the snow, then a warm bath!' },
      { steps: [MUDDY, BATH, PJS], end: 'Muddy feet, a bath, then clean pyjamas!' },
      { steps: [SUNUP, BREAKFAST, SCHOOL], end: 'Morning, breakfast, then school!' } ],
    [ { steps: [BATH, PJS, STORY, SLEEP], end: 'A bath, pyjamas, a story, then sleep. Good night!' },
      { steps: [SHOP, COOK, EAT, WASHUP], end: 'Shopping, cooking, eating, then washing up. All done!' },
      { steps: [SUNUP, BREAKFAST, SCHOOL, MOON], end: 'Morning, breakfast, school, then night. What a day!' },
      { steps: [MUDDY, BATH, PJS, [pic('bed'), 'bed']], end: 'Muddy feet, a bath, pyjamas, then bed. Good night!' },
      { steps: [[pic('socks'), 'socks'], [pic('shoe'), 'shoes'], [pic('slide'), 'out to play'], BATH], end: 'Socks, shoes, out to play, then a bath. All clean!' },
      { steps: [SUNUP, BREAKFAST, [pic('bus'), 'the bus'], SCHOOL], end: 'Morning, breakfast, the bus, then school!' } ],
  ];
  /* one step is missing between two others. The wrong cards: the step of the same routine that comes later or earlier, and one that belongs to another part of the day. */
  const GAPS = ROUTINES[2].flatMap((r, k) => [0, 1].map(from => ({ steps: r.steps.slice(from, from + 3), near: r.steps[from ? 0 : 3], early: from, far: [SCHOOL, PJS, SLEEP, SCHOOL, COOK, BATH][k] })));
  /* tap the steps of a routine in the order they happen, or `back`: from the last to the first. Each card is named first, because a picture of soap could mean many things. */
  async function inOrder({ steps, end }, back) {
    const n = steps.length, slots = el('div', 'fee-slots fit', steps.map(() => '<span></span>').join('<i></i>')), row = el('div', `choices n${n} fee-low`);
    const cards = shuffle(steps.map((s, k) => { const b = el('button', 'card', s[0]); b.dataset.at = k; return b; }));
    cards.forEach(b => row.append(b)); stage.append(slots, row);
    const place = () => back ? n - 1 - at : at, here = () => { slots.dataset.want = place(); if (back) slots.children[place() * 2].classList.add('fee-next'); };   // the step wanted now
    let at = 0, slips = 0, miss = 0, open = false, hinting = false; here();
    for (const b of cards) { b.classList.add('glow'); await say(cap(steps[b.dataset.at][1]) + '.'); b.classList.remove('glow'); await wait(200); }
    const next = () => cards.find(b => +b.dataset.at === place()), q = () => back ? (at ? 'What comes just before that?' : 'What comes last?') : at ? 'What comes next?' : 'What comes first?';
    const asked = ask(q()); coach(() => open && at < n && { tap: next() }, false, 12000);   // as in several(): no answer before a try
    (S.age < 4 ? asked : wait(400)).then(() => { open = true; });   // as in choose(): under four, touches made while Jumbo is still asking are play, not answers
    await live(new Promise(res => cards.forEach(b => b.addEventListener('pointerdown', async () => {
      const k = +b.dataset.at;
      if (!open || b.dataset.done) return;
      if (k !== place()) {
        if (hinting) return;
        slips++; hinting = true; wobble(b); sfx.bad(); say(`${cap(steps[k][1])}: that comes ${back ? 'earlier' : 'later'}. ${q()}`).then(() => { hinting = false; });
        if (++miss >= 2) { next().classList.add('hint'); showHand({ tap: next() }); }
        return;
      }
      open = false; miss = 0; b.dataset.done = 1; b.classList.remove('hint'); b.classList.add('fee-used'); sfx.drop();
      const slot = slots.children[k * 2]; slot.innerHTML = steps[k][0]; slot.className = 'on';
      if (++at === n) return res();                      // the last step is named in the closing sentence
      here();
      await say(`${back ? (at === 1 ? 'Last' : 'Before that') : at === 1 ? 'First' : 'Then'}, ${steps[k][1]}.`);
      open = true; ask(q());
    }))));
    await wait(300); sfx.win(); await say(end);
    return slips;
  }
  /* things to wear or pack: [how Jumbo names it, what it is really for]. A thing that could be argued either way is left out of that round. */
  const GEAR = {
    umbrella: ['an umbrella', 'An umbrella is for the rain.'], boot: ['boots', 'Boots are for rain and snow.'], hat: ['a sun hat'], sunglasses: ['sunglasses', 'Sunglasses are for a sunny day.'],
    coat: ['a coat', 'A coat is for a cold day.'], gloves: ['gloves', 'Gloves are for a cold day.'], scarf: ['a scarf', 'A scarf is for a cold day.'], sandal: ['sandals', 'Sandals are for a hot day.'],
    shorts: ['shorts', 'Shorts are for a hot day.'], swimsuit: ['a swimsuit', 'A swimsuit is for swimming.'], bucket: ['a bucket', 'A bucket is for the sand.'], sled: ['a sledge', 'A sledge is for the snow.'],
    teddy: ['a teddy'], soap: ['soap'], sponge: ['a sponge'], gift: ['a present'], balloon: ['a balloon'], party: ['a party popper'], sandwich: ['a sandwich'], banana: ['a banana'], apple: ['an apple'], juice: ['some juice'], toothbrush: ['a toothbrush'], socks: ['socks'],
    backpack: ['a bag'], pencil: ['a pencil'], openbook: ['a book'], crayon: ['a crayon'], pan: ['a pan'], spoon: ['a spoon'], plate: ['a plate'], bed: ['a bed', 'A bed is too big for the bag.'], bathtub: ['a bath', 'A bath is too big for the bag.'], shoe: ['shoes', 'Shoes are for our feet.'],
  };
  const WEAR = [
    { cue: 'raincloud', say: 'It is raining.', ok: ['umbrella', 'boot'], no: ['sunglasses', 'gloves', 'scarf'], end: 'for the rain. Now we stay dry!' },
    { cue: 'sun', say: 'It is hot and sunny.', ok: ['hat', 'sunglasses'], no: ['boot', 'coat', 'gloves', 'scarf'], end: 'for the sun. Off we go!' },
    { cue: 'snowman', say: 'It is very cold.', ok: ['coat', 'gloves'], no: ['sandal', 'shorts', 'swimsuit'], end: 'for the cold. Nice and warm!' },
    { cue: 'moon', say: 'It is bedtime.', ok: ['teddy', 'openbook'], no: ['umbrella', 'sled', 'bucket'], end: 'for bedtime. Good night!' },
    { cue: 'rice', say: 'We are going to cook.', ok: ['pan', 'spoon'], no: ['shoe', 'umbrella', 'sunglasses'], end: 'for cooking. Yum!' },
    { cue: 'school', say: 'We are going to school.', ok: ['backpack', 'pencil'], no: ['sled', 'swimsuit', 'bucket'], end: 'for school. Off we go!' },
    { cue: 'bathtub', say: 'It is bath time.', ok: ['soap', 'sponge'], no: ['gloves', 'coat', 'shoe'], end: 'for the bath. Splash!' },
    { cue: 'birthdaycake', say: 'We are going to a birthday party.', ok: ['gift', 'balloon'], no: ['sled', 'bucket', 'gloves'], end: 'for the party. Hooray!' },
  ];
  const BAGS = [
    { cue: 'beach', say: 'We are going to the beach.', ok: ['swimsuit', 'sunglasses', 'hat', 'sandal', 'bucket'], no: ['coat', 'gloves', 'scarf', 'sled', 'boot'], end: 'for the beach. Let us go!' },
    { cue: 'snowman', say: 'We are going to play in the snow.', ok: ['coat', 'gloves', 'scarf', 'sled', 'boot'], no: ['swimsuit', 'sandal', 'shorts'], end: 'for the snow. Let us go!' },
    { cue: 'school', say: 'We are going to school.', ok: ['pencil', 'openbook', 'crayon', 'apple'], no: ['sled', 'swimsuit', 'bed'], end: 'for school. Off we go!' },
    { cue: 'tree', say: 'We are going to have a picnic in the park.', ok: ['sandwich', 'banana', 'juice', 'apple'], no: ['bed', 'sled', 'bathtub'], end: 'for the picnic. Yum!' },
    { cue: 'oldwoman', say: 'We are going to sleep at Grandma\'s house.', ok: ['toothbrush', 'teddy', 'openbook', 'socks'], no: ['sled', 'bucket', 'bathtub'], end: 'for Grandma\'s house. Off we go!' },
    { cue: 'birthdaycake', say: 'We are going to a birthday party.', ok: ['gift', 'balloon', 'party'], no: ['sled', 'bucket', 'bed'], end: 'for the party. Hooray!' },
  ];
  /* which one is NOT needed? The same trips, and two more. `ok` here are things nobody would leave behind. */
  const LEAVE = [...BAGS,
    { cue: 'bathtub', say: 'It is bath time.', ok: ['soap', 'sponge', 'bathtub'], no: ['openbook', 'coat', 'pencil'] },
    { cue: 'moon', say: 'It is bedtime.', ok: ['bed', 'teddy', 'toothbrush'], no: ['umbrella', 'sled', 'bucket'] },
    { cue: 'rice', say: 'We are going to cook and eat.', ok: ['pan', 'spoon', 'plate'], no: ['shoe', 'umbrella', 'sled'] },
  ];
  const mydayGame = {
    id: 'myday', name: 'My day', art: `<span class="mini3">${pic('sun')}${pic('moon')}</span>`, group: 'me', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Knowing daily routines',
    together: ['While getting dressed, let your child say what comes next: "Socks on. What now?"', 'Look out of the window together and choose what to wear for the weather.', 'At bedtime, name the steps as you do them: bath, pyjamas, story, sleep.'],
    async play(lvl) {
      if (lvl < 2) {                                     // what do we use? Two things, then three
        const next = deal(USE);
        return { mistakes: await asks(lvl + 2, () => {
          const u = next(), others = shuffle(USE.filter(x => x !== u && !(u.no || '').split(' ').includes(x.ok))).slice(0, lvl + 1);
          scene(pic(u.cue));
          return one({ prompt: u.q, praise: `Yes! ${u.yes}`, cls: 'fee-low',
            items: shuffle([u, ...others]).map(x => ({ html: pic(x.ok), ok: x === u, wrong: `That is ${THING[x.ok]}.` })) });
        }) };
      }
      if (lvl === 2) { const next = deal(ROUTINES[0]); return { mistakes: Math.min(3, await asks(2, () => inOrder(next()))) }; }
      if (lvl < 5) return { mistakes: Math.min(3, await inOrder(fresh(ROUTINES[lvl - 2], 'fee-routine' + lvl))) };   // three cards in order, then four
      if (lvl === 7) {                                   // three things we need and one we do not: find the one we do NOT need
        const next = deal(LEAVE);
        return { mistakes: Math.min(3, await asks(4, () => {
          const t = next(), no = pick(t.no);
          scene(pic(t.cue));
          return one({ prompt: `${t.say} Which one do we not need?`, praise: `Yes! We do not need ${GEAR[no][0]}.`, cls: 'fee-low',
            items: shuffle([{ html: pic(no), ok: true }, ...shuffle(t.ok).slice(0, 3).map(id => ({ html: pic(id), wrong: `We do need ${GEAR[id][0]}.` }))]) });
        })) };
      }
      if (lvl === 8) {                                   // what goes in the middle? Worked out from what comes before it and after it
        const next = deal(GAPS);
        return { mistakes: Math.min(3, await asks(3, () => {
          const g = next(), [a, b, c] = g.steps, cards = shuffle([b, g.near, g.far]);
          const line = el('div', 'fee-slots fit', `<span class="on">${a[0]}</span><i></i><span class="fee-next">${pic('question')}</span><i></i><span class="on">${c[0]}</span>`); stage.append(line);
          return several({ prompt: `First, ${a[1]}. Last, ${c[1]}. What goes in the middle?`, cls: 'fee-low', first: naming(cards.map(x => cap(x[1]) + '.')),
            items: cards.map(x => ({ html: x[0], ok: x === b, wrong: `${cap(x[1])}: that comes ${x === g.near ? (g.early ? 'earlier' : 'later') : 'at another time'}.`,
              yes: () => { const s = line.children[2]; s.innerHTML = b[0]; s.className = 'on'; return `Yes! ${cap(a[1])}, ${b[1]}, then ${c[1]}.`; } })) });
        })) };
      }
      if (lvl === 9) return { mistakes: Math.min(3, await inOrder(fresh(ROUTINES[2], 'fee-routine9'), true)) };   // four cards, from the last to the first
      const t = fresh(lvl === 5 ? WEAR : BAGS, 'fee-trip' + lvl), k = lvl - 3; let got = 0;   // two right things out of five, then three out of six
      const sc = lvl === 5 ? scene(pic(t.cue)) : scene(pic('backpack'), pic(t.cue));
      const mistakes = await several({ prompt: `${t.say} ${lvl === 5 ? 'What do we need? Find two things.' : 'Pack three things.'}`, cls: 'fee-low',
        items: shuffle([...shuffle(t.ok).slice(0, k).map(id => ({ html: pic(id), ok: true, yes: () => `${cap(NUM[++got])}. ${cap(GEAR[id][0])}!` })), ...shuffle(t.no).slice(0, 3).map(id => ({ html: pic(id), wrong: GEAR[id][1] }))]) });
      sc.classList.add('fee-pop'); sfx.win(); await say(`${cap(NUM[k])} things ${t.end}`);
      return { mistakes: Math.min(mistakes, 3) };
    },
  };

  /* ---------- kind helper: a friend has a small problem, and the child gives what helps ---------- */
  const PUDDLE = '<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><g fill="#7A4E2D"><ellipse cx="50" cy="66" rx="42" ry="20"/><circle cx="20" cy="38" r="6"/><circle cx="50" cy="26" r="8"/><circle cx="80" cy="40" r="5"/></g><ellipse cx="38" cy="60" rx="13" ry="5" fill="#A9774C"/></svg>';
  const MUD = '<g fill="#7A4E2D"><circle cx="29" cy="45" r="5.5"/><circle cx="69" cy="73" r="6"/><circle cx="71" cy="41" r="4"/><circle cx="40" cy="86" r="3.5"/><circle cx="24" cy="71" r="3"/></g>';
  /* `no`: needs whose own remedy might also help with this one (a drink for hunger, a bed for the cold), so it is never offered as a wrong choice here */
  const NEED = {
    hungry: { is: n => `${n} is hungry.`, art: pic('plate'), ok: [['banana', 'A banana'], ['apple', 'An apple'], ['bread', 'Some bread']], no: ['thirsty'], then: () => 'Yum yum! Thank you!' },
    thirsty: { is: n => `${n} is thirsty.`, ok: [['milk', 'Some milk'], ['juice', 'Some juice']], no: ['hungry'], then: () => 'Glug glug! Thank you!' },
    cold: { is: n => `${n} is cold.`, art: pic('snowflake'), ok: [['coat', 'A coat'], ['scarf', 'A scarf']], no: ['sleepy'], then: n => `Now ${n} is warm.` },
    sleepy: { is: n => `${n} is sleepy.`, art: pic('zzz'), look: 'sleepy', ok: [['bed', 'A bed']], no: ['thirsty'], then: n => `Night night, ${n}.` },
    muddy: { is: n => `${n} is all muddy.`, art: PUDDLE, more: MUD, ok: [['soap', 'Soap']], no: [], then: n => `Now ${n} is clean.` },
    hurt: { is: n => `${n} has a hurt knee.`, art: OUCH, ok: [['bandage', 'A plaster']], no: ['muddy', 'sleepy'], then: () => 'That feels better.' },
    rain: { is: n => `It is raining on ${n}.`, art: pic('raincloud'), ok: [['umbrella', 'An umbrella']], no: ['cold'], then: n => `Now ${n} is dry.` },
    dark: { is: n => `It is dark. ${n} cannot see.`, art: pic('nightsky'), ok: [['torch', 'A torch']], no: ['sleepy'], then: n => `Now ${n} can see.` },
  };
  const NEEDS = Object.keys(NEED);                       // the first four are words a two-year-old knows; the first five can be said as "hungry and cold"
  const FAR = [['key', 'a key'], ['ball', 'a ball'], ['drum', 'a drum'], ['kite', 'a kite'], ['bell', 'a bell'], ['pencil', 'a pencil']];   // things that help with none of the needs (not a car, which keeps the rain off, nor the alarm clock, which belongs to bedtime)
  const TURNS = [['slide', 'goes down the slide.', 'Wheee!'], ['drum', 'plays the drum.', 'Boom boom!'], ['kite', 'flies the kite.', 'Up it goes!'], ['cycle', 'rides the cycle.', 'Ring ring!'], ['ball', 'kicks the ball.', 'Goal!'], ['guitar', 'plays the guitar.', 'Strum, strum!'], ['yoyo', 'plays with the yo-yo.', 'Up and down!'], ['bubbles', 'blows bubbles.', 'Pop, pop!'], ['paintbrush', 'paints a picture.', 'Lovely!'], ['sled', 'rides the sledge.', 'Wheee!'], ['piano', 'plays the piano.', 'Plink, plonk!']];
  const need = (key, who) => ({ key, who, d: NEED[key], n: nameOf(who), ok: pick(NEED[key].ok), line: NEED[key].is(nameOf(who)) });
  const friendFace = x => face(x.who, x.d.look || 'sad', '', x.d.more);
  /* closer wrong choices: what helps with some other need, but not with any of these */
  const nearOf = keys => NEEDS.filter(k => !keys.includes(k) && keys.every(x => !NEED[x].no.includes(k))).map(k => pick(NEED[k].ok));
  const wrongOf = t => ({ html: pic(t[0]), wrong: `That is ${lower(t[1])}.` });
  const LIKES = { banana: 'bananas', apple: 'apples', bread: 'bread', milk: 'milk', juice: 'juice' };
  const crossed = id => `<span class="fee-over">${pic(id)}<svg viewBox="0 0 100 100"><path d="M14 14 86 86M86 14 14 86" stroke="${INK.red}" stroke-width="7" stroke-linecap="round"/></svg></span>`;
  function helped(node, x) {                             // the friend cheers up, with the thing that helped beside them
    $('.fee-who', node).innerHTML = face(x.who, x.d.look || 'happy', 'fee-pop');
    (node.children[1] || node.appendChild(el('span'))).innerHTML = pic(x.ok[0]);
  }
  const careGame = {
    id: 'care', name: 'Kind helper', art: `<span class="mini3">${face('bear', 'happy')}${pic('redheart')}</span>`, group: 'me', max: 8, age: 2, from: [0, 1, 3, 4], skill: 'Helping and taking turns',
    together: ['Give teddy a pretend problem ("Teddy is cold") and let your child put it right.', 'Ask for help with one small job: carrying the cups to the table, or watering a plant.', 'Roll a ball back and forth and say "my turn, your turn" each time.'],
    async play(lvl) {
      if (lvl < 3) {                                     // one need: two choices (asked three times), then three (asked twice), then four that are closer
        const next = deal(lvl ? NEEDS : NEEDS.slice(0, 4));
        return { mistakes: await asks(lvl + 2, async () => {
          const x = need(next(), fresh(WHO, 'fee-who'));
          const wrongs = lvl < 2 ? shuffle(FAR).slice(0, lvl + 1).map(t => ({ html: pic(t[0]), wrong: `That is ${t[1]}.` })) : shuffle(nearOf([x.key])).slice(0, 3).map(wrongOf);
          const sc = scene(friendFace(x), x.d.art);
          const mistakes = await one({ prompt: `${x.line} What does ${x.n} need?`, praise: `Yes! ${x.ok[1]} for ${x.n}. ${x.d.then(x.n)}`, cls: 'fee-low',
            items: shuffle([{ html: pic(x.ok[0]), ok: true }, ...wrongs]) }, () => helped(sc, x));
          await wait(500);
          return mistakes;
        }) };
      }
      if (lvl === 3) {                                   // two things are needed
        const [a, b] = shuffle(NEEDS.slice(0, 5)), who = fresh(WHO, 'fee-who'), n = nameOf(who), xs = [need(a, who), need(b, who)];
        const arts = xs.map(x => x.d.art).filter(Boolean), sc = scene(face(who, 'sad', '', xs.map(x => x.d.more || '').join('')), arts[1] ? two(...arts) : arts[0]);
        const mistakes = await several({ prompt: `${n} is ${a} and ${b}. Find two things for ${n}.`, cls: 'fee-low',
          items: shuffle([...xs.map(x => ({ html: pic(x.ok[0]), ok: true, yes: `${x.ok[1]} for ${n}!` })), ...shuffle(nearOf([a, b])).slice(0, 2).map(wrongOf)]) });
        $('.fee-who', sc).innerHTML = face(who, 'happy', 'fee-pop'); sfx.win(); await say(`Now ${n} is happy. Thank you!`);
        return { mistakes: Math.min(mistakes, 3) };
      }
      if (lvl === 4) {                                   // taking turns: two friends have a go while we watch, and the third is next. Three to choose from, so it is asked twice
        const next = deal(TURNS);
        return { mistakes: Math.min(3, await asks(3, () => {
          const t = next(), three = shuffle(WHO).slice(0, 3), items = shuffle(three.map((w, k) => ({ w, html: face(w, 'happy'), ok: k === 2, yes: `Yes! It is ${nameOf(w)}'s turn. ${t[2]}`, wrong: `${nameOf(w)} had a turn.` })));
          scene(pic(t[0]));
          return several({ prompt: 'Who goes next?', cls: 'fee-low', items, async first(btns) {
            await say('Friends take turns.');
            for (const w of three.slice(0, 2)) {
              const b = btns[items.findIndex(x => x.w === w)];
              b.classList.add('glow'); await say(`${nameOf(w)} ${t[1]} ${t[2]}`);
              b.classList.remove('glow'); b.append(el('em', 'fee-tick', pic('check'))); sfx.drop(); await wait(350);
            }
          } });
        })) };
      }
      if (lvl === 6) {                                   // a need, and one thing that will not do: both have to be kept in mind
        const next = deal(['hungry', 'thirsty', 'cold']);
        return { mistakes: Math.min(3, await asks(4, async () => {
          const x = need(next(), fresh(WHO, 'fee-who')), bad = pick(x.d.ok.filter(t => t !== x.ok)), but = LIKES[bad[0]] ? `${x.n} does not like ${LIKES[bad[0]]}.` : `The ${bad[0]} is wet.`;
          const sc = scene(friendFace(x), x.d.art ? two(x.d.art, crossed(bad[0])) : crossed(bad[0]));
          const mistakes = await one({ prompt: `${x.line} ${but} What can we give ${x.n}?`, praise: `Yes! ${x.ok[1]} for ${x.n}. ${x.d.then(x.n)}`, cls: 'fee-low',
            items: shuffle([{ html: pic(x.ok[0]), ok: true }, { html: pic(bad[0]), wrong: but }, ...shuffle(nearOf([x.key])).slice(0, 2).map(wrongOf)]) }, () => helped(sc, x));
          await wait(500);
          return mistakes;
        })) };
      }
      if (lvl === 7) {                                   // fair turns: two friends have had two goes and one has had only one. Nothing marks the goes, so they are kept in mind
        const next = deal(TURNS);
        return { mistakes: Math.min(3, await asks(3, () => {
          const t = next(), three = shuffle(WHO).slice(0, 3), last = three[2]; let goes;
          do goes = shuffle([...three, three[0], three[1]]); while (goes.some((w, k) => k && w === goes[k - 1]));   // nobody goes twice running
          const items = shuffle(three).map(w => ({ w, html: face(w, 'happy'), ok: w === last, yes: `Yes! Now it is ${nameOf(w)}'s turn. ${t[2]}`, wrong: `${nameOf(w)} had two turns.` }));
          scene(pic(t[0]));
          return several({ prompt: 'Who had only one turn? Tap who goes next.', cls: 'fee-low', items, async first(btns) {
            await say('Watch the friends take turns.');
            for (const w of goes) { const b = btns[items.findIndex(x => x.w === w)]; b.classList.add('glow'); sfx.drop(); await say(`${nameOf(w)}!`); b.classList.remove('glow'); await wait(350); }
          } });
        })) };
      }
      /* two friends at once: each thing goes to the friend it helps. A need with no picture of its own (thirsty) is left out, and so are needs where one remedy could serve both.
         At the top there are three friends, and the pictures of what is wrong go away once Jumbo has told it: who needs what is remembered. Muddy and sleepy would still show on the face, so they are left out there. */
      const three = lvl === 8, keys = NEEDS.filter(k => k !== 'thirsty' && !(three && (k === 'muddy' || k === 'sleepy'))); let ks;
      do ks = shuffle(keys).slice(0, three ? 3 : 2); while (ks.some(a => ks.some(b => NEED[a].no.includes(b))));
      const ws = shuffle(WHO), xs = ks.map((k, j) => need(k, ws[j])), top = el('div', 'fee-friends fit' + (three ? ' fee-three' : '')), bot = el('div', 'row');
      stage.className = 'fee-give'; stage.append(top, bot);
      xs.forEach(x => { x.node = el('div', 'fee-friend', `<span class="fee-who">${friendFace(x)}</span><span>${x.d.art || ''}</span>`); top.append(x.node); });
      let left = xs.length, mistakes = 0;
      ask(`${xs.map(x => x.line).join(' ')} Give each friend what helps.`).then(() => { if (three) top.classList.add('fee-hush'); });
      const move = () => { const p = $('.piece[data-ok]', bot); return p && { path: [p, p.to] }; };
      coach(move, novice);
      await live(new Promise(res => shuffle([...xs.map(x => ({ t: x.ok, x })), ...shuffle(nearOf(ks)).slice(0, three ? 1 : 2).map(t => ({ t }))]).forEach(th => {
        const p = el('div', 'piece', pic(th.t[0])); if (th.x) { p.dataset.ok = 1; p.to = th.x.node; } bot.append(p);
        drag(p, pt => {
          const x = xs.find(f => !f.done && inside(pt, f.node)) || xs.find(f => !f.done && inside(pt, f.node, 14));   // the friend it landed on; only then a near miss, because on a phone the two margins overlap
          if (!x) return false;
          if (x !== th.x) {
            mistakes++; sfx.bad(); wobble(x.node); x.node.classList.add('fee-told'); say(`That is ${lower(th.t[1])}. ${x.line}`);
            if (mistakes > 1) wait(400).then(() => { const m = move(); if (m && !$('.held', bot)) showHand(m); });   // two wrong tries: the hand shows a right move, once the thing has glided home
            return false;
          }
          x.done = true; p.remove(); x.node.classList.add('fee-told'); helped(x.node, x); sfx.drop();
          const said = say(`${th.t[1]} for ${x.n}. ${x.d.then(x.n)}`);
          if (!--left) res(said);                        // the round waits for these last words
          return true;
        });
      })));
      await wait(300); sfx.win(); await say(`${three ? 'All the' : 'Both'} friends are happy. Thank you!`);
      return { mistakes: Math.min(mistakes, 3) };
    },
  };

  GAMES.push(facesGame, breatheGame, mydayGame, careGame);
})();
