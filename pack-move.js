/* Two games that happen away from the screen. Jumbo asks, the child does it in the room, then taps the thumb.
   Nothing here can be checked by the app, so nothing can be wrong: at the end a grown-up or the child says how it went, and that moves the level. */
(() => {
  for (const id of 'clap nose foot hello raisedhand ear mouth eyes hug chair dancer frog rabbit elephant bird cat duck giraffe snail runner walker yoga footprints tooth tongue shush silly sleepy hand fish lion horse bee snake crab monkey butterfly penguin key bag box clock door window bed mirror ant ladder tap ice soap car bulb leg muscle thumbsup happy tired thinking magnifier spoon cup shoe ball book socks teddy bottle plate bowl cap toothbrush gem pencil wheel rock shirt fork bell sofa coat glass'.split(' '))
    if (!ALL_PICS.includes(id)) ALL_PICS.push(id);

  const root = cls => { const r = el('div', 'mov-root fit ' + (cls || '')); stage.append(r); return r; };
  /* One thing to do. pics: what to show. Resolves when the thumb is tapped; the thumb only comes once there has been time to do it. */
  async function task(text, pics, hold, first) {
    stage.innerHTML = '';
    const r = root(), card = el('div', 'mov-card n' + pics.length, pics.join('')), btn = el('button', 'mov-btn', pic('thumbsup') + '<b>Done!</b>');
    r.append(card);
    await ask(text);
    await wait(hold);
    r.append(btn); sfx.drop();
    if (first) say('Tap the thumb when you have done it.');
    coach(() => btn.isConnected && { tap: btn }, false, 12000);
    await tapped(btn);
    sfx.good(); burst(btn); await wait(350);
  }
  /* How did it go? The answer is the only measure there is. */
  async function verdict(question, good, hard) {
    stage.innerHTML = '';
    const r = root('mov-ask'), row = el('div', 'mov-row');
    const a = el('button', 'mov-btn', pic(good[0]) + `<b>${good[1]}</b>`), b = el('button', 'mov-btn', pic(hard[0]) + `<b>${hard[1]}</b>`);
    a.dataset.ok = 1; row.append(a, b); r.append(row);
    ask(question);
    const easy = await live(new Promise(res => { a.addEventListener('pointerdown', () => res(true), { once: true }); b.addEventListener('pointerdown', () => res(false), { once: true }); }));
    sfx.win(); await say(easy ? 'Well done!' : 'That is all right. Good try!');
    return easy;
  }
  const two = (pool, key) => { const a = fresh(pool, key); let b; do b = pick(pool); while (b === a); return [a, b]; };
  const low = s => s[0].toLowerCase() + s.slice(1, -1);          // "Clap your hands." -> "clap your hands"

  const BODY = [['Clap your hands.', 'clap'], ['Touch your nose.', 'nose'], ['Stamp your feet.', 'foot'], ['Wave hello.', 'hello'], ['Reach up high.', 'raisedhand'], ['Touch your ears.', 'ear'],
    ['Open your mouth wide.', 'mouth'], ['Blink your eyes.', 'eyes'], ['Give yourself a hug.', 'hug'], ['Sit down. Now stand up.', 'chair'], ['Turn around.', 'dancer'],
    ['Shake your hands.', 'hand'], ['Show your muscles.', 'muscle'], ['Show your teeth.', 'tooth'], ['Touch your toes.', 'footprints'], ['Tap your knees.', 'leg'], ['Stick out your tongue.', 'tongue'], ['Whisper shh.', 'shush'], ['Give a big yawn.', 'sleepy'], ['Make a silly face.', 'silly']];
  const ANIMAL = [['Jump like a frog.', 'frog'], ['Hop like a rabbit.', 'rabbit'], ['Stomp like an elephant.', 'elephant'], ['Flap your arms like a bird.', 'bird'], ['Crawl like a cat.', 'cat'],
    ['Waddle like a duck.', 'duck'], ['Stretch up tall like a giraffe.', 'giraffe'], ['Curl up small like a snail.', 'snail'],
    ['Swim like a fish.', 'fish'], ['Roar like a lion.', 'lion'], ['Gallop like a horse.', 'horse'], ['Buzz around like a bee.', 'bee'], ['Slither like a snake.', 'snake'], ['Walk sideways like a crab.', 'crab'], ['Swing your arms like a monkey.', 'monkey'], ['Flutter like a butterfly.', 'butterfly'], ['Waddle like a penguin.', 'penguin']];
  const COUNTED = [['Jump', 'frog'], ['Clap', 'clap'], ['Stamp your feet', 'foot'], ['Touch your toes', 'footprints'], ['Turn around', 'dancer'], ['Hop', 'rabbit'], ['Wave', 'hello'], ['Tap your knees', 'leg'], ['Stretch up high', 'giraffe'], ['Blink', 'eyes']];
  const ONE = BODY.filter(x => !x[0].includes('. '));            // one-sentence actions join up into "this, then that"
  const STEADY = [['Stand on one foot. Count to five.', 'yoga'], ['Walk on your tiptoes.', 'footprints'], ['Walk backwards, three steps.', 'walker'], ['Hop on one foot, three times.', 'leg'],
    ['Run on the spot.', 'runner'], ['Stand still like a statue. Count to five.', 'yoga'], ['Walk in a straight line, heel to toe.', 'footprints']];

  const BOTH_AT_ONCE = [['Stand on one foot and clap three times.', 'leg', 'clap'], ['Stand on one foot and touch your nose.', 'leg', 'nose'], ['Walk on your tiptoes with your hands up high.', 'footprints', 'raisedhand'],
    ['Pat your head and rub your tummy.', 'hand', 'hand'], ['March on the spot and touch each knee with your other hand.', 'leg', 'hand'], ['Put a sock on your head and walk five steps. Do not let it fall.', 'socks', 'walker']];
  /* What Jumbo says, a picture of it (crossed out: it is what NOT to do), and what a child who did the opposite has done. */
  const OPPOSITE = [['Reach up high.', 'raisedhand', 'reach down low'], ['Sit down.', 'chair', 'stand up'], ['Make yourself small.', 'snail', 'make yourself big'], ['Make a happy face.', 'happy', 'make a sad face'],
    ['Take three steps forwards.', 'walker', 'take three steps backwards'], ['Say hello loudly.', 'hello', 'say it softly'], ['Look up.', 'eyes', 'look down']];
  const not = id => `<span class="mov-not">${pic(id)}</span>`;

  const moveGame = { id: 'move', name: 'Move with Jumbo', art: pic('dancer'), group: 'hands', max: 8, age: 2, from: [0, 1, 3, 4], skill: 'Moving the whole body',
    together: ['Put a line of tape on the floor and walk along it, then walk it backwards.', 'Roll a ball to each other, then try a gentle throw and catch with a soft toy.', 'Play statues: dance to a song and freeze when it stops.'],
    async play(lvl) {
      const n = lvl < 3 ? 3 : 2;                                   // three small things, or two longer ones
      for (let k = 0; k < n; k++) {
        if (lvl === 0) { const a = fresh(BODY, 'movB'); await task(a[0], [pic(a[1])], 3000, novice && !k); }
        else if (lvl === 1) { const a = fresh(ANIMAL, 'movA'); await task(a[0], [pic(a[1])], 4000, false); }
        else if (lvl === 2) { const a = fresh(COUNTED, 'movC'), c = 2 + rand(2); await task(`${a[0]} ${NUM[c]} times. ${cap(NUM.slice(1, c + 1).join(', '))}.`, Array(c).fill(pic(a[1])), 3500, false); }
        else if (lvl === 3) { const [a, b] = two(ONE, 'movB'); await task(`${a[0].slice(0, -1)}, then ${low(b[0])}.`, [pic(a[1]), pic(b[1])], 5000, false); }
        else if (lvl === 4) { const a = fresh(STEADY, 'movS'); await task(a[0], [pic(a[1])], 6000, false); }
        else if (lvl === 6) { const a = fresh(BOTH_AT_ONCE, 'movT'); await task(a[0], a.slice(1).map(x => pic(x)), 7000, false); }
        else if (lvl === 7) { const a = fresh(OPPOSITE, 'movO'); await task(`Do the opposite! ${a[0]}`, [not(a[1])], 5000, false); await say(`The opposite of ${low(a[0])} is ${a[2]}!`); }
        else if (lvl === 8) {                                      // "before" turns the order round and "after" does not, so the little word must be heard. No pictures of the actions: they would show an order
          const [a, b] = two(ONE.filter(x => x[1] !== 'eyes'), 'movB'), before = rand(2), [c, d] = before ? [b, a] : [a, b];
          await task(`${before ? 'Before' : 'After'} you ${low(a[0])}, ${low(b[0])}.`, [pic('ear')], 7000, false); await say(`First ${low(c[0])}. Then ${low(d[0])}.`);
        }
        else { const [a, b] = two(ONE, 'movB'), c = fresh(ANIMAL, 'movA'); await task(`${a[0].slice(0, -1)}, then ${low(b[0])}, then ${low(c[0])}.`, [pic(a[1]), pic(b[1]), pic(c[1])], 7000, false); }
      }
      return { mistakes: await verdict(fresh(['Was that easy, or hard?', 'How was that? Easy, or hard?', 'Phew! Easy, or hard?'], '_how'), ['happy', 'Easy'], ['tired', 'Hard']) ? 0 : 2 };
    } };

  const THING = 'spoon cup shoe ball book socks teddy bottle plate bowl cap toothbrush box bag clock door chair window bed phone mirror tap key pencil'.split(' ');
  const COLOUR = ['red', 'blue', 'yellow', 'green', 'orange', 'pink', 'white', 'black', 'brown', 'purple', 'grey'];
  const KIND = [['something round', form('circle', INK.blue)], ['something soft', pic('teddy')], ['something hard', pic('rock')], ['something long', pic('pencil')], ['something shiny', pic('gem')], ['something that rolls', pic('wheel')], ['something square', form('square', INK.green)],
    ['something flat', pic('plate')], ['something tiny', pic('ant')], ['something tall', pic('ladder')], ['something wet', pic('tap')], ['something cold', pic('ice')], ['something that smells nice', pic('soap')]];
  const USE = [['something you can wear', 'shirt'], ['something you eat with', 'fork'], ['something you can read', 'book'], ['something that makes a sound', 'bell'], ['something you drink from', 'glass'], ['something to sit on', 'sofa'], ['something that keeps you warm', 'coat'],
    ['something that opens and closes', 'door'], ['something you can draw with', 'pencil'], ['something with wheels', 'car'], ['something you can carry things in', 'bag'], ['something that gives light', 'bulb'], ['something you wash with', 'soap']];
  const BOTH = [['small', 'red'], ['soft', 'white'], ['big', 'blue'], ['round', 'yellow'], ['long', 'green'], ['small', 'black']];
  const BUT = [['something round', 'a ball', 'ball'], ['something soft', 'a toy', 'teddy'], ['something you can wear', 'a shirt', 'shirt'], ['something you can read', 'a book', 'book'], ['something to sit on', 'a chair', 'chair'], ['something that rolls', 'a ball', 'ball'], ['something long', 'a pencil', 'pencil']];
  const SIZED = [['shoe', 'shoes'], ['book', 'books'], ['spoon', 'spoons'], ['bowl', 'bowls'], ['teddy', 'toys'], ['bag', 'bags']];   // most homes have these in several sizes, and none can break or cut
  Object.assign(WORD, { teddy: 'teddy', bottle: 'bottle', plate: 'plate', bowl: 'bowl', cap: 'cap', toothbrush: 'toothbrush', ...WORD });   // only the ones not named already
  const a = w => (/^[aeiou]/.test(w) ? 'an ' : /s$/.test(w) ? '' : 'a ') + w;      // a spoon, an egg, socks

  const findGame = { id: 'findit', name: 'Find it at home', art: pic('magnifier'), group: 'me', max: 8, age: 2, from: [0, 1, 3, 4], skill: 'Finding real things from a clue',
    together: ['Take turns: your child names a colour and you find something of that colour.', 'At tidy-up time ask for things by clue: "Bring me something soft."', 'On a walk, look for three round things and three red things.'],
    async play(lvl) {
      const n = lvl < 4 ? 2 : 1; let found = 0;
      for (let k = 0; k < n; k++) {
        let text, pics;
        if (lvl === 0) { const t = fresh(THING, 'finT'); text = `Find ${a(WORD[t])}.`; pics = [pic(t)]; }
        else if (lvl === 1) { const c = fresh(COLOUR, 'finC'); text = `Find something ${c}.`; pics = [blob(c)]; }
        else if (lvl === 2) { const t = fresh(KIND, 'finK'); text = `Find ${t[0]}.`; pics = [t[1]]; }
        else if (lvl === 3) { const t = fresh(USE, 'finU'); text = `Find ${t[0]}.`; pics = [pic('magnifier')]; }
        else if (lvl === 4) { const [x, y] = two(THING, 'finT'); text = `Find ${a(WORD[x])} and ${a(WORD[y])}.`; pics = [pic(x), pic(y)]; }
        else if (lvl === 5) { const c = fresh(COLOUR.slice(0, 4), 'finC'), m = 2 + rand(2); text = `Find ${NUM[m]} things that are ${c}.`; pics = Array(m).fill(blob(c)); }
        else if (lvl === 7) { const t = fresh(BUT, 'finN'); text = `Find ${t[0]}, but not ${t[1]}.`; pics = [not(t[2])]; }
        else if (lvl === 8) { const t = fresh(SIZED, 'finS'); text = `Find three ${t[1]}. Put them in a line, from small to big.`; pics = [50, 75, 100].map(k => `<span class="mov-size">${sized(t[0], k)}</span>`); }
        else { const t = fresh(BOTH, 'finB'); text = `Find something ${t[0]} and ${t[1]}.`; pics = [blob(t[1])]; }
        const line = lvl === 8;
        await task(line ? text : text + ' Bring it here, or point to it.', pics, line ? 8000 : 4000, novice && !k);
        if (await verdict(line ? 'Did you make the line?' : fresh(['Did you find it?', 'Have you got it?', 'Show Jumbo! Did you find it?', 'Was it hiding? Did you find it?'], '_got'), ['thumbsup', line ? 'Did it!' : 'Found it!'], ['thinking', 'Not this time'])) found++;
      }
      return { mistakes: found === n ? 0 : n === 1 || !found ? 2 : 1 };
    } };

  GAMES.push(moveGame, findGame);
})();
