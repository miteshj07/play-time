'use strict';
/* Play Time content: every word, picture and idea the app uses.
   Pictures are img/<id>.svg (Fluent Emoji by Microsoft, MIT licence). */

/* Play Time is also the playground of Ready Steady Jumbo (publish.sh there copies it into play/). HOST is then the page around the games: it knows the child, the voice and when to stop. On its own, HOST is null. */
const HOST = (() => { try { return window !== parent && parent.PLAYGROUND || null; } catch (e) { return null; } })();
if (!HOST && location.pathname.includes('/ready-steady-jumbo/')) location.replace('../');   // the copy in there is not for opening on its own
/* Its families are British. The words that are different there, and a van for the rickshaw. */
const UK = { 'a brinjal': 'an aubergine', 'an auto rickshaw': 'a van', brinjal: 'aubergine', 'auto rickshaw': 'van', cycle: 'bike', pants: 'trousers', slipper: 'flip-flop', roti: 'pitta bread', bathtub: 'bath' };
const local = t => HOST ? t.replace(RegExp(`\\b(${Object.keys(UK).join('|')})\\b`, 'gi'), w => { const to = UK[w.toLowerCase()]; return w[0] < 'a' ? to[0].toUpperCase() + to.slice(1) : to; }) : t;
const file = id => `img/${HOST && id === 'auto' ? 'van' : id}.svg`;

const parse = s => s.split(' ').map(x => { const [id, w] = x.split('='); return [id, (w || id).replace(/_/g, ' ')]; });
const pic = (id, cls = '') => `<img class="pic ${cls}" src="${file(id)}" alt="" draggable="false">`;
const sized = (id, k) => `<img class="pic" src="${file(id)}" alt="" draggable="false" style="width:${k}%;height:${k}%">`;

const INK = { red: '#F0483E', blue: '#3B8FF0', yellow: '#FFC83D', green: '#3FB65F', orange: '#FF8A2B', purple: '#9B6BF2', pink: '#FF7EB6', grey: '#98A0AE', brown: '#9A6A45', black: '#26222E', white: '#FFFFFF' };
const blob = id => `<i class="blob${id === 'white' ? ' pale' : ''}" style="background:${INK[id]}"></i>`;

