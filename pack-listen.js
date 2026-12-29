'use strict';
/* Play Time pack "listen": four games about understanding what is said.
   Listen and do (spoken directions), Where is it? (position words), Clue hunt (describing words and clues), Story time (short stories).
   Every picture used here was looked at, and every fact a question leans on is written down in a table below. */
(() => {
  const list = s => s.split(' ');
  /* how these games say a picture; kept apart from WORD so that no other pack can change a sentence here */
  const SAID = { box: 'box', bone: 'bone', hat: 'hat', boot: 'boot', juice: 'juice', boy: 'boy', girl: 'girl', baby: 'baby', beach: 'beach', school: 'school', shop: 'shop', castle: 'castle', bathtub: 'bath',
    truck: 'truck', cookie: 'biscuit', socks: 'socks', sofa: 'sofa', crayon: 'crayon', taxi: 'taxi', cycle: 'cycle', cherries: 'cherries', cake: 'cake', hospital: 'hospital', nest: 'nest', sandal: 'sandal', ant: 'ant', ladybird: 'ladybird', ring: 'ring', house: 'house' };
  const word = id => SAID[id] || WORD[id], the = id => 'the ' + word(id), an = id => (/^[aeiou]/.test(word(id)) ? 'an ' : 'a ') + word(id);
  const MANY = list('socks grapes gloves cherries');
  const thatIs = id => `${MANY.includes(id) ? 'Those are' : 'That is'} ${the(id)}.`;
  /* n pictures whose names all begin differently, so that no two on the screen can be misheard for each other (bed and bread, cat and car) */
  const apart = (pool, n) => { const out = []; for (const id of shuffle(pool)) if (out.length < n && !out.some(o => word(o)[0] === word(id)[0])) out.push(id); return out; };
  const TWO = [['red', 'blue'], ['yellow', 'blue'], ['red', 'yellow'], ['green', 'yellow']];   // colours a four year old can name, in pairs that are easy to tell apart
  /* toys drawn here, because they must come in any colour */
  const TOY = {
    ball: c => `<svg class="pic" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><path d="M22 17q28 33 12 68M78 17q-28 33-12 68" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(43,35,80,.2)" stroke-width="3"/></svg>`,
    balloon: c => `<svg class="pic" viewBox="0 0 100 100"><path d="M50 5C30 5 15 21 15 41c0 21 18 37 35 41 17-4 35-20 35-41C85 21 70 5 50 5z" fill="${c}"/><path d="M45 81h10l-2 7h-6z" fill="${c}"/><path d="M50 88q-7 5 2 11" fill="none" stroke="#2B2350" stroke-opacity=".4" stroke-width="2.5"/><ellipse cx="36" cy="28" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(-25 36 28)"/></svg>`,
    star: c => `<svg class="pic" viewBox="0 0 100 100" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round">${FORM.star}</svg>`,
  };
  const scaled = (html, k) => `<span class="lis-k" style="width:${k}%;height:${k}%">${html}</span>`;

  /* choose(), with any earlier question cleared away and the right card marked for the test player */
  function one(o) {
    $$('.choices', stage).forEach(r => r.remove());
    const done = choose(o);
    $$('.choices .card', stage).forEach((b, i) => { if (o.items[i].ok) b.dataset.ok = 1; });
    return done;
  }
  /* nothing touched for a while: say it again, and the time after that show where to look (as choose does) */
  function nudge(prompt, going, hint) {
    (async () => {
      for (let idle = 0, n = 0; going();) {
        const t = touchAt; await wait(1000);
        idle = t !== touchAt || $('.guide').classList.contains('talk') ? 0 : idle + 1;
        if (idle >= 8 && going()) { idle = 0; if (n++) hint(); else say(prompt); }
      }
    })();
  }
  /* Several pictures to tap: in the order Jumbo said them (ordered), or every one of a group in any order.
     items: [{ html, name, wrong }]; want: the places of the right ones. A picture tapped too early is put right kindly, and nothing already done is lost.
     notYet: what Jumbo says then, where naming the next picture would give the answer away. */
  function tapAll({ prompt, items, want, ordered, cheer, notYet }) {
    return live(new Promise(res => {
      const row = el('div', `choices n${items.length}`); stage.append(row);
      let got = 0, misses = 0, mistakes = 0, busy = false, over = false, asking = S.age < 4, openAt = Date.now() + 500;
      const next = () => cards[ordered ? want[got] : want.find(i => !cards[i].classList.contains('yes'))];
      const cards = items.map((it, i) => {
        const b = el('button', 'card', it.html), k = want.indexOf(i); row.append(b);
        if (k >= 0) b.dataset.n = ordered ? k + 1 : 1;
        b.addEventListener('pointerdown', async () => {
          if (over || Date.now() < openAt || b.classList.contains('yes')) return;
          if (asking) return sfx.tap();                // under four, touches made while Jumbo is still talking are play, not answers
          if (ordered ? i === want[got] : k >= 0) {
            b.classList.remove('hint'); b.classList.add('yes'); burst(b); misses = 0;
            if (++got < want.length) return sfx.drop();
            over = true; sfx.good(); await say(cheer); return res(Math.min(mistakes, 3));
          }
          if (busy) return;                            // the help is still being said: another wrong tap must not restart it
          mistakes++; busy = true; openAt = Date.now() + 500;
          const early = ordered && k > got;
          if (early) sfx.tap(); else { sfx.bad(); wobble(b); }
          say(early ? notYet || `Not yet. First, ${items[want[got]].name}.` : ordered && got ? `${it.wrong} Now, ${items[want[got]].name}.` : `${it.wrong} ${prompt}`).then(() => { busy = false; });
          if (++misses >= 2) { next().classList.add('hint'); showHand({ tap: next() }); }
        });
        return b;
      });
      ask(prompt).then(() => { asking = false; });
      coach(() => !over && { tap: next() }, false, 14000);
      nudge(prompt, () => !over, () => next().classList.add('hint'));
    }));
  }

  /* ---------- scenes, drawn flat: 100 tall, with the floor at 94 ----------
     A piece of furniture gives what is drawn behind an animal, what is drawn in front of it, and the places an animal can be, each as [left, top, size]. */
  const FLOOR = 94;
  const stand = (cx, y, s) => [cx - s / 2, y - s * .93, s];   // an animal of size s with its feet at height y: every animal used here stands 93 hundredths down its picture
  const img = (id, [x, y, s], flip) => `<image href="${file(id)}" x="${x}" y="${y}" width="${s}" height="${s}"${flip ? ` transform="translate(${2 * x + s} 0) scale(-1 1)"` : ''}/>`;
  const box = (x, w, open) => {
    const h = w * .8, y = FLOOR - h, d = w * .16, s = w * .74, cx = x + w / 2;
    return { back: `<path d="M${x} ${y}l${w * .14} ${-d}h${w * .72}l${w * .14} ${d}z" fill="${open ? '#8A5A33' : '#EBC08A'}"/>`,
      front: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .05}" fill="#D9A066"/>` + (open ? '' : `<rect x="${cx - w * .08}" y="${y - d}" width="${w * .16}" height="${h * .36 + d}" fill="#C28A4E"/>`),
      in: [cx - s / 2, y - s * .66, s], on: stand(cx, y - d * .4, s) };
  };
  const table = (x, w, wood = '#C9824A', legs = '#9A6234') => {
    const top = FLOOR - w * .78, leg = w * .09, cx = x + w / 2;
    return { back: [x + w * .07, x + w * .93 - leg].map(lx => `<rect x="${lx}" y="${top + 3}" width="${leg}" height="${FLOOR - top - 3}" fill="${legs}"/>`).join('') + `<rect x="${x}" y="${top}" width="${w}" height="${w * .11}" rx="${w * .04}" fill="${wood}"/>`,
      front: '', on: stand(cx, top + 1, w * .6), under: stand(cx, FLOOR, w * .6) };
  };
  const scene = (w, parts, pets = [], floor = true) => `<svg class="lis-scene" viewBox="0 0 ${w} 100">${floor ? `<rect x="1" y="${FLOOR - 1}" width="${w - 2}" height="4" rx="2" fill="rgba(43,35,80,.1)"/>` : ''}${parts.map(p => p.back).join('')}${pets.map(([id, at]) => img(id, at)).join('')}${parts.map(p => p.front).join('')}</svg>`;

  /* ---------- Listen and do ---------- */
  const SIMPLE = list('dog cat cow fish bird duck horse elephant monkey apple banana egg bread orange ball cup spoon bed chair book key car bus train cycle boat');   // plain pictures a two year old can name
  const THINGS = list('apple banana orange egg ball teddy book key carrot'), SIZED = list('dog cat duck fish car apple teddy bus');
  /* places to put a thing in: the picture, and how far down the tile its opening is (in hundredths) */
  const PLACE = { box: [scene(100, [box(14, 72, true)], [], false), 49], basket: [pic('basket'), 46], bag: [pic('bag'), 34], bucket: [pic('bucket'), 27] };
  const PAIRS = [['box', 'basket'], ['box', 'bag'], ['box', 'bucket'], ['basket', 'bag'], ['bag', 'bucket']];   // never the basket with the bucket: the two words sound too alike

  /* "Put the apple in the box." One thing goes in one place: by dragging, or by tapping the thing and then the place. */
  async function put(sizes) {
    const places = shuffle(fresh(PAIRS, 'lisPair')), goal = pick(places);
    const things = shuffle(apart(THINGS, 2).flatMap(id => (sizes ? ['big ', 'small '] : ['']).map(s => ({ id, name: `the ${s}${word(id)}`, html: s ? sized(id, s === 'big ' ? 100 : 50) : pic(id) }))));
    const want = pick(things), prompt = `Put ${want.name} in ${the(goal)}.`;
    const wrap = el('div', `lis-put fit${sizes ? '' : ' lis-two'}`), top = el('div', 'row'), bot = el('div', 'row');
    wrap.append(top, bot); stage.append(wrap);
    const bins = places.map(id => { const n = el('div', 'lis-bin', PLACE[id][0]); n.style.setProperty('--rim', PLACE[id][1] + '%'); bot.append(n); return { id, n }; });
    const home = bins.find(x => x.id === goal).n; home.dataset.ok = 1;
    let mistakes = 0, tries = 0, asking = S.age < 4, done = false, finish;
    const placed = live(new Promise(r => { finish = r; }));
    for (const t of things) {
      const p = el('div', 'piece', t.html); top.append(p);
      if (t === want) { p.dataset.ok = 1; want.n = p; }
      drag(p, pt => {
        const bin = bins.find(x => inside(pt, x.n, 14));
        if (!bin || done) return false;
        if (t !== want || bin.id !== goal) {
          if (asking) { sfx.tap(); return false; }     // a wrong drop made while Jumbo was still saying it is play, not an answer
          mistakes++; sfx.bad(); wobble(bin.n); say(`That is ${t !== want ? t.name : the(bin.id)}. ${prompt}`);
          if (++tries >= 2) { home.classList.add('lis-glow'); showHand({ path: [want.n, home] }); }
          return false;
        }
        done = true; p.remove(); home.classList.remove('lis-glow'); home.append(el('span', 'lis-in', pic(t.id)));
        sfx.drop(); burst(home); finish();
        return true;
      });
    }
    ask(prompt).then(() => { asking = false; });
    coach(() => !done && { path: [want.n, home] }, firstDrag());
    nudge(prompt, () => !done, () => home.classList.add('lis-glow'));
    await placed;
    await wait(500); sfx.good(); await say(`Yes! ${cap(want.name)} is in ${the(goal)}.`);
    return Math.min(mistakes, 3);
  }
  /* the first time a child meets dragging in these games, the hand shows the move at once */
  const firstDrag = () => { const first = novice || !S.seen.lisDrag; if (!S.seen.lisDrag) { S.seen.lisDrag = 1; save(); } return first; };

  const BROAD = list('bird hat cap car shoe');         // never the one to leave out: "not the car" would be unfair beside a taxi, "not the bird" beside an owl
  /* "Tap all the animals, but not the dog." Two or three to tap, one that belongs with them but must be left alone, and others that do not belong. */
  function allBut() {
    const g = fresh(GROUPS, 'lisGroup'), no = pick(g.of.filter(id => !BROAD.includes(id))), yes = shuffle(g.of.filter(id => id !== no)).slice(0, 2 + rand(2));
    const items = shuffle([no, ...yes, ...shuffle(g.rest).slice(0, 5 - yes.length)]);
    return tapAll({ prompt: g.ask.replace('.', `, but not ${the(no)}.`), cheer: `Yes! You left out ${the(no)}.`, want: yes.map(id => items.indexOf(id)), items: items.map(id => ({ html: pic(id), name: the(id), wrong: thatIs(id) })) });
  }
  /* "If there is a cow, tap the ball. If there is no cow, tap the cup." The child has to look before the order means anything. No bird here (a duck is one too), and no bread (nobody says "a bread"). */
  function ifThere() {
    const [a, b, c, d, e] = apart(SIMPLE.filter(id => id !== 'bird' && id !== 'bread'), 5), there = rand(2), ok = there ? a : b, seen = `There is ${there ? an(c) : 'no ' + word(c)}`;
    return one({ prompt: `If there is ${an(c)}, tap ${the(a)}. If there is no ${word(c)}, tap ${the(b)}.`, praise: `Yes! ${seen}, so you tapped ${the(ok)}.`,
      items: shuffle([a, b, d, there ? c : e]).map(id => ({ html: pic(id), ok: id === ok, wrong: id === a || id === b ? `Look! ${seen}.` : thatIs(id) })) });
  }

  const followGame = {
    id: 'follow', name: 'Listen and do', art: pic('ear'), group: 'words', max: 10, age: 2, from: [0, 2, 4, 6], skill: 'Following spoken directions',
    together: ['Ask for two things from another room: "Bring me the spoon and the cup."', 'Play "Jumbo says": "Touch your nose, then clap your hands." Take turns giving the orders.', 'At tidy-up time, give one small job at a time: "Put the red car in the box."'],
    async play(lvl) {
      if (lvl < 2) return { mistakes: await asks(lvl + 2, () => {   // one step: two pictures, then three
        const set = apart(SIMPLE, lvl + 2), t = set.find(x => x !== lastOf.lisTap) || set[0]; lastOf.lisTap = t;
        return one({ prompt: `Tap ${the(t)}.`, praise: `Yes! ${cap(the(t))}!`, items: shuffle(set).map(id => ({ html: pic(id), ok: id === t, wrong: thatIs(id) })) });
      }) };
      if (lvl < 4) return { mistakes: await put(lvl === 3) };   // two key words, then three
      if (lvl === 8) return { mistakes: await allBut() };
      if (lvl === 9) return { mistakes: await asks(4, ifThere) };
      let items, steps;
      if (lvl === 5) {                                 // each step has a describing word, and the screen holds a wrong choice for it
        const toy = fresh(Object.keys(TOY), 'lisToy'), pet = fresh(SIZED, 'lisSized');
        const hues = pick(TWO).map(c => ({ html: TOY[toy](INK[c]), name: `the ${c} ${toy}` })), sizes = [[100, 'big'], [48, 'small']].map(([k, w]) => ({ html: sized(pet, k), name: `the ${w} ${word(pet)}` }));
        items = shuffle([...hues, ...sizes]); steps = shuffle([pick(hues), pick(sizes)]);
        items.forEach(it => { it.wrong = `That is ${it.name}.`; });
      } else {
        items = apart(SIMPLE, 4).map(id => ({ html: pic(id), name: the(id), wrong: thatIs(id) }));
        steps = shuffle(items).slice(0, lvl === 6 || lvl === 10 ? 3 : 2);
      }
      const [a, b, c] = steps.map(s => s.name), inOrder = `${a}, then ${b}${c ? `, then ${c}` : ''}`;
      /* level 7 turns on the order words: in two of the four sentences the thing said first is tapped second. Level 10 does the same with three steps */
      const prompt = lvl === 10 ? pick([`Tap ${b}, then ${c}. But first, tap ${a}.`, `Tap ${c} last. First, tap ${a}, then ${b}.`]) : lvl === 7 ? pick([`Before you tap ${b}, tap ${a}.`, `Tap ${b} after you tap ${a}.`, `Tap ${a} before you tap ${b}.`, `After you tap ${a}, tap ${b}.`]) : `Tap ${inOrder}.`;
      return { mistakes: await tapAll({ prompt, items, want: steps.map(s => items.indexOf(s)), ordered: true, cheer: `Yes! ${cap(inOrder)}.` }) };
    },
  };

  /* ---------- Where is it? ---------- */
  const PETS = list('dog cat duck rabbit sheep chick mouse penguin teddy monkey');   // whole animals, tall enough to be seen when they sit in a box
  const FLIERS = list('bird bee butterfly plane helicopter parrot'), SKY = list('cloud balloon sun moon');
  /* things with a front, every one drawn facing left: how far down its picture the wheels stand, and the middle and the height of its roof (in hundredths) */
  const RIDES = { car: [91, 62, 33], train: [91, 68, 22], truck: [94, 60, 23], tractor: [91, 55, 19], taxi: [92, 56, 27], auto: [94, 58, HOST ? 35 : 19], fireengine: [94, 27, 17], ambulance: [94, 68, 26] };
  /* a box and a table, either way round, with a gap between them */
  const home = (gap, bw = 44, tw = 60, m = 6) => {
    const flip = rand(2), b = box(flip ? m + tw + gap : m, bw, true), t = table(flip ? m : m + bw + gap, tw);
    return { w: 2 * m + bw + tw + gap, parts: [b, t], mid: (flip ? m + tw : m + bw) + gap / 2, flip,
      spots: [{ say: 'in the box', at: b.in }, { say: 'on the table', at: t.on }, { say: 'under the table', at: t.under }] };
  };
  /* The scene for a level, and the places in it. From level 3 the first place is the one for that level's new word. */
  function setUp(lvl) {
    if (lvl === 3) {                                   // next to
      const side = rand(2), t = table(side ? 46 : 6, 60);
      return { w: 112, parts: [t], spots: [{ say: 'next to the table', at: stand(side ? 24 : 88, FLOOR, 36) }, { say: 'on the table', at: t.on }, { say: 'under the table', at: t.under }] };
    }
    if (lvl === 4) {                                   // behind and in front of: only for a thing that has a front of its own
      const id = fresh(Object.keys(RIDES), 'lisRide'), [feet, rx, ry] = RIDES[id], flip = rand(2), s = 66, x = 42, y = FLOOR - s * feet / 100, o = the(id);
      const nose = stand(22, FLOOR, 34), tail = stand(128, FLOOR, 34), ends = shuffle([{ say: `in front of ${o}`, at: flip ? tail : nose }, { say: `behind ${o}`, at: flip ? nose : tail }]);
      return { w: 150, parts: [{ back: img(id, [x, y, s], flip), front: '' }], spots: [...ends, { say: `on ${o}`, at: stand(x + s * (flip ? 100 - rx : rx) / 100, y + s * ry / 100 + 1, 32) }] };
    }
    if (lvl === 6) {                                   // above and below: up in the sky, where nothing rests on anything
      const id = fresh(SKY, 'lisSky'), o = the(id), side = rand(2);
      return { w: 100, sky: true, parts: [{ back: img(id, [31, 31, 38]), front: '' }],
        spots: [...shuffle([{ say: `above ${o}`, at: [35, 0, 30] }, { say: `below ${o}`, at: [35, 70, 30] }]), { say: `next to ${o}`, at: [side ? 70 : 0, 35, 30] }] };
    }
    if (lvl === 9) {                                   // two tables, told apart by their colour (never yellow, which is lost against the land)
      const hues = shuffle(['blue', pick(['red', 'green'])]), ts = hues.map((c, k) => table(6 + k * 62, 54, INK[c], INK[c]));
      return { w: 128, parts: ts, spots: ts.flatMap((t, k) => ['on', 'under'].map(p => ({ say: `${p} the ${hues[k]} table`, at: t[p] }))) };
    }
    const h = home(lvl < 5 ? 6 : 42);
    if (lvl >= 5) h.spots.unshift({ say: h.flip ? 'between the table and the box' : 'between the box and the table', at: stand(h.mid, FLOOR, 36) });
    return h;
  }
  /* "Put the cat under the table." The animal is carried to one of the glowing places: by dragging, or by tapping it and then the place. */
  async function place(lvl) {
    const { w, parts, spots, sky } = setUp(lvl === 8 ? fresh([2, 3, 4, 6], 'lisNot') : lvl), two = lvl === 7 || lvl === 9;
    const pets = two ? apart(PETS, 2) : [fresh(sky ? FLIERS : PETS, sky ? 'lisFly' : 'lisPet')];
    /* level 2 asks for any place; later levels ask for the new word (or one of the new pair) three times in five, and for an older word the rest: never the same older place twice running */
    const from = lvl === 2 || lvl === 8 ? spots : rand(5) < 3 ? [spots[0]] : spots.slice(1), said = fresh(from.map(sp => sp.say), 'lisSpot');
    const goals = two ? shuffle(lvl === 7 ? spots.slice(1) : spots).slice(0, 2) : [spots.find(sp => sp.say === said)];
    /* level 8 says only where it does not go: two of the three places are ruled out, and the child works out the other one */
    const tell = i => lvl === 8 ? `${cap(spots.filter(sp => sp !== goals[i]).map(sp => 'not ' + sp.say).join(', and '))}! Put ${the(pets[i])} in the other place` : `Put ${the(pets[i])} ${goals[i].say}`, prompt = two ? `${tell(0)}, and ${the(pets[1])} ${goals[1].say}.` : tell(0) + '.';
    const wrap = el('div', 'lis-where fit'), tray = el('div', 'row'), room = el('div', 'lis-room'), view = el('div', '', scene(w, parts, [], !sky)), there = [];
    room.style.setProperty('--w', w); room.append(view); wrap.append(tray, room); stage.append(wrap);
    for (const sp of spots) {
      const [x, y, s] = sp.at; sp.n = el('div', 'lis-spot');
      sp.n.style.cssText = `left:${x / w * 100}%;top:${y}%;width:${s / w * 100}%;height:${s}%`; room.append(sp.n);
    }
    let mistakes = 0, tries = 0, left = pets.length, asking = S.age < 4, finish;
    const all = live(new Promise(r => { finish = r; }));
    const pieces = pets.map((id, i) => {
      const p = el('div', 'piece', pic(id)), goal = goals[i]; p.dataset.to = spots.indexOf(goal); tray.append(p);
      drag(p, pt => {
        const far = sp => { const c = centre(sp.n); return Math.hypot(pt.x - c.x, pt.y - c.y); };
        const sp = spots.filter(x => !x.full && inside(pt, x.n, 14)).sort((a, b) => far(a) - far(b))[0];
        if (!sp) return false;
        if (sp !== goal) {
          if (asking) { sfx.tap(); return false; }     // a wrong drop made while Jumbo was still saying it is play, not an answer
          mistakes++; sfx.bad(); wobble(sp.n); say(`That is ${sp.say}. ${tell(i)}.`);
          if (++tries >= 2) { goal.n.classList.add('lis-glow'); showHand({ path: [p, goal.n] }); }
          return false;
        }
        sp.full = true; sp.n.classList.add('lis-full'); there.push([id, sp.at]); view.innerHTML = scene(w, parts, there, !sky);
        p.remove(); tries = 0; left--; sfx.drop(); burst(sp.n);
        if (!left) finish();
        return true;
      });
      return p;
    });
    const next = () => { const k = pieces.findIndex(p => p.isConnected); return k < 0 ? null : { path: [pieces[k], goals[k].n] }; };
    ask(prompt).then(() => { asking = false; });
    coach(next, firstDrag());
    nudge(prompt, () => left, () => { const m = next(); if (m) m.path[1].classList.add('lis-glow'); });
    await all;
    for (const sp of spots) sp.n.classList.add('lis-full');   // the finished picture, with nothing left glowing
    await wait(500); sfx.good(); await say(`Yes! ${cap(pets.map((id, i) => `${the(id)} is ${goals[i].say}`).join(', and '))}.`);
    return Math.min(mistakes, 3);
  }

  const whereGame = {
    id: 'where', name: 'Where is it?', art: scene(100, [box(14, 72, true)], [['cat', box(14, 72, true).in]], false).replace('lis-scene', 'pic'), group: 'words', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Position words',
    together: ['Hide a teddy and give clues: "He is under the chair. He is behind the door."', 'At tidy-up time, say where each toy goes: in the box, on the shelf, next to the bed.', 'Take turns being the boss: "Stand behind me. Now sit between the cushions."'],
    async play(lvl) {
      /* with three places a guess is right one time in three, so a round with three places asks twice. Level 8 asks three times and level 9 twice */
      if (lvl > 1) return { mistakes: await asks(lvl === 7 ? 6 : lvl === 8 ? 2 : 3, () => place(lvl)) };
      return { mistakes: await asks(lvl + 2, () => {
        const id = fresh(PETS, 'lisPet'), name = word(id);
        let cards;                                     // the same animal in each picture: only where it is differs
        if (lvl) { const h = home(4, 40, 54, 3); cards = h.spots.map(sp => ({ say: sp.say, html: scene(h.w, h.parts, [[id, sp.at]]) })); }
        else cards = [['in', true], ['on', false]].map(([k, open]) => { const b = box(22, 56, open); return { say: `${k} the box`, html: scene(100, [b], [[id, b[k]]]) }; });
        const t = fresh(cards.map(c => c.say), 'lisSpot');
        return one({ prompt: `Which ${name} is ${t}?`, praise: `Yes! That ${name} is ${t}.`, cls: 'lis-rooms',
          items: shuffle(cards).map(c => ({ html: c.html, ok: c.say === t, wrong: `That ${name} is ${c.say}.` })) });
      }) };
    },
  };

  /* ---------- Clue hunt ---------- */
  const PLAIN = list('apple banana shoe hat ball book cup key spoon chair bed socks car toothbrush umbrella drum bread egg soap pencil');   // everyday things, offered as the wrong choices
  /* What things are for. Each row: the question; what Jumbo says of the answer; every picture that answers it; and the plain things never shown with it, because a child could fairly argue for them.
     Checked row by row against PLAIN: nothing that is left as a wrong choice can be said to answer the question. */
  const USES = [
    ['Which one do we eat?', 'We eat #.', 'apple banana bread egg carrot cake cookie orange', 'cup spoon soap toothbrush'],
    ['Which one do we drink?', 'We drink #.', 'milk juice', 'cup spoon soap apple banana bread egg'],
    ['Which one goes on your feet?', 'We put # on our feet.', 'shoe socks boot sandal', 'ball'],
    ['Which one goes on your head?', 'We put # on our head.', 'hat cap', 'umbrella'],
    ['Which one do we sleep in?', 'We sleep in #.', 'bed', 'chair car'],
    ['Which one do we sit on?', 'We sit on #.', 'chair sofa', 'bed car ball drum book'],
    ['Which one do we read?', 'We read #.', 'book', ''],
    ['Which one cleans your teeth?', 'We clean our teeth with #.', 'toothbrush', 'apple soap cup spoon'],
    ['Which one do we kick?', 'We kick #.', 'ball', 'shoe socks apple egg drum'],
    ['Which one do we ride in?', 'We ride in #.', 'car auto taxi', ''],
    ['Which one do we wash with?', 'We wash our hands with #.', 'soap', 'cup toothbrush'],
    ['Which one opens the door?', 'We open the door with #.', 'key', ''],
    ['Which one do we eat with?', 'We eat with #.', 'spoon', 'apple banana bread egg cup toothbrush'],
    ['Which one do we draw with?', 'We draw with #.', 'pencil crayon', 'book'],
    ['Which one is for the rain?', '# keeps us dry in the rain.', 'umbrella', 'hat car shoe'],
  ].map(([q, fact, ok, never]) => ({ q, fact, ok: list(ok), never: list(never) }));

  /* What is plainly true of each picture | what could be argued either way. A picture is only shown beside a clue when its answer to that clue is a plain yes or a plain no.
     Every picture was looked at: the colours are those of the drawings (the car is red; the ball is blue and white, so it has no colour here). */
  const FACTS = Object.fromEntries(Object.entries({
    dog: 'animal legs4 | orange yellow', cat: 'animal legs4 | orange yellow stripes', cow: 'animal legs4 | grey pink', horse: 'animal legs4 | orange', sheep: 'animal legs4 | grey round',
    pig: 'animal legs4 pink | red', elephant: 'animal legs4 grey | blue', mouse: 'animal legs4 grey | pink', tiger: 'animal legs4 stripes orange | red long', zebra: 'animal legs4 stripes | grey',
    rabbit: 'animal legs4 | grey pink purple', turtle: 'animal legs4 green | water round yellow stripes', duck: 'animal wings | fly water green grey yellow', bird: 'animal wings fly | red pink',
    owl: 'animal wings fly | orange round', parrot: 'animal wings fly | red pink blue yellow green stripes', bee: 'wings fly stripes | animal yellow orange round', butterfly: 'wings fly | animal orange red purple stripes',
    fish: 'water blue | animal stripes round', whale: 'water blue | animal grey round long', snake: 'animal green | long stripes water blue round', chick: 'animal yellow | wings fly orange round',
    apple: 'fruit red | round pink purple', banana: 'fruit yellow long |', orange: 'fruit orange round | yellow', grapes: 'fruit purple | round blue', strawberry: 'fruit red | pink round',
    lemon: 'fruit yellow | round long', cherries: 'fruit red | round pink', carrot: 'orange long | green stripes', broccoli: 'green | round', tree: 'green | round',
    car: 'wheels red | pink', fireengine: 'wheels red | long stripes yellow', taxi: 'wheels yellow | stripes orange', tractor: 'wheels green |', cycle: 'wheels | red pink', bus: 'wheels | yellow orange long stripes',
    train: 'wheels | red long yellow grey stripes', plane: 'wings fly | wheels long blue grey', sun: 'yellow round | orange', ball: 'round | blue stripes', balloon: 'red | round fly pink',
  }).map(([id, s]) => [id, s.split('|').map(x => x.trim().split(' '))]));
  const TELL = { animal: ['is an animal', 'is not an animal'], fruit: ['is a fruit', 'is not a fruit'], wheels: ['has wheels', 'has no wheels'], wings: ['has wings', 'has no wings'], legs4: ['has four legs', 'does not have four legs'],
    stripes: ['has stripes', 'has no stripes'], long: ['is long', 'is not long'], round: ['is round', 'is not round'], fly: ['can fly', 'cannot fly'], water: ['lives in water', 'does not live in water'] };
  const COLOURS = list('red yellow green orange grey pink blue purple');
  for (const c of COLOURS) TELL[c] = [`is ${c}`, `is not ${c}`];
  const ORDER = Object.keys(TELL);                     // the order clues are said in: the kind of thing first, its sound last
  const TURNED = list('wings stripes fly red yellow green orange');   // clues that can be said with a "not"
  const NOISE = Object.fromEntries(SOUNDS), VOICED = list('cow dog cat duck sheep pig bee');   // "It says moo." No other picture here could be said to make one of these sounds
  const many = verb => verb.replace(/^(is|has|does|lives|says)\b/, m => ({ is: 'are', has: 'have', does: 'do', lives: 'live', says: 'say' })[m]);
  /* A riddle: k clues that only one picture fits, and three other pictures that each fit some of the clues.
     No clue gives the answer away alone: another picture fits it too (but for a sound, which only one animal makes). With a "not", one picture is ruled out by it; with two, each rules out a picture that nothing else does.
     ponytail: found by drawing clues at random and checking them, up to 500 times; tools/bot-listen.js makes 4,000 riddles and checks that each comes out with one answer. */
  function riddle(k, not) {
    const all = Object.keys(FACTS);
    for (let n = 0; n < 500; n++) {
      const t = pick(all);
      if (t === lastOf.lisRiddle) continue;
      const holds = (tag, id) => tag === 'says' ? id === t : FACTS[id][0].includes(tag) ? true : FACTS[id][1].includes(tag) ? null : false;
      const clues = shuffle([...FACTS[t][0], ...(not < 2 && VOICED.includes(t) ? ['says'] : [])]).slice(0, k - not).map(tag => ({ tag }));
      const hue = clues.some(c => COLOURS.includes(c.tag));   // "It is red. It is not yellow." would say nothing new
      for (const tag of shuffle(TURNED).filter(x => holds(x, t) === false && !(hue && COLOURS.includes(x))).slice(0, not)) clues.push({ tag, not: true });
      if (clues.length < k) continue;
      const fits = (c, id) => { const h = holds(c.tag, id); return h === null ? null : h !== !!c.not; };   // null: could be argued, so that picture stays away
      const score = id => clues.filter(c => fits(c, id)).length, lures = [];
      const pool = shuffle(all.filter(id => id !== t && clues.every(c => fits(c, id) !== null) && score(id) > 0 && score(id) < k)).sort((x, y) => score(y) - score(x));   // the nearest misses first
      const add = test => { const id = pool.find(x => !lures.includes(x) && test(x)); if (id) lures.push(id); return id; };
      if (clues.some(c => c.tag !== 'says' && !lures.some(id => fits(c, id)) && !add(id => fits(c, id)))) continue;
      const out = (c, id) => !fits(c, id) && (not < 2 || score(id) === k - 1);
      if (clues.some(c => c.not && !lures.some(id => out(c, id)) && !add(id => out(c, id)))) continue;
      while (lures.length < 3 && add(() => true));
      if (lures.length !== 3) continue;
      lastOf.lisRiddle = t;
      const said = clues.slice().sort((x, y) => ORDER.indexOf(x.tag) - ORDER.indexOf(y.tag) + (x.tag === 'says') * 99 - (y.tag === 'says') * 99);
      const words = (c, yes) => c.tag === 'says' ? `${yes ? 'says' : 'does not say'} ${NOISE[t]}` : TELL[c.tag][yes ? 0 : 1];
      return { t, lures, clues: said.map(c => `It ${words(c, !c.not)}.`), fits: id => clues.every(c => fits(c, id) === true),
        why: id => { const c = said.find(x => !fits(x, id)), v = words(c, !!c.not); return `${cap(the(id))} ${MANY.includes(id) ? many(v) : v}.`; } };
    }
  }
  /* groups to find all of. Only plain members are asked for, and nothing a child could argue into the group is ever shown beside them
     (no tomato with the fruit, no bird or toy animal with the animals, no aeroplane with the wheels, no bag with the clothes, no animal or drink with the food, no duck or balloon with the fliers). */
  const GROUPS = [
    ['Tap all the fruit.', 'You found all the fruit.', 'apple banana orange grapes strawberry mango watermelon pineapple lemon cherries', 'dog cat car bus ball book shoe hat bread egg carrot cup chair key'],
    ['Tap all the animals.', 'You found all the animals.', 'dog cat cow horse sheep pig elephant rabbit tiger monkey mouse', 'car bus apple banana ball book shoe hat cup chair key bed tree drum'],
    ['Tap all the things with wheels.', 'They all have wheels.', 'car bus train cycle truck tractor scooter auto taxi', 'dog cat apple banana ball book shoe hat cup bed key tree fish spoon'],
    ['Tap all the things we wear.', 'We wear them all.', 'shirt dress coat shoe socks hat cap gloves scarf boot', 'dog cat apple banana ball book cup chair key car spoon drum egg bed'],
    ['Tap all the things we eat.', 'We eat them all.', 'apple banana bread egg cake carrot cookie rice orange mango', 'car bus ball book shoe hat chair key bed socks drum umbrella pencil'],
    ['Tap all the things that can fly.', 'They can all fly.', 'bird bee butterfly plane helicopter owl parrot', 'dog cat cow fish car bus apple banana ball book shoe chair tree bed'],
  ].map(([ask, done, of, rest]) => ({ ask, done, of: list(of), rest: list(rest) }));

  /* Real sizes, smallest first, in steps that nobody could argue about. The pictures are all drawn the same size, so the child has to think of the real thing. */
  const SIZES = [['ant bee ladybird', 'mouse chick frog', 'cat rabbit duck', 'cow horse tiger zebra', 'elephant', 'whale'],
    ['key crayon ring', 'cup shoe book', 'chair bed sofa cycle', 'car taxi auto', 'bus house', 'castle mountain']].map(row => row.map(list));
  /* "It is bigger than a cat. It is smaller than an elephant." One picture fits, and at least one wrong picture fits each half. */
  function between() {
    const row = fresh(SIZES, 'lisSizes'), [lo, hi] = pick([[1, 3], [1, 4], [2, 4]]), low = pick(row[lo]), high = pick(row[hi]), t = fresh(row.slice(lo + 1, hi).flat(), 'lisSize');
    const small = shuffle(row.slice(0, lo).flat()), big = shuffle(row.slice(hi + 1).flat()), lures = [small.pop(), big.pop()];
    lures.push(pick([...small, ...big]));
    return { t, lures, low, high, q: `It is bigger than ${an(low)}. It is smaller than ${an(high)}.`, why: id => `${cap(the(id))} is not ${small.includes(id) || id === lures[0] ? 'bigger than ' + an(low) : 'smaller than ' + an(high)}.` };
  }

  const cluesGame = {
    id: 'clues', name: 'Clue hunt', art: pic('magnifier'), group: 'words', max: 9, age: 2, from: [0, 1, 3, 5], skill: 'Describing words and clues',
    together: ['Play "I spy" with clues, not letters: "I spy something we eat. It is yellow."', 'In the kitchen, hold things up and ask, "What do we do with this?"', 'Hide a toy in a bag and take turns to describe it, for the other to guess: its colour, its size, what it does.'],
    async play(lvl) {
      if (lvl < 3) return { mistakes: await asks(lvl + 2, () => {   // what a thing is for: two, three, then four pictures
        const u = fresh(USES, 'lisUse'), t = pick(u.ok), lures = shuffle(PLAIN.filter(id => !u.ok.includes(id) && !u.never.includes(id))).slice(0, lvl + 1);
        return one({ prompt: u.q, praise: `Yes! ${cap(u.fact.replace('#', the(t)))}`, items: shuffle([t, ...lures]).map(id => ({ html: pic(id), ok: id === t, wrong: thatIs(id) })) });
      }) };
      if (lvl === 4) return { mistakes: await asks(4, () => {   // two describing words, and both are needed: each wrong picture shares one of them with the answer, or neither
        const toy = fresh(Object.keys(TOY), 'lisToy');
        const set = pick(TWO).flatMap(c => [['big', 100], ['small', 52]].map(([w, k]) => ({ name: `the ${w} ${c} ${toy}`, html: scaled(TOY[toy](INK[c]), k) }))), t = pick(set);
        return one({ prompt: `Tap ${t.name}.`, praise: `Yes! ${cap(t.name)}!`, items: shuffle(set).map(x => ({ html: x.html, ok: x === t, wrong: `That is ${x.name}.` })) });
      }) };
      if (lvl === 5) {                                 // every one of a group, from six pictures
        const g = fresh(GROUPS, 'lisGroup'), n = 2 + rand(3), items = shuffle([...shuffle(g.of).slice(0, n), ...shuffle(g.rest).slice(0, 6 - n)]);
        return { mistakes: await tapAll({ prompt: g.ask, cheer: `Yes! ${g.done}`, want: items.flatMap((id, i) => g.of.includes(id) ? [i] : []), items: items.map(id => ({ html: pic(id), name: the(id), wrong: thatIs(id) })) }) };
      }
      if (lvl === 9) return { mistakes: await asks(4, () => {
        const r = between();
        return one({ prompt: `${r.q} Which one is it?`, praise: `Yes! ${cap(the(r.t))} is bigger than ${an(r.low)}, and smaller than ${an(r.high)}.`, items: shuffle([r.t, ...r.lures]).map(id => ({ html: pic(id), ok: id === r.t, wrong: r.why(id) })) });
      }) };
      return { mistakes: await asks(4, () => {         // two clues, three clues, three clues with a "not", three clues with two of them
        const r = riddle(lvl === 3 ? 2 : 3, Math.max(0, lvl - 6));
        return one({ prompt: `${r.clues.join(' ')} Which one is it?`, praise: `Yes! ${cap(the(r.t))}!`, items: shuffle([r.t, ...r.lures]).map(id => ({ html: pic(id), ok: id === r.t, wrong: id === r.t ? '' : r.why(id) })) });
      }) };
    },
  };

  /* ---------- Story time ----------
     A story: what Jumbo tells (sentences parted by |); the pictures that come with each sentence, never the answer itself; the question; the picture that answers it;
     what Jumbo says when it is found (left out: the last sentence again); pictures never offered as a wrong answer, because a child could argue for them; and, for some, wrong answers to prefer.
     The wrong answers always come from the other stories of the same kind. */
  const TALES = {
    what: [                                            // one sentence. Another food is offered beside a food, so the story has to be listened to
      ['The dog ate a bone.', 'dog', 'What did the dog eat?', 'bone', '', '', 'banana carrot apple cheese'],
      ['The monkey ate a banana.', 'monkey', 'What did the monkey eat?', 'banana', '', '', 'bone carrot apple cheese'],
      ['The rabbit ate a carrot.', 'rabbit', 'What did the rabbit eat?', 'carrot', '', '', 'banana apple cheese bone'],
      ['The elephant ate an apple.', 'elephant', 'What did the elephant eat?', 'apple', '', '', 'banana carrot cheese bone'],
      ['The mouse ate some cheese.', 'mouse', 'What did the mouse eat?', 'cheese', '', '', 'banana carrot apple bone'],
      ['The baby drank some milk.', 'baby', 'What did the baby drink?', 'milk'],
      ['The girl kicked a ball.', 'girl', 'What did the girl kick?', 'ball'],
      ['The boy rode a cycle.', 'boy', 'What did the boy ride?', 'cycle'],
      ['The cat found a key.', 'cat', 'What did the cat find?', 'key', '', '', 'ball hat book'],
      ['Teddy put on a hat.', 'teddy', 'What did Teddy put on?', 'hat'],
      ['The man read a book.', 'man', 'What did the man read?', 'book'],
      ['The duck saw a fish.', 'duck', 'What did the duck see?', 'fish', '', '', 'key ball kite'],
    ],
    who: [                                             // one sentence
      ['The monkey took the ball.', 'ball', 'Who took the ball?', 'monkey'],
      ['The dog found the key.', 'key', 'Who found the key?', 'dog'],
      ['The cat drank the milk.', 'milk', 'Who drank the milk?', 'cat'],
      ['The baby hugged the teddy.', 'teddy', 'Who hugged the teddy?', 'baby'],
      ['The girl flew the kite.', 'kite', 'Who flew the kite?', 'girl'],
      ['The boy rode the cycle.', 'cycle', 'Who rode the cycle?', 'boy'],
      ['The rabbit ate the apple.', 'apple', 'Who ate the apple?', 'rabbit'],
      ['The elephant sat on the chair.', 'chair', 'Who sat on the chair?', 'elephant'],
      ['The duck swam in the bath.', 'bathtub', 'Who swam in the bath?', 'duck'],
      ['The bird sat in the tree.', 'tree', 'Who sat in the tree?', 'bird'],
      ['The mouse hid in the shoe.', 'shoe', 'Who hid in the shoe?', 'mouse'],
      ['The lion wore the hat.', 'hat', 'Who wore the hat?', 'lion'],
      ['The cow ate the cake.', 'cake', 'Who ate the cake?', 'cow'],
    ],
    where: [                                           // two sentences
      ['The boy has a bucket.|He is going to the beach.', 'boy bucket', 'Where is the boy going?', 'beach'],
      ['The girl has her bag.|She is going to school.', 'girl bag', 'Where is the girl going?', 'school'],
      ['Teddy is very sleepy.|He gets into bed.', 'teddy', 'Where is Teddy now?', 'bed'],
      ['The duck is all muddy.|It jumps into the bath.', 'duck', 'Where is the duck now?', 'bathtub'],
      ['The cat saw a big dog.|The cat ran up the tree.', 'cat dog', 'Where did the cat go?', 'tree'],
      ['The man feels sick.|He goes to the hospital.', 'man', 'Where does the man go?', 'hospital'],
      ['Mummy needs some bread.|She goes to the shop.', 'woman bread', 'Where does Mummy go?', 'shop'],
      ['The princess has a crown.|She lives in a castle.', 'princess crown', 'Where does the princess live?', 'castle'],
      ['The rocket goes up and up.|It lands on the moon.', 'rocket', 'Where does the rocket land?', 'moon'],
      ['The mouse saw the cat.|The mouse hid in the box.', 'mouse cat', 'Where did the mouse hide?', 'box'],
      ['The bird laid an egg.|The egg is in the nest.', 'bird egg', 'Where is the egg?', 'nest', '', 'tree'],
    ],
    happened: [                                        // two sentences: what happened is told in the second
      ['The boy was running fast.|He fell and hurt his head.', 'boy', 'What happened to the boy?', 'hurt', '', 'crying sick'],
      ['The girl lost her teddy.|She cried and cried.', 'girl teddy', 'What did the girl do?', 'crying', '', 'hurt sick'],
      ['The clown sat on a cake.|The baby laughed and laughed.', 'clown cake|baby', 'What did the baby do?', 'laughing'],
      ['The egg was in the nest.|Crack! A chick came out.', 'nest', 'What happened to the egg?', 'hatching'],
      ['The rose had no water.|It went all floppy.', 'rose', 'What happened to the rose?', 'wilted'],
      ['The boy planted a seed.|A little plant grew.', 'boy', 'What happened to the seed?', 'seedling'],
      ['The dog played all day.|Then he went to sleep.', 'dog ball', 'What did the dog do in the end?', 'sleepy'],
      ['It rained, and then the sun came out.|A rainbow came out too.', 'rain sun', 'What else came out in the sky?', 'rainbow'],
      ['It snowed all night.|The children made a snowman.', 'snowcloud|boy girl', 'What did the children make?', 'snowman'],
      ['The girl blew and blew.|She made lots of bubbles.', 'girl', 'What did the girl make?', 'bubbles'],
      ['The man ate too many sweets.|Then he felt sick.', 'man candy', 'What happened to the man?', 'sick', '', 'hurt crying'],
    ],
    why: [                                             // the reason is not told: it has to be worked out
      ['Teddy has an umbrella.', 'teddy umbrella', 'Why does Teddy have an umbrella?', 'rain', 'It is raining.', 'sun snowman beach'],
      ['The girl puts on her sunglasses.', 'girl sunglasses', 'Why does she put on her sunglasses?', 'sun', 'The sun is very bright.', 'snowman beach'],
      ['The boy puts on his coat and his gloves.', 'boy coat gloves', 'Why does he put them on?', 'snowman', 'It is cold and snowy.', 'rain moon'],
      ['Mummy says shh, and walks on tiptoe.', 'woman shush', 'Why is Mummy so quiet?', 'sleepy', 'Somebody is sleeping.', 'moon bed sick'],
      ['The boy switches on the light.', 'boy bulb', 'Why does he switch on the light?', 'moon', 'It is dark. It is night.', 'sleepy bed rain'],
      ['The fire engine is going very fast.', 'fireengine', 'Why is the fire engine going so fast?', 'fire', 'There is a fire.'],
      ['The girl goes to see the doctor.', 'girl doctor', 'Why does she go to the doctor?', 'sick', 'She feels sick.', 'bed'],
      ['The girl takes her bucket and her swimsuit.', 'girl bucket swimsuit', 'Why does she take them?', 'beach', 'She is going to the beach.', 'sun'],
      ['The snowman is getting smaller and smaller.', 'snowman', 'Why is the snowman getting smaller?', 'sun', 'The hot sun is melting it.', 'fire rain'],
      ['The boy puts on his pyjamas and brushes his teeth.', 'boy toothbrush', 'Why does he do that?', 'bed', 'It is time for bed.', 'moon sleepy'],
      ['The cat runs up the tree very fast.', 'cat tree', 'Why does the cat run up the tree?', 'dog', 'A dog is coming.', 'fire rain'],
      ['The girl puts on her boots and takes her umbrella.', 'girl boot umbrella', 'Why does she do that?', 'rain', 'It is raining.', 'snowman sun beach'],
    ],
    next: [                                            // what comes next is not told either
      ['The sky is full of dark clouds.', 'cloud', 'What happens next?', 'rain', 'It rains.', 'snowman rainbow moon'],
      ['The boy planted a seed.|He gave it water every day.', 'boy|water', 'What happens next?', 'seedling', 'A little plant grows.'],
      ['The egg was warm in the nest.|It began to crack.', 'nest', 'What happens next?', 'hatching', 'A chick comes out.', 'butterfly'],
      ['Teddy yawned a big yawn.|He got into bed.', 'teddy|bed', 'What happens next?', 'sleepy', 'Teddy goes to sleep.', 'moon sick'],
      ['The girl was all muddy.|Mummy filled the bath.', 'girl|woman', 'What happens next?', 'bathing', 'The girl has a bath.', 'swimmer'],
      ['It rained and rained.|Then the sun came out.', 'rain|sun', 'What do we see in the sky next?', 'rainbow', 'We see a rainbow.', 'moon seedling'],
      ['The caterpillar ate and ate.|Then it slept inside a cocoon.', 'caterpillar', 'What happens next?', 'butterfly', 'A butterfly comes out.', 'hatching sleepy'],
      ['The sun went down.|The sky got dark.', 'sun', 'What do we see in the sky next?', 'moon', 'We see the moon.', 'sleepy rainbow rain'],
      ['The girl put on her swimsuit.|She walked to the pool.', 'girl swimsuit', 'What happens next?', 'swimmer', 'She goes for a swim.', 'bathing'],
      ['The snow fell all night.|The children rolled big balls of snow.', 'snowcloud|boy girl', 'What happens next?', 'snowman', 'They make a snowman.', 'rain'],
      ['The man was running fast.|He did not see the banana skin.', 'runner|banana', 'What happens next?', 'hurt', 'He slips and gets hurt.', 'sick'],
      ['The rose was out in the hot sun.|Nobody gave it any water.', 'rose|sun', 'What happens next?', 'wilted', 'The rose goes all floppy.', 'seedling rain'],
      ['The boy ate sweets all day long.|He ate more and more.', 'boy candy', 'What happens next?', 'sick', 'He feels sick.', 'hurt'],
    ],
  };
  /* three sentences, told with no pictures, and two questions: [kind, question, answer, what Jumbo says, never offered, to prefer]. The first question never gives away the second. */
  const LONG = [
    ['The monkey went to the beach.|He took his ball.|He played in the sand all day.', ['who', 'Who went to the beach?', 'monkey', 'The monkey went to the beach.'], ['what', 'What did the monkey take?', 'ball', 'He took his ball.']],
    ['The girl went to the shop.|She bought an apple.|She ate it on the way home.', ['where', 'Where did the girl go?', 'shop', 'She went to the shop.'], ['what', 'What did she buy?', 'apple', 'She bought an apple.', '', 'banana carrot cheese cake']],
    ['The cat was very sleepy.|She looked for a soft place.|She went to sleep in the box.', ['who', 'Who was very sleepy?', 'cat', 'The cat was very sleepy.'], ['where', 'Where did the cat go to sleep?', 'box', 'She went to sleep in the box.']],
    ['The boy went to school.|He took a book in his bag.|He read it to his teacher.', ['where', 'Where did the boy go?', 'school', 'He went to school.'], ['what', 'What did the boy take in his bag?', 'book', 'He took a book.']],
    ['The rabbit was hungry.|He found a carrot.|He ate it under the tree.', ['what', 'What did the rabbit find?', 'carrot', 'He found a carrot.', '', 'apple banana cheese'], ['where', 'Where did the rabbit eat it?', 'tree', 'He ate it under the tree.']],
    ['The duck had a new hat.|The wind blew it away.|The cow found it in the field.', ['what', 'What did the duck have?', 'hat', 'The duck had a new hat.'], ['who', 'Who found the hat?', 'cow', 'The cow found it.', 'duck']],
    ['Teddy was all dirty.|Mummy put him in the bath.|Then she gave him some milk.', ['where', 'Where did Mummy put Teddy?', 'bathtub', 'She put him in the bath.'], ['what', 'What did Mummy give Teddy?', 'milk', 'She gave him some milk.']],
    ['The elephant found a key.|The key opened the castle door.|Inside there was a big cake.', ['who', 'Who found a key?', 'elephant', 'The elephant found a key.'], ['what', 'What was inside the castle?', 'cake', 'There was a big cake.', 'key']],
    ['The mouse took some cheese.|The cat ran after him.|The mouse hid under the bed.', ['what', 'What did the mouse take?', 'cheese', 'He took some cheese.', '', 'apple banana carrot cake'], ['where', 'Where did the mouse hide?', 'bed', 'He hid under the bed.']],
    ['The baby woke up in the night.|She looked out of the window.|She saw the moon.', ['who', 'Who woke up in the night?', 'baby', 'The baby woke up.'], ['what', 'What did the baby see?', 'moon', 'She saw the moon.']],
    ['The lion had a birthday.|The dog gave him a kite.|They flew it at the beach.', ['what', 'What did the dog give the lion?', 'kite', 'The dog gave him a kite.'], ['where', 'Where did they fly it?', 'beach', 'They flew it at the beach.']],
  ].map(([tell, ...qs]) => ({ tell: tell.split('|'), show: [], qs: qs.map(([kind, q, a, yes, not = '', near = '']) => ({ kind, q, a, yes, not: list(not), near: list(near) })) }));
  for (const kind in TALES) TALES[kind] = TALES[kind].map(([tell, show, q, a, yes, not = '', near = '']) => {
    const lines = tell.split('|');
    return { tell: lines, show: show.split('|').map(list), qs: [{ kind, q, a, yes: yes || lines[lines.length - 1], not: list(not), near: list(near) }] };
  });
  /* three things that happen one after another, told with no pictures and then put in order. The order cannot be guessed: only the story says it. [the story, its three pictures] */
  const ORDERED = [
    ['The girl ate a mango.|Then she flew her kite.|Then she had a bath.', 'mango kite bathtub'],
    ['The boy kicked his ball.|Then he read a book.|Then he drank some milk.', 'ball book milk'],
    ['The monkey rode on a bus.|Then he ate a banana.|Then he played a drum.', 'bus banana drum'],
    ['The baby slept in her bed.|Then she ate some bread.|Then she played with a balloon.', 'bed bread balloon'],
    ['The elephant sat on a chair.|Then he ate an apple.|Then he put on a hat.', 'chair apple hat'],
    ['The cat hid in a box.|Then she saw a fish.|Then she ran up a tree.', 'box fish tree'],
    ['The man fed the cow.|Then he drove his tractor.|Then he ate a carrot.', 'cow tractor carrot'],
    ['The rabbit found a key.|Then he opened his umbrella.|Then he ate some cake.', 'key umbrella cake'],
    ['The dog jumped on the sofa.|Then he hid a shoe.|Then he ran to the car.', 'sofa shoe car'],
    ['The duck saw a boat.|Then she met a frog.|Then she sat on a book.', 'boat frog book'],
    ['Teddy rode his cycle.|Then he ate a biscuit.|Then he put on his socks.', 'cycle cookie socks'],
    ['The mouse ate some cheese.|Then he saw a train.|Then he sat on a flower.', 'cheese train flower'],
  ].map(([tell, pics]) => ({ tell: tell.split('|'), pics: list(pics) }));
  const TOLD = [...Object.values(TALES).flat(), ...LONG], FOLK = list('baby boy girl man woman'), BUILT = list('school hospital shop castle');
  /* every answer of a kind, from all the stories: the wrong answers are drawn from these. People are left out (their faces are too alike to choose between). */
  const ANSWERS = kind => [...new Set(TOLD.flatMap(t => t.qs).filter(q => q.kind === kind).map(q => q.a))].filter(id => !FOLK.includes(id));
  /* two wrong answers for a question. Nothing the story showed, nothing arguable, and never two buildings side by side (a school and a hospital are hard to tell apart) */
  function others(t, q) {
    const twin = (a, b) => BUILT.includes(a) && BUILT.includes(b);
    const ok = shuffle(ANSWERS(q.kind).filter(id => id !== q.a && !q.not.includes(id) && !t.show.flat().includes(id) && !t.qs.some(x => x.a === id) && !twin(id, q.a)));
    const first = ok.find(id => q.near.includes(id)) || ok[0];
    return [first, ok.find(id => id !== first && !twin(id, first))];
  }
  /* what Jumbo says of a picture that was tapped by mistake, where "That is the ..." would not do */
  const SEEN = { hurt: 'That is someone who got hurt.', crying: 'That is someone crying.', laughing: 'That is someone laughing.', sleepy: 'That is someone sleeping.', sick: 'That is someone who feels sick.',
    hatching: 'That is a chick coming out of its egg.', wilted: 'That is a floppy flower.', seedling: 'That is a little plant.', bubbles: 'Those are bubbles.', rain: 'That is rain.', fire: 'That is a fire.',
    bathing: 'That is someone in the bath.', swimmer: 'That is someone swimming.', rainbow: 'That is a rainbow.', snowman: 'That is a snowman.', butterfly: 'That is a butterfly.' };
  async function tellTale(t, hidden) {
    const strip = el('div', 'lis-tale fit'); stage.append(strip);
    lastAsk = '';                                      // "say it again" must not cut into the story with an old question
    if (hidden) strip.append(el('div', 'lis-told lis-listen', pic('ear')));
    for (const [i, line] of t.tell.entries()) {
      if (!hidden) for (const id of t.show[i] || []) strip.append(el('div', 'lis-told', pic(id)));
      await say(line); await wait(300);
    }
  }
  async function question(t, q) {
    const done = one({ prompt: q.q, praise: `Yes! ${q.yes}`, items: shuffle([q.a, ...others(t, q)]).map(id => ({ html: pic(id), ok: id === q.a, wrong: `${SEEN[id] || thatIs(id)} ${t.tell.join(' ')}` })) });
    lastAsk = `${t.tell.join(' ')} ${q.q}`;            // "say it again" tells the whole story again
    return done;
  }

  const storyGame = {
    id: 'story', name: 'Story time', art: pic('openbook'), group: 'words', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Listening to a short story',
    together: ['After a bedtime story, ask one question: "Who was hiding?" or "Where did they go?"', 'Stop a story part-way and ask, "What do you think happens next?"', 'Tell a three-sentence story about your day, then ask your child to tell you one.'],
    async play(lvl) {
      if (lvl === 7) {                                 // one story, two questions
        const t = fresh(LONG, 'lisLong'); await tellTale(t, true);
        const first = await question(t, t.qs[0]); await wait(300);
        return { mistakes: Math.min(first + await question(t, t.qs[1]), 3) };
      }
      if (lvl === 8) return { mistakes: await asks(3, async () => {   // tell it back: what came first, next and last
        const t = fresh(ORDERED, 'lisOrder'), story = t.tell.join(' '), [a, b, c] = t.pics.map(the), items = shuffle(t.pics), prompt = 'What came first? What came next? What came last? Tap them in order.';
        await tellTale(t, true);
        const done = tapAll({ prompt, items: items.map(id => ({ html: pic(id), name: the(id) })), want: t.pics.map(id => items.indexOf(id)), ordered: true, notYet: `Not yet. Listen again. ${story}`, cheer: `Yes! First ${a}, then ${b}, then ${c}.` });
        lastAsk = `${story} ${prompt}`;                // "say it again" tells the whole story again
        return done;
      }) };
      const kind = list('what who where happened why next')[lvl];
      /* three answers to choose from, so a round tells two stories: one lucky tap must not earn a star */
      return { mistakes: await asks(3, async () => { const t = fresh(kind ? TALES[kind] : LONG, 'lisTale'); await tellTale(t, !kind); return question(t, kind ? t.qs[0] : pick(t.qs)); }) };
    },
  };

  GAMES.push(followGame, whereGame, cluesGame, storyGame);
  /* every picture these games can name aloud, and every picture they show */
  const NAMED = [...SIMPLE, ...THINGS, ...SIZED, ...Object.keys(PLACE), ...PETS, ...FLIERS, ...SKY, ...Object.keys(RIDES), ...PLAIN, ...USES.flatMap(u => u.ok), ...Object.keys(FACTS), ...GROUPS.flatMap(g => [...g.of, ...g.rest]), ...SIZES.flat(2), ...ORDERED.flatMap(t => t.pics),
    ...TOLD.flatMap(t => t.qs.map(q => q.a)).filter(id => !SEEN[id])];
  const USED = ['ear', 'magnifier', 'openbook', ...NAMED.filter(id => id !== 'box'), ...TOLD.flatMap(t => [...t.show.flat(), ...t.qs.map(q => q.a)])];
  for (const id of new Set(USED)) if (!ALL_PICS.includes(id)) ALL_PICS.push(id);
  for (const id in SAID) if (!WORD[id]) WORD[id] = SAID[id];
  storyGame.checks = { riddle, between, sizes: SIZES, others, told: TOLD, ordered: ORDERED, named: NAMED };   // what tools/bot-listen.js checks before it plays
})();
