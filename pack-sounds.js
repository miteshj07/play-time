'use strict';
/* Play Time pack "sounds": Rhyme time, Starts like, Robot talk and Clap the word.
   The voice can only say whole words, so every game compares or joins whole words; the beats in a word are a drum and lights, never half a word. */
(() => {
  /* A picture whose file name is not the word Jumbo says. */
  const NAME = { pancakes: 'pancake', dino: 'dinosaur', blossom: 'flower' };
  const nm = id => NAME[id] || id, Nm = id => cap(nm(id));
  const orList = ws => `${cap(ws.slice(0, -1).join(', '))}, or ${ws[ws.length - 1]}`;     // "Hat, car, or dog": said in the order the pictures lie
  /* One lucky tap must not earn a star: a round asks three times when there are two cards, and twice when there are more. */
  const round = async (cards, one) => ({ mistakes: await asks(Math.min(cards, 3), one) });

  /* choose(), with the answer left on the cards for the test player. onYes runs at the moment the right card is taken, before the praise. */
  function quiz(o, onYes) {
    const done = choose(o);
    $$('.card', stage.lastElementChild).forEach((c, k) => {
      if (!o.items[k].ok) return;
      c.dataset.ok = 1;
      if (onYes) c.addEventListener('pointerdown', () => c.classList.contains('yes') && onYes());   // added after choose's own listener, so the card is already marked
    });
    return done;
  }
  /* Cards where one or more are right and every right one must be found. items: [{ html, ok, found(), wrong }], wrong being words to say or something to do
     that ends when its words are said. Resolves with the number of slips, three at most. After two slips the cards still to find glow and the hand points at one. */
  function hunt(items, cls = '') {
    const row = el('div', `choices n${items.length} ${cls}`); stage.append(row);
    let left = items.filter(x => x.ok).length, mistakes = 0, open = false, hinting = false;
    wait(500).then(() => { open = true; });               // a touch still on its way from the round before is not an answer
    return live(new Promise(res => {
      const cards = items.map(it => { const b = el('button', 'card', it.html); if (it.ok) b.dataset.ok = 1; row.append(b); return b; });
      const todo = () => cards.filter(b => b.dataset.ok && !b.classList.contains('yes'));
      coach(() => left && { tap: todo()[0] }, false, 14000);
      cards.forEach((b, k) => b.addEventListener('pointerdown', () => {
        const it = items[k];
        if (!open || !left || b.classList.contains('yes')) return;
        if (it.ok) { b.classList.add('yes'); b.classList.remove('hint'); sfx.good(); burst(b); if (it.found) it.found(); if (!--left) res(Math.min(mistakes, 3)); return; }
        if (hinting) return;                             // as in choose(): a flat hand, or a wrong touch while the help is still being said, is not another slip
        mistakes++; hinting = true; wobble(b); sfx.bad();
        Promise.resolve(it.wrong.call ? it.wrong() : say(it.wrong)).then(() => { hinting = false; });
        if (mistakes >= 2) { todo().forEach(x => x.classList.add('hint')); showHand({ tap: todo()[0] }); }
      }));
    }));
  }
  /* The picture a question is about lies above the choices. It is not a choice: a touch only makes it hop, unless the game gives it something to do. */
  const key = id => `<div class="card snd-key">${pic(id)}</div>`;
  function above(html, onTap) {
    const t = el('div', 'snd-top fit', html); stage.append(t);
    t.addEventListener('pointerdown', onTap || (() => boop(t, sfx.tap)));
    return t;
  }

  /* ---------- Rhyme time ---------- */
  /* Rhyme families, each checked in British and Indian English. Before the colon is the vowel sound: a wrong choice never shares it with the word
     asked about, so "bee" is never set against "jeans", nor "duck" against "book". A star marks a picture a child might call something else
     (a rock is a stone, a mouse is a rat, a fly is a bee): it is used only on levels where Jumbo names every picture. */
  const FAMILIES = ['a: cat hat bat', 'o: dog frog', 'ar: star car jar*', 'o: fox box socks', 'ee: bee tree key', 'u: moon spoon balloon', 'air: bear chair pear',
    'oa: goat boat coat', 'ay: cake snake', 'ow: house mouse*', 'e: bell shell', 'o: clock lock rock*', 'ay: snail whale', 'u: duck truck*', 'ay: rain* train',
    'oa: rose* nose', 'e: hen* pen', 'e: bed bread', 'e: egg leg', 'oa: phone bone', 'a: bag flag', 'ie: rice dice ice*', 'ie: fly* pie* eye', 'ow: clown crown',
    'a: pan* man*', 'u: book hook* cook*', 'a: parrot carrot', 'u: boot flute*'];
  const RHYMES = FAMILIES.flatMap((f, fam) => { const [v, ws] = f.split(': '); return ws.split(' ').map(w => ({ id: w.replace('*', ''), fam, v, star: w.endsWith('*') })); });
  const rhymeOf = id => RHYMES.find(w => w.id === id);
  /* The first sound and the last, read from the spelling: good enough for this list, where c is always hard and no letter is silent. */
  const onset = w => /^(ch|sh|th)/.test(w) ? w.slice(0, 2) : /^ph/.test(w) ? 'f' : /^wh/.test(w) ? 'w' : /^[aeiou]/.test(w) ? '' : w[0] === 'c' ? 'k' : w[0];
  const tail = w => w.replace(/e$/, '').slice(-1).replace(/[cx]/, 's');
  const sameStart = (a, b) => onset(a.id) !== '' && onset(a.id) === onset(b.id);
  const alike = (a, b) => a.fam === b.fam || a.v === b.v || sameStart(a, b) || tail(a.id) === tail(b.id);
  /* n wrong choices, each from a different family and each unlike every word in `not`. With `twin`, the first one starts with the same sound as twin. */
  function unlike(not, n, pool, twin) {
    const out = twin ? [pick(twinsOf(twin, pool))] : [];
    for (const w of shuffle(pool)) if (out.length < n && [...not, ...out].every(o => !alike(o, w))) out.push(w);
    return out;
  }
  const twinsOf = (t, pool) => pool.filter(w => w.fam !== t.fam && w.v !== t.v && sameStart(w, t) && tail(w.id) !== tail(t.id));   // same first sound and nothing else: "bat" and "bee", never "bat" and "boat"
  const matesOf = (t, pool) => pool.filter(w => w.fam === t.fam && w !== t);
  /* The first level hears the rhyme in a line before it is asked about. [the word in the line that is shown above, the line, the word that finishes it] */
  const LINES = [['cat', 'The cat sat on the', 'hat'], ['cat', 'The cat hit the ball with a', 'bat'], ['dog', 'The dog said hello to the', 'frog'], ['frog', 'The frog jumped over the', 'dog'],
    ['star', 'The star drove a little red', 'car'], ['fox', 'The fox hid in the', 'box'], ['fox', 'The fox put on his', 'socks'], ['bee', 'The bee flew up the', 'tree'],
    ['bee', 'The bee sat on the', 'key'], ['moon', 'The moon ate soup with a', 'spoon'], ['bear', 'The bear sat on a', 'chair'], ['bear', 'The bear ate a juicy', 'pear'],
    ['goat', 'The goat sailed away in a', 'boat'], ['goat', 'The goat put on a warm', 'coat'], ['snake', 'The snake ate all the', 'cake'], ['mouse', 'The mouse ran into the', 'house'],
    ['house', 'In the little house lives a tiny', 'mouse'], ['duck', 'The duck drove a big', 'truck'], ['snail', 'The snail waved to the', 'whale'], ['rose', 'The red rose tickled my', 'nose'],
    ['hen', 'The hen is writing with a', 'pen'], ['bed', 'I sat on my bed and ate some', 'bread'], ['egg', 'The egg fell on my', 'leg'], ['phone', 'The dog on the phone wants a', 'bone'],
    ['clown', 'The clown put on a', 'crown'], ['flag', 'I put the flag inside my', 'bag'], ['dice', 'The dice fell into my', 'rice'], ['parrot', 'The parrot ate a', 'carrot'],
    ['man', 'The man cooked an egg in a', 'pan'], ['cook', 'The cook is reading a', 'book']];
  const RHYME_CARDS = [2, 2, 3, 4, 3, 3, 3, 5];
  let lastFam = -1;                                       // two questions running are never about the same rhyme

  async function rhymeOne(lvl) {
    const pool = RHYMES.filter(w => (lvl < 6 || !w.star) && w.fam !== lastFam), n = RHYME_CARDS[lvl], hard = lvl >= 5, both = lvl === 7 ? 2 : 1;
    if (lvl === 4) {                                     // odd one out: two that rhyme and one that does not
      const a = fresh(pool, 'rhyme'), b = pick(matesOf(a, pool)), [c] = unlike([a, b], 1, pool), set = shuffle([a, b, c]);
      lastFam = a.fam;
      return quiz({ prompt: `Which one does not rhyme? ${Nm(set[0].id)}, ${nm(set[1].id)}, ${nm(set[2].id)}.`, praise: `Yes! ${Nm(a.id)} and ${nm(b.id)} rhyme. ${Nm(c.id)} does not.`,
        items: set.map(w => ({ html: pic(w.id), ok: w === c, wrong: `${Nm(a.id)} and ${nm(b.id)} rhyme.` })) });
    }
    const line = lvl ? null : fresh(LINES.filter(l => rhymeOf(l[0]).fam !== lastFam), 'rhymeline');
    const t = line ? rhymeOf(line[0]) : fresh(pool.filter(w => matesOf(w, pool).length >= both && (!hard || twinsOf(w, pool).length)), 'rhyme');
    const right = line ? [rhymeOf(line[2])] : shuffle(matesOf(t, pool)).slice(0, both);
    const set = shuffle([...right, ...unlike([t, ...right], n - both, pool, hard && t)]), names = orList(set.map(w => nm(w.id))), T = Nm(t.id);
    lastFam = t.fam;
    above(key(t.id));
    if (lvl < 7) {
      const verb = lvl < 4 ? 'sounds like' : 'rhymes with', no = lvl < 4 ? 'does not sound like' : 'does not rhyme with';
      return quiz({
        /* the line alone would not be a fair question ("The snake ate all the... egg, or cake?"): the child is told to choose by sound */
        prompt: `${line ? line[1] + '...' : T + '!'} Which one ${verb} ${nm(t.id)}?${lvl < 6 ? ' ' + names + '?' : ''}`,
        praise: line ? `Yes! ${line[1]} ${line[2]}! ${T}, ${line[2]}.` : `Yes! ${T}, ${nm(right[0].id)}. They rhyme!`, cls: 'snd-under',
        items: set.map(w => ({ html: pic(w.id), ok: w === right[0], wrong: `${Nm(w.id)} ${no} ${nm(t.id)}.` })) });
    }
    /* the top level: two of the five rhyme with the word, and both must be found */
    ask(`${T}! Tap the two that rhyme with ${nm(t.id)}.`);
    const mistakes = await hunt(set.map(w => ({ html: pic(w.id), ok: right.includes(w), found: () => say(Nm(w.id) + '!'), wrong: `${Nm(w.id)} does not rhyme with ${nm(t.id)}.` })), 'snd-under');
    await wait(700); await say(`Yes! ${T}, ${nm(right[0].id)}, ${nm(right[1].id)}. They all rhyme!`);
    return mistakes;
  }
  const rhymeGame = { id: 'rhyme', name: 'Rhyme time', art: `<span class="mini3">${pic('cat')}${pic('hat')}</span>`, group: 'letters', max: 7, age: 3, from: [0, 0, 1, 3], skill: 'Hearing words that rhyme',
    together: ['Say a rhyme your child knows and stop before the last word: "Twinkle, twinkle, little..." Wait for your child to finish it.',
      'Hold up a sock and say words that sound like it, real or silly: sock, clock, rock, zock. Laugh at the silly ones together.',
      'At bath time ask "Do these sound the same?": cat and hat, then cat and cup.'],
    play: lvl => round(RHYME_CARDS[lvl], () => rhymeOne(lvl)) };

  /* ---------- sorting, for Starts like and Clap the word: pictures come one at a time and are dragged (or tapped, and then the place is tapped) onto a mat.
     mats: [{ key, head }], things: [{ id, key }]. intro(mat) presents a mat, q(thing) is the question about a picture, yes(thing, mat) follows a right drop
     and help(thing, mat) a wrong one. Resolves with the number of slips, three at most. ---------- */
  async function sorting({ mats, things, intro, q, yes, help }) {
    const box = el('div', 'snd-sort fit'), row = el('div', 'snd-mats'), spot = el('div', 'snd-wait');
    box.append(row, spot); stage.append(box);
    mats.forEach(m => { m.node = el('div', 'snd-mat snd-beat', `<div class="snd-head">${m.head}</div><div class="snd-tray"></div>`); m.node.dataset.key = m.key; row.append(m.node); });
    let mistakes = 0;
    for (const m of mats) { m.node.classList.add('snd-lit'); await intro(m); m.node.classList.remove('snd-lit'); await wait(150); }
    for (const t of things) {
      const p = el('div', 'piece', pic(t.id, 'snd-beat')), home = mats.find(m => m.key === t.key); let slips = 0;
      p.dataset.to = t.key; spot.append(p); ask(q(t));
      coach(() => ({ path: [p, home.node] }), novice && t === things[0], 14000);   // a child new to the game is shown how the first picture is moved
      await live(new Promise(res => drag(p, pt => {
        const m = mats.find(x => inside(pt, x.node, 12));
        if (!m) return false;
        if (m === home) { res(); return true; }
        mistakes++; sfx.bad(); wobble(m.node); help(t, m, p.firstChild);
        p.dataset.slips = ++slips;                       // for the test player
        if (slips >= 2) { home.node.classList.add('snd-lit'); wait(600).then(() => p.isConnected && showHand({ path: [p, home.node] })); }   // two slips with one picture: its mat lights up, and the hand shows the way once the picture is back
        return false;
      })));
      t.done = true; p.remove(); home.node.classList.remove('snd-lit'); $('.snd-tray', home.node).append(el('span', 'snd-mini', pic(t.id))); sfx.drop();
      await yes(t, home);
    }
    sfx.win(); await say('All sorted! Well done!');
    return Math.min(mistakes, 3);
  }

  /* ---------- Starts like ---------- */
  /* First sounds, judged by ear and not by spelling. Only single consonants: no blends (train, drum), no silent letters, no ch, sh or th, no vowels.
     V and Z are left out: many Indian English speakers say V like W, and Z like J. "Ball" is left out: its picture is a football, which starts like foot. */
  const STARTS = { s: 'sun socks soap sofa seal sandwich salad saw', m: 'moon mouse monkey mango milk mushroom mountain map', b: 'bus bed bear bee book boat banana bag bell bird bucket',
    p: 'pig pen pear pencil parrot panda penguin pizza potato', t: 'tiger teddy tomato tent tooth turtle taxi tap', d: 'dog duck door doll deer dolphin donkey dice',
    k: 'cat car cow cup cake key kite carrot candle camel', g: 'goat gift guitar gorilla goose', h: 'hat hen horse house hand hammer helicopter honey', f: 'fish fox foot fire feather fountain',
    l: 'lion leaf leg lemon lock ladder lizard lorry', r: 'rabbit rain rose ring rocket robot rice road', w: 'watch water window wolf web worm', j: 'jar juice jeans jellyfish',
    n: 'nose nest needle noodles newspaper' };
  const startOf = s => STARTS[s].split(' ');
  /* Two sounds are far apart when they are made in different ways and are not a pair that small children, or some accents, mix up. */
  const KIND = ['bdg', 'ptk', 'mn', 'sfh', 'lrw', 'j'], MIXED = 'bp dt gk pf jd jg jt', CLOSE = { b: 'p', p: 'b', m: 'n', n: 'm', t: 'd', d: 't' };
  const far = (a, b) => KIND.find(k => k.includes(a)) !== KIND.find(k => k.includes(b)) && !MIXED.includes(a + b) && !MIXED.includes(b + a);
  /* Words that end alike pull the ear away from how they start, so they never meet in one question: the rhyme families above, and these. */
  const ECHO = ['fountain mountain', 'map tap', 'monkey donkey', 'bucket rocket', 'potato tomato', 'saw door', 'guitar car jar', 'goose juice', 'fish jellyfish'].map(g => g.split(' '));
  const rhymes = (a, b) => { const x = rhymeOf(a), y = rhymeOf(b); return !!x && !!y && x.fam === y.fam || ECHO.some(g => g.includes(a) && g.includes(b)); };
  const notLike = (s, ...ts) => startOf(s).filter(w => !ts.some(t => rhymes(w, t)));   // a wrong choice never rhymes with a word of the question: "hat" is not set against "cat"
  /* n words, each with a different first sound, all far from every sound in `sounds` */
  const farFrom = (sounds, n, ...ts) => shuffle(Object.keys(STARTS).filter(s => sounds.every(x => far(x, s)))).slice(0, n).map(s => pick(notLike(s, ...ts)));
  const START_CARDS = [2, 3, 4, 3, 3, 0, 3];

  function startsOne(lvl) {
    /* with letters: only those whose name has their sound in it. C and K share a sound; G, H and W are named unlike the sound they make */
    const s = fresh(Object.keys(lvl === 4 ? CLOSE : STARTS).filter(x => lvl < 6 || !'kghw'.includes(x)), 'starts');
    const [t, r] = shuffle(startOf(s)), T = Nm(t), L = s.toUpperCase();
    if (lvl === 3) {                                     // odd one out
      const [o] = farFrom([s], 1, t, r), set = shuffle([t, r, o]);
      return quiz({ prompt: `Which one starts differently? ${Nm(set[0])}, ${nm(set[1])}, ${nm(set[2])}.`, praise: `Yes! ${T} and ${nm(r)} start the same. ${Nm(o)} does not.`,
        items: set.map(w => ({ html: pic(w), ok: w === o, wrong: `${T} and ${nm(r)} start the same.` })) });
    }
    const wrong = lvl === 4 ? [pick(notLike(CLOSE[s], t, r)), ...farFrom([s, CLOSE[s]], 1, t, r)] : farFrom([s], START_CARDS[lvl] - 1, t, r);   // level 4: one wrong word starts with the sound nearest to the right one
    const set = shuffle([r, ...wrong]), names = orList(set.map(nm));
    above((lvl === 6 ? `<div class="card snd-key"><b class="numeral">${L}</b></div>` : '') + key(t));
    return quiz({ cls: 'snd-under',
      prompt: lvl === 6 ? `This is the letter ${L}. ${T} starts with ${L}. Which one also starts with ${L}? ${names}?` : `${T}! Which one starts like ${nm(t)}? ${names}?`,
      praise: lvl === 6 ? `Yes! ${T} and ${nm(r)} both start with ${L}.` : `Yes! ${T}, ${nm(r)}. They start the same!`,
      items: set.map(w => ({ html: pic(w), ok: w === r, wrong: lvl === 6 ? `${Nm(w)} starts with ${w[0].toUpperCase()}.` : `${Nm(w)} does not start like ${nm(t)}.` })) });
  }
  function startsSort() {                                // two baskets, each marked with a picture, and six pictures to put in them
    let a, b, heads, things;
    do {                                                 // again, on the rare pair of sounds that leaves a basket with fewer than three pictures
      a = fresh(Object.keys(STARTS), 'starts'); b = pick(Object.keys(STARTS).filter(x => far(a, x)));
      const ha = pick(startOf(a)), hb = pick(notLike(b, ha));
      heads = { [a]: ha, [b]: hb };
      things = shuffle([a, b].flatMap(s => shuffle(notLike(s, ha, hb).filter(w => w !== heads[s])).slice(0, 3).map(id => ({ id, key: s }))));
    } while (things.length < 6);
    return sorting({ mats: [a, b].map(s => ({ key: s, head: pic(heads[s]) })), things,
      intro: m => ask(`Words that start like ${nm(heads[m.key])} go here.`),
      q: t => `${Nm(t.id)}! Does ${nm(t.id)} start like ${nm(heads[a])}, or like ${nm(heads[b])}?`,
      yes: t => say(`Yes! ${Nm(t.id)} starts like ${nm(heads[t.key])}.`),
      help: (t, m) => sayGently(`${Nm(t.id)} does not start like ${nm(heads[m.key])}.`) });
  }
  const startsGame = { id: 'startslike', name: 'Starts like', art: `<span class="mini3">${pic('sun')}${pic('socks')}</span>`, group: 'letters', max: 6, age: 4, from: [0, 0, 0, 2], skill: "Hearing a word's first sound",
    together: ['Play I spy with sounds: "I spy something that starts like sun." Say the word, not the letter.',
      'Put a spoon, a sock and a ball in a bag. Pull one out and find something else at home that starts the same way.',
      "Say your child's name slowly, then hunt for two things that start like it."],
    play: async lvl => lvl === 5 ? { mistakes: await startsSort() } : round(START_CARDS[lvl], () => startsOne(lvl)) };

  /* ---------- Robot talk ---------- */
  /* Words made of two words: the picture, then the two parts. Each part is a real word that the voice says properly by itself
     ("rainbow" is left out: one of the voices says "bow" to rhyme with "cow"). A part is written word:picture when its picture has another name,
     and word: when it has no picture that could be told from the rest at a glance (the ball picture is a football, the tea picture is the cup,
     the glasses look like the sunglasses and the book like the notebook). */
  const JOINS = ['sunflower sun flower:blossom', 'football foot ball:', 'butterfly butter fly', 'toothbrush tooth brush:paintbrush', 'snowman snow:snowflake man', 'cupcake cup cake',
    'popcorn pop: corn', 'jellyfish jelly: fish', 'ladybird lady: bird', 'teapot tea: pot', 'pancakes pan cake', 'pineapple pine: apple', 'watermelon water melon', 'snowflake snow: flake:',
    'handbag hand bag', 'strawberry straw: berry:', 'sunglasses sun glasses:', 'basketball basket ball:', 'paintbrush paint: brush:', 'postbox post: box', 'toolbox tool: box',
    'hedgehog hedge: hog:', 'notebook note: book:'].map(row => { const [whole, a, b] = row.split(' ').map(x => { const [w, p] = x.split(':'); return { w, pic: p == null ? w : p }; }); return { id: whole.w, a, b }; });
  /* pictures that share a part with a word: another joined word with that part, or the part by itself */
  const sharing = (x, part) => [...new Set([...JOINS.filter(j => j !== x && j[part].w === x[part].w).map(j => j.id), ...(x[part].pic ? [x[part].pic] : [])])].filter(id => id !== x.id);
  const apart = (j, x) => ![j.a.w, j.b.w].some(w => w === x.a.w || w === x.b.w);     // no part in common
  const thatIs = id => `${/glasses$/.test(id) ? 'Those are the' : 'That is the'} ${nm(id)}.`;
  const PARTS = '<i class="snd-part"></i><i class="snd-part"></i>';

  /* joining: the robot says the two parts with a gap, and the child finds the picture of the whole word */
  async function robotJoin(lvl) {
    const part = lvl === 3 ? 'a' : lvl === 4 ? 'b' : '', x = fresh(JOINS.filter(j => !part || sharing(j, part).length), 'robot');
    const near = part ? [pick(sharing(x, part))] : [], n = [2, 3, 4, 4, 4][lvl];     // levels 3 and 4: one wrong picture shares the first part, then the second
    const set = shuffle([x.id, ...near, ...shuffle(JOINS.filter(j => apart(j, x))).slice(0, n - 1 - near.length).map(j => j.id)]);
    const top = above(key('robot') + PARTS), lamps = $$('.snd-part', top);
    await wait(400);
    for (const [k, w] of [x.a.w, x.b.w].entries()) { lamps[k].classList.add('snd-on'); await ask(cap(w) + '!'); lamps[k].classList.remove('snd-on'); await wait(450); }   // the two parts, with a gap
    return quiz({ prompt: `${cap(x.a.w)}, ${x.b.w}. Which one is it?`, praise: `Yes! ${cap(x.a.w)}, ${x.b.w}. ${Nm(x.id)}!`, cls: 'snd-under',
      items: set.map(id => ({ html: pic(id), ok: id === x.id, wrong: thatIs(id) })) }, () => top.classList.add('snd-joined'));
  }
  /* taking apart: the whole word is said, and the pictures of its two parts are found */
  async function robotSplit(lvl) {
    const both = JOINS.filter(j => j.a.pic && j.b.pic), x = fresh(both, 'robot'), W = Nm(x.id), wrong = [];
    for (const p of shuffle(both.flatMap(j => [j.a, j.b]))) if (wrong.length < (lvl === 5 ? 2 : 4) && ![x.a, x.b, ...wrong].some(o => o.w === p.w || o.pic === p.pic)) wrong.push(p);
    const top = above(key(x.id) + PARTS), slots = $$('.snd-part', top);
    ask(`${W}! Which two words are in ${nm(x.id)}?`);
    const mistakes = await hunt(shuffle([x.a, x.b, ...wrong]).map(p => ({ html: pic(p.pic), ok: p === x.a || p === x.b, wrong: `I cannot hear ${p.w} in ${nm(x.id)}.`,
      found: () => { slots[p === x.a ? 0 : 1].innerHTML = pic(p.pic); say(cap(p.w) + '!'); } })), 'snd-under');
    await wait(700); top.classList.add('snd-joined'); await say(`${cap(x.a.w)}, ${x.b.w}. ${W}!`);
    return mistakes;
  }
  /* taking away: one part of the word is taken off, and the child finds the picture of what is left. The part that was taken off is offered too, if it has a picture. */
  function robotLess() {
    const x = fresh(JOINS.filter(j => j.a.pic || j.b.pic), 'robot'), W = Nm(x.id), rest = pick([x.a, x.b].filter(p => p.pic)), gone = rest === x.a ? x.b : x.a, wrong = gone.pic ? [gone] : [];
    for (const p of shuffle(JOINS.flatMap(j => [j.a, j.b]).filter(p => p.pic))) if (wrong.length < 3 && ![x.a, x.b, ...wrong].some(o => o.w === p.w || o.pic === p.pic)) wrong.push(p);
    const top = above(key(x.id) + PARTS), slots = $$('.snd-part', top);
    return quiz({ prompt: `${W}! Take away ${gone.w}. What is left?`, praise: `Yes! ${W} without ${gone.w} is ${rest.w}!`, cls: 'snd-under',
      items: shuffle([rest, ...wrong]).map(p => ({ html: pic(p.pic), ok: p === rest, wrong: p === gone ? `We took ${gone.w} away.` : `I cannot hear ${p.w} in ${nm(x.id)}.` })) }, () => { slots[rest === x.a ? 0 : 1].innerHTML = pic(rest.pic); });
  }
  const robotGame = { id: 'robot', name: 'Robot talk', art: pic('robot'), group: 'letters', max: 7, age: 3, from: [0, 0, 1, 3], skill: 'Joining word parts into a word',
    together: ['Talk like a robot: say "tooth... brush" with a gap in the middle. Your child says the whole word.',
      'At a meal, break a word in two: "pop... corn", "ice... cream". Ask "What did I say?"',
      'Swap over: your child is the robot, and you guess the word.'],
    play: lvl => round([2, 3, 4, 4, 4, 4, 6, 4][lvl], () => (lvl < 5 ? robotJoin : lvl < 7 ? robotSplit : robotLess)(lvl)) };

  /* ---------- Clap the word ---------- */
  /* Words by the number of beats in them: BEATS[2] are the two-beat words. Only words that everyone says with the same number of beats:
     orange, flower, fire, chocolate, lion, camera and strawberry are left out on purpose, and so is ball, whose picture is a football (two beats). */
  const BEATS = ['', 'dog cat cow duck fish frog bee sun moon star tree car bus book cup key bed shoe',
    'apple tiger monkey rabbit zebra carrot mango lemon turtle penguin parrot spider pencil rocket tractor balloon robot panda giraffe candle basket',
    'banana elephant butterfly umbrella crocodile kangaroo tomato potato octopus pineapple dino coconut ladybird ambulance gorilla flamingo',
    'caterpillar watermelon helicopter'].map(s => s.split(' '));
  const beatsIn = id => BEATS.findIndex(ws => ws.includes(id));
  const COUNT = ['', 'One beat', 'Two beats', 'Three beats', 'Four beats'];
  function thump() {                                     // a drum: a low note that falls, with a click on top so that a small speaker can be heard too
    const o = note(190, 0, .22, 'sine', .6); if (o) o.frequency.exponentialRampToValueAtTime(70, AC.currentTime + .18);
    note(330, 0, .06, 'triangle', .3);
  }
  let drumRun = 0;                                        // a new run of beats stops the one before it
  async function drumming(n, node, lamp) {                // Jumbo drums n beats: each is a thump, a bounce of `node` and, if asked for, a lamp
    const mine = ++drumRun;
    for (let k = 0; k < n && mine === drumRun; k++) { if (node) boop(node, thump); else thump(); if (lamp) lamp(); await wait(430); }
  }

  /* One word on the drum. Level 0: tap along with Jumbo, and any tapping wins. Levels 1 and 2: Jumbo drums the word, then the child does.
     Level 3: Jumbo only says the word. A count is judged a little after the last tap, so a child who taps slowly is not cut off. */
  async function drumWord(lvl) {
    const id = fresh(lvl ? BEATS.slice(1, lvl === 1 ? 3 : 4).flat() : BEATS[2], 'claps'), n = beatsIn(id), W = Nm(id);
    const box = el('div', 'snd-set fit', `${key(id)}<div class="snd-lamps"></div><button class="snd-drum snd-beat">${pic('drum')}</button>`); stage.append(box);
    const lamps = $('.snd-lamps', box), drum = $('.snd-drum', box); drum.dataset.n = n;
    const lamp = cls => { if (lamps.children.length < 6) lamps.append(el('i', 'snd-lamp ' + cls)); };
    const his = () => { lamps.textContent = ''; return drumming(n, drum, () => lamp('snd-his')); };
    box.firstChild.addEventListener('pointerdown', e => boop(e.currentTarget, sfx.tap));   // the picture is not the drum, but a touch on it is answered
    if (!lvl) {
      let taps = 0;
      drum.addEventListener('pointerdown', () => { taps++; boop(drum, thump); });
      box.dataset.go = 'along'; coach(() => !taps && { tap: drum }, novice, 6000);
      await ask(`Tap the drum with me. ${W}!`);
      for (let k = 0; k < 3 && (k < 2 || !taps); k++) { if (k) await say(`${W}!`); await his(); await wait(700); }   // the word is drummed twice at least, so there is something to tap along with
      if (!taps) await tapped(drum);
      sfx.good(); burst(drum); await say(`${W}! ${COUNT[n]}.`);
      return 0;
    }
    let count = 0, open = false, turn = 0, mistakes = 0, rings = false, asked, last = 0;
    const newBeat = () => { const now = Date.now(), ok = now - last > 90; last = now; return ok; };   // a flat hand lands as several touches at once: together they are one beat
    const listen = async again => { await say(`Listen${again ? ' again' : ''}. ${W}!`); await his(); await wait(350); };
    const go = () => {                                   // the child's turn. After two wrong counts the lamps show how many taps are wanted, and each tap fills one
      lamps.textContent = ''; count = 0; if (rings) for (let k = 0; k < n; k++) lamp('snd-ring');
      asked = ask(rings ? `${W}! Tap the drum for each light.` : lvl < 3 ? `Your turn! ${W}! Tap the drum.` : `${W}! Tap the drum for each beat.`).then(() => wait(1200));
      open = true; box.dataset.go = 1;
    };
    const stop = () => { open = false; delete box.dataset.go; };
    if (lvl < 3) await listen();
    go(); coach(() => open && !count && { tap: drum }, novice, 8000);
    await live(new Promise(res => drum.addEventListener('pointerdown', () => {
      if (!open) return sfx.tap();
      if (!newBeat()) return;
      boop(drum, thump);
      if (rings) { lamps.children[count].classList.add('snd-mine'); if (++count === n) { stop(); res(); } return; }
      count++; lamp('snd-mine');
      const mine = ++turn;
      /* judged a moment after the last tap, and never before Jumbo has finished asking: a first tap made while he talks is not a whole answer.
         ponytail: six taps are judged at once, so that a hand drumming without end still reaches the help */
      (count < 6 ? Promise.all([wait(1500), asked]) : wait(0)).then(async () => {
        if (mine !== turn || !open) return;
        stop();
        if (count === n) return res();
        mistakes++; sfx.bad(); wobble(lamps); rings = mistakes >= 2;
        await wait(500); await listen(true); go();
        if (rings) showHand({ tap: drum });
      });
    })));
    sfx.good(); burst(drum); await say(`Yes! ${W}. ${COUNT[n]}!`);
    return mistakes;
  }
  /* which word is longer: one beat against three or four. Afterwards Jumbo drums both, so the child hears why. */
  async function longer() {
    const a = fresh(BEATS[1], 'clapshort'), b = fresh([...BEATS[3], ...BEATS[4]], 'claplong'), set = shuffle([a, b]);
    const mistakes = await quiz({ prompt: `Which word is longer? ${Nm(set[0])}, or ${nm(set[1])}?`, praise: `Yes! ${Nm(b)} is the longer word.`,
      items: set.map(w => ({ html: pic(w), ok: w === b, wrong: `${Nm(w)} is a short word.` })) });
    const cards = $$('.choices .card', stage);
    for (const [k, w] of set.entries()) { cards[k].classList.add('snd-beat'); await say(`${Nm(w)}!`); await drumming(beatsIn(w), cards[k]); await wait(150); }
    return mistakes;
  }
  /* three mats marked with one, two and three dots, and five pictures to put on them */
  function beatMats() {
    const ids = [];
    for (const k of shuffle([1, 2, 3, 1 + rand(3), 1 + rand(3)])) ids.push(pick(BEATS[k].filter(w => !ids.includes(w))));
    return sorting({ mats: [1, 2, 3].map(k => ({ key: k, head: `<span class="snd-dots">${'<i></i>'.repeat(k)}</span>` })), things: ids.map(id => ({ id, key: beatsIn(id) })),
      intro: async m => { await ask(`${COUNT[m.key]}.`); await drumming(m.key, m.node); },
      q: t => `${Nm(t.id)}! How many beats are in ${nm(t.id)}?`,
      yes: async (t, m) => { await drumming(t.key, m.node); await say(`${Nm(t.id)}. ${COUNT[t.key]}!`); },
      help: async (t, m, img) => { await say(`Listen. ${Nm(t.id)}!`); if (!t.done) drumming(t.key, img); } });   // the picture pulses with each beat, so the help can be seen as well as heard
  }
  /* Jumbo only drums: which of three words has that many beats? A touch on the drum plays the beats again. */
  async function whichWord() {
    const ans = fresh(BEATS.slice(1, 4).flat(), 'claps'), n = beatsIn(ans), set = shuffle([1, 2, 3].map(k => k === n ? ans : pick(BEATS[k])));
    let over = false;
    const top = above(`<button class="card snd-key snd-beat">${pic('drum')}</button><div class="snd-lamps"></div>`, () => over || beats()), lamps = top.lastChild;
    const beats = () => { lamps.textContent = ''; return drumming(n, top.firstChild, () => lamps.append(el('i', 'snd-lamp snd-his'))); };
    top.classList.add('snd-col');
    await ask('Listen to the drum.'); await beats(); await wait(200);
    ask(`Which word has that many beats? ${orList(set.map(nm))}?`);
    const mistakes = await hunt(set.map(w => ({ html: pic(w), ok: w === ans,
      wrong: async () => { await say(`${Nm(w)} has ${COUNT[beatsIn(w)].toLowerCase()}. Listen again.`); if (!over) beats(); } })), 'snd-under');
    over = true; await say(`Yes! ${Nm(ans)}!`); await beats(); await say(`${COUNT[n]}!`);
    return mistakes;
  }
  const clapsGame = { id: 'claps', name: 'Clap the word', art: pic('clap'), group: 'letters', max: 6, age: 4, from: [0, 0, 0, 2], skill: 'Hearing the beats in a word',
    together: ["Clap the beats in your child's name, then in the names of the family. Whose name has the most claps?",
      'Take one step for each beat in a word: "dog" is one step, "banana" is three.',
      'Drum on a pot with a spoon: one tap for "cup", two for "apple", three for "elephant".'],
    play: async lvl => lvl === 5 ? { mistakes: await beatMats() } : round(lvl === 4 ? 2 : 3, lvl < 4 ? () => drumWord(lvl) : lvl === 4 ? longer : whichWord) };

  /* Every picture these games show is kept for playing with no internet, and can be said. */
  const used = [...RHYMES.map(w => w.id), ...Object.values(STARTS).join(' ').split(' '), 'robot', ...JOINS.flatMap(j => [j.id, j.a.pic, j.b.pic]).filter(Boolean), 'drum', 'clap', ...BEATS.flat().filter(Boolean)];
  for (const id of new Set(used)) { if (!ALL_PICS.includes(id)) ALL_PICS.push(id); if (!WORD[id]) WORD[id] = nm(id); }
  GAMES.push(rhymeGame, startsGame, robotGame, clapsGame);
})();
