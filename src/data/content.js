// All page content in one place — edit text, prices-free juice list, flavours here.
import { versioned } from '../lib/util.js';

export const NAV = [
  ['home', 'Home'], ['juices', 'Juices'], ['story', 'Our Crush'], ['menu', 'Menu'], ['icecream', 'Ice Cream'], ['visit', 'Visit']
];

export const ORDER_URL = '';   // online-order link — left empty for now; put the URL here to switch every order button back on
// props for every order link: no link (and no new tab) while ORDER_URL is empty
export const ORDER_PROPS = ORDER_URL ? { href: ORDER_URL, target: '_blank', rel: 'noopener' } : {};
export const PHONE = '08220120047';
export const PHONE_LABEL = '082201 20047';
export const MAP_DIR = 'https://www.google.com/maps/dir/?api=1&destination=10.9637586,78.0683147';
export const MAP_EMBED = 'https://maps.google.com/maps?q=10.9637586,78.0683147&z=16&output=embed';

/* ---------------- hero flavour slider ---------------- */
export const SLIDES = [
  {
    word: 'Melonlicious', key: 'watermelon', glass: 'assets/img/glass-watermelon.webp',
    thumb: 'Product_image/imgi_71_03cd2c71bbc2f53f49fb319a02ecbf73.webp',
    name: 'Watermelon Cooler', tags: ['Juicy', 'Minty', 'Refreshing'],
    c: { bg1: '#ff6b88', bg2: '#e0365c', deep: '#7c0f2b', tint: '#ffe3ea', juice: '#e8405f', juice2: '#ff9aae' },
    fruits: [['watermelon', -20], ['mint', 10], ['lime', 0], ['lime-2', 0], ['strawberries', -8], ['watermelon', 25], ['strawberry', 0], ['cherry', -20]]
  },
  {
    word: 'Orangetastic', key: 'orange', glass: 'assets/img/glass-orange.webp',
    thumb: 'Product_image/imgi_217_e4facefad246072e6d7b2cf70f394aee.webp',
    name: 'Orange Burst', tags: ['Zesty', 'Tangy', 'Sunny'],
    c: { bg1: '#ffad42', bg2: '#f27510', deep: '#7a3300', tint: '#fff1d6', juice: '#f48c1c', juice2: '#ffd27a' },
    fruits: [['orange', 0], ['orange-slice', 10], ['lime', 0], ['mint', -20], ['orange-2', 0], ['orange-slice', -25], ['mango', 0], ['lime-2', 20]]
  },
  {
    word: 'Papayummy', key: 'papaya', glass: 'assets/img/glass-papaya.webp',
    thumb: 'Product_image/imgi_241_cddb39f23a754a4ad08b27776493ffed.webp',
    name: 'Papaya Velvet', tags: ['Silky', 'Tropical', 'Mellow'],
    c: { bg1: '#ff8a5c', bg2: '#e9482a', deep: '#7a1f0c', tint: '#ffe5d8', juice: '#f2643a', juice2: '#ffb08a' },
    fruits: [['mango', 10], ['papaya', -15], ['papaya-2', 0], ['orange-slice', 0], ['papaya', 8], ['mango', -10], ['kiwi', 0], ['orange', 0]]
  },
  {
    word: 'Grapetastic', key: 'grape', glass: 'assets/img/glass-grape.webp', wide: true,
    thumb: 'Product_image/imgi_237_70c6d34748024f75ade9541d0808cbe7.webp',
    name: 'Grape Royale', tags: ['Bold', 'Juicy', 'Vibrant'],
    c: { bg1: '#b26ad0', bg2: '#7a3299', deep: '#360b4d', tint: '#f6dcff', juice: '#8a35a6', juice2: '#d79bf0' },
    fruits: [['cherries', -10], ['grapes', -6], ['pomegranate', 0], ['grapes', 20], ['cherry', 4], ['strawberry', 0], ['grapes', 30], ['cherries', 0]]
  }
];