const starPath = 'M' + Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 19 : 46, a = Math.PI * k / 5 - Math.PI / 2; return (50 + r * Math.cos(a)).toFixed(1) + ' ' + (53 + r * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
const FORM = {
  circle: '<circle cx="50" cy="50" r="43"/>', square: '<rect x="10" y="10" width="80" height="80" rx="7"/>',
  triangle: '<path d="M50 9 93 87H7Z"/>', star: `<path d="${starPath}"/>`,
  heart: '<path d="M50 89C20 66 6 50 6 32 6 18 17 8 29 8c9 0 16 5 21 13 5-8 12-13 21-13 12 0 23 10 23 24 0 18-14 34-44 57z"/>',
  diamond: '<path d="M50 5 91 50 50 95 9 50Z"/>', rectangle: '<rect x="4" y="25" width="92" height="50" rx="7"/>', oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>',
  cross: '<path d="M35 7h30v28h28v30H65v28H35V65H7V35h28z"/>', arrow: '<path d="M6 36h44V13l45 37-45 37V64H6z"/>', hexagon: '<path d="M27 10H73L96 50 73 90H27L4 50Z"/>', pentagon: '<path d="M50 6 95 39 78 92H22L5 39Z"/>',
};
/* a shape gets a different colour each time, so the child learns the shape and not the colour */
const form = (id, c) => `<svg class="pic form" viewBox="0 0 100 100" fill="${c || INK[pick(['red', 'blue', 'yellow', 'green', 'orange', 'purple'])]}" stroke-linejoin="round">${FORM[id]}</svg>`;

/* Word themes. Words are listed easiest first: the app opens them one at a time in this order. */
const THEMES = {
  animals: { name: 'Animals', icon: 'dog', the: 1, items: parse('dog cat cow fish bird duck horse elephant monkey rabbit lion tiger frog pig sheep bear butterfly bee turtle giraffe rooster goat zebra camel parrot peacock mouse owl penguin snake whale deer chick crab octopus dolphin shark hedgehog fox panda kangaroo koala crocodile dino=dinosaur swan flamingo ant spider snail caterpillar ladybird hippo seal') },
  food: { name: 'Food', icon: 'apple', the: 1, items: parse('apple banana mango milk egg bread rice orange grapes carrot tomato roti watermelon strawberry potato corn pineapple cheese cookie=biscuit cake icecream=ice_cream lemon pear cherries coconut broccoli pizza sandwich juice peach kiwi honey donut=doughnut mushroom onion popcorn pancakes noodles butter eggplant=brinjal lollipop pie') },
  home: { name: 'My home', icon: 'house', the: 1, items: parse('ball cup spoon bed chair book door key phone clock bag umbrella toothbrush soap bucket balloon teddy=teddy_bear bulb=light tv=T_V pencil scissors bell candle basket broom bat kite drum mirror window sofa bathtub plate bottle gift box fork bowl pan doll robot toilet shower tap sponge teapot torch ladder hammer bin crayon paintbrush piano guitar dice yoyo') },
  rides: { name: 'Things that go', icon: 'car', the: 1, items: parse('car bus train cycle plane=aeroplane auto=auto_rickshaw boat truck scooter tractor ambulance fireengine=fire_engine helicopter rocket ship bike=motorbike police=police_car taxi speedboat sled=sledge') },
  body: { name: 'My body', icon: 'hand', the: 1, q: w => `Where is the ${w}?`, items: parse('eye ear nose mouth hand foot leg tooth tongue muscle=arm thumbsup=thumb') },
  clothes: { name: 'Clothes', icon: 'shirt', the: 1, items: parse('shirt pants shoe socks cap dress glasses coat gloves scarf hat boot sandal=slipper shorts swimsuit sunglasses crown watch ring handbag backpack') },
  outside: { name: 'Outside', icon: 'sun', the: 1, items: parse('sun moon star tree flower cloud rain rainbow water fire leaf mountain snowman snowflake shell sunflower nest web beach planet volcano ice fountain road') },
  feelings: { name: 'Feelings', icon: 'happy', q: w => `Who is ${w}?`, items: parse('happy sad angry sleepy surprised silly scared laughing crying sick tired worried excited') },
  colours: { name: 'Colours', icon: 'palette', q: w => `Find ${w}!`, draw: blob, items: parse('red blue yellow green orange purple pink brown black white grey') },
  shapes: { name: 'Shapes', the: 1, draw: id => form(id), items: parse('circle square triangle star heart diamond rectangle oval cross arrow hexagon pentagon') },
};
/* Things that could be right as well (a parrot is a bird, a taxi is a car): never offered beside the one that is asked for. */
const ALSO = Object.fromEntries(('bird:duck rooster parrot peacock owl penguin swan flamingo chick|fish:shark dolphin whale|dolphin:whale shark|whale:dolphin shark|shark:dolphin whale fish|rooster:chick|cat:lion tiger|spider:ant|ant:spider|car:taxi police auto|bus:auto|boat:ship speedboat|ship:boat speedboat|speedboat:boat ship|'
  + 'bike:scooter cycle|scooter:bike|cycle:bike|truck:fireengine ambulance tractor|cup:bowl|bowl:cup plate|plate:bowl|bulb:candle torch|torch:bulb candle|candle:torch|pencil:crayon paintbrush|crayon:pencil|paintbrush:pencil|bag:basket|basket:bag|tap:shower|shower:tap|chair:sofa|sofa:chair|ball:dice|'
  + 'cake:pie|pie:cake pizza|cookie:donut pie|bread:roti sandwich|roti:pancakes bread|pancakes:roti|peach:apple mango|mango:peach|orange:peach|glasses:sunglasses|shoe:boot sandal|boot:shoe|cap:hat crown|hat:cap crown|pants:shorts|handbag:backpack|backpack:handbag|flower:sunflower|cloud:rain|rain:cloud|snowman:snowflake|mountain:volcano|volcano:mountain fire|'
  + 'happy:laughing excited silly|sad:crying worried tired sick|sleepy:tired sick|tired:sleepy sick worried|scared:surprised worried|surprised:scared excited|silly:laughing happy excited|laughing:happy silly excited|crying:sad|excited:happy laughing surprised silly|worried:sad scared tired|sick:tired sad sleepy worried|'
  + 'hand:muscle thumbsup|muscle:hand|thumbsup:hand|foot:leg|leg:foot|mouth:tooth tongue|circle:oval|oval:circle|square:rectangle diamond|rectangle:square|diamond:square').split('|').map(x => x.split(':')).map(([id, more]) => [id, more.split(' ')]));

const EXTRA = parse('rose greenapple=green_apple redheart=red_heart yellowheart=yellow_heart greenheart=green_heart blueheart=blue_heart orangeheart=orange_heart purpleheart=purple_heart basketball house plant bone lock hen');
const WORD = Object.fromEntries([...Object.values(THEMES).flatMap(t => t.items), ...EXTRA]);

const SOUNDS = [['cow', 'moo'], ['dog', 'woof woof'], ['cat', 'meow'], ['duck', 'quack quack'], ['sheep', 'baa'], ['pig', 'oink oink'], ['lion', 'roar'], ['rooster', 'cock-a-doodle-doo'], ['horse', 'neigh'], ['bee', 'buzz'], ['frog', 'ribbit'], ['bird', 'tweet tweet'], ['snake', 'hiss'], ['owl', 'hoo hoo'], ['mouse', 'squeak squeak'], ['monkey', 'ooh ooh, aah aah'],
  ['train', 'choo choo'], ['clock', 'tick tock'], ['donkey', 'hee-haw'], ['bell', 'ding dong'], ['car', 'beep beep'], ['drum', 'boom boom'], ['phone', 'ring ring'], ['goose', 'honk honk'], ['wolf', 'arooo'], ['elephant', 'toot toot']];
const FOODS = [['banana', 'banana', 'bananas'], ['mango', 'mango', 'mangoes'], ['carrot', 'carrot', 'carrots'], ['cookie', 'biscuit', 'biscuits'], ['strawberry', 'strawberry', 'strawberries'], ['tomato', 'tomato', 'tomatoes'], ['pear', 'pear', 'pears'], ['lemon', 'lemon', 'lemons'],
  ['apple', 'apple', 'apples'], ['orange', 'orange', 'oranges'], ['egg', 'egg', 'eggs'], ['cake', 'cake', 'cakes'], ['donut', 'doughnut', 'doughnuts'], ['peach', 'peach', 'peaches'], ['kiwi', 'kiwi', 'kiwis'], ['potato', 'potato', 'potatoes']];
const COUNTABLES = [['duck', 'duck', 'ducks'], ['ball', 'ball', 'balls'], ['car', 'car', 'cars'], ['star', 'star', 'stars'], ['frog', 'frog', 'frogs'], ['bee', 'bee', 'bees'], ['balloon', 'balloon', 'balloons'], ['fish', 'fish', 'fish'], ['flower', 'flower', 'flowers'], ['banana', 'banana', 'bananas'],
  ['cat', 'cat', 'cats'], ['apple', 'apple', 'apples'], ['butterfly', 'butterfly', 'butterflies'], ['rabbit', 'rabbit', 'rabbits'], ['chick', 'chick', 'chicks'], ['shell', 'shell', 'shells'], ['cupcake', 'cupcake', 'cupcakes'], ['ladybird', 'ladybird', 'ladybirds'], ['strawberry', 'strawberry', 'strawberries'], ['snail', 'snail', 'snails']];
const HUES = { red: 'apple strawberry tomato fireengine rose cherries redheart', yellow: 'banana sun lemon chick star corn yellowheart', green: 'frog leaf tree greenapple turtle broccoli greenheart', blue: 'whale water pants blueheart dolphin', orange: 'orange carrot tiger basketball orangeheart', purple: 'grapes eggplant purpleheart umbrella' };

/* What is true of each thing, for the riddles on the higher levels of the word games. Asked as "Which one <q>?" or, for the opposite, "Which one <n>?"; told as "<s>." or "<t>." when a riddle has two clues.
   yes and no list only the things nobody would argue about: a duck can fly, but not every child has seen it, so it is on neither list. A question uses nothing else. */
const clue = (q, n, yes, no, s = 'It ' + q, t = 'It ' + n) => ({ q, n, s, t, yes: yes.split(' '), no: no.split(' ') });
const CLUES = {
  animals: [
    clue('can fly', 'cannot fly', 'bird butterfly bee parrot owl', 'dog cat cow horse elephant fish penguin sheep bear snake tiger lion goat pig turtle zebra giraffe'),
    clue('lives in the water', 'does not live in the water', 'fish whale dolphin shark octopus', 'dog cat lion tiger giraffe monkey camel horse rooster sheep goat bee butterfly owl'),
    clue('has four legs', 'does not have four legs', 'dog cat cow horse elephant lion tiger pig sheep goat zebra camel giraffe deer', 'bird fish duck snake bee butterfly whale penguin parrot owl octopus rooster'),
    clue('has wings', 'has no wings', 'bird butterfly bee parrot owl duck penguin peacock', 'dog cat cow lion fish snake pig elephant monkey bear zebra turtle whale'),
    clue('has stripes', 'has no stripes', 'zebra tiger bee', 'lion elephant dog duck pig sheep frog horse camel bird whale parrot'),
    clue('lives on a farm', 'does not live on a farm', 'cow pig sheep goat rooster', 'lion tiger whale zebra penguin giraffe shark dolphin octopus bear'),
    clue('gives us milk to drink', '', 'cow goat', 'lion tiger bird fish duck rabbit dog cat monkey frog'),
    clue('has a very long neck', '', 'giraffe', 'cat dog pig mouse bear frog lion monkey'),
    clue('has a trunk', '', 'elephant', 'lion horse cow dog cat pig rabbit'),
    clue('has no legs at all', '', 'snake', 'dog cat cow duck lion horse frog'),
    clue('carries its house on its back', '', 'turtle', 'dog bird cat rabbit horse pig frog'),
  ],
  food: [
    clue('is a fruit', 'is not a fruit', 'apple banana mango orange grapes strawberry pineapple pear watermelon cherries', 'milk egg bread rice roti potato cheese cookie cake icecream broccoli onion'),
    clue('is sweet', 'is not sweet', 'cake cookie icecream mango banana grapes strawberry', 'potato egg broccoli rice roti onion cheese'),
    clue('is yellow', 'is not yellow', 'banana lemon corn cheese butter', 'strawberry milk carrot broccoli tomato grapes apple watermelon cherries'),
    clue('is red', 'is not red', 'apple strawberry tomato cherries', 'banana broccoli carrot milk lemon pear orange corn cheese'),
    clue('grows under the ground', 'does not grow under the ground', 'carrot potato onion', 'apple banana mango grapes tomato egg milk cherries pear'),
    clue('is made from milk', 'is not made from milk', 'cheese butter icecream', 'apple carrot rice egg potato banana grapes tomato'),
    clue('do we drink', '', 'milk', 'apple bread banana cheese carrot cake roti'),
    clue('comes from a hen', '', 'egg', 'apple milk bread rice carrot banana'),
    clue('is very cold', '', 'icecream', 'bread cake roti corn potato cookie'),
  ],
  home: [
    clue('do we use in the kitchen', 'do we not use in the kitchen', 'cup spoon plate fork', 'bed pencil umbrella toothbrush kite sofa book teddy key drum ball', 'We use it in the kitchen', 'We do not use it in the kitchen'),
    clue('do we play with', 'do we not play with', 'ball kite drum teddy bat yoyo', 'soap toothbrush key clock spoon broom candle plate door scissors', 'We play with it', 'We do not play with it'),
    clue('gives us light', 'does not give us light', 'bulb candle torch', 'spoon chair bag ball soap key book cup'),
    clue('is round', 'is not round', 'ball plate clock', 'book door bed key pencil umbrella spoon kite teddy bat'),
    clue('do we sit on', '', 'chair sofa', 'clock spoon key cup umbrella pencil phone kite', 'We sit on it'),
    clue('tells us the time', '', 'clock', 'cup ball bed key spoon chair door'),
    clue('keeps us dry in the rain', '', 'umbrella', 'spoon clock key ball pencil candle'),
    clue('do we sleep in', '', 'bed', 'cup door clock bucket basket bag'),
    clue('cleans our teeth', '', 'toothbrush', 'spoon key pencil broom phone cup'),
    clue('opens a lock', '', 'key', 'spoon cup ball soap candle broom'),
    clue('can we read', '', 'book', 'spoon cup ball bucket chair broom'),
    clue('cuts paper', '', 'scissors', 'spoon ball cup pencil soap bag'),
  ],
  rides: [
    clue('can fly', 'cannot fly', 'plane helicopter rocket', 'car bus train boat cycle truck tractor ship taxi auto'),
    clue('goes on the water', 'does not go on the water', 'boat ship speedboat', 'car bus train truck cycle auto taxi helicopter rocket'),
    clue('goes on the road', 'does not go on the road', 'car bus truck auto scooter bike cycle taxi', 'boat ship plane rocket helicopter train speedboat'),
    clue('has only two wheels', 'does not have two wheels', 'cycle scooter bike', 'car bus train boat ship truck rocket taxi auto'),
    clue('has wheels', 'has no wheels', 'car bus train cycle auto truck scooter tractor taxi bike', 'boat ship rocket speedboat'),
    clue('carries a lot of people', 'does not carry many people', 'bus train plane ship', 'cycle scooter bike car boat speedboat helicopter taxi auto'),
    clue('runs on rails', '', 'train', 'car bus boat cycle plane truck'),
    clue('takes sick people to hospital', '', 'ambulance', 'tractor train boat cycle rocket fireengine'),
    clue('helps to put out fires', '', 'fireengine', 'tractor train boat cycle ambulance bus'),
    clue('works on a farm', '', 'tractor', 'train boat rocket ambulance ship bus'),
    clue('goes up to the moon', '', 'rocket', 'car bus train boat cycle tractor'),
    clue('do we pedal with our feet', '', 'cycle', 'car bus train boat plane truck'),
  ],
  body: [
    clue('is on your face', 'is not on your face', 'eye nose mouth', 'hand foot leg', 'It is on your face', 'It is not on your face'),
    clue('do you have two of', 'do you have only one of', 'eye ear hand foot leg', 'nose mouth tongue', 'You have two of these', 'You have only one'),
    clue('helps you walk', 'does not help you walk', 'foot leg', 'eye ear nose mouth tooth tongue'),
    clue('can open and close', 'does not open and close', 'eye mouth', 'ear nose foot leg'),
    clue('is inside your mouth', '', 'tooth tongue', 'eye ear nose hand foot leg', 'It is inside your mouth', 'It is not inside your mouth'),
    clue('do you see with', '', 'eye', 'ear nose hand foot leg mouth'),
    clue('do you hear with', '', 'ear', 'eye nose hand foot leg mouth'),
    clue('do you smell flowers with', '', 'nose', 'eye ear hand foot leg'),
    clue('do you wave with', '', 'hand', 'eye ear nose foot tooth'),
    clue('do you bite an apple with', '', 'tooth', 'eye ear nose hand foot leg'),
    clue('has five fingers', '', 'hand', 'eye ear nose mouth tooth leg'),
  ],
  clothes: [
    clue('do we wear on our feet', 'do we not wear on our feet', 'shoe socks boot sandal', 'shirt cap glasses gloves scarf dress coat pants', 'It goes on our feet', 'It does not go on our feet'),
    clue('do we wear two of', 'do we wear only one of', 'shoe socks gloves boot sandal', 'shirt cap dress coat scarf hat swimsuit', 'We wear two of these', 'We wear only one'),
    clue('keeps us warm in the cold', 'does not keep us warm', 'coat gloves scarf socks boot', 'sandal shorts swimsuit glasses sunglasses', 'It keeps us warm', 'It does not keep us warm'),
    clue('do we wear on our head', '', 'cap hat', 'socks shoe gloves shirt pants boot', 'It goes on our head', 'It does not go on our head'),
    clue('helps us to see better', '', 'glasses', 'socks shoe gloves shirt pants scarf'),
    clue('do we wear for swimming', '', 'swimsuit', 'coat scarf socks boot shirt gloves'),
    clue('do we wear on our hands', '', 'gloves', 'socks shoe cap shirt pants scarf'),
    clue('goes around our neck', '', 'scarf', 'socks shoe cap gloves pants boot'),
  ],
  outside: [
    clue('is up in the sky', 'is not up in the sky', 'sun moon star cloud rainbow', 'tree flower leaf mountain snowman fire plant volcano'),
    clue('shines at night', 'does not shine at night', 'moon star', 'sun cloud tree flower leaf mountain rainbow plant'),
    clue('is very hot', 'is not hot', 'sun fire volcano', 'snowman rain leaf flower moon cloud tree ice snowflake'),
    clue('gives us light', 'does not give us light', 'sun moon star fire', 'tree cloud rainbow mountain flower leaf rain snowman plant'),
    clue('is very cold', '', 'snowman ice snowflake', 'sun fire volcano'),
    clue('grows', 'does not grow', 'tree flower plant sunflower', 'sun moon fire cloud star water snowman ice'),
    clue('has many colours', '', 'rainbow', 'cloud water moon snowman leaf tree'),
    clue('falls from the clouds', '', 'rain snowflake', 'tree sun mountain fire flower moon'),
    clue('do we drink', '', 'water', 'sun tree fire star cloud leaf'),
  ],
  colours: (() => {                                      // things, by their colour and by what they are
    const all = Object.values(HUES).join(' ').split(' '), not = yes => all.filter(id => !yes.includes(id)).join(' ');
    const animal = 'frog turtle chick whale dolphin tiger', eat = 'apple strawberry tomato cherries banana lemon corn greenapple broccoli orange carrot grapes eggplant';
    return [...Object.entries(HUES).map(([c, ids]) => clue('is ' + c, 'is not ' + c, ids, not(ids.split(' ')))),
      clue('is an animal', 'is not an animal', animal, not(animal.split(' '))), clue('can we eat', '', eat, 'fireengine redheart sun yellowheart tree greenheart water pants blueheart basketball orangeheart purpleheart umbrella', 'We can eat it', 'We cannot eat it')];
  })(),
  shapes: [
    clue('has three corners', '', 'triangle', 'circle square rectangle oval diamond star'),
    clue('has four corners', '', 'square rectangle diamond', 'circle triangle oval star'),
    clue('has no corners', '', 'circle oval', 'square triangle rectangle diamond star'),
    clue('looks like a wheel', '', 'circle', 'square triangle heart diamond rectangle star'),
    clue('looks like a door', '', 'rectangle', 'circle triangle heart diamond oval star'),
    clue('looks like an egg', '', 'oval', 'square triangle heart diamond rectangle star'),
    clue('looks like a slice of pizza', '', 'triangle', 'circle square heart oval rectangle star'),
    clue('looks like a kite', '', 'diamond', 'circle square heart oval rectangle star'),
  ],
};
/* The colour of something that is only named, so the child has to picture it. */
const COLOUR_OF = [['a banana', 'yellow', 'green brown'], ['a strawberry', 'red', 'pink green'], ['the grass', 'green', 'yellow brown'], ['a carrot', 'orange', 'red'], ['milk', 'white', ''], ['snow', 'white', 'blue'], ['a crow', 'black', ''], ['chocolate', 'brown', 'black white'], ['a tomato', 'red', 'green orange'],
  ['a brinjal', 'purple', 'black'], ['the sky on a sunny day', 'blue', 'white black'], ['a flamingo', 'pink', 'red orange'], ['a lemon', 'yellow', 'green'], ['a pig', 'pink', 'brown white black'], ['a fire engine', 'red', 'orange yellow']];   // last: colours that some of them can also be, never offered beside it
const MIXES = [['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'blue', 'purple'], ['red', 'white', 'pink']];
/* What happens, the face it brings, and the faces that could not be right. */
const EVENTS = [
  ['You got a present!', 'happy', 'sad angry sleepy'], ['Grandma is here to play with you!', 'happy', 'sad angry sleepy'], ['You are going to the park!', 'happy', 'sad angry sleepy'],
  ['Your balloon flew away.', 'sad', 'happy sleepy silly'], ['Your ice cream fell on the floor.', 'sad', 'happy sleepy silly'], ['Your friend has to go home.', 'sad', 'happy silly sleepy'],
  ['It is very late, and you played all day.', 'sleepy', 'angry surprised silly'], ['You cannot stop yawning.', 'sleepy', 'happy angry surprised silly'],
  ['Someone took your toy and will not give it back.', 'angry', 'happy sleepy silly'], ['A rabbit jumped out of a hat!', 'surprised', 'sad sleepy angry'],
  ['You stick out your tongue to make everyone laugh.', 'silly', 'sad angry sleepy'],
];
/* Two things that happen one after the other, the face after each, and two faces that fit neither. */
const TURNS = [
  ['Your balloon flew away.', 'sad', 'Then you got a new one!', 'happy', 'sleepy'], ['Your ice cream fell down.', 'sad', 'Then Mummy gave you another one!', 'happy', 'sleepy'],
  ['You could not find your teddy.', 'sad', 'Then you found him under the bed!', 'happy', 'sleepy'], ['You were playing with your friend.', 'happy', 'Then your friend had to go home.', 'sad', 'sleepy'],
  ['Someone took your ball and ran away.', 'angry', 'Then they gave it back and played with you.', 'happy', 'sleepy'], ['You played in the park. It was so much fun!', 'happy', 'Now it is late, and you cannot stop yawning.', 'sleepy', 'angry'],
  ['You were in bed, and your eyes were closing.', 'sleepy', 'Then a frog jumped on your bed!', 'surprised', 'sad'], ['You built a tall tower. Hooray!', 'happy', 'Then someone kicked it over to be mean.', 'angry', 'sleepy'],
];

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
  { a: 'soft', b: 'hard', make: () => [pic('teddy'), pic('rock')] },
  { a: 'on', b: 'off', q: ['Which light is on?', 'Which light is off?'], make: () => [pic('bulb'), `<span class="unlit">${pic('bulb')}</span>`] },
  { a: 'old', b: 'young', make: () => [pic('oldwoman'), sized('baby', 70)] },
  { a: 'up', b: 'down', q: ['Which one points up?', 'Which one points down?'], make: () => [pic('arrowup'), pic('arrowdown')] },
];

const STICKERS = 'rocket rainbow unicorn dino crown trophy robot castle wheel glowstar guitar medal gem wand dragon octopus shark panda fox koala lollipop cupcake planet tent kite gift party sparkles penguin peacock'.split(' ');
const UI = 'elephant house speaker box train wagon basket paws magnifier abacus puzzle notes palette lock books crayon feather ice openbook rabbit turtle sleepy oldwoman baby rock arrowup arrowdown donkey goose wolf cupcake'.split(' ');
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

/* ---------- Jumbo, cut from paper. Each part has a class, so the ears, eyes and trunk can move. ---------- */
const JUMBO = `<svg class="jb" viewBox="0 0 240 250" aria-hidden="true">
<ellipse cx="120" cy="239" rx="78" ry="9" fill="rgba(43,35,80,.14)"/>
<g class="jb-all">
<path d="M176 200c20 2 28-10 30-24" fill="none" stroke="#7F97E6" stroke-width="8" stroke-linecap="round"/>
<rect x="60" y="150" width="120" height="84" rx="40" fill="#8EA6EE"/>
<ellipse cx="120" cy="200" rx="32" ry="24" fill="#B9C8F7"/>
<rect x="64" y="200" width="46" height="36" rx="15" fill="#7F97E6"/><rect x="130" y="200" width="46" height="36" rx="15" fill="#7F97E6"/>
<g fill="#FFFDF7"><circle cx="76" cy="232" r="5"/><circle cx="87" cy="234" r="5"/><circle cx="98" cy="232" r="5"/><circle cx="142" cy="232" r="5"/><circle cx="153" cy="234" r="5"/><circle cx="164" cy="232" r="5"/></g>
<g class="jb-head">
<g class="jb-ear jb-l"><ellipse cx="48" cy="100" rx="44" ry="52" fill="rgba(43,35,80,.16)"/><ellipse cx="48" cy="96" rx="44" ry="52" fill="#7F97E6"/><ellipse cx="54" cy="98" rx="26" ry="33" fill="#FFB7C5"/></g>
<g class="jb-ear jb-r"><ellipse cx="192" cy="100" rx="44" ry="52" fill="rgba(43,35,80,.16)"/><ellipse cx="192" cy="96" rx="44" ry="52" fill="#7F97E6"/><ellipse cx="186" cy="98" rx="26" ry="33" fill="#FFB7C5"/></g>
<circle cx="120" cy="102" r="66" fill="rgba(43,35,80,.16)"/><circle cx="120" cy="98" r="66" fill="#9DB3F4"/>
<path d="M108 36c0-10 8-14 11-5M121 33c3-10 13-9 11 1" fill="none" stroke="#7F97E6" stroke-width="5" stroke-linecap="round"/>
<circle cx="74" cy="120" r="12" fill="#FF9DB0" opacity=".8"/><circle cx="166" cy="120" r="12" fill="#FF9DB0" opacity=".8"/>
<g class="jb-eyes"><circle cx="92" cy="94" r="9.5" fill="#2B2350"/><circle cx="148" cy="94" r="9.5" fill="#2B2350"/><circle cx="95.5" cy="90.5" r="3.2" fill="#fff"/><circle cx="151.5" cy="90.5" r="3.2" fill="#fff"/></g>
<path class="jb-shut" d="M83 94q9 8 18 0M139 94q9 8 18 0" fill="none" stroke="#2B2350" stroke-width="4.5" stroke-linecap="round"/>
<path d="M141 137q12 9 23-3" fill="none" stroke="#2B2350" stroke-width="4.5" stroke-linecap="round"/>
<g class="jb-trunk"><path d="M120 112c0 30-3 50 3 62s22 13 30 2" fill="none" stroke="rgba(43,35,80,.16)" stroke-width="30" stroke-linecap="round"/><path d="M120 108c0 30-3 50 3 62s22 13 30 2" fill="none" stroke="#8EA6EE" stroke-width="30" stroke-linecap="round"/><path d="M108 126h24M107 141h25M109 156h24" stroke="#7F97E6" stroke-width="4" stroke-linecap="round"/></g>
</g></g></svg>`;
const ICON = {
  home: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 23 24 9l15 14v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#F0483E"/><rect x="19" y="27" width="10" height="13" rx="2" fill="#FFFDF7"/><path d="M5 24 24 6l19 18" fill="none" stroke="#2B2350" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  say: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 19h8l11-9v28l-11-9H7z" fill="#2B2350"/><path d="M32 17c4 4 4 10 0 14M37 11c8 7 8 19 0 26" fill="none" stroke="#3B8FF0" stroke-width="4.5" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#FFC83D" stroke="#E9A400" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 22v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#6B6485" stroke-width="5"/><rect x="9" y="21" width="30" height="22" rx="6" fill="#6B6485"/></svg>',
  hand: '<svg viewBox="0 0 64 80" aria-hidden="true"><circle cx="29" cy="14" r="13" fill="#FFC83D" opacity=".6"/><path d="M22 13a7 7 0 0 1 14 0v22l14 3a9 9 0 0 1 7 10l-3 16a12 12 0 0 1-12 10H30a12 12 0 0 1-10-5L8 52a6 6 0 0 1 9-8l5 5z" fill="#fff" stroke="#2B2350" stroke-width="4" stroke-linejoin="round"/></svg>',
};
