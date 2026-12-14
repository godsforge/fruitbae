/* =========================================================
   FRUITBAE KARUR — interactions
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const EL = n => `assets/hd/${n}.webp`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- flavour data ---------------- */
  const SLIDES = [
    {
      word: 'Melonlicious', key: 'watermelon', glass: 'assets/img/glass-watermelon.png',
      thumb: 'Product_image/imgi_71_03cd2c71bbc2f53f49fb319a02ecbf73.jpg',
      name: 'Watermelon Cooler', desc: 'Juicy watermelon, a squeeze of lime and fresh mint — summer in a glass.',
      tags: ['Juicy', 'Minty', 'Refreshing'], stats: [['Juicy', 'taste'], ['Mint', 'kiss']],
      c: { bg1: '#ff6b88', bg2: '#e0365c', deep: '#7c0f2b', tint: '#ffe3ea', juice: '#e8405f', juice2: '#ff9aae' },
      fruits: [['watermelon', -20], ['mint', 10], ['lime', 0], ['lime-2', 0], ['strawberries', -8], ['watermelon', 25], ['strawberry', 0], ['cherry', -20]]
    },
    {
      word: 'Orangetastic', key: 'orange', glass: 'assets/img/glass-orange.png',
      thumb: 'Product_image/imgi_217_e4facefad246072e6d7b2cf70f394aee.jpg',
      name: 'Orange Burst', desc: 'Bright, tangy citrus squeezed into a sunny, pulpy pour.',
      tags: ['Zesty', 'Tangy', 'Sunny'], stats: [['Zesty', 'taste'], ['Vit C', 'boost']],
      c: { bg1: '#ffad42', bg2: '#f27510', deep: '#7a3300', tint: '#fff1d6', juice: '#f48c1c', juice2: '#ffd27a' },
      fruits: [['orange', 0], ['orange-slice', 10], ['lime', 0], ['mint', -20], ['orange-2', 0], ['orange-slice', -25], ['mango', 0], ['lime-2', 20]]
    },
    {
      word: 'Papayummy', key: 'papaya', glass: 'assets/img/glass-papaya.png',
      thumb: 'Product_image/imgi_241_cddb39f23a754a4ad08b27776493ffed.jpg',
      name: 'Papaya Velvet', desc: 'Silky, sunset-orange papaya — smooth, mellow and filling.',
      tags: ['Silky', 'Tropical', 'Mellow'], stats: [['Silky', 'body'], ['Sunny', 'hue']],
      c: { bg1: '#ff8a5c', bg2: '#e9482a', deep: '#7a1f0c', tint: '#ffe5d8', juice: '#f2643a', juice2: '#ffb08a' },
      fruits: [['mango', 10], ['papaya', -15], ['papaya-2', 0], ['orange-slice', 0], ['papaya', 8], ['mango', -10], ['kiwi', 0], ['orange', 0]]
    },
    {
      word: 'Grapetastic', key: 'grape', glass: 'assets/img/glass-grape.png', wide: true,
      thumb: 'Product_image/imgi_237_70c6d34748024f75ade9541d0808cbe7.jpg',
      name: 'Grape Royale', desc: 'Deep, jewel-toned black grape with a rich, sweet finish.',
      tags: ['Bold', 'Juicy', 'Vibrant'], stats: [['Bold', 'taste'], ['Deep', 'purple']],
      c: { bg1: '#b26ad0', bg2: '#7a3299', deep: '#360b4d', tint: '#f6dcff', juice: '#8a35a6', juice2: '#d79bf0' },
      fruits: [['cherries', -10], ['grapes', -6], ['pomegranate', 0], ['grapes', 20], ['cherry', 4], ['strawberry', 0], ['grapes', 30], ['cherries', 0]]
    }
  ];
  let hero3d = null;                       // live 3D glass in the hero, once loaded
  // slot layout (percent of the stage); m = hidden on phones
  const SLOTS = [
    { x: 9, y: 30, s: 'clamp(60px,8vw,130px)', dp: .6, layer: 'back' },
    { x: 21, y: 66, s: 'clamp(70px,10vw,170px)', dp: 1.3, layer: 'front' },
    { x: 31, y: 21, s: 'clamp(30px,4vw,64px)', dp: .35, layer: 'back', blur: 2, m: true },
    { x: 68, y: 21, s: 'clamp(46px,6vw,96px)', dp: .7, layer: 'back' },
    { x: 80, y: 60, s: 'clamp(84px,12vw,200px)', dp: 1.5, layer: 'front' },
    { x: 92, y: 32, s: 'clamp(50px,6.5vw,110px)', dp: .9, layer: 'back' },
    { x: 39, y: 80, s: 'clamp(28px,3.6vw,56px)', dp: 1.1, layer: 'front', m: true },
    { x: 61, y: 44, s: 'clamp(34px,4.4vw,70px)', dp: 1, layer: 'front' }
  ];

  /* ---------------- build hero DOM ---------------- */
  const stage = $('#stage');
  const wordsEl = $('#words'), glassesEl = $('#glasses');
  const backEl = $('#fruitsBack'), frontEl = $('#fruitsFront');

  SLIDES.forEach((s, i) => {
    // word with per-letter spans
    const w = document.createElement('div');
    w.className = 'word';
    w.innerHTML = [...s.word].map((ch, k) => `<span style="--i:${k}">${ch}</span>`).join('');
    wordsEl.appendChild(w);
    // glass
    const g = document.createElement('div');
    g.className = 'glass';
    g.innerHTML = `<img class="glass__img${s.wide ? ' is-wide' : ''}" src="${s.glass}" alt="${s.name} — Fruitbae Karur"><span class="glass__shine"></span>`;
    glassesEl.appendChild(g);
  });

  // fruit slots: one slot element, one .fly per slide inside it
  const flies = SLIDES.map(() => []);
  SLOTS.forEach((sl, si) => {
    const slot = document.createElement('div');
    slot.className = 'slot' + (sl.m ? ' m-hide' : '');
    slot.style.cssText = `--x:${sl.x}%;--y:${sl.y}%;--s:${sl.s};--dp:${sl.dp}`;
    // fly-out vector: away from the centre
    const dx = sl.x - 50, dy = sl.y - 50, len = Math.hypot(dx, dy) || 1;
    SLIDES.forEach((s, i) => {
      const [name, rot] = s.fruits[si];
      const f = document.createElement('div');
      f.className = 'fly';
      f.style.cssText = `--ox:${(dx / len) * 60}vw;--oy:${(dy / len) * 50 - 20}vh;--orot:${(si % 2 ? 1 : -1) * 160}deg;--k:${si};--r:${rot}deg;--dur:${5 + (si % 4)}s;--del:${-si * .7}s;${sl.blur ? `--blur:${sl.blur}px` : ''}`;
      f.innerHTML = `<img src="${EL(name)}" alt="" draggable="false">`;
      slot.appendChild(f);
      flies[i].push(f);
    });
    (sl.layer === 'front' ? frontEl : backEl).appendChild(slot);
  });

  /* ---------------- slider logic ---------------- */
  const words = $$('.word', wordsEl), glasses = $$('.glass', glassesEl);
  const tagsEl = $('#tags'), pcard = $('#pcard');
  const cur = $('#cur'), bar = $('#bar');
  $('#tot').textContent = String(SLIDES.length).padStart(2, '0');
  let idx = -1, timer = 0, paused = false, last = performance.now();
  const DURATION = 6000;

  function setColors(c) {
    const st = document.body.style;
    Object.entries(c).forEach(([k, v]) => st.setProperty('--' + k, v));
    $('meta[name="theme-color"]').setAttribute('content', c.bg2);
  }

  function go(n) {
    n = (n + SLIDES.length) % SLIDES.length;
    if (n === idx) return;
    const prev = idx; idx = n;
    const s = SLIDES[n];
    setColors(s.c);
    wordsEl.style.transform = `translateX(${-n * 100}%)`;
    words.forEach((w, i) => w.classList.toggle('is-active', i === n));
    glasses.forEach((g, i) => {
      g.classList.remove('is-leaving');
      if (i === prev) { g.classList.remove('is-active'); g.classList.add('is-leaving'); }
      g.classList.toggle('is-active', i === n);
    });
    flies.forEach((set, i) => set.forEach(f => f.classList.toggle('is-active', i === n)));
    tagsEl.innerHTML = s.tags.map((t, i) => `<li style="--i:${i}">${t}</li>`).join('');
    // product card
    if (pcard) {
      pcard.classList.remove('swap'); void pcard.offsetWidth; pcard.classList.add('swap');
      $('#pName').textContent = s.name;
      $('#pDesc').textContent = s.desc;
      $('#pStat1').textContent = s.stats[0][0]; $('#pStat1l').textContent = s.stats[0][1];
      $('#pStat2').textContent = s.stats[1][0]; $('#pStat2l').textContent = s.stats[1][1];
      const th = $('#pThumb'); th.src = s.thumb; th.alt = s.name;
    }
    cur.textContent = String(n + 1).padStart(2, '0');
    if (hero3d) hero3d.show(n);
    timer = 0;
  }

  $('#next').addEventListener('click', () => go(idx + 1));
  $('#prev').addEventListener('click', () => go(idx - 1));
  stage.addEventListener('mouseenter', () => { paused = true; });
  stage.addEventListener('mouseleave', () => { paused = false; });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  // swipe
  let sx = null, sy0 = 0;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });
  // keyboard
  addEventListener('keydown', e => {
    if (scrollY > innerHeight * .6) return;
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft') go(idx - 1);
  });

  // mouse parallax (lerped)
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect();
    tmx = ((e.clientX - r.left) / r.width - .5) * 2;
    tmy = ((e.clientY - r.top) / r.height - .5) * 2;
  });

  /* ---------------- story glass ---------------- */
  const story = $('#story'), liquid = $('#liquid'), steps = $$('.step'), pct = $('#fillPct'), dropZone = $('#dropZone');
  const STEP_FRUITS = [['watermelon', 'lime', 'strawberry', 'mint'], ['orange-slice', 'pomegranate', 'kiwi'], ['grapes', 'cherries', 'strawberries']];
  let stepIdx = 0, storyVisible = false, lastDrop = 0;

  /* ---------------- data-speed parallax ---------------- */
  const para = $$('[data-speed]');

  /* ---------------- nav ---------------- */
  const nav = $('#nav'), links = $$('#navLinks a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    if (y < vh * 1.2) stage.style.setProperty('--sy', y.toFixed(1));

    // active link
    let active = sections[0];
    sections.forEach(s => { if (s.getBoundingClientRect().top < vh * .45) active = s; });
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + active.id));

    // story fill
    const sr = story.getBoundingClientRect();
    storyVisible = sr.top < vh && sr.bottom > 0;
    const sp = clamp(-sr.top / (sr.height - vh), 0, 1);
    liquid.style.setProperty('--fill', clamp(sp * 1.12, 0, 1).toFixed(3));
    pct.textContent = Math.round(clamp(sp * 1.12, 0, 1) * 100);
    const si = Math.min(2, Math.floor(sp * 3));
    if (si !== stepIdx) {
      stepIdx = si;
      steps.forEach((s, i) => s.classList.toggle('is-on', i === si));
    }
    liquid.style.setProperty('--lq', steps[stepIdx].dataset.color);

    // generic parallax
    para.forEach(el => {
      const r = el.getBoundingClientRect();
      const c = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0,${(c * parseFloat(el.dataset.speed)).toFixed(1)}px,0)`;
    });
  }

  function spawnDrop(t) {
    if (!storyVisible || reduce || t - lastDrop < 650) return;
    lastDrop = t;
    const set = STEP_FRUITS[stepIdx];
    const img = document.createElement('img');
    img.src = EL(set[Math.floor(Math.random() * set.length)]);
    img.alt = '';
    const zr = dropZone.getBoundingClientRect();
    img.style.left = (40 + Math.random() * 16) + '%';
    img.style.setProperty('--fy', (zr.height * (.5 + Math.random() * .12)) + 'px');
    img.style.setProperty('--fr', (Math.random() > .5 ? 1 : -1) * (120 + Math.random() * 240) + 'deg');
    img.style.setProperty('--t', (1.8 + Math.random() * .8) + 's');
    img.addEventListener('animationend', () => img.remove());
    dropZone.appendChild(img);
  }

  /* ---------------- main loop ---------------- */
  function tick(t) {
    const dt = t - last; last = t;
    if (idx >= 0 && !paused && !document.hidden && scrollY < innerHeight * .8) {
      timer += dt;
      if (timer >= DURATION) go(idx + 1);
    }
    bar.style.transform = `scaleX(${clamp(timer / DURATION, 0, 1)})`;
    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    stage.style.setProperty('--mx', mx.toFixed(3));
    stage.style.setProperty('--my', my.toFixed(3));
    spawnDrop(t);
    requestAnimationFrame(tick);
  }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (TRANS[target.id] && !reduce) return juiceGo(target, 'top', [e.clientX, e.clientY]);
    lenis ? lenis.scrollTo(target, { offset: id === '#home' ? 0 : -10, duration: 1.4 }) : target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------------- juice & fruit section dividers (every one different) ----------------
     The section above is cut to the edge shape (mask) and laps over the next one,
     so colours always match; the .sdiv on top adds real fruit, drips, bubbles, spray. */
  {
    const W = 1440, H = 130;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const f1 = v => v.toFixed(1);
    // smooth edge y = f(x): returns the edge segment from the right side back to the left
    const curve = (f, n = 90) => { let s = ''; for (let i = n; i >= 0; i--) { const x = W * i / n; s += ` L${f1(x)} ${f1(f(x))}`; } return { seg: s, yR: f(W), f }; };
    // juice drips hanging from a level line
    const drips = (b, list) => {
      let s = '';
      list.sort((a, c) => c[0] - a[0]).forEach(([x, w, len]) => {
        s += ` L${f1(x + w)} ${b} C${f1(x + w * .55)} ${b + 2} ${f1(x + w * .5)} ${f1(b + len * .45)} ${f1(x + w * .62)} ${f1(b + len * .72)}`;
        s += ` C${f1(x + w * .8)} ${f1(b + len * 1.02)} ${f1(x - w * .8)} ${f1(b + len * 1.02)} ${f1(x - w * .62)} ${f1(b + len * .72)}`;
        s += ` C${f1(x - w * .5)} ${f1(b + len * .45)} ${f1(x - w * .55)} ${b + 2} ${f1(x - w)} ${b}`;
      });
      return { seg: s + ` L0 ${b}`, yR: b, f: () => b };
    };
    const gauss = (x, c, s) => Math.exp(-((x - c) ** 2) / (2 * s * s));
    const SHAPES = {
      // gentle juice surface the fruit floats on
      float: () => curve(x => 58 + 16 * Math.sin(x / W * Math.PI * 3) + 7 * Math.sin(x / W * Math.PI * 8.4 + 1)),
      // thick pink juice dripping off the section above
      drip: () => drips(30, [[90, 22, 58], [250, 30, 86], [420, 16, 40], [585, 26, 70], [760, 34, 92], [930, 18, 48], [1100, 28, 80], [1260, 20, 56], [1390, 24, 66]]),
      // the juice below splashes up in a crown
      splash: () => curve(x => 104 - 22 * gauss(x, 720, 260) - [[720, 70], [650, 54], [790, 58], [585, 40], [858, 42], [520, 24], [925, 26]].reduce((a, [c, hgt]) => a + hgt * gauss(x, c, 13), 0), 240),
      // a melting ice-cream edge: soft lobes of uneven depth
      melt: () => {
        const b = 26; let s = '', x = W;
        while (x > 0) { const w = 110 + rnd() * 150, x0 = Math.max(0, x - w), dep = 30 + rnd() * 62; s += ` L${f1(x)} ${b} C${f1(x - w * .08)} ${f1(b + dep)} ${f1(x0 + w * .08)} ${f1(b + dep)} ${f1(x0)} ${b}`; x = x0; }
        return { seg: s, yR: b, f: () => b + 30 };
      },
      // fizzy edge made of bubbles
      fizz: () => {
        const b = 46; let s = '', x = W;
        while (x > 0) { const r = 26 + rnd() * 40, x0 = Math.max(0, x - r * 2); s += ` L${f1(x)} ${b} A${f1((x - x0) / 2)} ${f1(r * .9)} 0 0 1 ${f1(x0)} ${b}`; x = x0; }
        return { seg: s, yR: b, f: () => b };
      },
      // a big wave of juice pouring in from the right
      pour: () => curve(x => 112 - 78 * Math.pow(x / W, 1.35) + 11 * Math.sin(x / W * Math.PI * 5)),
      // long thin drips running down to the footer
      drip2: () => drips(24, [[60, 14, 70], [170, 18, 98], [330, 12, 54], [470, 20, 104], [640, 14, 66], [800, 22, 100], [960, 12, 50], [1110, 18, 92], [1270, 14, 72], [1400, 16, 86]])
    };
    // real-fruit decorations per divider: [image, x (0-1), size scale, spin]
    const FRUIT = {
      float: [['orange-slice', .14, 1, -18], ['strawberry', .33, .8, 12], ['mint', .5, .75, 0], ['lime', .69, .9, 20], ['cherry', .87, .7, -8]],
      splash: [['strawberry', .5, .85, 0]],
      melt: [['cherry', .5, .9, -6]],
      fizz: [['lime-2', .2, .8, 0], ['mint', .8, .7, 0]],
      pour: [['watermelon', .26, 1.1, -12], ['kiwi', .55, .85, 10], ['orange-slice', .8, .9, 0]]
    };
    const DROP = { drip: '#ee3f7d', drip2: '#ee4d78' };

    $$('.sdiv[data-kind]').forEach(div => {
      const kind = div.dataset.kind, up = document.getElementById(div.dataset.up), mk = SHAPES[kind];
      if (!up || !mk) return;
      const e = mk();
      const fill = `M0 0 H${W} V${f1(e.yR)}${e.seg} Z`;
      up.style.setProperty('--edge', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path d='${fill}'/></svg>`)}")`);
      up.classList.add('waved');
      div.classList.add('sdiv--' + kind);
      let html = `<svg class="sdiv__shape" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="sdiv__edge" d="M${W} ${f1(e.yR)}${e.seg}"/></svg>`;
      const at = (x, y) => `left:${(x * 100).toFixed(2)}%;top:calc(var(--sdh) * ${(y / H).toFixed(3)})`;
      (FRUIT[kind] || []).forEach(([n, x, s, r], i) => {
        html += `<img class="sdiv__fruit" src="${EL(n)}" alt="" loading="lazy" style="${at(x, e.f(x * W))};--fs:${s};--fr:${r}deg;--fd:${(-i * .7).toFixed(1)}s">`;
      });
      if (DROP[kind]) {                                 // drops fall from the drip tips
        const tips = (kind === 'drip' ? [[90, 58], [250, 86], [585, 70], [760, 92], [1100, 80], [1390, 66]] : [[170, 98], [470, 104], [800, 100], [1110, 92], [1400, 86]]);
        tips.forEach(([x, len], i) => { html += `<i class="sdiv__drop" style="${at(x / W, (kind === 'drip' ? 30 : 24) + len)};--dc:${DROP[kind]};--dd:${(i * .55 + rnd() * .6).toFixed(2)}s"></i>`; });
      }
      if (kind === 'splash') for (let i = 0; i < 12; i++) {   // spray flying off the crown
        const a = -Math.PI / 2 + (rnd() - .5) * 2.2;
        html += `<i class="sdiv__spray" style="${at(.5 + (rnd() - .5) * .14, 40)};--sx:${f1(Math.cos(a) * (40 + rnd() * 90))}px;--sy:${f1(Math.sin(a) * (50 + rnd() * 70))}px;--dd:${f1(rnd() * 2)}s;--ss:${f1(5 + rnd() * 8)}px"></i>`;
      }
      if (kind === 'pour') for (let i = 0; i < 10; i++) {
        const x = .4 + rnd() * .55;
        html += `<i class="sdiv__spray sdiv__spray--pour" style="${at(x, e.f(x * W))};--sx:${f1(-20 - rnd() * 60)}px;--sy:${f1(-30 - rnd() * 60)}px;--dd:${f1(rnd() * 2.4)}s;--ss:${f1(5 + rnd() * 7)}px"></i>`;
      }
      if (kind === 'fizz') for (let i = 0; i < 16; i++) {   // soda bubbles rising out of the fizz
        html += `<i class="sdiv__bub" style="${at(rnd(), 70 + rnd() * 50)};--ss:${f1(6 + rnd() * 14)}px;--dd:${f1(rnd() * 3)}s;--dt:${f1(2.2 + rnd() * 1.6)}s"></i>`;
      }
      div.innerHTML = html;
    });
  }

  /* ---------------- juice page transitions: a different one for every section ----------------
     Used by nav links and by the mouse wheel at the end / start of a section.
     Each covers the screen in juice, jumps to the section underneath, then reveals it. */
  const PAGES = ['home', 'juices', 'story', 'menu', 'icecream', 'love', 'visit', 'finale'].map(id => document.getElementById(id)).filter(Boolean);
  const TRANS = {   // destination → [style, colour top/start, colour bottom/end]
    home: ['fall'], juices: ['rise'], story: ['side', '#f7931e', '#ec2a8b'], menu: ['splash', '#ffc04d', '#f2700f'],
    icecream: ['scoop', '#ffd1dc', '#f06a8f'], love: ['bubbles', '#ff8aa0', '#e0365c'], visit: ['slice', '#ffb347', '#f27510'], finale: ['sideR', '#ec2a8b', '#f7931e']
  };
  let busy = false;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const tween = (ms, fn) => new Promise(done => { const t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / ms); fn(ease(k), now / 1000); k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const poly = pts => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  const bubblesHTML = n => Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;--s:${6 + Math.random() * 18}px;--d:${Math.random() * .6}s;--t:${1 + Math.random() * .8}s"></i>`).join('');

  // the existing wall-of-juice wave; 'fall' is the same wave coming down from the top
  async function waveTrans(flip, jump) {
    const WAVE = 'M0 60 C160 10 320 110 480 60 S800 10 960 60 S1280 110 1440 60 S1760 10 1920 60 S2240 110 2400 60 S2720 10 2880 60 S3200 110 3360 60 S3680 10 3840 60 V140 H0 Z';
    const wrap = document.createElement('div');
    wrap.className = 'jt' + (flip ? ' jt--flip' : ''); wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<div class="jflood">` +
      `<svg class="jflood__wave jflood__wave--top" viewBox="0 0 2880 140" preserveAspectRatio="none"><path class="b" d="${WAVE}"/><path class="f" d="${WAVE}"/></svg>` +
      `<div class="jflood__body">${bubblesHTML(14)}</div>` +
      `<svg class="jflood__wave jflood__wave--bot" viewBox="0 0 2880 140" preserveAspectRatio="none"><path class="b" d="${WAVE}"/><path class="f" d="${WAVE}"/></svg>` +
      `<div class="jflood__spray">${Array.from({ length: 16 }, () => `<b style="left:${3 + Math.random() * 94}%;--s:${6 + Math.random() * 12}px;--h:${-(40 + Math.random() * 120)}px;--d:${Math.random() * .25}s"></b>`).join('')}</div></div>`;
    document.body.appendChild(wrap);
    const el = wrap.firstChild, vh = innerHeight, W = 120;
    const below = `translateY(${vh + W}px)`, cover = `translateY(${-W}px)`, above = `translateY(${-(vh + 2 * W) - 40}px)`;
    await el.animate([{ transform: below }, { transform: cover }], { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished;
    jump(); await wait(220);
    await el.animate([{ transform: cover }, { transform: above }], { duration: 1000, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }).finished;
    wrap.remove();
  }

  // shape transitions: a juice layer whose clip-path edge is redrawn every frame
  async function shapeTrans(kind, c1, c2, jump, origin) {
    const el = document.createElement('div');
    el.className = 'jt jt--shape jt--' + kind; el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2);
    el.innerHTML = `<div class="jt__fill">${bubblesHTML(18)}</div>` + (kind === 'slice' ? `<img class="jt__slice" src="${EL('orange-slice')}" alt="">` : '') +
      (kind === 'scoop' ? ['ic-strawberry', 'ic-chocolate', 'ic-bubblegum', 'ic-sundae', 'ic-mocha', 'ic-chocchip', 'ic-strawberry'].map((n, i) => `<img class="jt__cone" src="${EL(n)}" alt="" style="left:${(8 + i * 14).toFixed(1)}%;--cr:${(i % 2 ? 8 : -8) + (i - 3) * 2}deg">`).join('') : '');
    document.body.appendChild(el);
    const fill = el.firstChild, slice = el.querySelector('.jt__slice');
    if (slice && origin) { slice.style.left = origin[0] + 'px'; slice.style.top = origin[1] + 'px'; }
    const W = innerWidth, H = innerHeight, A = Math.max(40, W * .05), L = H * .22;
    const cx = origin ? origin[0] : W / 2, cy = origin ? origin[1] : H / 2;
    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.18;
    // melt drips: fixed random columns
    const drips = Array.from({ length: 14 }, (_, i) => [W * (i + .3 + Math.random() * .4) / 14, 18 + Math.random() * 26, .35 + Math.random() * .65]);
    const dripAt = x => drips.reduce((m, [c, w, k]) => Math.max(m, k * Math.exp(-((x - c) ** 2) / (2 * w * w))), 0) * L;
    const N = 48;
    const edgeX = (p, y, t) => p * (W + 2 * A) - A + A * Math.sin(y / H * Math.PI * 3 + t * 6) * .8;
    const shape = (phase, p, t) => {
      const pts = [];
      if (kind === 'side' || kind === 'sideR') {
        const mir = x => (kind === 'sideR' ? W - x : x);
        if (phase === 'in') { pts.push([mir(-A * 2), 0]); for (let i = 0; i <= N; i++) { const y = H * i / N; pts.push([mir(edgeX(p, y, t)), y]); } pts.push([mir(-A * 2), H]); }
        else { for (let i = 0; i <= N; i++) { const y = H * i / N; pts.push([mir(edgeX(p, y, t)), y]); } pts.push([mir(W + A * 2), H], [mir(W + A * 2), 0]); }
      } else if (kind === 'splash' || kind === 'slice') {
        const r = (phase === 'in' ? p : 1 - p) * R;
        for (let i = 0; i < 96; i++) {
          const a = i / 96 * Math.PI * 2;
          const k = kind === 'splash' ? 1 + .09 * Math.sin(a * 9 + t * 5) + .05 * Math.sin(a * 23 - t * 3) : 1 + .015 * Math.sin(a * 6 + t * 3);
          pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
        }
      } else if (kind === 'scoop' && phase === 'in') {          // round ice-cream scoops rising from the bottom
        const S = W / Math.max(4, Math.round(W / 240)), base = H - p * (H + L) + L * .2;
        pts.push([0, H + 1], [W, H + 1]);
        for (let i = N * 3; i >= 0; i--) { const x = W * i / (N * 3), u = (x % S) / S; pts.push([x, base - Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * L * .55 + 4 * Math.sin(x / 40 + t * 4)]); }
      } else if (kind === 'melt' || kind === 'scoop') {
        const base = p * (H + L) - L;
        if (phase === 'in') { pts.push([0, -1], [W, -1]); for (let i = N * 2; i >= 0; i--) { const x = W * i / (N * 2); pts.push([x, base + dripAt(x)]); } }
        else { for (let i = 0; i <= N * 2; i++) { const x = W * i / (N * 2); pts.push([x, base + dripAt(x)]); } pts.push([W, H + 1], [0, H + 1]); }
      }
      return poly(pts);
    };
    const paint = (phase, p, t) => {
      fill.style.clipPath = shape(phase, p, t);
      if (slice) { const s = phase === 'in' ? p : 1 - p; slice.style.transform = `translate(-50%,-50%) scale(${(s * 1.5).toFixed(3)}) rotate(${(phase === 'in' ? p : 1 + p) * 220}deg)`; slice.style.opacity = s > .02 ? 1 : 0; }
    };
    const cones = [...el.querySelectorAll('.jt__cone')];
    cones.forEach((c, i) => c.animate([{ transform: 'translate(-50%, 120vh) rotate(0deg) scale(.6)' }, { transform: 'translate(-50%, -50%) rotate(var(--cr)) scale(1)' }],
      { duration: 750, delay: 80 + i * 70, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'forwards' }));
    paint('in', 0, 0);
    await tween(900, (p, t) => paint('in', p, t));
    fill.style.clipPath = 'none'; jump(); await wait(kind === 'scoop' ? 380 : 200);
    cones.forEach((c, i) => c.animate([{ transform: 'translate(-50%, -50%) rotate(var(--cr)) scale(1)', opacity: 1 }, { transform: 'translate(-50%, 110vh) rotate(calc(var(--cr) * 4)) scale(.8)', opacity: 1 }],
      { duration: 800, delay: i * 50, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }));
    await tween(950, (p, t) => paint('out', p, t));
    el.remove();
  }

  // bubbles: big juice bubbles swell to fill the screen, then pop away
  async function bubbleTrans(c1, c2, jump) {
    const el = document.createElement('div');
    el.className = 'jt jt--bubbles'; el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2);
    const n = 34;
    el.innerHTML = `<div class="jt__solid"></div>` + Array.from({ length: n }, (_, i) => {
      const x = (i % 7) / 6 * 100 + (Math.random() - .5) * 14, y = Math.floor(i / 7) / 4 * 100 + (Math.random() - .5) * 16, s = 26 + Math.random() * 22;
      return `<b style="left:${x}%;top:${y}%;--bs:${s}vmax"></b>`;
    }).join('');
    document.body.appendChild(el);
    const bs = [...el.querySelectorAll('b')], solid = el.firstChild;
    await Promise.all(bs.map((b, i) => b.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)' }],
      { duration: 650, delay: i * 9 + Math.random() * 160, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }).finished));
    solid.style.opacity = 1; jump(); await wait(200); solid.style.opacity = 0;
    await Promise.all(bs.map(b => b.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 0 }],
      { duration: 420, delay: Math.random() * 520, easing: 'ease-out', fill: 'forwards' }).finished));
    el.remove();
  }

  // go to a section with its transition; how = 'top' (land at its start) or 'end' (land at its end)
  async function juiceGo(target, how = 'top', origin) {
    if (busy) return;
    const id = target.id, [kind, c1 = '#ffb15c', c2 = '#ec2a8b'] = TRANS[id] || ['rise'];
    const jump = () => {
      const y = how === 'end' ? target.getBoundingClientRect().bottom + scrollY - innerHeight : (id === 'home' ? 0 : target.getBoundingClientRect().top + scrollY - 10);
      if (lenis) { lenis.start(); lenis.scrollTo(Math.max(0, y), { immediate: true, force: true }); lenis.stop(); } else scrollTo(0, Math.max(0, y));
    };
    if (reduce) { jump(); if (lenis) lenis.start(); return; }
    busy = true;
    if (lenis) lenis.stop();
    try {
      if (kind === 'rise' || kind === 'fall') await waveTrans(kind === 'fall', jump);
      else if (kind === 'bubbles') await bubbleTrans(c1, c2, jump);
      else await shapeTrans(kind, c1, c2, jump, origin);
    } finally { busy = false; if (lenis) lenis.start(); }
  }

  // mouse wheel: at the end of a section, keep scrolling → transition to the next one (and back up)
  {
    let acc = 0, accDir = 0, lastT = 0;
    const current = () => {
      const mid = innerHeight / 2;
      let best = 0, bestD = Infinity;
      PAGES.forEach((s, i) => { const r = s.getBoundingClientRect(); const d = r.top <= mid && r.bottom > mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bestD) { bestD = d; best = i; } });
      return best;
    };
    addEventListener('wheel', e => {
      if (busy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (reduce || e.ctrlKey || document.documentElement.classList.contains('jv-open') || document.querySelector('.jw:not(.gone)')) return;
      const dir = Math.sign(e.deltaY); if (!dir) return;
      const i = current(), r = PAGES[i].getBoundingClientRect();
      const next = PAGES[i + dir];
      const atEdge = dir > 0 ? r.bottom <= innerHeight + 6 : r.top >= -6;
      if (!next || !atEdge) { acc = 0; return; }
      const now = performance.now();
      if (dir !== accDir || now - lastT > 400) acc = 0;
      accDir = dir; lastT = now; acc += Math.abs(e.deltaY);
      e.preventDefault(); e.stopImmediatePropagation();            // hold the page at the edge
      if (acc > 90) { acc = 0; juiceGo(next, dir > 0 ? 'top' : 'end'); }
    }, { passive: false, capture: true });
  }  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------------- burger ---------------- */
  const burger = $('#burger'), navLinks = $('#navLinks');
  function closeMenu() { navLinks.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  /* ---------------- reveals & counters ---------------- */
  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), t0 = performance.now(), d = 1600;
    const step = t => {
      const p = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    $$('.count', en.target).forEach(countUp);
    io.unobserve(en.target);
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .finale').forEach(el => io.observe(el));

  /* ---------------- finale fruit rain ---------------- */
  const rain = $('#rain');
  const RAIN = ['watermelon', 'orange-slice', 'grapes', 'lime', 'strawberry', 'papaya', 'mint', 'pomegranate', 'cherries', 'kiwi', 'orange', 'cherry', 'mango', 'lime-2', 'pineapple', 'strawberries'];
  RAIN.forEach((n, i) => {
    const img = document.createElement('img');
    img.src = EL(n); img.alt = '';
    const size = 34 + Math.random() * 60;
    img.style.cssText = `left:${(i / RAIN.length) * 100 + Math.random() * 4}%;width:${size}px;animation-duration:${7 + Math.random() * 7}s;animation-delay:${-Math.random() * 12}s;--rr:${(Math.random() > .5 ? 1 : -1) * (180 + Math.random() * 360)}deg;opacity:${.55 + size / 200}`;
    rain.appendChild(img);
  });
  // the Our Crush section gets the same fruit rain
  const storyRain = $('#storyRain');
  if (storyRain) RAIN.forEach((n, i) => {
    const img = document.createElement('img');
    img.src = EL(n); img.alt = ''; img.loading = 'lazy';
    const size = 34 + Math.random() * 60;
    img.style.cssText = `left:${(i / RAIN.length) * 100 + Math.random() * 4}%;width:${size}px;animation-duration:${7 + Math.random() * 7}s;animation-delay:${-Math.random() * 12}s;--rr:${(Math.random() > .5 ? 1 : -1) * (180 + Math.random() * 360)}deg;opacity:${.55 + size / 200}`;
    storyRain.appendChild(img);
  });

  /* ---------------- 3D bundle (hero glass + juice viewer share it) ---------------- */
  let lib3d = null;
  const load3D = () => lib3d || (lib3d = new Promise((ok, fail) => {      // local bundle: works offline and from file://
    if (window.FruitbaeJuice3D) return ok(window.FruitbaeJuice3D);
    const s = document.createElement('script');
    s.src = 'js/juice3d.bundle.js';
    s.onload = () => ok(window.FruitbaeJuice3D); s.onerror = () => { lib3d = null; fail(); };
    document.head.appendChild(s);
  }));

  /* ---------------- hero: live 3D juice glass (replaces the photo glass once ready) ---------------- */
  {
    const cv = document.createElement('canvas');
    cv.className = 'hero3d'; cv.setAttribute('aria-hidden', 'true');
    glassesEl.appendChild(cv);
    const start = () => load3D()
      .then(m => m.createViewer(cv, { showcase: true }))
      .then(v => {
        hero3d = { show: n => { const s = SLIDES[n]; v.open({ c1: s.c.juice, c2: s.c.juice2, juice: s.key }); } };
        hero3d.show(Math.max(0, idx));
        new IntersectionObserver(([e]) => (e.isIntersecting ? v.resume() : v.pause())).observe(stage);   // no drawing off screen
        stage.classList.add('has-3d');
      })
      .catch(() => cv.remove());                // no WebGL: the photo glasses stay
    // after the page has settled, so the loader and first paint stay quick
    if (document.readyState === 'complete') setTimeout(start, 400); else addEventListener('load', () => setTimeout(start, 400));
  }

  /* ---------------- juices: static grid → 3D glass viewer ---------------- */
  const jv = $('#jv');
  if (jv) {
    const canvas = $('#jvCanvas'), status = $('#jvStatus'), pctOut = $('#jvPct');
    let viewer = null, loading = null, lastBtn = null;
    const getViewer = () => loading || (loading = load3D()
      .then(m => m.createViewer(canvas, { onProgress: p => { pctOut.textContent = Math.round(Math.min(1, p) * 100); } }))
      .then(v => (viewer = v)));

    // the overlay grows out of the clicked card, and shrinks back into it on close
    const setCardInset = btn => {
      const r = btn.getBoundingClientRect();
      jv.style.setProperty('--ct', r.top + 'px'); jv.style.setProperty('--cl', r.left + 'px');
      jv.style.setProperty('--cr', (innerWidth - r.right) + 'px'); jv.style.setProperty('--cb', (innerHeight - r.bottom) + 'px');
    };

    async function openJuice(btn) {
      lastBtn = btn;
      const d = btn.dataset;
      $('#jvName').textContent = d.name;
      $('#jvDesc').textContent = $('.jcard__desc', btn).textContent;
      pctOut.textContent = '0';
      jv.style.setProperty('--jv1', `color-mix(in srgb, ${d.color} 12%, #fff)`);   // the 3D scene uses the same mix
      jv.style.setProperty('--jv2', d.color);
      setCardInset(btn);
      jv.hidden = false; jv.classList.add('is-closed');
      document.documentElement.classList.add('jv-open');
      if (lenis) lenis.stop();
      requestAnimationFrame(() => requestAnimationFrame(() => jv.classList.remove('is-closed')));
      status.hidden = false; status.textContent = 'Loading the glass…';
      try {
        await getViewer();
        await new Promise(r => setTimeout(r, reduce ? 0 : 450));   // let the opening animation land first
        if (jv.hidden) return;
        status.hidden = true;
        viewer.open({ c1: d.color, c2: d.color2, juice: d.juice });
      } catch (e) {
        status.textContent = 'The 3D glass could not load. Please try again.'; loading = null;
      }
      $('#jvClose').focus();
    }

    function closeJuice() {
      if (jv.hidden) return;
      if (lastBtn) setCardInset(lastBtn);
      jv.classList.add('is-closed');
      setTimeout(() => {
        jv.hidden = true;
        viewer && viewer.close();
        document.documentElement.classList.remove('jv-open');
        if (lenis) lenis.start();
        lastBtn && lastBtn.focus({ preventScroll: true });
      }, reduce ? 0 : 600);
    }

    $$('.jcard__btn').forEach(b => b.addEventListener('click', () => openJuice(b)));
    $('#jvClose').addEventListener('click', closeJuice);
    $('#jvReplay').addEventListener('click', () => viewer && viewer.replay());
    addEventListener('keydown', e => { if (e.key === 'Escape') closeJuice(); });
    // keep focus inside the dialog
    jv.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = $$('button, a[href]', jv); const first = f[0], lastF = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastF.focus(); }
      else if (!e.shiftKey && document.activeElement === lastF) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------------- ice cream: scoop studio ---------------- */
  const ICE = [
    { img: 'ic-strawberry', name: 'Strawberry Swirl', c1: '#ffd1dc', c2: '#e8436b', tags: ['Fruity', 'Creamy', 'Waffle cone'],
      desc: 'Fresh strawberry sorbet over vanilla and pistachio, packed into a crisp waffle cone.' },
    { img: 'ic-bubblegum', name: 'Bubblegum Blast', c1: '#cdeffd', c2: '#1592c4', tags: ['Fun', 'Sprinkles', 'Kids’ pick'],
      desc: 'Sky-blue bubblegum scoops with candy sprinkles — the one every kid points at.' },
    { img: 'ic-mocha', name: 'Mocha Crunch', c1: '#f1dcc6', c2: '#8a5a33', tags: ['Coffee', 'Nutty', 'Bold'],
      desc: 'Slow-churned coffee cream with a toasty crunch, piled high in a golden cone.' },
    { img: 'ic-chocchip', name: 'Choco Chip Cloud', c1: '#efe5de', c2: '#5a3424', tags: ['Vanilla', 'Choco chips', 'Classic'],
      desc: 'Fluffy vanilla studded with dark chocolate shards — simple, rich, perfect.' },
    { img: 'ic-chocolate', name: 'Choco Fruit Cone', c1: '#f8dccb', c2: '#7a3b1e', tags: ['Chocolate', 'Fruit', 'Loaded'],
      desc: 'Dark chocolate and stracciatella crowned with berries, cherry and apricot.' },
    { img: 'ic-sundae', name: 'Royal Sundae', c1: '#fff0c9', c2: '#c4810e', tags: ['Sundae', 'Nuts', 'To share'],
      desc: 'Chocolate, pistachio and vanilla scoops in a tall sundae glass with crunchy praline.' }
  ];
  const ice = $('#icecream');
  if (ice) {
    const scoopsEl = $('#iceScoops'), picker = $('#icePicker'), info = $('#iceInfo');
    const scoops = ICE.map((f, i) => {
      const im = document.createElement('img');
      im.className = 'ice__scoop'; im.src = EL(f.img); im.alt = f.name + ' ice cream'; im.loading = 'lazy';
      scoopsEl.appendChild(im);
      const b = document.createElement('button');
      b.className = 'ice__pick'; b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', f.name);
      b.innerHTML = `<img src="${EL(f.img)}" alt="" loading="lazy"><span>${f.name}</span>`;
      b.addEventListener('click', () => { showIce(i); iceTimer = 0; });
      picker.appendChild(b);
      return im;
    });
    let iceIdx = -1, iceTimer = 0, iceVisible = false;
    function showIce(i) {
      if (i === iceIdx) return;
      if (iceIdx >= 0) { const old = scoops[iceIdx]; old.classList.remove('on'); old.classList.add('out'); setTimeout(() => old.classList.remove('out'), 700); }
      iceIdx = i;
      const f = ICE[i];
      ice.style.setProperty('--ic1', f.c1); ice.style.setProperty('--ic2', f.c2);
      requestAnimationFrame(() => scoops[i].classList.add('on'));
      $('#iceName').textContent = f.name; $('#iceDesc').textContent = f.desc;
      $('#iceTags').innerHTML = f.tags.map(t => `<li>${t}</li>`).join('');
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
      $$('.ice__pick', picker).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    }
    showIce(0);
    new IntersectionObserver(([e]) => { iceVisible = e.isIntersecting; }, { threshold: .3 }).observe(ice);
    let iceLast = performance.now();
    (function iceLoop(t) {                 // auto-rotate flavours only while the section is on screen
      const dt = t - iceLast; iceLast = t;
      if (iceVisible && !document.hidden && !reduce) { iceTimer += dt; if (iceTimer > 4200) { iceTimer = 0; showIce((iceIdx + 1) % ICE.length); } }
      requestAnimationFrame(iceLoop);
    })(iceLast);
  }

  /* ---------------- open now (IST) ---------------- */
  try {
    const h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date());
    const o = $('#openNow');
    if (h >= 12) { o.textContent = 'Open now'; } else { o.textContent = 'Opens 12 PM'; o.classList.add('closed'); }
  } catch (e) { /* keep default */ }
  $('#yr').textContent = new Date().getFullYear();

  /* ---------------- mobile: keep arrows above the product card ---------------- */
  if (pcard && 'ResizeObserver' in window) {
    new ResizeObserver(() => stage.style.setProperty('--pcard-h', pcard.offsetHeight + 'px')).observe(pcard);
  }

  /* =========================================================
     LOADER — "Juice Walk": two friends stroll in with juice,
     a juice glass fills with real progress, then juice floods
     out and drains open onto the homepage. Plays once per visit.
     ========================================================= */
  const jw = $('#jw');
  const root = document.documentElement;
  const startSite = () => {
    root.classList.remove('is-loading');
    if (lenis) lenis.start();
    scrollTo(0, 0);
    onScroll();
    requestAnimationFrame(t => { last = t; tick(t); });
    setTimeout(() => go(0), 200);
  };
  root.classList.add('is-loading');
  if (lenis) lenis.stop();

  let seen = false;
  try { seen = sessionStorage.getItem('fb-walk') === '1'; } catch (e) { /* private mode */ }
  const HOLD = +(new URLSearchParams(location.search).get('hold') || 0);   // ?hold=1 keeps the loader up (design QA)
  {
    // every page load shows the loader; a repeat visit in the same session gets a shorter run
    const FLAV = [
      { j1: '#ff5c7a', j2: '#d1123f', msg: 'Picking the ripest watermelon…', fruit: 'watermelon' },
      { j1: '#ffb347', j2: '#ec6a00', msg: 'Ordering an Orange Burst…', fruit: 'orange-slice' },
      { j1: '#ff9a5a', j2: '#e2471e', msg: 'Adding a Papaya Velvet…', fruit: 'papaya' },
      { j1: '#b55cd6', j2: '#5a1a7a', msg: 'One Grape Royale, extra chilled…', fruit: 'grapes' }
    ];
    const FLY = ['strawberry', 'lime', 'cherry', 'kiwi', 'orange', 'pomegranate', 'mint', 'lime-2', 'watermelon', 'cherries', 'mango', 'strawberries'];
    const pctEl = $('#jwPct'), msgEl = $('#jwMsg'), flyEl = $('#jwFly'), dropsEl = $('#jwDrops'), pour = $('#jwPour');

    /* ---- a ring of real HD fruit around the glass; each one pops in as loading progresses ---- */
    // [image, x, y (unit ring coords), width, start rot, end rot, appears-at %, blur]
    const RING = [
      ['watermelon', -.78, -.35, 'clamp(110px,13vw,200px)', -40, -12, 4],
      ['orange-slice', .8, -.4, 'clamp(90px,10vw,160px)', 30, 10, 12],
      ['strawberries', -.92, .5, 'clamp(90px,10vw,150px)', -30, 6, 22],
      ['grapes', .9, .48, 'clamp(80px,9vw,140px)', 20, -8, 32],
      ['kiwi', -.42, -.95, 'clamp(60px,6.5vw,100px)', -60, -20, 42],
      ['pineapple', .46, -1, 'clamp(60px,6.5vw,100px)', 40, 14, 52],
      ['cherries', -.5, 1, 'clamp(70px,7vw,110px)', -40, 4, 62],
      ['mango', .52, .98, 'clamp(76px,8vw,120px)', 30, -10, 70],
      ['lime', -1.15, -.02, 'clamp(56px,6vw,92px)', -80, 0, 78],
      ['pomegranate', 1.16, .02, 'clamp(60px,6vw,96px)', 60, 8, 86],
      ['mint', 0, -1.18, 'clamp(40px,4vw,64px)', -30, 0, 93, 1]
    ];
    const orbitEl = $('#jwOrbit');
    const orbs = RING.map(([n, x, y, w, r0, r, , b]) => {
      const d = document.createElement('div');
      d.className = 'jw__orb';
      d.style.cssText = `--x:${x};--y:${y};--w:${w};--r0:${r0}deg;--r:${r}deg;--b:${b || 0}px;--ft:${3 + Math.random() * 2}s;--fd:${-Math.random() * 3}s`;
      d.innerHTML = `<img src="${EL(n)}" alt="">`;
      orbitEl.appendChild(d);
      return d;
    });

    // real progress: images the first screen needs
    const assets = [...new Set([
      ...SLIDES.map(s => s.glass), ...SLIDES.map(s => s.thumb),
      ...SLIDES.flatMap(s => s.fruits.map(f => EL(f[0]))), ...FLY.map(EL), ...RING.map(f => EL(f[0]))
    ])];
    let loadedN = 0;
    assets.forEach(src => { const im = new Image(); im.onload = im.onerror = () => loadedN++; im.src = src; });
    let fontsOk = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsOk = true; });

    // fruit streaming past the walkers
    let flyI = 0, flyTimer = 0;
    function spawnFly() {
      if (reduce) return;
      const img = document.createElement('img');
      img.src = EL(FLY[flyI++ % FLY.length]); img.alt = '';
      // small, soft fruit drifting far behind the glass — never in front of the ring
      const w = (innerWidth < 700 ? .6 : 1) * (40 + Math.random() * 30);
      const y = Math.random() < .5 ? 6 + Math.random() * 12 : 82 + Math.random() * 10;
      img.style.cssText = `--y:${y}%;--w:${w}px;--b:1.5px;--r:${(Math.random() > .5 ? -1 : 1) * (90 + Math.random() * 200)}deg;--t:${7 + Math.random() * 3}s;opacity:.55`;
      img.addEventListener('animationend', e => { if (e.animationName === 'jwFly') img.remove(); });
      flyEl.appendChild(img);
    }

    // a fruit drops into the glass at each flavour change
    function dropFruit(name) {
      if (reduce) return;
      const img = document.createElement('img');
      img.src = EL(name); img.alt = '';
      img.addEventListener('animationend', () => {
        img.remove();
        for (let i = 0; i < 7; i++) {
          const s = document.createElement('i');
          s.className = 'jw__splash';
          const a = (-160 + i * 23) * Math.PI / 180, d = 30 + Math.random() * 26;
          s.style.cssText = `--sx:${Math.cos(a) * d}px;--sy:${Math.sin(a) * d}px`;
          s.addEventListener('animationend', () => s.remove());
          dropsEl.appendChild(s);
        }
      });
      dropsEl.appendChild(img);
    }

    const MIN = reduce ? 700 : (seen && !HOLD ? 2200 : 4200), HARD_STOP = 9500;
    const t0 = performance.now();
    let shown = 0, lastN = -1, phase = -1, finished = false;

    function setPhase(p) {
      if (p === phase) return;
      phase = p;
      const f = FLAV[p];
      jw.style.setProperty('--j1', f.j1); jw.style.setProperty('--j2', f.j2);
      msgEl.textContent = f.msg;
      msgEl.classList.remove('swap'); void msgEl.offsetWidth; msgEl.classList.add('swap');
      dropFruit(f.fruit);
    }

    function loaderTick(t) {
      if (finished) return;
      const el = t - t0;
      const real = (loadedN / assets.length) * (fontsOk ? 1 : .96);
      let target = Math.min(real, el / MIN) * 100;
      if (el > HARD_STOP) target = 100;            // never trap visitors on a slow network
      shown += (target - shown) * .08;
      if (target >= 100 && shown > 99.5) shown = 100;
      const n = Math.floor(shown);
      if (n !== lastN) { pctEl.textContent = n; lastN = n; jw.style.setProperty('--p', (shown / 100).toFixed(3)); }
      setPhase(Math.min(3, Math.floor(shown / 25)));
      RING.forEach((f, i) => { const im = orbs[i].firstChild; if (shown >= f[6] && im.complete && im.naturalWidth) orbs[i].classList.add('on'); });
      if (t - flyTimer > 1400) { flyTimer = t; spawnFly(); }
      if (n >= 100 && !HOLD) return finish();
      requestAnimationFrame(loaderTick);
    }

    function finish() {
      finished = true;
      msgEl.textContent = 'Cheers — crush to drink!';
      try { sessionStorage.setItem('fb-walk', '1'); } catch (e) { /* ignore */ }
      // the fruit ring bursts outward, then juice floods out of the full glass
      jw.classList.add('is-burst');
      const D = reduce ? 0 : 650;
      setTimeout(() => {
        const g = $('.jw__glass').getBoundingClientRect();
        pour.style.setProperty('--ox', ((g.left + g.width / 2) / innerWidth * 100) + '%');
        pour.style.setProperty('--oy', ((g.top + g.height / 2) / innerHeight * 100) + '%');
        jw.classList.add('is-flood');
      }, D);
      setTimeout(() => {
        jw.classList.add('is-reveal');
        startSite();
      }, reduce ? 60 : D + 1500);
      setTimeout(() => { jw.classList.add('gone'); jw.setAttribute('aria-hidden', 'true'); }, reduce ? 400 : D + 2900);
    }

    requestAnimationFrame(loaderTick);
  }
})();