// fruit slot layout around the hero glass (percent of the stage); m = hidden on phones
export const SLOTS = [
  { x: 9, y: 30, s: 'clamp(60px,8vw,130px)', dp: .6, layer: 'back' },
  { x: 21, y: 66, s: 'clamp(70px,10vw,170px)', dp: 1.3, layer: 'front' },
  { x: 31, y: 21, s: 'clamp(30px,4vw,64px)', dp: .35, layer: 'back', blur: 2, m: true },
  { x: 68, y: 21, s: 'clamp(46px,6vw,96px)', dp: .7, layer: 'back' },
  { x: 80, y: 60, s: 'clamp(84px,12vw,200px)', dp: 1.5, layer: 'front' },
  { x: 92, y: 32, s: 'clamp(50px,6.5vw,110px)', dp: .9, layer: 'back' },
  { x: 39, y: 80, s: 'clamp(28px,3.6vw,56px)', dp: 1.1, layer: 'front', m: true },
  { x: 61, y: 44, s: 'clamp(34px,4.4vw,70px)', dp: 1, layer: 'front' }
];

export const RIBBON = [['Crush to Drink', 'watermelon'], ['Fresh Juices', 'orange'], ['Faloodas', 'grapes'], ['Sundaes', 'strawberries'], ['Smoothie Bowls', 'lime'], ['Waffles', 'papaya']];

/* ---------------- juice grid (opens the 3D glass) ---------------- */
// juice products: cut-out glass (assets/juices), the fruit shown with it, and the 3D-pour settings
const J = n => versioned(`assets/juices/${n}.webp`), F = n => versioned(`assets/hd/${n}.webp`);
export const JUICES = [
  { juice: 'watermelon', name: 'Watermelon Cooler', color: '#e8355a', color2: '#ff6b88', img: J('watermelon'), fruit: [F('watermelon'), F('mint')], alt: 'Watermelon juice', desc: 'Summer in a glass — watermelon, lime and a few mint leaves.', chips: ['Hydrating', 'Minty'] },
  { juice: 'orange', name: 'Orange Burst', color: '#f7931e', color2: '#ffb347', img: J('orange'), fruit: [F('orange'), F('orange-slice')], alt: 'Fresh orange juice', desc: 'Bright, tangy citrus squeezed into a sunny, pulpy pour.', chips: ['Zesty', 'Vitamin C'] },
  { juice: 'papaya', name: 'Papaya Velvet', color: '#f26b2e', color2: '#ff9a5a', img: J('papaya'), fruit: [F('papaya'), F('papaya-2')], alt: 'Papaya juice', desc: 'Silky, sunset-orange papaya — smooth, mellow and filling.', chips: ['Smooth', 'Tropical'] },
  { juice: 'grape', name: 'Grape Royale', color: '#55186f', color2: '#b55cd6', img: J('grape'), fruit: [F('grapes'), F('cherry')], alt: 'Black grape juice', desc: 'Deep, jewel-toned black grape with a rich, sweet finish.', chips: ['Bold', 'Rich'] },
  { juice: 'lemontea', name: 'Iced Lemon Tea', color: '#c9851a', color2: '#f2b544', img: J('lemontea'), fruit: [F('lime'), F('mint')], alt: 'Iced lemon tea with lime', desc: 'Brewed, chilled and loaded with lime wheels and crushed ice.', chips: ['Chilled', 'Citrusy'] },
  { juice: 'mango', name: 'Mango Magic', color: '#f5a612', color2: '#ffd056', img: J('mango'), fruit: [F('mango'), F('mango')], alt: 'Mango juice', desc: 'Ripe seasonal mangoes blended thick, golden and sweet.', chips: ['Seasonal', 'Thick'] },
  { juice: 'coffee', name: 'Cold Coffee', color: '#8a5a36', color2: '#c08a5e', img: J('coffee'), fruit: [F('ic-mocha'), F('ic-chocchip')], alt: 'Cold coffee with a scoop of ice cream', desc: 'Chilled coffee shaken creamy and topped with a scoop.', chips: ['Creamy', 'Coffee'] },
  { juice: 'mango', name: 'Mango Passion', color: '#c98a2a', color2: '#e8b04a', img: J('mango-passion'), fruit: [F('mango'), J('passionfruit')], alt: 'Mango and passion fruit smoothie', desc: 'Golden mango blended with tangy passion fruit and its crunchy seeds.', chips: ['Tangy', 'Seeded'] },
  { juice: 'strawberry', name: 'Strawberry Sunrise', color: '#f08a80', color2: '#ffb3a6', img: J('strawberry-sunrise'), fruit: [F('strawberry'), F('pineapple')], alt: 'Strawberry orange smoothie with a strawberry and orange wedge', desc: 'Strawberry, orange and pineapple — a creamy sunrise in a glass.', chips: ['Fruity', 'Creamy'] },
  { juice: 'carrot', name: 'Carrot Apple Glow', color: '#e8601c', color2: '#ff8c42', img: J('carrot-glow'), fruit: [J('carrot'), F('mint')], alt: 'Carrot and apple juice with a carrot slice', desc: 'Fresh carrot pressed with crisp apple for a bright, earthy glow.', chips: ['Fresh', 'Vitamin A'] },
  { juice: 'pompine', name: 'Pomegranate Pineapple', color: '#e7707e', color2: '#ff9aa5', img: J('pom-pine'), fruit: [F('pomegranate'), F('pineapple')], alt: 'Pomegranate and pineapple smoothie', desc: 'Ruby pomegranate and sweet pineapple, blended smooth and pink.', chips: ['Sweet', 'Tropical'] },
  { juice: 'avocado', name: 'Avocado Cream', color: '#9cbf5a', color2: '#c5dc8a', img: J('avocado-cream'), fruit: [J('avocado'), F('lime')], alt: 'Avocado smoothie', desc: 'Buttery avocado blended creamy and cool — rich, green and filling.', chips: ['Creamy', 'Healthy'] },
  { juice: 'strawberry', name: 'Strawberry Shake', color: '#e98a96', color2: '#ffc0c8', img: J('strawberry-shake'), fruit: [F('strawberries'), F('strawberry')], alt: 'Strawberry milkshake', desc: 'Fresh strawberries shaken thick and pink with chilled milk.', chips: ['Thick', 'Berry'] }
];

