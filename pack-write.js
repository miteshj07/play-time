'use strict';
/* Play Time pack: writing. The child writes a numeral or a capital letter with one finger, one stroke at a time, after watching Jumbo write it. */
(() => {
  /* ---------- the strokes. Our own, in the plain print forms taught in Indian and British schools: each stroke starts at or near its top, and a line across runs from left to right.
     A glyph is a list of strokes in the order they are written. A stroke is a line of points in a square that runs from 0 to 1. ---------- */
  /* part of an oval, in turns: 0 is its right-hand side, .25 its bottom, .5 its left, -.25 its top. Counting up goes clockwise. */
  const oval = (cx, cy, rx, ry, a, b) => Array.from({ length: 33 }, (_, k) => { const t = (a + (b - a) * k / 32) * 2 * Math.PI; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  const down = x => [[x, .1], [x, .9]], across = (y, a, b) => [[a, y], [b, y]];
  const NUMS = {
    1: [down(.5)],
    7: [[[.24, .1], [.76, .1], [.42, .9]]],
    4: [[[.38, .1], [.22, .62], [.8, .62]], down(.62)],                                   // slanting down and across, then the tall line
    0: [oval(.5, .5, .26, .4, -.25, -1.25)],
    2: [[...oval(.5, .34, .26, .24, -.46, .125), [.24, .9], [.78, .9]]],
    3: [[...oval(.49, .3, .23, .2, -.42, .25), ...oval(.49, .7, .26, .2, -.25, .42)]],
    5: [[[.3, .1], [.3, .46], ...oval(.48, .66, .27, .24, -.34, .4)], across(.1, .3, .74)],     // down and round, then its hat
    6: [[...oval(.66, .66, .41, .56, -.25, -.5), ...oval(.5, .66, .25, .24, .5, -.5)]],
    9: [[...oval(.47, .33, .245, .23, -.06, -1.06), [.7, .9]]],                            // round the ring and back up to the start, then straight down
    8: [[...oval(.5, .3, .21, .2, -.25, -.75), ...oval(.5, .7, .25, .2, -.25, .75), ...oval(.5, .3, .21, .2, .25, -.25)]],   // an S, then back up to the top
  };
  const stem = down(.28), bowl = [[.28, .1], [.5, .1], ...oval(.5, .3, .24, .2, -.25, .25), [.28, .5]];   // the tall line of B D E F P R, and the top half of P and R
  const ABC = {
    L: [[[.28, .1], [.28, .9], [.74, .9]]],
    T: [down(.5), across(.1, .2, .8)],
    I: [down(.5), across(.1, .3, .7), across(.9, .3, .7)],
    H: [down(.24), down(.76), across(.5, .24, .76)],
    E: [stem, across(.1, .28, .74), across(.5, .28, .66), across(.9, .28, .74)],
    F: [stem, across(.1, .28, .74), across(.5, .28, .66)],
    C: [oval(.52, .5, .3, .4, -.11, -.89)],
    O: [oval(.5, .5, .31, .4, -.25, -1.25)],
    U: [[[.24, .1], [.24, .62], ...oval(.5, .62, .26, .28, .5, 0), [.76, .1]]],
    J: [[[.62, .1], [.62, .66], ...oval(.42, .66, .2, .24, 0, .42)]],
    D: [stem, [[.28, .1], [.4, .1], ...oval(.4, .5, .37, .4, -.25, .25), [.28, .9]]],
    P: [stem, bowl],
    B: [stem, [[.28, .1], [.48, .1], ...oval(.48, .3, .22, .2, -.25, .25), [.28, .5], [.5, .5], ...oval(.5, .7, .26, .2, -.25, .25), [.28, .9]]],
    R: [stem, [...bowl, [.76, .9]]],
    V: [[[.2, .1], [.5, .9], [.8, .1]]],
    W: [[[.13, .1], [.31, .9], [.5, .1], [.69, .9], [.87, .1]]],
    X: [[[.22, .1], [.78, .9]], [[.78, .1], [.22, .9]]],
    A: [[[.5, .1], [.2, .9]], [[.5, .1], [.8, .9]], across(.6, .31, .69)],
    N: [down(.24), [[.24, .1], [.76, .9], [.76, .1]]],                                    // down; then from the top again, slanting down and straight up
    M: [down(.15), [[.15, .1], [.5, .9], [.85, .1], [.85, .9]]],
    K: [down(.26), [[.74, .1], [.26, .52], [.76, .9]]],
    Y: [[[.22, .1], [.5, .52]], [[.78, .1], [.5, .52], [.5, .9]]],
    Z: [[[.24, .1], [.76, .1], [.24, .9], [.76, .9]]],
    S: [[...oval(.47, .3, .22, .2, -.06, -.75), ...oval(.53, .7, .24, .2, -.25, .45)]],
    G: [[...oval(.52, .5, .3, .4, -.11, -1), [.56, .5]]],                                 // round like C, up to the middle, then a little line in
    Q: [oval(.5, .5, .31, .4, -.25, -1.25), [[.55, .63], [.83, .93]]],
  };
  /* The ink follows the finger. advance() says how far along the line stays within reach of the finger; the ink goes to the point of that part nearest the finger and a little beyond.
     So it never leaps ahead round a corner, and a finger that stops just short of the end still finishes the stroke. */
  function penAt(i, pts, p, R) {
    const e = advance(i, pts, p, R), lead = Math.round(R / 12), last = pts.length - 1;
    let near = i, d = Infinity;
    for (let k = Math.max(0, i - lead); k <= e; k++) { const q = Math.hypot(pts[k].x - p.x, pts[k].y - p.y); if (q <= d) { d = q; near = k; } }
    const n = Math.max(i, Math.min(e, near + lead));
    return e === last && last - n <= lead ? last : n;
  }

  /* the tile picture: the glyph itself with its green start dot */
  const tile = (strokes, colour) => `<svg class="pic" viewBox="0 0 100 100" fill="none" stroke="${colour}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">${strokes.map(s => `<polyline points="${s.map(p => (p[0] * 100).toFixed(1) + ',' + (p[1] * 100).toFixed(1)).join(' ')}"/>`).join('')}<circle cx="${strokes[0][0][0] * 100}" cy="${strokes[0][0][1] * 100}" r="9" fill="${INK.green}" stroke="#fff" stroke-width="4"/></svg>`;

  /* ---------- whose turn: every numeral or letter of a level gets its turn before any comes round again ---------- */
  const line = {}, was = {};
  function next(key, pool, first, mix) {
    if (!(line[key] || []).length) {
      let q = mix ? shuffle(pool) : pool.slice();
      if (q.includes(first)) q = [first, ...q.filter(x => x !== first)];
      if (q.length > 1 && q[0] === was[key]) q.push(q.shift());   // never the same one twice running
      line[key] = q;
    }
    return (was[key] = line[key].shift());
  }

  /* ---------- writing one glyph in the space `pad`. Jumbo draws each stroke with a moving dot, then the child writes it.
     The green dot is where the finger goes: it starts each stroke and waits at the last good point, so straying or lifting loses nothing.
     help: 0 a wide guide, 1 a thinner one, 2 only a faint outline with no arrows. ---------- */
  const INKS = [INK.blue, INK.red, INK.purple, INK.orange];
  async function write(strokes, pad, help, intro, prompt) {
    const B = board(), o = B.c.getBoundingClientRect(), r = pad.getBoundingClientRect();
    const h = Math.min(r.height, o.bottom - r.top - 10 - Math.min(24, o.height * .04));   // room is kept under the glyph: a line to write along must not lie on the bottom edge of the screen
    const s = Math.min(r.width / .92, h, 640), ox = r.left - o.left + (r.width - s) / 2, oy = r.top - o.top + (h - s) / 2;   // the lines keep a tenth of s clear above and below, so the dot is never cut off by the edge
    /* g: the painted guide, as wide as it can be while W, B and 8 still keep their shape (about 1 cm on a phone, nearly 2 cm on a tablet).
       R: the finger counts within R of the line, a band 2 cm across or more at the wide levels (less only on a screen too small for that). */
    const g = clamp(s * .15, 42, 100) * (help ? .6 : 1), R = Math.min(s * .3, help ? Math.max(44, s * .075) : Math.max(60, s * .1));
    const P = strokes.map(st => dense(st.map(p => ({ x: ox + p[0] * s, y: oy + p[1] * s })), 6));
    const ink = fresh(INKS, 'wri-ink'), dot = el('div', 'wri-dot'), w = B.c.wri = { strokes: P, k: 0, i: 0, on: false };   // kept on the canvas: the stroke and the point the child has reached
    let shown = null, stray = 0;                         // shown: Jumbo's own pencil line while he shows the way, [stroke, point]
    dot.style.setProperty('--d', (Math.min(o.width, o.height) < 500 ? 64 : 96) + 'px'); stage.append(dot);   // the dot is the thing to touch: as big as any other target (phone, tablet), on a thin guide too
    const lines = (list, width, colour) => { B.x.strokeStyle = colour; B.x.lineWidth = width; B.x.beginPath(); list.forEach(pts => pts.forEach((p, j) => j ? B.x.lineTo(p.x, p.y) : B.x.moveTo(p.x, p.y))); B.x.stroke(); };
    const paint = () => {
      B.clear();
      if (help > 1) {                                    // the outline of the whole glyph: drawn fat, then its inside wiped away
        lines(P, g + 7, 'rgba(43,35,80,.34)');
        B.x.globalCompositeOperation = 'destination-out'; lines(P, g, '#000'); B.x.globalCompositeOperation = 'source-over';
      } else { lines(P, g + 12, 'rgba(43,35,80,.14)'); lines(P, g, '#fff'); }
      const pts = P[w.k], a = g * .2, drawn = [];
      if (w.on && help < 2) for (let j = 10; j < pts.length - 8; j += 14) {   // arrows on the part still to be written show which way it goes
        const p = pts[j], q = pts[j + 1];
        if (j <= w.i || drawn.some(d => Math.hypot(d.x - p.x, d.y - p.y) < g * .55)) continue;   // where the line comes back over itself, only the arrow for the first time past
        drawn.push(p);
        B.x.save(); B.x.translate(p.x, p.y); B.x.rotate(Math.atan2(q.y - p.y, q.x - p.x)); lines([[{ x: -a * .6, y: -a }, { x: a * .5, y: 0 }, { x: -a * .6, y: a }]], a * .62, 'rgba(43,35,80,.32)'); B.x.restore();
      }
      lines(P.slice(0, w.k), g - 8, ink);
      if (w.on) lines([pts.slice(0, w.i + 1)], g - 8, ink);
      if (shown) { lines(P.slice(0, shown[0]), g * .22, 'rgba(43,35,80,.7)'); lines([P[shown[0]].slice(0, shown[1] + 1)], g * .22, 'rgba(43,35,80,.7)'); }
      const at = shown ? P[shown[0]][shown[1]] : pts && pts[w.i];
      dot.hidden = !at;
      if (at) { place(dot, at); dot.textContent = P.length > 1 ? (shown ? shown[0] : w.k) + 1 : ''; }
    };
    const written = live(new Promise(res => B.follow(p => {
      if (!p || !w.on) return;
      const pts = P[w.k], n = penAt(w.i, pts, p, R);
      if (n === w.i) return;
      w.i = n;
      if (n === pts.length - 1) {                        // this stroke is written
        const c = B.c.getBoundingClientRect(); sparkAt(c.left + pts[n].x, c.top + pts[n].y, 6, 50); sfx.key(330 + w.k * 70);
        w.k++; w.i = stray = 0;
        if (w.k === P.length) { w.on = false; paint(); return res(); }
      }
      paint();
    })));
    const way = () => {                                  // the rest of this stroke, for the hand to act out
      if (!w.on) return null;
      const c = B.c.getBoundingClientRect(), pts = P[w.k], every = Math.ceil((pts.length - w.i) / 24);
      return { path: pts.filter((_, j) => j >= w.i && ((j - w.i) % every === 0 || j === pts.length - 1)).map(p => ({ x: c.left + p.x, y: c.top + p.y })) };
    };
    B.c.addEventListener('pointerdown', e => {
      if (!w.on) return sparkAt(e.clientX, e.clientY, 5, 44);    // Jumbo is showing, or the glyph is finished: a touch is play
      const p = B.at(e), t = P[w.k][w.i];
      if (Math.hypot(t.x - p.x, t.y - p.y) < R * 1.5) return;
      boop(dot, sfx.tap);                                 // a touch somewhere else: the dot says "here I am"
      if (++stray < 2) return;
      showHand(way());                                    // from the second touch that misses, the hand shows the way: help that does not need the sound
      if (stray === 2) sayGently('Put your finger on the green dot.');
    });
    paint(); await say(intro);
    const step = Math.max(2, Math.round(s / 170));
    for (let k = 0; k < P.length; k++) {
      shown = [k, 0]; paint(); sfx.tap(); await wait(350);
      for (let i = 0, end = P[k].length - 1; ; i += step) { shown[1] = Math.min(i, end); paint(); if (i >= end) break; await wait(30); }
      await wait(250);
    }
    shown = null; w.on = true; paint(); dot.classList.add('wri-go'); ask(prompt);
    coach(way, novice, 6000);
    await written;
    sfx.win(); sparkAt(r.left + r.width / 2, r.top + r.height / 2, 12, s * .3);
  }

  /* ---------- write numbers: easiest shapes first, then a thinner guide, then only an outline. After a number is written, that many things arrive. ---------- */
  const NUM_SETS = ['17', '40', '23', '56', '98', '1740235698'].map(x => x.split(''));
  const numGame = { id: 'writenum', name: 'Write numbers', art: tile(NUMS[3], INK.blue), group: 'hands', max: 6, age: 4, from: [0, 0, 0, 2], skill: 'Writing the numbers',
    together: ['Pour a little flour or sand on a tray. Write a big number in it with one finger, starting at the top.', 'Draw a number on your child\'s back with your finger, slowly. Can they guess it?', 'Chalk the numbers one to five on the ground, big enough to walk along, each from its starting point.'],
    async play(lvl) {
      const n = +next('n' + lvl, NUM_SETS[Math.min(lvl, 5)], null, lvl > 4), word = NUM[n], c = fresh(COUNTABLES, 'wri-count');
      const wd = stage.clientWidth, ht = stage.clientHeight, tall = wd <= ht;
      const fit = el('div', 'wri-fit fit' + (tall ? ' wri-tall' : '')), pad = el('div', 'wri-pad'), tray = el('div', 'wri-tray');
      tray.style.setProperty('--u', Math.floor(tall ? Math.min((wd - 44) / 5, ht * .12, 110) : Math.min(wd * .1, (ht - 44) / 3, 110)) + 'px');
      fit.append(pad, tray); stage.append(fit);
      await write(NUMS[n], pad, Math.max(0, lvl - 4), `This is ${word}. Watch!`, `Now you write ${word}. Start at the green dot.`);
      await say(`${cap(word)}! You wrote ${word}.`);
      if (!n) await say(`Zero means none. No ${c[2]} at all!`);
      for (let k = 1; k <= n; k++) { tray.append(el('i', '', pic(c[0]))); sfx.key(262 * Math.pow(1.122, k)); await say(cap(NUM[k]) + '.'); }
      if (n) { sfx.good(); await say(`${cap(word)} ${n > 1 ? c[2] : c[1]}!`); }
      await wait(600);
      return { mistakes: 0 };
    } };

  /* ---------- write letters: capitals only, straight lines first, then curves, then slanting lines; then a thinner guide; then the child's own name.
     The first letter of the child's name comes first at every level it belongs to. ---------- */
  const ABC_SETS = ['LTI', 'HEF', 'COUJ', 'DPBR', 'VWX', 'ANMKYZ', 'SGQ'].map(x => x.split(''));
  const abcGame = { id: 'writeabc', name: 'Write letters', art: tile(ABC.A, INK.red), group: 'letters', max: 8, age: 4, from: [0, 0, 0, 2], skill: 'Writing capital letters',
    together: ['Write the first letter of your child\'s name, big, on paper. Let them go over it with a crayon, starting at the top.', 'Make a letter from sticks, straws or spoons. L, T and H are good ones to begin with.', 'Look for the first letter of your child\'s name on a packet, a shop sign or a number plate.'],
    async play(lvl) {
      const name = (S.name || '').normalize('NFD').toUpperCase(), own = name.replace(/[^A-Z]/g, ''), first = /^[A-Z]/.test(name) ? name[0] : '';   // a name in another script has no first letter here
      const fit = el('div', 'wri-fit wri-tall fit'), pad = el('div', 'wri-pad'), watch = ch => `This is the letter ${ch}. Watch!`, go = ch => `Now you write the letter ${ch}. Start at the green dot.`;
      stage.append(fit);
      if (lvl < 8) {
        const ch = next('a' + lvl, ABC_SETS[lvl] || ABC_SETS.flat(), first, lvl > 6);
        fit.append(pad);
        await write(ABC[ch], pad, lvl > 6 ? 1 : 0, watch(ch), go(ch));
        await say(ch === first ? `Yes! The letter ${ch} is for ${S.name}!` : `Yes! You wrote the letter ${ch}.`);
        return { mistakes: 0 };
      }
      const word = own || 'JUMBO';                       // no name given, or none in these letters: Jumbo's name is written instead
      const [kept, n] = (S.seen.wriName || '').split(':'), upTo = kept === word && +n < word.length ? +n : 0;   // the letter the name has reached: saved, so a long name gets to its last letters on another day
      const strip = el('div', 'wri-name', word.split('').map((c, k) => `<b${k < upTo ? ' class="wri-done"' : ''}>${c}</b>`).join('')), ch = word[upTo], box = strip.children[upTo];
      strip.style.setProperty('--u', clamp(Math.floor((stage.clientWidth - 20) / word.length) - 6, 12, 60) + 'px');
      box.className = 'wri-now'; fit.append(strip, pad);
      if (!upTo) await say(own ? 'Let us write your name.' : 'Let us write the name Jumbo.');
      await write(ABC[ch], pad, 1, watch(ch), go(ch));
      box.className = 'wri-done'; burst(box); S.seen.wriName = `${word}:${upTo + 1}`; save();
      if (upTo + 1 < word.length) await say(`Yes! You wrote the letter ${ch}.`);
      else { party(16); await say(own ? `${S.name}! You wrote your name!` : 'Jumbo! You wrote the name Jumbo!'); }
      return { mistakes: 0 };
    } };

  GAMES.push(numGame, abcGame);
})();
