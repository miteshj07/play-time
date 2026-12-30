'use strict';
/* Play Time pack "think": Odd one out, Spot the difference, What comes first? and What goes together?
   Every set of pictures below was looked at and checked by hand: a question is only asked when a parent would agree with the answer at a glance. */
(() => {
  const list = s => s.split(' ');
  /* how the pictures that are new to the app are said aloud */
  const SAY = { plate: 'plate', pan: 'pan', pot: 'pot', bowl: 'bowl', teapot: 'teapot', shower: 'shower', crab: 'crab', octopus: 'octopus', shark: 'shark',
    guitar: 'guitar', violin: 'violin', trumpet: 'trumpet', piano: 'piano', flute: 'flute', saxophone: 'saxophone', banjo: 'banjo',
    hammer: 'hammer', wrench: 'spanner', saw: 'saw', screwdriver: 'screwdriver', eagle: 'eagle', swan: 'swan', flamingo: 'flamingo', seal: 'seal',
    onion: 'onion', peach: 'peach', kiwi: 'kiwi', melon: 'melon', speedboat: 'speedboat', snail: 'snail',
    hatching: 'hatching chick', hen: 'hen', caterpillar: 'caterpillar', seedling: 'seedling', sunflower: 'sunflower', plant: 'plant', wilted: 'wilted flower',
    baby: 'baby', girl: 'girl', woman: 'woman', oldwoman: 'grandma', sandwich: 'sandwich', popcorn: 'popcorn', brick: 'bricks', crane: 'building site',
    snowcloud: 'snow cloud', yarn: 'wool', pizza: 'pizza',
    babybottle: 'bottle', lock: 'lock', railway: 'track', goal: 'goal', nest: 'nest', honey: 'honey', bone: 'bone', spider: 'spider', web: 'web', desert: 'desert',
    firefighter: 'firefighter', doctor: 'doctor', stethoscope: 'stethoscope', farmer: 'farmer', pilot: 'pilot', artist: 'artist', palette: 'palette', cook: 'cook',
    astronaut: 'astronaut', singer: 'singer', mic: 'microphone', mechanic: 'mechanic', policeofficer: 'police officer', paintbrush: 'paintbrush', crayon: 'crayon',
    sunglasses: 'sunglasses', envelope: 'letter', postbox: 'postbox', bin: 'bin', road: 'road', ladder: 'ladder', busstop: 'bus stop',
    boot: 'boot', sled: 'sledge', snowflake: 'snowflake', swimsuit: 'swimsuit', beach: 'beach', shell: 'shell', birthdaycake: 'birthday cake', party: 'party popper', sponge: 'sponge', bubbles: 'bubbles',
    school: 'school', backpack: 'backpack', bandage: 'plaster', hospital: 'hospital', ring: 'ring', butter: 'butter', volcano: 'volcano' };
  const word = id => SAY[id] || WORD[id];
  const The = id => `The ${word(id)}`;
  const shape = (id, colour) => form(id, colour).replace('pic form', 'pic thk-shape');   // app.css styles .form as the settings box, which would put a white square behind the shape
  const mark = html => html.replace(/^<\w+/, m => m + ' data-ok="1"');   // the right answer, findable by the test player

  /* ---------- odd one out ---------- */
  /* A set: some pictures that share something (of), and one that does not (odd). `is` and `are` finish the sentences Jumbo says about them. */
  const KIND = {
    animals: { of: list('dog cat cow bird duck horse elephant monkey rabbit lion tiger frog pig sheep bear'), is: 'is an animal', are: 'are animals' },
    food: { of: list('apple banana mango bread orange carrot watermelon strawberry cake cookie rice'), is: 'is food', are: 'are food' },
    rides: { of: list('car bus train cycle plane boat truck tractor scooter auto'), is: 'is a thing that goes', are: 'are things that go' },
    clothes: { of: list('shirt shoe cap dress coat scarf'), is: 'is something to wear', are: 'are things to wear' },
  };
  const FRUIT = list('apple banana mango orange strawberry watermelon pineapple pear lemon peach kiwi melon'), VEG = list('carrot broccoli potato onion');
  const SEA = list('whale shark octopus dolphin'), KITCHEN = list('spoon cup pan teapot');
  const CLOSE = [   // kinds that are near each other
    { of: FRUIT, is: 'is a fruit', are: 'are fruit', odd: VEG, oddIs: 'is a vegetable' },
    { of: VEG, is: 'is a vegetable', are: 'are vegetables', odd: FRUIT, oddIs: 'is a fruit' },
    { of: list('duck owl parrot rooster peacock eagle swan flamingo'), is: 'is a bird', are: 'are birds', odd: list('dog cat cow horse rabbit sheep'), oddIs: 'is not a bird' },   // not the picture called "bird": "The bird is a bird" helps nobody
  ];
  const USE = [     // what a thing is for, or where it is found
    { of: list('spoon cup plate pan pot bowl teapot'), is: 'is for the kitchen', are: 'are for the kitchen', odd: list('bathtub shower toothbrush'), oddIs: 'is for the bathroom' },
    { of: KIND.clothes.of, is: KIND.clothes.is, are: KIND.clothes.are, odd: KITCHEN, oddIs: 'is for the kitchen' },
    { of: list('sun moon star cloud rainbow'), is: 'is up in the sky', are: 'are up in the sky', odd: list('fish whale octopus crab'), oddIs: 'lives in the sea' },
    { of: list('drum guitar violin trumpet piano flute saxophone banjo'), is: 'makes music', are: 'make music', odd: list('hammer wrench saw screwdriver'), oddIs: 'is a tool' },
    { of: list('cow sheep pig horse goat'), is: 'lives on a farm', are: 'live on a farm', odd: SEA, oddIs: 'lives in the sea' },
  ];
  const DOES = [    // what a thing does. Fliers are always three animals and two machines, so that no picture stands out by its kind alone.
    { of: list('bird butterfly bee owl eagle parrot'), take: 3, and: list('plane helicopter rocket'), is: 'can fly', are: 'can fly', odd: list('car bus train dog cat rabbit turtle'), oddIs: 'cannot fly' },
    { of: list('fish whale dolphin shark octopus seal'), is: 'swims in the sea', are: 'swim in the sea', odd: list('butterfly bee owl'), oddIs: 'does not swim' },
    { of: list('car bus cycle train truck tractor scooter auto taxi'), is: 'has wheels', are: 'have wheels', odd: list('boat ship speedboat'), oddIs: 'has no wheels' },
  ];
  const FACING = list('dog cat cow fish duck horse elephant rabbit pig sheep train truck tractor fireengine snail swan');   // pictures drawn from the side. Not the bus: its two ends look nearly alike
  const PLAIN = () => PICS().filter(x => x[0] !== 'grapes');   // "the grapes is different" and "the grapes is gone" would be wrong English
  const TWO_COLOURS = [['red', 'blue'], ['yellow', 'blue'], ['orange', 'blue'], ['yellow', 'purple'], ['red', 'yellow'], ['green', 'purple']];   // pairs that stay apart for colour-blind eyes too
  const EASY = ['animals', 'food', 'home', 'rides'];

  const byKind = (set, n) => {                         // n pictures: all but one from the set, and its odd one
    const k = set.take || n - 1, same = [...shuffle(set.of).slice(0, k), ...shuffle(set.and || []).slice(0, n - 1 - k)], odd = pick(set.odd);
    return { prompt: 'Which one does not belong?', praise: `Yes! ${The(odd)} ${set.oddIs}. The others ${set.are}.`,
      items: [{ html: mark(pic(odd)), ok: true }, ...same.map(id => ({ html: pic(id), wrong: `${The(id)} ${set.is}.` }))] };
  };
  const alike = (n, same, odd, wrong, praise) => ({ prompt: 'Which one is different?', praise,
    items: [{ html: mark(odd), ok: true }, ...Array.from({ length: n - 1 }, () => ({ html: same, wrong }))] });
  /* Three pairs of twins and one shape alone. It shares its colour with one pair and its shape with another, so colour and shape must both be looked at. */
  function noTwin() {
    const [a, b] = shuffle(['circle', 'square', 'triangle', 'star', 'heart']), [c, d] = shuffle(pick(TWO_COLOURS)), one = (sh, k) => ({ html: shape(sh, INK[k]), wrong: `There are two ${k} ${sh}s.` });
    return { prompt: 'Look for the twins. One shape has no twin. Tap it.', praise: `Yes! There is only one ${c} ${a}.`, cls: 'n8',   // seven cards, laid out as eight
      items: [{ html: mark(shape(a, INK[c])), ok: true }, ...[[a, d], [b, c], [b, d]].flatMap(([sh, k]) => [one(sh, k), one(sh, k)])] };
  }
  /* Two pictures on every card, and the things are different on each: only how the two go with each other tells the odd card out. */
  const PAIRED = {
    same: { is: 'Those two are the same.', yes: 'These two are not the same.', of: () => PLAIN().map(x => x[0]), card: (id, odd, other) => pic(id) + pic(odd ? other : id) },
    first: { is: 'There the big one comes first.', yes: 'Here the small one comes first.', of: () => PLAIN().map(x => x[0]), card: (id, odd) => odd ? sized(id, 27) + sized(id, 48) : sized(id, 48) + sized(id, 27) },
    faces: { is: 'Those two look the same way.', yes: 'These two do not look the same way.', of: () => FACING, card: (id, odd) => pic(id) + pic(id, odd ? 'thk-flip' : '') },
    colour: { is: 'Those two are the same colour.', yes: 'These two are not the same colour.', of: () => ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'],
      card: (id, odd, other, k) => { const [c, d] = TWO_COLOURS[k]; return shape(id, INK[c]) + shape(other, INK[odd ? d : c]); } },
  };
  function pairOff(key) {
    const { is, yes, of, card } = PAIRED[key], ids = shuffle(of()), looks = shuffle([...TWO_COLOURS.keys()]);
    const other = k => key === 'same' ? ids.find(id => themeOf(id) !== themeOf(ids[0])) : ids[(k + 1) % 6];   // a mango beside an orange would be too near to tell
    const html = k => `<span class="thk-two">${card(ids[k], !k, other(k), looks[k])}</span>`;
    return { prompt: 'Look at the two on each card. Which card does not belong?', praise: `Yes! ${yes}`, items: ids.slice(0, 6).map((_, k) => k ? { html: html(k), wrong: is } : { html: mark(html(0)), ok: true }) };
  }
  const ODD = [
    () => { const [a, b] = shuffle(EASY).map(k => pick(PLAIN().filter(x => THEMES[k].items.includes(x))));       // two the same, one a different kind of thing
      return alike(3, pic(a[0]), pic(b[0]), 'There are two like that.', `Yes! The ${b[1]} is different.`); },
    () => { const sh = fresh(Object.keys(FORM), 'oddshape'), [c, d] = shuffle(pick(TWO_COLOURS));
      return alike(4, shape(sh, INK[c]), shape(sh, INK[d]), `Three are ${c}.`, `Yes! This one is ${d}.`); },
    () => { const id = fresh(PICS().map(x => x[0]), 'oddsize'), small = rand(2);
      return alike(4, sized(id, small ? 94 : 46), sized(id, small ? 46 : 94), 'Three are that size.', `Yes! This one is ${small ? 'small' : 'big'}.`); },
    () => { let a, b; do [a, b] = shuffle(Object.keys(KIND)); while (a !== 'food' && b !== 'food' && a !== 'clothes' && b !== 'clothes');   // never animals against things that go: a horse is both
      return byKind({ ...KIND[a], odd: KIND[b].of, oddIs: KIND[b].is }, 4); },
    () => { const id = fresh(FACING, 'oddface'), turned = rand(2);
      return alike(4, pic(id, turned ? 'thk-flip' : ''), pic(id, turned ? '' : 'thk-flip'), 'Three look that way.', 'Yes! This one looks the other way.'); },
    () => byKind(fresh(CLOSE, 'oddclose'), 4),
    () => byKind(fresh(USE, 'odduse'), 6),
    () => byKind(fresh(DOES, 'odddoes'), 6),
    noTwin,
    () => pairOff(fresh(Object.keys(PAIRED), 'oddpair')),
  ];
  const oddGame = { id: 'odd', name: 'Odd one out', art: `<span class="mini3 thk-trio">${pic('apple')}${pic('apple')}${pic('car')}</span>`, group: 'think', max: 9, age: 2, from: [0, 1, 3, 5],
    skill: 'Spotting what does not belong',
    together: ['Put three spoons and one sock on the table. Ask "Which one does not belong?" and talk about why.', 'At tidy-up time, hold up two toys and a shoe: "Which one is not a toy?"', 'In the kitchen, line up three fruits and one vegetable and find the odd one out together.'],
    play: async lvl => ({ mistakes: await asks(lvl ? 4 : 3, () => { const q = ODD[lvl](); return choose({ ...q, items: shuffle(q.items) }); }) }) };

  /* ---------- spot the difference ---------- */
  /* Two panels of the same pictures; in the second, some have changed. A touch on a changed place counts in either panel:
     a child points at whichever of the two they are looking at. */
  const any = (...kinds) => n => shuffle(kinds).slice(0, n);
  const SPOT = [   // columns, rows, and what changes
    { c: 3, r: 1, how: () => ['swap'] }, { c: 2, r: 2, how: () => ['swap'] }, { c: 3, r: 2, how: () => ['gone'] }, { c: 3, r: 2, how: () => ['size'] },
    { c: 3, r: 2, how: () => any('swap', 'gone', 'size')(2) }, { c: 4, r: 2, how: () => ['flip', ...any('swap', 'gone', 'size')(1)] }, { c: 3, r: 3, how: () => any('swap', 'gone', 'size', 'flip')(3) },
    { c: 3, r: 3, how: () => ['trade', 'trade', 'flip'] },   // two have changed places: every picture is still there, so where each one is has to be looked at
    { c: 4, r: 2, same: 1, how: () => ['swap', 'swap', 'size', 'size', 'flip', 'flip'] },   // the other way about: nearly all have changed, and the two that have not are the ones to find
  ];
  const themeOf = id => EASY.find(k => THEMES[k].items.some(x => x[0] === id));
  async function spotBoard(lvl) {
    const { c, r, how, same } = SPOT[lvl], n = c * r, kinds = how(), all = shuffle([...Array(n).keys()]), at = all.slice(0, kinds.length), goal = same ? all.slice(kinds.length) : at;   // goal: the places to find
    /* Only a picture drawn from the side can turn round. It is taken from the same pictures as every other place on the board,
       so that no picture is seen only when it is the answer. */
    const pool = shuffle(PLAIN().map(x => x[0])), turned = kinds.map(kind => kind === 'flip' ? pool.splice(pool.findIndex(id => FACING.includes(id)), 1)[0] : '');
    const ids = pool.slice(0, n); turned.forEach((id, i) => { if (id) ids[at[i]] = id; });
    if (kinds[0] === 'trade' && themeOf(ids[at[0]]) === themeOf(ids[at[1]])) { const z = ids.findIndex((id, k) => !at.includes(k) && themeOf(id) !== themeOf(ids[at[0]])); if (z >= 0) [ids[at[1]], ids[z]] = [ids[z], ids[at[1]]]; }   // the two that change places are different kinds of thing
    const changes = kinds.map((kind, i) => {
      const a = ids[at[i]];
      if (kind === 'gone') return { html: '', line: `Yes! ${The(a)} is gone!` };
      if (kind === 'size') return { html: sized(a, 50), line: `Yes! ${The(a)} is small now!` };
      if (kind === 'flip') return { html: pic(a, 'thk-flip'), line: `Yes! ${The(a)} looks the other way!` };
      if (kind === 'trade') { const o = ids[at[kinds.findIndex((x, j) => x === 'trade' && j !== i)]]; return { html: pic(o), line: `Yes! ${The(o)} and the ${word(a)} have changed places!` }; }
      const b = pool.find(id => !ids.includes(id) && themeOf(id) !== themeOf(a)); ids.push(b);   // swapped for a different kind of thing; kept in ids so it is not used twice
      return { html: pic(b), line: `Yes! ${cap(word(b))}, not ${word(a)}!` };
    });
    /* side by side or one above the other: whichever shows the pictures bigger, leaning to side by side on a wide screen */
    const W = stage.clientWidth - 20, H = stage.clientHeight - 84, across = W > H;   // H: under the rings, and clear of the bottom edge of the screen
    const wide = Math.min((W - 54 - 16 * (c - 1)) / (2 * c), (H - 20 - 8 * (r - 1)) / r), tall = Math.min((W - 20 - 8 * (c - 1)) / c, (H - 54 - 16 * (r - 1)) / (2 * r));
    const beside = across ? wide * 1.25 >= tall : wide >= tall * 1.25;
    const wrap = el('div', 'thk-spot fit'), rings = el('div', 'thk-rings', '<i></i>'.repeat(goal.length)), pair = el('div', 'thk-pair' + (beside ? '' : ' thk-tall'));
    wrap.style.cssText = `--thk-s:${Math.floor(Math.min(beside ? wide : tall, 200))}px;--thk-c:${c}`;
    const panels = [0, 1].map(second => {
      const box = el('div', 'thk-panel'); pair.append(box);
      return Array.from({ length: n }, (_, k) => { const i = at.indexOf(k), b = el('button', 'thk-cell', second && i >= 0 ? changes[i].html : pic(ids[k])); if (goal.includes(k)) b.dataset.diff = k; box.append(b); return b; });
    });
    wrap.append(rings, pair); stage.append(wrap);
    let left = goal.length, wrong = 0, hinting = false, asking = S.age < 4, last;   // under four, touches made while Jumbo is still asking are play, not answers
    const openAt = Date.now() + 500, next = () => panels[1].find(b => b.dataset.diff && !b.classList.contains('thk-found'));
    ask(same ? 'Nearly all of them have changed! Two are just the same. Tap those two.' : left > 1 ? `${cap(NUM[left])} things are different. Tap them.` : 'Look! One thing is different. Tap it.').then(() => { asking = false; });
    coach(() => left && { tap: next() }, novice, 14000);
    await live(new Promise(res => panels.forEach(cells => cells.forEach((b, k) => b.addEventListener('pointerdown', () => {
      if (!left || Date.now() < openAt || b.classList.contains('thk-found')) return;
      if (asking) return sfx.tap();
      const i = at.indexOf(k);
      if (!goal.includes(k)) {
        if (hinting) return;                           // the hint is still being said: another wrong tap must not restart it
        wrong++; hinting = true; wobble(b); sfx.bad(); say(same ? `${changes[i].line.slice(5)} Look again.` : `${The(ids[k])} is the same. Look again.`).then(() => { hinting = false; });
        if (wrong >= 2) { const h = next(); h.classList.add('thk-hint'); showHand({ tap: h }); }
        return;
      }
      panels.forEach(p => { p[k].classList.remove('thk-hint'); p[k].classList.add('thk-found'); });   // ringed in both panels
      rings.children[goal.length - left].classList.add('thk-on'); left--; sfx.good(); burst(panels[1][k]);
      last = say(same ? `Yes! ${The(ids[k])} is just the same!` : changes[i].line); if (!left) res();
    })))));
    await last; await wait(300);
    if (goal.length > 1) { sfx.win(); await say(goal.length > 2 ? `You found all ${NUM[goal.length]}!` : 'You found both!'); }
    return wrong;
  }
  const spotGame = { id: 'spot', name: 'Spot the difference', art: `<span class="mini3">${pic('cat')}${pic('cat', 'thk-flip')}</span>`, group: 'think', max: 8, age: 3, from: [0, 0, 2, 4],
    skill: 'Looking closely',
    together: ['Put three toys in a row. Your child shuts their eyes while you swap one for something else. What changed?', 'Draw two simple faces and give one of them a hat. Find what is different together.', 'Lay out two rows of the same spoons and cups, then turn one cup upside down and ask what is different.'],
    play: async lvl => ({ mistakes: Math.min(3, await asks(SPOT[lvl].c * SPOT[lvl].r, () => spotBoard(lvl))) }) };

  /* ---------- what comes first? ---------- */
  /* Little stories of something changing. Each picture has the words Jumbo says for it after "First," or "Then,". */
  const LINE = { egg: 'an egg', hatching: 'the egg cracks', chick: 'out comes a chick', hen: 'the chick grows into a hen', caterpillar: 'a caterpillar', butterfly: 'a butterfly',
    seedling: 'a tiny plant', sunflower: 'a big flower', plant: 'it grows bigger', tree: 'a big tree', rose: 'a flower opens', wilted: 'the flower gets old',
    baby: 'a baby', girl: 'a girl', woman: 'a grown-up', oldwoman: 'a grandma', cloud: 'a cloud comes', rain: 'it rains', rainbow: 'a rainbow',
    bread: 'some bread', sandwich: 'a sandwich', corn: 'some corn', popcorn: 'popcorn', brick: 'some bricks', crane: 'the builders build', house: 'a house',
    snowcloud: 'snow falls', snowman: 'a snowman', foot: 'a bare foot', socks: 'socks go on', shoe: 'a shoe goes on',
    cow: 'a cow', milk: 'the cow gives milk', cheese: 'milk is made into cheese', pizza: 'the cheese goes on a pizza', sheep: 'a sheep', yarn: 'wool from the sheep', scarf: 'the wool is knitted into a scarf',
    apple: 'some apples', pie: 'an apple pie', bee: 'a bee', honey: 'the bee makes honey', gift: 'a present', teddy: 'a teddy was inside', pan: 'it goes into the pan', pancakes: 'pancakes', plate: 'it is all eaten up', water: 'only water is left', sun: 'the sun comes out', palette: 'some paint', frame: 'a picture', butter: 'butter goes on it' };
  const YOUNG = { baby: 60, girl: 80 };   // the faces are all drawn the same size, so the younger ones are shown smaller: a girl and a grown-up can then be told apart at a glance
  const card = id => YOUNG[id] ? sized(id, YOUNG[id]) : pic(id);
  const TWO = ['egg chick', 'caterpillar butterfly', 'seedling sunflower', 'baby girl', 'rain rainbow', 'bread sandwich', 'corn popcorn', 'brick house', 'snowcloud snowman', 'seedling tree', 'apple pie', 'cow milk', 'sheep yarn', 'bee honey', 'cloud rain', 'gift teddy', 'egg pancakes', 'palette frame'].map(list);
  const GROW = ['egg hatching chick', 'seedling plant tree', 'baby girl woman', 'seedling rose wilted', 'girl woman oldwoman', 'egg chick hen', 'seedling plant sunflower', 'baby woman oldwoman', 'seedling sunflower wilted'].map(list);   // living things growing
  const MADE = ['foot socks shoe', 'cloud rain rainbow', 'brick crane house', 'cow milk cheese', 'sheep yarn scarf', 'egg pan pancakes', 'bread butter sandwich', 'tree apple pie', 'cloud snowcloud snowman', 'seedling corn popcorn'].map(list);            // everyday things, in the order they happen
  const FOUR = ['egg hatching chick hen', 'seedling plant rose wilted', 'baby girl woman oldwoman', 'cow milk cheese pizza', 'seedling tree apple pie', 'cloud rain seedling rose', 'snowcloud snowman sun water', 'egg pan pancakes plate'].map(list);
  const APART = [...MADE.slice(0, 7), ...['egg hatching chick', 'seedling plant tree', 'baby girl woman'].map(list)];   // no picture in one of these could be part of another
  const STRAY = list('car ball key drum umbrella bus kite');           // belongs to none of the stories
  const ENDS = list('hen wilted oldwoman pizza house snowman');        // wrong answers for "what comes next?": none of them could follow another story, but for these two
  const COULD = { rose: 'wilted', plate: 'pizza' };
  const ARROW = '<svg class="thk-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h16M13 5l7 7-7 7" fill="none" stroke="#2B2350" stroke-opacity=".4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrowRoom = () => stage.clientWidth < 500 ? 18 : 30;           // on a phone the arrows shrink, so that four places in a row stay big enough to hit
  function lineUp(ids, shown, tall) {                  // a row of places joined by arrows, no taller than `tall`; the first `shown` already hold their pictures
    const n = ids.length, a = arrowRoom(), s = Math.floor(Math.min((stage.clientWidth - 20 - (n - 1) * a) / n, tall, 190)), row = el('div', 'thk-line fit');
    row.style.cssText = `--p:${s}px;--thk-a:${a - 8}px`;
    const slots = ids.map((id, k) => { if (k) row.insertAdjacentHTML('beforeend', ARROW); const h = el('div', k < shown ? 'hole filled' : 'hole', k < shown ? card(id) : ''); row.append(h); return h; });
    return { row, slots, s };
  }
  async function tell(slots, ids, start = 'First', on = 'Then') {   // Jumbo tells the story in order, lighting each picture as he comes to it
    for (let k = 0; k < ids.length; k++) { slots[k].classList.add('thk-now'); await say(`${k ? on : start}, ${LINE[ids[k]]}.`); await wait(250); slots[k].classList.remove('thk-now'); }
  }
  async function whichFirst(ids) {
    const wrong = await choose({ prompt: 'What comes first?', praise: 'Yes!', items: shuffle(ids.map((id, k) => ({ html: k ? card(id) : mark(card(id)), ok: !k, wrong: 'That one comes later.' }))) });
    stage.innerHTML = '';
    const { row, slots } = lineUp(ids, ids.length, (stage.clientHeight - 20) * .6); stage.append(row);
    await tell(slots, ids);
    return wrong;
  }
  async function whatNext(ids) {
    const last = ids[ids.length - 1], { row, slots } = lineUp(ids, ids.length - 1, (stage.clientHeight - 20) * .3), gap = slots[slots.length - 1];
    gap.classList.add('thk-ask'); stage.append(row);
    const wrong = await choose({ prompt: 'What comes next?', praise: 'Yes!',
      items: shuffle([{ html: mark(card(last)), ok: true }, ...shuffle(ENDS.filter(id => !ids.includes(id) && id !== COULD[last])).slice(0, 2).map(id => ({ html: card(id), wrong: 'That is not in this story.' }))]) });
    $('.choices', stage).remove(); gap.className = 'hole filled'; gap.innerHTML = card(last);
    await tell(slots, ids);
    return wrong;
  }
  /* The cards are dragged into their places. p.at is a card's own place, or -1 when it has none; why(p) is what Jumbo says when a card is put in the wrong one. */
  async function settle(slots, ids, pieces, why) {
    let left = pieces.filter(p => p.at >= 0).length, mistakes = 0;
    const due = () => { const k = slots.findIndex(h => !h.classList.contains('filled')); return pieces.find(p => p.at === k && k >= 0); };   // the card for the first empty place
    coach(() => { const p = due(); return p && { path: [p, slots[p.at]] }; }, novice);
    await live(new Promise(res => pieces.forEach(p => drag(p, pt => {
      const k = slots.findIndex(h => !h.classList.contains('filled') && inside(pt, h, 12));
      if (k < 0) return false;                         // let go somewhere else: not a try
      if (k !== p.at) {
        mistakes++; sfx.bad(); wobble(slots[k]); sayGently(why(p, k));
        const d = due(); if (mistakes >= 2 && d) { slots[d.at].classList.add('thk-hint'); wait(350).then(() => d.dataset.done || showHand({ path: [d, slots[d.at]] })); }   // once the card has glided home
        return false;
      }
      slots[k].innerHTML = card(ids[k]); slots[k].className = 'hole filled'; p.dataset.done = 1; p.style.visibility = 'hidden'; sfx.drop();
      if (!--left) res();
      return true;
    }))));
    await wait(600);
    return mistakes;
  }
  async function inOrder(ids, stray, back) {           // one story; a stray card stays behind. back: the story is told backwards, so ids comes last picture first
    const n = ids.length, all = stray ? [...ids, stray] : ids, W = stage.clientWidth - 20, H = stage.clientHeight - 34;   // H keeps clear of the bottom edge of the screen
    const rows = all.length * (Math.min((W - (n - 1) * arrowRoom()) / n, 190) + 10) - 10 > W ? 2 : 1;      // on a phone five cards wait in two rows
    const wrap = el('div', 'thk-seq fit'), { row, slots, s } = lineUp(ids, 0, (H - 18 * rows) / (1 + rows)), tray = el('div', 'thk-tray');
    wrap.style.setProperty('--p', s + 'px'); if (rows > 1) tray.style.maxWidth = Math.ceil(all.length / 2) * (s + 10) + 'px';
    wrap.append(row, tray); stage.append(wrap);
    if (back) row.classList.add('thk-back');           // the arrows point the way the story really goes
    let order;
    do order = shuffle(all); while (all.length > 2 && order.every((id, k) => id === all[k]));   // never dealt already in order; but two cards lie either way round, or the first would always be the one on the right
    const pieces = order.map(id => { const p = el('div', 'piece', card(id)); p.at = ids.indexOf(id); tray.append(p); return p; });
    ask(back ? 'Now backwards! Start with the end of the story. Put the last one first.' : stray ? 'One does not belong. Put the others in order.' : 'What comes first? Put them in order.');
    const mistakes = await settle(slots, ids, pieces, p => p.at < 0 ? `${The(stray)} does not belong here.` : back && !p.at ? 'That is the end of the story. Backwards, it goes first.' : back && p.at === n - 1 ? 'That is the start of the story. Backwards, it goes last.'
      : !p.at ? 'That one comes first.' : p.at === n - 1 ? 'That one comes last.' : 'That one goes in the middle.');
    if (stray) { pieces.find(p => p.at < 0).classList.add('thk-out'); await say(`${The(stray)} does not belong.`); }
    sfx.win(); await (back ? tell(slots, ids, 'At the end', 'Before that') : tell(slots, ids));
    return mistakes;
  }
  /* Two stories at once. Each line shows how its story begins; the four cards that wait belong two to each, and have to be put in order as well. */
  async function twoStories() {
    const two = shuffle(APART).slice(0, 2), ids = two.flat(), W = stage.clientWidth - 20, H = stage.clientHeight - 34, a = arrowRoom(), beside = W > H;   // beside: the cards wait at the side of the lines, not under them
    const rows = 4 * (Math.min((W - 2 * a) / 3, 190) + 10) - 10 > W ? 2 : 1, tall = beside ? Math.min((H - 18) / 2, (W - 2 * a - 60) / 5) : (H - 18 * (1 + rows)) / (2 + rows);
    const lines = two.map(st => lineUp(st, 1, tall)), slots = lines.flatMap(l => l.slots), s = lines[0].s;
    const wrap = el('div', 'thk-seq fit' + (beside ? ' thk-beside' : '')), left = el('div', 'thk-lines'), tray = el('div', 'thk-tray');
    wrap.style.setProperty('--p', s + 'px'); if (beside || rows > 1) tray.style.maxWidth = 2 * (s + 10) + 'px';
    left.append(...lines.map(l => l.row)); wrap.append(left, tray); stage.append(wrap);
    const pieces = shuffle([1, 2, 4, 5]).map(k => { const p = el('div', 'piece', card(ids[k])); p.at = k; tray.append(p); return p; });
    ask('Two stories are mixed up! Put each card in its place.');
    const mistakes = await settle(slots, ids, pieces, (p, k) => (k < 3) !== (p.at < 3) ? 'That is not in this story.' : p.at % 3 === 2 ? 'That one comes last.' : 'That one goes in the middle.');
    sfx.win(); for (const l of lines) await tell(l.slots, two[lines.indexOf(l)]);
    return mistakes;
  }
  const SEQ = [
    () => asks(2, () => whichFirst(fresh(TWO, 'seq2'))),
    () => asks(2, () => inOrder(fresh(TWO, 'seq2'))),
    () => inOrder(fresh(GROW, 'seq3')),
    () => inOrder(fresh(MADE, 'seqm')),
    () => inOrder(fresh(FOUR, 'seq4')),
    () => asks(3, () => whatNext(fresh(FOUR, 'seq4'))),
    () => inOrder(fresh(FOUR, 'seq4'), fresh(STRAY, 'seqx')),
    twoStories,
    () => inOrder(fresh(FOUR, 'seq4').slice().reverse(), '', true),
  ];
  const seqGame = { id: 'sequence', name: 'What comes first?', art: `<span class="mini3 thk-trio">${pic('egg')}${pic('hatching')}${pic('chick')}</span>`, group: 'think', max: 8, age: 3, from: [0, 0, 2, 4],
    skill: 'Putting events in order',
    together: ['While getting dressed, say it aloud: "First socks, then shoes." Then say it the wrong way round and let your child put you right.', 'After bath time, ask "What did we do first? What came next?" and tell it back in order together.', 'Plant a seed in a cup. Look each day and talk about what happened first and what will come next.'],
    play: async lvl => ({ mistakes: Math.min(3, await SEQ[lvl]()) }) };

  /* ---------- what goes together? ---------- */
  /* Each row: a thing, its partner, and what Jumbo says about the two. The fourth part lists partners from other rows that someone could argue for
     (a farmer and a carrot, a mechanic and any vehicle): those are never offered beside this thing, so each pair stays beyond argument. */
  const HOME = [
    ['foot', 'socks', 'Socks go on your feet.', 'goal soap'], ['tooth', 'toothbrush', 'The toothbrush cleans your teeth.'], ['baby', 'babybottle', 'The baby drinks from the bottle.', 'socks toothbrush banana carrot cheese honey soap milk'],
    ['rain', 'umbrella', 'The umbrella keeps the rain off.'], ['eye', 'glasses', 'Glasses help your eyes to see.'], ['key', 'lock', 'The key opens the lock.'],
    ['train', 'railway', 'The train runs on the track.'], ['ball', 'goal', 'The ball goes in the goal.'],
    ['bread', 'butter', 'Butter goes on bread.', 'cheese honey banana egg'], ['cup', 'teapot', 'We pour from the teapot into the cup.', 'babybottle toothbrush milk'], ['envelope', 'postbox', 'The letter goes in the postbox.'],
    ['birthdaycake', 'candle', 'The candle goes on the birthday cake.', 'butter milk egg'], ['pencil', 'notebook', 'We write in a notebook.'], ['bathtub', 'soap', 'Soap washes us clean in the bath.', 'toothbrush'],
  ];
  const ANIMALS = [   // who lives where, and who eats what
    ['bird', 'nest', 'The bird lives in a nest.', 'banana carrot plane rocket egg leaf'], ['bee', 'honey', 'Bees make honey.', 'nest'], ['rabbit', 'carrot', 'The rabbit eats carrots.', 'banana nest leaf'],
    ['monkey', 'banana', 'The monkey eats bananas.', 'carrot honey nest leaf egg'], ['mouse', 'cheese', 'The mouse likes cheese.', 'nest honey carrot banana milk egg butter'], ['dog', 'bone', 'The dog chews a bone.', 'cheese carrot banana milk egg'],
    ['spider', 'web', 'The spider spins a web.', 'nest leaf'], ['camel', 'desert', 'The camel lives in the desert.', 'carrot banana milk leaf'],
    ['cow', 'milk', 'The cow gives milk.', 'cheese leaf butter'], ['hen', 'egg', 'The hen lays eggs.', 'nest'], ['sheep', 'yarn', 'Wool comes from the sheep.', 'leaf milk cheese'], ['caterpillar', 'leaf', 'The caterpillar eats leaves.', 'carrot banana nest'],
  ];
  const JOBS = [      // who uses what
    ['firefighter', 'fireengine', 'The firefighter rides in a fire engine.', 'police'], ['doctor', 'stethoscope', 'The doctor listens with a stethoscope.', 'toothbrush'],
    ['farmer', 'tractor', 'The farmer drives a tractor.', 'carrot banana honey cheese'], ['pilot', 'plane', 'The pilot flies the aeroplane.', 'rocket'],
    ['artist', 'palette', 'The artist mixes paint on a palette.', 'toothbrush'], ['cook', 'pan', 'The cook cooks in a pan.', 'carrot banana cheese honey bone'],
    ['astronaut', 'rocket', 'The astronaut flies in a rocket.', 'plane'], ['singer', 'mic', 'The singer sings into a microphone.'],
    ['mechanic', 'wrench', 'The mechanic mends cars with a spanner.', 'fireengine tractor plane rocket police lock'], ['policeofficer', 'police', 'The police officer drives a police car.', 'fireengine lock'],
  ];
  const NEAR = [      // here the fourth part is the wrong choices themselves: close relations of the right one
    ['foot', 'socks', 'Socks go on your feet.', 'gloves cap scarf'], ['hand', 'gloves', 'Gloves go on your hands.', 'socks shoe cap'],
    ['tooth', 'toothbrush', 'The toothbrush cleans your teeth.', 'paintbrush broom crayon'], ['eye', 'glasses', 'Glasses help your eyes to see.', 'gloves cap scarf'],
    ['sunglasses', 'sun', 'We wear sunglasses in the sun.', 'moon star cloud'], ['envelope', 'postbox', 'The letter goes in the postbox.', 'bin bucket basket'],
    ['train', 'railway', 'The train runs on the track.', 'road ladder busstop'],
    ['bread', 'butter', 'Butter goes on bread.', 'soap sponge brick'], ['cup', 'teapot', 'We pour from the teapot into the cup.', 'pan bathtub tap'], ['pencil', 'notebook', 'We write in a notebook.', 'plate palette candle'],
    ['snowman', 'snowflake', 'A snowman is made of snow.', 'raincloud sun star'], ['cow', 'milk', 'The cow gives milk.', 'juice egg water'], ['sheep', 'yarn', 'Wool comes from the sheep.', 'feather leaf bone'],
  ];
  const MANY = new Set(list('socks glasses gloves sunglasses bubbles'));                  // said as "those are", "do not"
  const thatIs = id => `${MANY.has(id) ? 'Those are' : 'That is'} the ${word(id)}.`;
  const clash = (p, q) => list(p[3] || '').includes(q[1]) || list(q[3] || '').includes(p[1]);
  /* Three go with it and one does not: the thing; what goes with it; what does not; and why not. */
  const NOT = [
    ['rain', 'umbrella boot coat cloud', 'sunglasses', 'Sunglasses are for the sun.'], ['snowman', 'snowflake sled gloves scarf', 'swimsuit', 'A swimsuit is for a hot day.'],
    ['beach', 'bucket shell crab sunglasses swimsuit', 'gloves', 'Gloves are for a cold day.'], ['farmer', 'tractor cow sheep hen corn', 'shark', 'A shark lives in the sea.'],
    ['cook', 'pan pot spoon egg', 'saw', 'A saw is for cutting wood.'], ['birthdaycake', 'candle balloon gift party', 'toothbrush', 'A toothbrush is for your teeth.'],
    ['bathtub', 'soap sponge bubbles shower', 'book', 'A book must not get wet!'], ['school', 'pencil book backpack crayon', 'bathtub', 'A bathtub is for washing at home.'],
    ['doctor', 'stethoscope bandage hospital', 'pan', 'A pan is for cooking.'],
    ['moon', 'star nightsky owl bed', 'sunflower', 'A sunflower turns to the sun.'], ['fire', 'candle firefighter volcano fireengine', 'ice', 'Ice is very cold.'], ['bread', 'butter cheese sandwich', 'soap', 'We do not eat soap!'],
    ['baby', 'babybottle teddy bathtub', 'hammer', 'A hammer is not for a baby.'],
  ];
  /* Two things on top, and one card that goes with both: the two; the card; what Jumbo says; what goes only with the first; what goes only with the second. */
  const BOTH = [
    ['hand', 'snowman', 'gloves', 'Gloves keep your hands warm in the snow.', 'ring spoon', 'sled scarf'], ['foot', 'rain', 'boot', 'Boots keep your feet dry in the rain.', 'socks sandal', 'umbrella cloud'],
    ['eye', 'sun', 'sunglasses', 'Sunglasses keep the sun out of your eyes.', 'glasses', 'sunflower swimsuit'], ['bread', 'mouse', 'cheese', 'Cheese goes on bread, and mice like it too.', 'butter sandwich', 'cat'],
    ['corn', 'fire', 'popcorn', 'Corn gets hot, and turns into popcorn.', 'hen farmer tractor', 'candle firefighter'], ['brick', 'door', 'house', 'A house has brick walls and a door.', 'crane', 'key lock'],
    ['cow', 'babybottle', 'milk', 'Milk comes from a cow, and goes in the bottle.', 'tractor farmer', 'baby'], ['fire', 'truck', 'fireengine', 'A fire engine is a truck that helps to put out fires.', 'candle volcano', 'bus taxi car'],
    ['birthdaycake', 'fire', 'candle', 'A candle burns on top of the birthday cake.', 'gift balloon party', 'volcano firefighter'], ['snowflake', 'carrot', 'snowman', 'A snowman is made of snow, with a carrot for a nose.', 'sled gloves', 'rabbit broccoli'],
    ['cow', 'tractor', 'farmer', 'The farmer keeps cows and drives a tractor.', 'milk cheese', 'car truck'], ['sun', 'rain', 'rainbow', 'A rainbow comes out when there is sun and rain.', 'sunglasses swimsuit', 'boot coat'],
    ['moon', 'rocket', 'astronaut', 'The astronaut flies to the moon in a rocket.', 'owl bed', 'plane pilot'],
  ];
  const does = id => MANY.has(id) ? 'do' : 'does', goes = id => MANY.has(id) ? 'go' : 'goes';
  function notWith() {
    const [a, yes, no, why] = fresh(NOT, 'goesnot');
    return under([a], { prompt: `Which one does not go with the ${word(a)}?`, praise: `Yes! ${why}`,
      items: shuffle([{ html: mark(pic(no)), ok: true }, ...shuffle(list(yes)).slice(0, 3).map(id => ({ html: pic(id), wrong: `${The(id)} ${does(id)} go with the ${word(a)}.` }))]) });
  }
  function withBoth() {
    const [a, b, ok, line, onlyA, onlyB] = fresh(BOTH, 'goesboth'), A = shuffle(list(onlyA)), B = shuffle(list(onlyB)), wrong = [A[0], B[0], shuffle([...A.slice(1), ...B.slice(1)])[0]];
    const top = shuffle([a, b]);
    return under(top, { prompt: `What goes with the ${word(top[0])} and with the ${word(top[1])}?`, praise: `Yes! ${line}`,
      items: shuffle([{ html: mark(pic(ok)), ok: true }, ...wrong.map(id => { const [x, y] = A.includes(id) ? [a, b] : [b, a]; return { html: pic(id), wrong: `${The(id)} ${goes(id)} with the ${word(x)}, but not with the ${word(y)}.` }; })]) });
  }
  function goesWith(rows, n) {                         // the thing sits on top; its partner is among the cards below
    const [a, b, line, x = ''] = fresh(rows, 'goes' + rows[0][0] + rows.length);
    const wrong = rows === NEAR ? list(x) : rows.filter(r => r[1] !== b && !list(x).includes(r[1])).map(r => r[1]);
    return under([a], { prompt: `What goes with the ${word(a)}?`, praise: `Yes! ${line}`,
      items: shuffle([{ html: mark(pic(b)), ok: true }, ...shuffle(wrong).slice(0, n - 1).map(id => ({ html: pic(id), wrong: thatIs(id) }))]) });
  }
  function under(things, q) {                          // a question to tap, with the one or two things it is about above the cards
    const n = q.items.length, top = el('div', 'thk-with fit', things.map(id => pic(id)).join('')); stage.append(top);
    const done = choose(q);
    /* the cards are sized here, from the play area, so that the thing above them always fits too */
    const W = stage.clientWidth - 20, H = stage.clientHeight - 90, c = n === 4 && H > W ? 2 : n, r = n / c, g = clamp(innerWidth * .02, 12, 24), row = $('.choices', stage);   // H: the cards keep clear of the bottom edge of the screen
    const s = Math.floor(Math.min((W - (c - 1) * g) / c, (H - 26 - (r - 1) * g) / (r + .75), 300));
    row.style.setProperty('--c', c); row.style.setProperty('--s', s + 'px'); top.style.height = Math.floor(s * .75) + 'px'; top.style.width = Math.floor(s * .75) * things.length + 'px';
    return done;
  }
  async function join(rows, k) {                       // drag each partner onto the card of the thing it goes with
    const set = [];
    for (const r of shuffle(rows)) if (set.length < k && !set.some(q => clash(r, q))) set.push(r);
    const W = stage.clientWidth - 20, H = stage.clientHeight - 34, s = Math.floor(Math.min((W - (k - 1) * 6) / k - 9, (H - 50) / 3, 170));   // H keeps clear of the bottom edge of the screen
    const wrap = el('div', 'thk-join fit'), top = el('div', 'thk-mates'), tray = el('div', 'thk-tray');
    wrap.style.setProperty('--p', s + 'px');
    const duos = set.map(r => { const d = el('div', 'thk-duo', pic(r[0]) + '<div class="hole"></div>'); top.append(d); return d; });
    wrap.append(top, tray); stage.append(wrap);
    let left = k, mistakes = 0, order, last;
    do order = shuffle([...set.keys()]); while (order.every((i, j) => i === j));   // never dealt straight below their partners
    const pieces = order.map(i => { const p = el('div', 'piece', pic(set[i][1])); p.to = i; tray.append(p); return p; });
    ask('What goes together? Put each one in its place.');
    coach(() => { const p = pieces.find(x => !x.dataset.done); return p && { path: [p, duos[p.to]] }; }, novice);
    await live(new Promise(res => pieces.forEach(p => drag(p, pt => {
      const i = duos.findIndex(d => !d.dataset.done && inside(pt, d, 8)), b = set[p.to][1];
      if (i < 0) return false;                         // let go somewhere else: not a try
      if (i !== p.to) {
        mistakes++; sfx.bad(); wobble(duos[i]); sayGently(`${The(b)} ${MANY.has(b) ? 'do' : 'does'} not go with the ${word(set[i][0])}.`);
        if (mistakes >= 2) { duos[p.to].classList.add('thk-hint'); wait(350).then(() => p.dataset.done || showHand({ path: [p, duos[p.to]] })); }   // once the card has glided home
        return false;
      }
      const d = duos[i], h = $('.hole', d);
      d.dataset.done = 1; d.classList.remove('thk-hint'); d.classList.add('thk-done'); h.innerHTML = pic(b); h.classList.add('filled');
      p.dataset.done = 1; p.style.visibility = 'hidden'; sfx.drop(); last = say(set[i][2]);
      if (!--left) res();
      return true;
    }))));
    await last; await wait(400); sfx.win(); await say('You put them all together!');
    return mistakes;
  }
  const GOES = [
    () => asks(2, () => goesWith(HOME, 2)), () => asks(3, () => goesWith(HOME, 3)), () => asks(4, () => goesWith(HOME, 4)), () => join(HOME, 3),
    () => asks(4, () => goesWith(NEAR, 4)), () => asks(4, () => goesWith(ANIMALS, 4)), () => asks(4, () => goesWith(JOBS, 4)), () => join([...HOME, ...ANIMALS, ...JOBS], 4),
    () => asks(4, notWith), () => asks(4, withBoth),
  ];
  const goesGame = { id: 'goes', name: 'What goes together?', art: `<span class="mini3">${pic('foot')}${pic('socks')}</span>`, group: 'think', max: 9, age: 2, from: [0, 1, 3, 5],
    skill: 'Linking things that belong together',
    together: ['Lay out a sock, a toothbrush and a spoon. Ask "Which one goes with your foot?" and try each one for fun.', 'Mix up three pairs from around the house (cup and saucer, pencil and paper, shoe and sock) and match them together.', 'On a walk, play "What goes with it?": a bus and a bus stop, a letter and a postbox, a dog and its lead.'],
    play: async lvl => ({ mistakes: Math.min(3, await GOES[lvl]()) }) };

  /* every picture these games use is kept for playing with no internet, and can be said aloud */
  const used = new Set([...[...Object.values(KIND), ...CLOSE, ...USE, ...DOES].flatMap(s => [...s.of, ...(s.odd || []), ...(s.and || [])]), ...FACING, ...Object.keys(LINE), ...STRAY,
    ...[...HOME, ...ANIMALS, ...JOBS].flatMap(r => r.slice(0, 2)), ...NEAR.flatMap(r => [r[0], r[1], ...list(r[3])]),
    ...NOT.flatMap(r => [r[0], ...list(r[1]), r[2]]), ...BOTH.flatMap(r => [...r.slice(0, 3), ...list(r[4]), ...list(r[5])])]);
  for (const id of used) { if (!ALL_PICS.includes(id)) ALL_PICS.push(id); if (!WORD[id] && SAY[id]) WORD[id] = SAY[id]; }

  GAMES.push(oddGame, spotGame, seqGame, goesGame);
})();