// what a click inside an open juice page throws: just the fruit in the juice's name
// (no apple cut-out yet, so Carrot Apple Glow throws carrots; lime stands in for lemon)
const NAME_FRUIT = {
  'Watermelon Cooler': [F('watermelon')],
  'Orange Burst': [F('orange'), F('orange-slice')],
  'Papaya Velvet': [F('papaya'), F('papaya-2')],
  'Grape Royale': [F('grapes')],
  'Iced Lemon Tea': [F('lime'), F('lime-2')],
  'Mango Magic': [F('mango')],
  'Cold Coffee': ['assets/elements/svg/coffee-bean.svg'],
  'Mango Passion': [F('mango'), J('passionfruit')],
  'Strawberry Sunrise': [F('strawberry'), F('strawberries')],
  'Carrot Apple Glow': [J('carrot')],
  'Pomegranate Pineapple': [F('pomegranate'), F('pineapple')],
  'Avocado Cream': [J('avocado')],
  'Strawberry Shake': [F('strawberries'), F('strawberry')]
};
for (const j of JUICES) j.burst = NAME_FRUIT[j.name] || j.fruit;
export const juiceBurst = name => NAME_FRUIT[name] || [];

/* ---------------- Our Crush steps ---------------- */
export const STEPS = [
  { n: '01', title: 'Pick', text: "Ripe watermelons, oranges, papayas, grapes and more — choose the fruit you're crushing on today.", color: '#ff5a76', fruits: ['watermelon', 'lime', 'strawberry', 'mint'] },
  { n: '02', title: 'Crush', text: 'The fruit is crushed when you order, so every glass is bright, pulpy and full of flavour.', color: '#ffb347', fruits: ['orange-slice', 'pomegranate', 'kiwi'] },
  { n: '03', title: 'Sip', text: 'Poured chilled into a tall glass. Grab a seat — the ambience is half the fun.', color: '#b26ad0', fruits: ['grapes', 'cherries', 'strawberries'] }
];

/* ---------------- menu bento ---------------- */
export const TILES = [
  { cls: 't-a', d: '0s', c: '#f4d7c8', img: 'assets/menu/sundae.webp', alt: 'Dessert bowl with ice cream, gulab jamun and nuts', title: 'Desserts & Sundaes', sub: 'Scoops, syrups & crunch' },
  { cls: 't-b', d: '.08s', c: '#ffd9c2', img: 'assets/menu/smoothie-bowl.webp', alt: 'Smoothie bowl topped with granola, banana and pomegranate', title: 'Smoothie Bowls', sub: 'Granola, fruit & seeds' },
  { cls: 't-c', d: '.16s', c: '#e9d3c0', img: 'assets/menu/cold-coffee.webp', alt: 'Cold coffee with a scoop of ice cream', title: 'Cold Coffee', sub: 'Topped with a scoop' },
  { cls: 't-d', d: '.04s', c: '#ffe6b8', img: 'assets/menu/choco-waffle.webp', alt: 'Waffle with chocolate filling', title: 'Choco Waffles', sub: 'Melty in every square' },
  { cls: 't-e', d: '.12s', c: '#ffeccc', img: 'assets/menu/honey-waffle.webp', alt: 'Classic waffle with honey syrup', title: 'Honey Waffles', sub: 'Golden & crisp' },
  { cls: 't-f', d: '.2s', c: '#fff3c4', img: 'assets/menu/mango-shakes.webp', alt: 'Mango juice and milkshake with fresh mangoes', title: 'Mango & Shakes', sub: 'Seasonal favourites' },
  { cls: 't-g', d: '.1s', c: '#f1f1ea', img: 'assets/menu/sandwich.webp', alt: 'Grilled sandwich with fries and ketchup', title: 'Sandwiches & Bites', sub: 'Crispy sides included' }
];

