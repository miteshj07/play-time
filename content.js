'use strict';
/* Play Time content: every word, picture and idea the app uses.
   Pictures are img/<id>.svg (Fluent Emoji by Microsoft, MIT licence). */

const parse = s => s.split(' ').map(x => { const [id, w] = x.split('='); return [id, (w || id).replace(/_/g, ' ')]; });
const pic = (id, cls = '') => `<img class="pic ${cls}" src="img/${id}.svg" alt="" draggable="false">`;
const sized = (id, k) => `<img class="pic" src="img/${id}.svg" alt="" draggable="false" style="width:${k}%;height:${k}%">`;

const INK = { red: '#F0483E', blue: '#3B8FF0', yellow: '#FFC83D', green: '#3FB65F', orange: '#FF8A2B', purple: '#9B6BF2', pink: '#FF7EB6', brown: '#9A6A45', black: '#26222E', white: '#FFFFFF' };
const blob = id => `<i class="blob${id === 'white' ? ' pale' : ''}" style="background:${INK[id]}"></i>`;

const starPath = 'M' + Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 19 : 46, a = Math.PI * k / 5 - Math.PI / 2; return (50 + r * Math.cos(a)).toFixed(1) + ' ' + (53 + r * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
const FORM = {
  circle: '<circle cx="50" cy="50" r="43"/>', square: '<rect x="10" y="10" width="80" height="80" rx="7"/>',
  triangle: '<path d="M50 9 93 87H7Z"/>', star: `<path d="${starPath}"/>`,
  heart: '<path d="M50 89C20 66 6 50 6 32 6 18 17 8 29 8c9 0 16 5 21 13 5-8 12-13 21-13 12 0 23 10 23 24 0 18-14 34-44 57z"/>',
  diamond: '<path d="M50 5 91 50 50 95 9 50Z"/>', rectangle: '<rect x="4" y="25" width="92" height="50" rx="7"/>', oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>',
};
/* a shape gets a different colour each time, so the child learns the shape and not the colour */
const form = (id, c) => `<svg class="pic form" viewBox="0 0 100 100" fill="${c || INK[pick(['red', 'blue', 'yellow', 'green', 'orange', 'purple'])]}" stroke-linejoin="round">${FORM[id]}</svg>`;

/* Word themes. Words are listed easiest first: the app opens them one at a time in this order. */
const THEMES = {
  animals: { name: 'Animals', icon: 'dog', the: 1, items: parse('dog cat cow fish bird duck horse elephant monkey rabbit lion tiger frog pig sheep bear butterfly bee turtle giraffe rooster goat zebra camel parrot peacock mouse owl penguin snake whale deer') },
  food: { name: 'Food', icon: 'apple', the: 1, items: parse('apple banana mango milk egg bread rice orange grapes carrot tomato roti watermelon strawberry potato corn pineapple cheese cookie cake icecream=ice_cream lemon pear cherries coconut broccoli') },
  home: { name: 'My home', icon: 'house', the: 1, items: parse('ball cup spoon bed chair book door key phone clock bag umbrella toothbrush soap bucket balloon teddy=teddy_bear bulb=light tv=T_V pencil scissors bell candle basket broom bat kite drum mirror window sofa bathtub plate bottle gift') },
  rides: { name: 'Things that go', icon: 'car', the: 1, items: parse('car bus train cycle plane=aeroplane auto=auto_rickshaw boat truck scooter tractor ambulance fireengine=fire_engine helicopter rocket ship bike=motorbike police=police_car taxi') },
  body: { name: 'My body', icon: 'hand', the: 1, q: w => `Where is the ${w}?`, items: parse('eye ear nose mouth hand foot leg tooth tongue') },
  clothes: { name: 'Clothes', icon: 'shirt', the: 1, items: parse('shirt pants shoe socks cap dress glasses coat gloves scarf') },
  outside: { name: 'Outside', icon: 'sun', the: 1, items: parse('sun moon star tree flower cloud rain rainbow water fire leaf mountain snowman') },
  feelings: { name: 'Feelings', icon: 'happy', q: w => `Who is ${w}?`, items: parse('happy sad angry sleepy surprised silly') },
  colours: { name: 'Colours', icon: 'palette', q: w => `Find ${w}!`, draw: blob, items: parse('red blue yellow green orange purple pink brown black white') },
  shapes: { name: 'Shapes', the: 1, draw: id => form(id), items: parse('circle square triangle star heart diamond rectangle oval') },
};

const EXTRA = parse('chick rose greenapple=green_apple redheart=red_heart yellowheart=yellow_heart greenheart=green_heart blueheart=blue_heart orangeheart=orange_heart purpleheart=purple_heart basketball eggplant=brinjal dolphin house');
const WORD = Object.fromEntries([...Object.values(THEMES).flatMap(t => t.items), ...EXTRA]);

const SOUNDS = [['cow', 'moo'], ['dog', 'woof woof'], ['cat', 'meow'], ['duck', 'quack quack'], ['sheep', 'baa'], ['pig', 'oink oink'], ['lion', 'roar'], ['rooster', 'cock-a-doodle-doo'], ['horse', 'neigh'], ['bee', 'buzz'], ['frog', 'ribbit'], ['bird', 'tweet tweet'], ['snake', 'hiss'], ['owl', 'hoo hoo'], ['mouse', 'squeak squeak'], ['monkey', 'ooh ooh, aah aah']];
const FOODS = [['banana', 'banana', 'bananas'], ['mango', 'mango', 'mangoes'], ['carrot', 'carrot', 'carrots'], ['cookie', 'cookie', 'cookies'], ['strawberry', 'strawberry', 'strawberries'], ['tomato', 'tomato', 'tomatoes'], ['pear', 'pear', 'pears'], ['lemon', 'lemon', 'lemons']];
const COUNTABLES = [['duck', 'duck', 'ducks'], ['ball', 'ball', 'balls'], ['car', 'car', 'cars'], ['star', 'star', 'stars'], ['frog', 'frog', 'frogs'], ['bee', 'bee', 'bees'], ['balloon', 'balloon', 'balloons'], ['fish', 'fish', 'fish'], ['flower', 'flower', 'flowers'], ['banana', 'banana', 'bananas']];
const HUES = { red: 'apple strawberry tomato fireengine rose cherries redheart', yellow: 'banana sun lemon chick star corn yellowheart', green: 'frog leaf tree greenapple turtle broccoli greenheart', blue: 'whale water pants blueheart dolphin', orange: 'orange carrot tiger basketball orangeheart', purple: 'grapes eggplant purpleheart umbrella' };

const tower = n => `<span class="tower">${'<i></i>'.repeat(n)}</span>`;
const trainOf = n => `<span class="trainrow">${pic('train')}${pic('wagon').repeat(n)}</span>`;
const bunch = (id, n) => `<span class="bunch">${pic(id).repeat(n)}</span>`;
/* Opposites open one pair at a time, in this order. */
const OPP = [
  { a: 'big', b: 'small', make: () => { const id = pick(['ball', 'dog', 'apple', 'car', 'star', 'teddy']); return [sized(id, 92), sized(id, 38)]; } },
  { a: 'tall', b: 'short', make: () => [tower(5), tower(2)] },
  { a: 'long', b: 'short', wide: 1, make: () => [trainOf(4), trainOf(1)] },
  { a: 'happy', b: 'sad', make: () => [pic('happy'), pic('sad')] },
  { a: 'hot', b: 'cold', make: () => [pic('fire'), pic('ice')] },
  { a: 'day', b: 'night', q: ['Which one is day?', 'Which one is night?'], make: () => [pic('sun'), pic('moon')] },
  { a: 'fast', b: 'slow', make: () => [pic('rabbit'), pic('turtle')] },
  { a: 'many', b: 'one', q: ['Which one has many?', 'Which one has just one?'], make: () => { const id = pick(['apple', 'star', 'ball']); return [bunch(id, 6), sized(id, 40)]; } },
  { a: 'heavy', b: 'light', make: () => [pic('elephant'), pic('feather')] },
  { a: 'open', b: 'closed', make: () => [pic('openbook'), pic('book')] },
  { a: 'awake', b: 'asleep', make: () => [pic('happy'), pic('sleepy')] },
];

const STICKERS = 'rocket rainbow unicorn dino crown trophy robot castle wheel glowstar guitar medal gem wand dragon octopus shark panda fox koala lollipop cupcake planet tent kite gift party sparkles penguin peacock'.split(' ');
const UI = 'elephant house speaker box train wagon basket paws magnifier abacus puzzle notes palette lock books crayon feather ice openbook rabbit turtle sleepy'.split(' ');
const ALL_PICS = [...new Set([...Object.values(THEMES).filter(t => !t.draw).flatMap(t => t.items.map(x => x[0])), ...EXTRA.map(x => x[0]), ...STICKERS, ...UI])];

/* One of these is shown when a session ends: a game to play together, away from the screen. */
const TOGETHER = {
  animals: ['Walk like an elephant together, then hop like a frog. Take turns choosing the animal.', 'Make animal sounds at each other: one of you makes the sound, the other guesses the animal.', 'Find three animals in a picture book and name them together.'],
  food: ['In the kitchen, find a banana and an apple. Ask which one is bigger.', 'Let your child drop grains into a bowl, one pinch at a time, while you count aloud.', 'At the next meal, name each food on the plate together.'],
  home: ['Hide a spoon under one of three cups, move them slowly, and ask where it is.', 'Roll a ball back and forth and count each roll aloud.', 'Ask your child to bring you a cup, then a shoe, then a book.'],
  rides: ['Line up toy cars from the biggest to the smallest.', 'Stand at the window and name every vehicle that passes.', 'Stick a line of tape on the floor and push a toy car along it.'],
  body: ['Play "touch your nose, touch your toes". Take turns giving the orders.', 'Sing a body song and point to each part as you sing it.', 'Wash hands together and count the fingers.'],
  clothes: ['Put a few socks in a pile and find the two that match.', 'Name each piece of clothing while getting dressed.', 'Play dress-up with a cap and a scarf in front of a mirror.'],
  outside: ['Go to a window or balcony and find the sun or moon, a tree and a bird.', 'Collect three leaves and line them up from big to small.', 'Pour water from one cup to another, outside or in the bath.'],
  feelings: ['Make happy, sad and sleepy faces at each other in a mirror.', 'Ask "How does teddy feel?" and give teddy a hug.', 'Before bed, each say one thing that made you happy today.'],
  colours: ['Pick one colour and find three things of that colour in the room.', 'Sort blocks or bottle caps into piles by colour.', 'Scribble together with two crayons and name the colours.'],
  shapes: ['Find a circle in the room: a plate, a clock, a ball.', 'Draw a big circle on paper and let your child scribble inside it.', 'Stack three boxes from the biggest to the smallest.'],
};
