'use strict';
/* Play Time pack "abc": Letters, My name and the ABC train.
   Capitals come first, the child's own letters lead, and Jumbo says a letter's name every time it is shown or found. */
(() => {
  const MINE = ['letters', 'myname', 'abcorder'];
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', up = s => s.toUpperCase(), low = s => s.toLowerCase();

  /* The voice reads a capital standing by itself as the letter's name, so a letter is always given to it as a capital at the end of a sentence.
     When more is said after it, that sentence ends with "!": after a capital and a full stop the voice takes the letter for an initial and runs on without a breath.
     Z is spelt out, to be "zed" whatever accent the voice has; the words on screen keep the letter. */
  const said = l => up(l) === 'Z' ? 'zed' : up(l);
  const bubble = $('#bubble');
  new MutationObserver(() => { if (cur && MINE.includes(cur.id) && /\bzed\b/.test(bubble.textContent)) bubble.textContent = bubble.textContent.replace(/\bzed\b/g, 'Z'); }).observe(bubble, { childList: true });

  /* Letters sorted by the shape they are built from. Choices are taken from different families, and never from a pair in NEAR
     (look-alikes, and for "starts with" the sound-alikes C K S, G J, K Q), so no round but level 8 holds two letters that could be mixed up. */
  const FAM = ['EFHILT', 'AKMNVWXYZ', 'CGOQSU', 'BDJPR', 'abdgpq', 'ceos', 'hmnru', 'kvwxyz', 'fijlt'];
  const NEAR = 'MN MW NW EF OQ CG CO PR BR BP IL IT VW VY XY KX AV DO PF RK BE HN HA HM IJ LJ TY UV UJ SZ CK CS GJ KQ bd pq bp dq gq ag mn nu hn rn il lt ft vw vy xy kx ao ob od og op oq ae ce co hb hk gy jg jy uv uy mw sz ck cs gj kq';
  const near = (a, b) => NEAR.includes(a + b) || NEAR.includes(b + a);
  const kin = (a, b) => FAM.find(f => f.includes(a)).includes(b), alike = (a, b) => near(a, b) || kin(a, b);
  function unlike(ls, n, not = '') {                     // n letters that look like none of `ls`, nor like each other
    const out = [];
    for (const x of shuffle([...(ls[0] === up(ls[0]) ? AZ : low(AZ))])) if (out.length < n && !not.includes(x) && [...ls, ...out].every(o => o !== x && !alike(o, x))) out.push(x);
    return out;
  }

  /* The name as it is printed: the first word of the name the grown-up typed (an initial such as "K." is stepped over), capital first.
     A name is used only when it can be printed whole and true: two to twelve plain letters. With no name, a longer one (too long for a phone),
     or one with a hyphen, an accent or another script (half a name would be a wrong name), the games use Jumbo's own name. */
  function printed() {
    const w = (S.name || '').split(/[\s.,]+/).map(x => x.replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu, '')).find(x => x.length > 1);
    return w && /^[a-z]{2,12}$/i.test(w) ? { name: cap(low(w)), own: true } : { name: 'Jumbo', own: false };
  }
  const mine = () => { const p = printed(); return p.own ? [...new Set(up(p.name))] : []; };   // the letters of the child's own name
  const leading = () => [...new Set([...mine(), ...'SATPINMDGOCKEURHBFLJVWXYZQ'])];              // those first, then the ones met most in first words

  /* Pictures whose word begins with the usual sound of its first letter, one thing each (no plurals: "starts with" must be true as it is said). */
  const STARTS = parse('apple ant ball banana bus bed book bird bell bear cat car cow cup cake carrot dog duck door drum egg elephant fish frog flower fire foot goat guitar hat horse house hand hammer jar jellyfish kite key kangaroo koala lion leaf lemon ladder lock moon monkey mango milk mouse nose nest orange octopus pig pencil parrot pear pizza panda rabbit rose ring rocket robot rainbow sun spoon star snake sofa tiger tree tomato turtle tooth umbrella violin van volcano watch window worm watermelon yoyo=yo-yo zebra');
  const BY = {};
  for (const x of STARTS) { (BY[up(x[1][0])] = BY[up(x[1][0])] || []).push(x); if (!ALL_PICS.includes(x[0])) ALL_PICS.push(x[0]); if (!WORD[x[0]]) WORD[x[0]] = x[1]; }
  const TWINS = ['bdpq', 'MWNV', 'EFLT', 'numw'];        // level 8: look-alikes side by side for the first time
  const EARS = ['AEIOUL', 'JZ', 'FV', 'DT', 'GK'];       // first sounds that are easily mixed up (elephant begins like the name of L): kept apart when the child has only the word to go by

  const tint = () => 'abc-c' + rand(5);                  // one colour for every letter of a round, so the colour never gives the answer away
  const glyph = (l, ok) => `<b class="abc-let"${ok ? ' data-ok="1"' : ''}>${l}</b>`;
  const sign = (text, fill, more = '') => `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${more}<g font-weight="700" fill="${fill}" text-anchor="middle">${text}</g></svg>`;

  /* ---------- Letters: match a capital, then find it by name, then its small partner, then the first letter of a word ---------- */
  const lettersGame = {
    id: 'letters', name: 'Letters', group: 'letters', max: 9, age: 3, from: [0, 0, 2, 5], skill: 'Knowing the letters',
    art: sign('<text x="31" y="62" font-size="50">A</text><text x="71" y="83" font-size="44">a</text>', '#fff', '<rect x="5" y="12" width="52" height="62" rx="13" fill="#F0483E"/><rect x="47" y="40" width="48" height="54" rx="12" fill="#3B8FF0"/>'),
    together: ['Write the first letter of your child\'s name, big, on paper. Hunt for the same letter on a food packet or in a book.', 'Draw a letter with one finger in a tray of flour or sand, and say its name together.', 'On a walk, find one letter on a sign and name it. One a day is plenty.'],
    async play(lvl) { let q = 0; return { mistakes: await asks([2, 3, 2, 3, 4, 3, 3, 3, 4, 3][lvl], () => {   // with two or three choices a round asks more than once, each time about another letter
      const c = tint(), show = html => stage.append(el('div', 'abc-show fit ' + c, html));
      let t, opts, prompt, praise, tell = x => `That is ${said(x)}!`;
      if (lvl < 5) {                                     // capitals: the same one from two, from three; then by name from two, three, four
        const own = mine();                              // below level 4 a round opens with a letter of the child's own name, then draws on those and the common ones
        t = fresh(lvl > 3 ? [...AZ] : !q++ && own.length ? own : leading().slice(0, lvl < 2 ? 26 : 14), 'abc-l'); opts = unlike([t], [1, 2, 1, 2, 3][lvl]);
        if (lvl < 2) show(glyph(t));
        prompt = lvl < 2 ? `This is ${said(t)}! Find the same one.` : fresh(['Find the letter #.', 'Where is the letter #?', 'Can you see the letter #?', 'Show me the letter #.'], '_letter').replace('#', said(t)); praise = `Yes! ${said(t)}!`;
      } else if (lvl < 7) {                              // a capital and its small partner: first the pairs that look alike, then the ones that do not
        const big = fresh([...(lvl === 5 ? 'COSKPUVWXZ' : 'ABDEGQRFHNT')], 'abc-p'); t = low(big); opts = unlike([t], 2);
        show(glyph(big)); prompt = `This is big ${said(t)}! Find small ${said(t)}.`; praise = `Yes! Small ${said(t)}!`; tell = x => `That is small ${said(x)}!`;
      } else if (lvl === 7 || lvl === 9) {               // the first letter of a word: at level 7 Jumbo names the picture and the letter, at level 9 only the picture
        t = fresh(Object.keys(BY), 'abc-s'); const [id, w] = pick(BY[t]); opts = unlike([t], 2, lvl === 9 ? EARS.find(x => x.includes(t)) : '');
        show(pic(id)); prompt = lvl === 9 ? `${cap(w)}! Which letter does ${w} start with?` : `${cap(w)} starts with ${said(t)}! Find ${said(t)}.`; praise = `Yes! ${cap(w)} starts with ${said(t)}!`;
      } else {
        const set = fresh(TWINS, 'abc-t'), sm = set === low(set); t = pick([...set]); opts = [...set].filter(x => x !== t);
        prompt = sm ? `Find small ${said(t)}.` : `Find the letter ${said(t)}.`; praise = sm ? `Yes! Small ${said(t)}!` : `Yes! ${said(t)}!`; if (sm) tell = x => `That is small ${said(x)}!`;
      }
      return choose({ key: t + lvl, prompt, praise, cls: `${c}${lvl < 2 || lvl > 4 && lvl !== 8 ? ' abc-pick' : ''}`,
        items: shuffle([{ html: glyph(t, 1), ok: true }, ...opts.map(x => ({ html: glyph(x), wrong: tell(x) }))]) });
    }) }; },
  };

  /* ---------- letter tiles dragged (or tapped, then sent) onto their places ----------
     places: [{ node, l }] in reading order. zone: a drop anywhere on it is a try (the name board); without one, each empty place is its own target.
     inOrder: only the first empty place can be filled. reach: how far to the side of its place a tile may be let go and still land (let go on its own place, it always lands). call: how a tile is named after a slip.
     Where the capital and the small letter have one shape (S s, V v), either tile is taken and the place shows the right one: the eye cannot fairly tell them apart on tiles of one size.
     Resolves with the number of slips, three at most, so stray hands can never spoil more than one round. */
  const suits = (t, l) => t === l || low(t) === low(l) && 'cokpsuvwxz'.includes(low(t));
  function tiles({ tray, letters, places, zone, inOrder, reach, again, call = said, soon = novice }) {
    let slips = 0, tries = 0;
    const all = letters.map(l => { const t = el('div', 'abc-tile', l); t.dataset.l = l; tray.append(t); return t; });
    const open = () => places.filter(p => !p.done), glow = on => (on || $$('.abc-hint', stage)).forEach(n => n.classList.toggle('abc-hint', !!on));
    const move = () => { const p = open()[0], left = all.filter(x => !x.dataset.done), t = p && (left.find(x => x.dataset.l === p.l) || left.find(x => suits(x.dataset.l, p.l))); return t && { path: [t, p.node] }; };
    coach(move, soon, 14000);                            // as slow to point as the tap rounds: the hand shows the answer, so a child who is thinking is left to think
    return live(new Promise(res => all.forEach(t => drag(t, pt => {
      const l = t.dataset.l, o = open(), far = p => Math.abs(centre(p.node).x - pt.x), by = (a, b) => far(a) - far(b);
      if (!o.length || !(zone ? inside(pt, zone, 14) : o.some(p => inside(pt, p.node, 22)))) return false;   // let go somewhere else: it glides home and nothing is counted
      const p = (inOrder ? o.slice(0, 1) : o).filter(x => suits(l, x.l)).sort(by)[0];
      if (!p || !inOrder && far(p) > reach && !inside(pt, p.node, 22)) {
        slips++; sfx.bad(); wobble(zone || o.sort(by)[0].node); say(`That is ${call(l)}! ${again}`);
        if (++tries > 1) { const m = move(); if (m) { glow(m.path); showHand(m); } }           // two wrong tries: show the tile and where it goes
        return false;
      }
      p.done = true; p.node.dataset.done = 1; p.node.textContent = p.l; p.node.classList.remove('abc-next'); p.node.classList.add('abc-in'); t.dataset.done = 1;
      tries = 0; glow(); sfx.drop(); say(said(p.l) + '!');
      if (inOrder && open()[0]) open()[0].node.classList.add('abc-next');
      if (!open().length) res(Math.min(slips, 3));
      return true;
    }))));
  }

  /* ---------- My name: find it, find its first letter, build it, pick it out from names like it ---------- */
  const NAMES = ('Avi Asha Arjun Ananya Abhinav Abhishek Ben Bala Bella Bhavna Bhaskar Benjamin Cara Charu Chetan Chandni Dev Diya Divya Deepak Devansh Darshana Eva Esha Emily Eshaan Edward Elizabeth ' +
    'Faiz Farah Fatima Farhan Freddie Florence Gia Gita Gauri Ganesh Gayatri Gabriel Hari Hema Harsh Hannah Harish Himanshu Ira Isha Imran Ishaan Indira Isabel Jay Jaya Jatin Jacob Joseph Jasmine ' +
    'Kim Kavi Kiran Kabir Kavita Kartik Krishna Leo Lata Lily Leela Lalit Lokesh Lakshmi Max Maya Meera Mohan Manish Madhuri Mohammed Nia Neha Noah Nisha Nikhil Naveen Nandini Om Omar Ojas Oscar Omkar Olivia ' +
    'Pia Puja Priya Pavan Peter Pranav Prakash Parvati Qasim Quinn Qadir Raj Ria Ravi Rani Rohan Rahul Rachel Radhika Rishabh Sam Sia Sara Sita Sunil Sneha Sanjay Shreya Sandeep Samantha ' +
    'Tom Tara Tina Tarun Tanvi Tejas Thomas Trisha Uma Uday Usha Urvi Umesh Ujjwal Urmila Ved Vani Veer Vivek Varun Vidya Vikram Vaishali Will Wasim Wendy Walter William Xena Xavier Xander ' +
    'Yash Yara Yusuf Yamini Yogesh Yuvraj Zoe Zara Zoya Zain Zubin Zainab Zaheer').split(' ');
  const EASY = 'dog cat ball car apple fish duck bus banana cow'.split(' ');
  const tag = (w, n, ok) => `<b class="abc-name" style="--n:${n}"${ok ? ' data-ok="1"' : ''}>${w}</b>`;   // n: the longest name on show, so every name is printed the same size

  async function build(lvl, name, my) {                  // 4: onto a faint copy, any order. 5: from the first letter on. 6: no copy, the first letter given. 8: the same, with two tiles that are not in the name
    const n = name.length, inOrder = lvl > 4, bare = lvl === 6 || lvl === 8, letters = [...name].slice(bare ? 1 : 0), its = [...low(name)], clash = x => its.filter(o => near(o, x)).length;
    if (lvl === 8) letters.push(...shuffle([...low(AZ)]).filter(x => !its.includes(x)).sort((a, b) => clash(a) - clash(b)).slice(0, Math.min(2, 13 - n)));   // the letters least like those of the name; a name of twelve letters leaves room for one
    const W = stage.clientWidth - 20, H = stage.clientHeight - 20, u = Math.min((W - 16 - 4 * (n - 1)) / n, H * .17, 120), room = H * .9 - u * 1.5 - 44;
    let t = 0, cols = 1;                                 // the biggest tiles that fit under the board in one, two or three rows
    for (let r = 1; r <= 3; r++) { const k = Math.ceil(letters.length / r), s = Math.min((W - 10 * (k - 1)) / k, (room - 10 * (r - 1)) / r, 132); if (s > t + 1) { t = s; cols = k; } }
    const board = el('div', 'abc-board fit'), tray = el('div', 'abc-tray fit');
    board.style.setProperty('--u', u + 'px'); tray.style.cssText = `--t:${t}px;--cols:${cols}`;
    const places = [...name].map((l, k) => { const s = el('div', 'abc-slot', bare && k ? '' : l); s.dataset.want = l; board.append(s); return { node: s, l }; });
    if (bare) { places[0].done = true; places[0].node.dataset.done = 1; places[0].node.classList.add('abc-in'); }
    if (inOrder) places.find(p => !p.done).node.classList.add('abc-next');
    stage.append(board, tray);
    let mixed = shuffle(letters); for (let k = 0; k < 8 && mixed.join('') === letters.join(''); k++) mixed = shuffle(letters);   // not already in order
    const prompt = lvl === 8 ? `Make ${my} name. Careful! Some of these letters are not in it.` : bare ? `Make ${my} name. It starts with ${said(name[0])}.` : inOrder ? `Make ${my} name. Start with ${said(name[0])}.` : `Make ${my} name.`;
    ask(prompt);
    const mistakes = await tiles({ tray, letters: mixed, places, zone: board, inOrder, reach: Math.max(u * .9, 44), again: `Make ${my} name.`, call: l => (l === up(l) ? 'big ' : 'small ') + said(l) });
    await wait(500); board.classList.add('abc-done'); sfx.win(); await say(my === 'my' ? 'Jumbo! You made my name!' : `${name}! You made your name!`);
    return { mistakes };
  }

  const nameGame = {
    id: 'myname', name: 'My name', group: 'letters', max: 8, age: 3, from: [0, 0, 2, 4], skill: 'Knowing your own name',
    get art() { return sign(`<text x="50" y="80" font-size="46">${printed().name[0]}</text>`, '#2B2350', '<rect x="9" y="14" width="82" height="74" rx="15" fill="#FFFDF7"/><path d="M9 38V29a15 15 0 0 1 15-15h52a15 15 0 0 1 15 15v9z" fill="#F0483E"/><rect x="38" y="22" width="24" height="7" rx="3.5" fill="#fff"/>'); },
    together: ['Write your child\'s name on a card and stick it on their cup or their door. Read it together, pointing at each letter.', 'Write the name in big letters, cut the letters apart, and put them back in order together.', 'Find the first letter of the name on a packet in the kitchen.'],
    async play(lvl) {
      const { name, own } = printed(), my = own ? 'your' : 'my', F = name[0], n = name.length;
      if (lvl > 3 && lvl !== 7) return build(lvl, name, my);
      if (lvl > 1 && lvl < 4) return { mistakes: await asks(lvl, () => {   // the first letter, from two and from three: the name stays in view with that letter coloured
        const c = tint(); stage.append(el('div', `abc-show abc-word fit ${c}`, tag(`<i>${F}</i>${name.slice(1)}`, n)));
        return choose({ prompt: `${cap(my)} name starts with ${said(F)}! Find ${said(F)}.`, praise: `Yes! ${name} starts with ${said(F)}!`, cls: `abc-pick ${c}`,
          items: shuffle([{ html: glyph(F, 1), ok: true }, ...unlike([F], lvl - 1).map(x => ({ html: glyph(x), wrong: `That is ${said(x)}!` }))]) });
      }) };
      /* 0: against a picture. 1: against a name that looks nothing like it. 7: among names of about the same length, one of them with the same first letter */
      const rest = NAMES.filter(x => low(x) !== low(name)), odd = rest.filter(x => !alike(x[0], F) && Math.abs(x.length - n) > 1);
      const close = list => shuffle(list).sort((a, b) => Math.abs(a.length - n) - Math.abs(b.length - n)).slice(0, 3);   // the three nearest in length
      return { mistakes: await asks(lvl ? lvl === 1 ? 2 : 3 : 2, () => {
        const id = fresh(EASY, 'abc-pic'), list = !lvl ? [] : lvl === 1 ? [fresh(odd.length > 1 ? odd : rest, 'abc-odd')] : [fresh(close(rest.filter(x => x[0] === F)), 'abc-same'), fresh(close(rest.filter(x => x[0] !== F)), 'abc-else')];
        const wide = Math.max(n, ...list.map(x => x.length));
        return choose({ prompt: `Find ${my} name.`, praise: `Yes! ${name}! That is ${my} name.`, cls: 'abc-names',
          items: shuffle([{ html: tag(name, wide, 1), ok: true }, ...(lvl ? list.map(x => ({ html: tag(x, wide), wrong: `That says ${x}.` })) : [{ html: pic(id), wrong: `That is the ${WORD[id]}.` }])]) });
      }) };
    },
  };

  /* ---------- ABC train: four wagons carry letters in order, and the empty ones wait for theirs ---------- */
  const trainGame = {
    id: 'abcorder', name: 'ABC train', group: 'letters', max: 7, age: 4, from: [0, 0, 0, 3], skill: 'The order of the alphabet',
    art: sign('<text x="27" y="59" font-size="30">A</text><text x="73" y="59" font-size="30">B</text>', '#fff', '<path d="M8 55h84" stroke="#2B2350" stroke-width="5"/><rect x="5" y="28" width="44" height="40" rx="9" fill="#3B8FF0"/><rect x="51" y="28" width="44" height="40" rx="9" fill="#2A8F47"/><g fill="#2B2350"><circle cx="16" cy="73" r="8"/><circle cx="38" cy="73" r="8"/><circle cx="62" cy="73" r="8"/><circle cx="84" cy="73" r="8"/></g>'),
    together: ['Sing the alphabet song slowly together, and stop now and then so your child can say the next letter.', 'Write A to E on five scraps of paper, mix them up, and put them back in order together.', 'On the stairs, say one letter for each step: A, B, C.'],
    async play(lvl) {
      /* 0: A, then A B, then A B C, each with one empty wagon at the end and two tiles. 1: four in a row anywhere up to G. 2: three tiles. 3: up to M. 4: the whole alphabet.
         5: the empty wagon is in the middle. 6: two empty wagons. 7: small letters. Two tiles: three trains in a round. Three tiles and one empty wagon: two trains. */
      const end = [3, 6, 6, 12, 25, 25, 25, 25][lvl], starts = shuffle([...Array(end - 2).keys()]), nt = lvl < 2 ? 2 : 3; let q = 0;
      return { mistakes: Math.min(3, await asks(lvl > 5 ? 6 : nt, async () => {
        const at = starts[q % starts.length], row = [...(lvl ? AZ.slice(at, at + 4) : AZ.slice(0, 2 + q))].map(l => lvl === 7 ? low(l) : l), last = row.length - 1; q++;
        const two = shuffle([[1, 2], [1, 3], [2, 3]]), ok = f => two.find(([a, b]) => !f(row[a], row[b]));   // two missing letters are not a look-alike pair (n o p q has no clean pair: there, not two from one family)
        const gaps = lvl < 5 ? [last] : lvl === 5 ? [1 + rand(2)] : ok(near) || ok(kin) || two[0];
        const want = gaps.map(k => row[k]), around = AZ.slice(Math.max(0, at - 2), at + 6);          // the other tiles come from further along the alphabet, and look unlike the missing ones
        const letters = shuffle([...want, ...unlike(want, nt - want.length, lvl === 7 ? low(around) : around)]);
        const W = stage.clientWidth, H = stage.clientHeight, u = Math.min((W - 22) / 4.65, H * .3, 180), t = Math.min((W - 20 - 14 * (nt - 1)) / nt, H * .26, 132);
        const rail = el('div', 'abc-rail fit'), train = el('div', 'abc-train'), tray = el('div', 'abc-tray fit');
        rail.style.setProperty('--u', u + 'px'); tray.style.cssText = `--t:${t}px;--cols:${nt};height:${t}px`;
        train.append(el('div', 'abc-loco', pic('train')));
        const wags = row.map((l, k) => { const gap = gaps.includes(k), w = el('div', 'abc-wag' + (gap ? ' abc-gap' : ''), gap ? '' : l); if (gap) w.dataset.want = l; train.append(w); return w; });
        rail.append(train); stage.append(rail, tray);
        const light = async (w, text) => { w.classList.add('abc-lit'); sfx.tap(); await (text ? say(text) : wait(700)); w.classList.remove('abc-lit'); await wait(120); };
        for (const [k, w] of wags.entries()) await light(w, gaps.includes(k) ? '' : said(row[k]) + '.');   // Jumbo reads along the train; an empty wagon gets a silent beat
        const ques = gaps[1] ? 'Two are missing. Put them in.' : lvl === 5 ? 'Which one is missing?' : 'What comes next?';
        ask(ques);
        let speaks = true;                               // a wagon says its letter when it is touched, but not while Jumbo reads the whole train: the letters must be heard in order
        wags.forEach(w => w.addEventListener('pointerdown', () => { if (speaks && w.textContent) sayGently(said(w.textContent) + '.'); }));
        const slips = await tiles({ tray, letters, places: gaps.map(k => ({ node: wags[k], l: row[k] })), reach: u * .62, again: ques, soon: novice && q === 1 });   // a new child is shown how to drag on the first train only: after that the hand would be giving the answers
        speaks = false; await wait(500); tray.style.visibility = 'hidden';
        for (const [k, w] of wags.entries()) await light(w, said(row[k]) + (k < last ? '.' : '!'));
        sfx.win(); train.classList.add('abc-off'); await say('Off goes the train!'); await wait(600);
        return slips;
      })) };
    },
  };

  GAMES.push(lettersGame, nameGame, trainGame);
})();