/* ---------------- ice cream scoop studio ---------------- */
export const ICE = [
  { img: 'ic-strawberry', scoops: ['#e2475e', '#f7dc9a', '#cfe6b0'], name: 'Strawberry Swirl', c1: '#ffd1dc', c2: '#e8436b', tags: ['Fruity', 'Creamy', 'Waffle cone'], desc: 'Fresh strawberry sorbet over vanilla and pistachio, packed into a crisp waffle cone.' },
  { img: 'ic-bubblegum', scoops: ['#5fbde8', '#f58bb5'], extra: 'sprinkles', name: 'Bubblegum Blast', c1: '#cdeffd', c2: '#1592c4', tags: ['Fun', 'Sprinkles', 'Kids’ pick'], desc: 'Sky-blue bubblegum scoops with candy sprinkles — the one every kid points at.' },
  { img: 'ic-mocha', scoops: ['#b98150', '#c99364'], name: 'Mocha Crunch', c1: '#f1dcc6', c2: '#8a5a33', tags: ['Coffee', 'Nutty', 'Bold'], desc: 'Slow-churned coffee cream with a toasty crunch, piled high in a golden cone.' },
  { img: 'ic-chocchip', scoops: ['#f4eee6', '#f1ebe2'], extra: 'chips', name: 'Choco Chip Cloud', c1: '#efe5de', c2: '#5a3424', tags: ['Vanilla', 'Choco chips', 'Classic'], desc: 'Fluffy vanilla studded with dark chocolate shards — simple, rich, perfect.' },
  { img: 'ic-chocolate', scoops: ['#5b2e1a', '#efe3d2'], extra: 'chips', name: 'Choco Fruit Cone', c1: '#f8dccb', c2: '#7a3b1e', tags: ['Chocolate', 'Fruit', 'Loaded'], desc: 'Dark chocolate and stracciatella crowned with berries, cherry and apricot.' },
  { img: 'ic-sundae', scoops: ['#4c2a1d', '#bcd59b', '#f6eddb'], name: 'Royal Sundae', c1: '#fff0c9', c2: '#c4810e', tags: ['Sundae', 'Nuts', 'To share'], desc: 'Chocolate, pistachio and vanilla scoops in a tall sundae glass with crunchy praline.' }
];

/* ---------------- Google reviews ---------------- */
export const BARS = [['5★', '74%', 659], ['4★', '17%', 152], ['3★', '4%', 35], ['2★', '1%', 8], ['1★', '3.5%', 31]];
export const TOPICS = [
  ['strawberries', 'Ambience', 38], ['ic-strawberry', 'Faloodas', 8], ['ic-bubblegum', 'Kid-friendly', 5], ['mint', 'Polite staff', 4],
  ['ic-sundae', 'Sundaes', 3], ['orange', 'Hangout spot', 3], ['watermelon', 'Juice shots', 2], ['lime', 'Peaceful place', 2]
];

/* ---------------- fruit rain (Our Crush + finale) ---------------- */
export const RAIN = ['watermelon', 'orange-slice', 'grapes', 'lime', 'strawberry', 'papaya', 'mint', 'pomegranate', 'cherries', 'kiwi', 'orange', 'cherry', 'mango', 'lime-2', 'pineapple', 'strawberries'];

/* ---------------- section dividers: which edge sits under which section ---------------- */
export const DIVIDER_AFTER = { juices: 'float', story: 'drip', menu: 'splash', icecream: 'melt', love: 'fizz', visit: 'pour', finale: 'drip2' };
