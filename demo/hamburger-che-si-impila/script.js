/* The burger that stacks
   The loader of a made-up burger bar, STAKK. On a red screen the six layers of a burger drop in one after another,
   bottom bun, patty, cheddar, tomato, lettuce and the sesame top bun, and each one lands with a twist that settles
   while the whole stack squashes and springs back. A status line under it says what the kitchen is doing and a
   mustard bar fills along the bottom. When the burger is ready crumbs burst out around it, the stack hops, and then
   three curtains, red, orange and maroon, lift away one after another with a curved edge and uncover the page of the
   burger bar, whose title pops in letter by letter. A few seconds later, or on Replay, it starts again.
   The details: the burger lands on a wooden board whose shadow spreads as the stack grows, steam rises off the patty,
   the cheddar drips stretch after it lands, juice and sauce run down at the end, the crumbs are sesame seeds, bread
   crumbs and bits of lettuce, and the curtains are glossy sauce with drops hanging from their curved edge. */

/* ---- valori da cambiare ---- */
const BRAND = 'STAKK';         /* the name of the burger bar */
const SPEED = 1;               /* 2 = twice as fast, 0.5 = half as fast */
const DROP_GAP = 0.22;         /* seconds between one layer and the next */
const FALL_TIME = 0.32;        /* seconds a layer takes to fall */
const SQUASH = 0.12;           /* how much the stack squashes when a layer lands */
const CRUMBS = 14;             /* how many crumbs burst out when it is ready */
const CURTAIN_TIME = 1.1;      /* seconds the middle of a curtain takes to lift */
const CURTAIN_GAP = 0.12;      /* seconds between one curtain and the next */
const HOLD = 3;                /* seconds the page stays before it all starts again */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const loader = $('[data-loader]');
const stack = $('[data-stack]');
const layers = $$('[data-layer]');
const status = $('[data-status]');
const bar = $('[data-bar]');
const barWrap = $('[data-bar-wrap]');
const curtains = $$('[data-curtain]').reverse().map((g) => ({ fill: g.querySelector('[data-fill]'), drips: g.querySelector('[data-drips]'), shine: g.querySelector('[data-shine]') })); /* red first, then orange, then maroon */
const board = $('[data-board]');
const shadow = $('[data-shadow]');
const steam = $$('[data-steam]');
const cheeseDrips = $$('.strato--formaggio [data-drip]');
const juice = $('.strato--carne [data-drip]');
const sauce = $('[data-sauce]');
const ticker = $('[data-ticker]');
const crumbsBox = $('[data-crumbs]');
const replay = $('[data-replay]');
const page = $('[data-page]');
const sticker = $('[data-sticker]');
const sub = $('[data-sub]');
const head = $('.testa');

$('[data-brand]').textContent = BRAND;
document.title = BRAND + ' | Loading';

const LABELS = ['Toasting the bun...', 'Searing the patty...', 'Melting the cheddar...', 'Slicing the tomato...', 'Adding crisp lettuce...', 'Topping it off...'];
const TILT = [0, -2, 1, -4, 3, 0];

/* the title, split into letters that pop in */
const letters = [];
$$('[data-line]').forEach((line) => {
  const text = line.textContent;
  line.setAttribute('aria-label', text);
  line.textContent = '';
  [...text].forEach((ch) => {
    const s = document.createElement('span');
    s.className = 'lettera';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = ch;
    line.appendChild(s);
    letters.push(s);
  });
});

/* the crumbs: sesame seeds, bread crumbs and bits of lettuce */
const crumbKinds = ['seme', 'mollica', 'foglia'];
const crumbs = [];
for (let i = 0; i < Math.max(0, Math.round(CRUMBS)); i++) {
  const c = document.createElement('i');
  c.className = 'briciola briciola--' + crumbKinds[i % 3];
  crumbsBox.appendChild(c);
  crumbs.push(c);
}

/* the ticker on the page */
const TICKER = ['Smashed to order', 'Crisp edges', 'Soft potato bun', 'Melted cheddar', 'Open till late'];
for (let k = 0; k < 4; k++) TICKER.forEach((w) => { const sp = document.createElement('span'); sp.textContent = w; ticker.appendChild(sp); });

/* a little seeded random, so every replay throws the crumbs the same way */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* a curtain: the sauce with its curved edge, the drops hanging from the edge (longer while it moves) and the shine */
const DRIP_X = [7, 19, 33, 46, 58, 71, 84, 95];
const DRIP_L = [2.6, 4.4, 1.8, 3.6, 5, 2.2, 3.8, 2.8];
function curtainPath(cu, s) {
  const f = (v) => v.toFixed(2);
  cu.fill.setAttribute('d', `M -1 -1 L 101 -1 L 101 ${f(s.r)} Q 50 ${f(s.c)} -1 ${f(s.l)} Z`);
  const p = Math.min(1, Math.max(0, (101 - s.c) / 102));
  const hang = 0.45 + 0.9 * Math.sin(Math.PI * p);
  let d = '';
  DRIP_X.forEach((x, i) => {
    const t = (x + 1) / 102;
    const y = (1 - t) * (1 - t) * s.l + 2 * (1 - t) * t * s.c + t * t * s.r;
    const L = DRIP_L[i] * hang;
    const w = 0.9 + (i % 3) * 0.25;
    d += `M ${f(x - w)} ${f(y - 0.6)} C ${f(x - w)} ${f(y + L * 0.55)} ${f(x - w * 0.55)} ${f(y + L)} ${f(x)} ${f(y + L)} C ${f(x + w * 0.55)} ${f(y + L)} ${f(x + w)} ${f(y + L * 0.55)} ${f(x + w)} ${f(y - 0.6)} Z `;
  });
  cu.drips.setAttribute('d', d);
  cu.shine.setAttribute('d', `M 4 ${f(s.l - 1.6)} Q 50 ${f(s.c - 1.6)} 96 ${f(s.r - 1.6)}`);
  cu.shine.style.opacity = (0.32 * Math.min(1, p * 10) * Math.min(1, (1 - p) * 6)).toFixed(3);
}

let tl = null;
let done = false;
let again = null;

function setStatus(text) { status.textContent = text; }

function resetScene() {
  done = false;
  gsap.killTweensOf([stack, layers, crumbs, letters, sticker, sub, head, status, barWrap, bar, replay, loader, board, shadow, steam, cheeseDrips, juice, sauce]);
  curtains.forEach((cu) => curtainPath(cu, { l: 101, r: 101, c: 101 }));
  gsap.set(board, { y: 0, autoAlpha: 1 });
  gsap.set(shadow, { scale: 0.5, opacity: 0.5, transformOrigin: '50% 50%' });
  gsap.set(steam, { opacity: 0, y: 0 });
  gsap.set([cheeseDrips, juice, sauce], { scaleY: 0.25, transformOrigin: '50% 0%' });
  gsap.set(loader, { autoAlpha: 1 });
  gsap.set(stack, { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, autoAlpha: 1 });
  gsap.set([status, barWrap], { y: 0, autoAlpha: 1 });
  gsap.set(bar, { scaleX: 0 });
  gsap.set(replay, { autoAlpha: 0 });
  loader.setAttribute('aria-valuenow', '0');
  setStatus('Firing up the grill...');
}

function build() {
  resetScene();
  const vh = window.innerHeight;
  const w = stack.getBoundingClientRect().width || 300;
  const k = w / 380;
  const t = gsap.timeline({ onComplete: () => { done = true; again = gsap.delayedCall(Math.max(0.5, HOLD), start); } });
  const count = { v: 0 };

  if (REDUCED) {
    gsap.set(layers, { y: 0, autoAlpha: 1, scale: 1, rotation: (i) => TILT[i] });
    gsap.set([cheeseDrips, juice, sauce], { scaleY: 1 });
    gsap.set(shadow, { scale: 1, opacity: 1 });
    t.to(board, { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 2.1);
    gsap.set(crumbs, { autoAlpha: 0 });
    gsap.set(letters, { opacity: 0, y: 0, scale: 1, rotation: 0 });
    gsap.set([sub, head], { opacity: 0, y: 0 });
    gsap.set(sticker, { opacity: 0, scale: 1, rotation: 12 });
    t.to(count, { v: 100, duration: 1.4, ease: 'none', onUpdate: () => { bar.style.transform = `scaleX(${count.v / 100})`; loader.setAttribute('aria-valuenow', Math.floor(count.v)); } });
    t.call(() => setStatus('Ready!'), null, 1.4);
    t.to(loader, { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 2.1);
    t.to([head, letters, sticker, sub], { opacity: 1, duration: 0.6, ease: 'power1.out' }, 2.3);
    t.to(replay, { autoAlpha: 1, duration: 0.4 }, 3);
    return t;
  }

  gsap.set(layers, { y: -vh * 1.1, autoAlpha: 0, scale: 0.8, rotation: (i) => TILT[i] });
  gsap.set(crumbs, { x: 0, y: 0, scale: 0, autoAlpha: 0, width: 10 * k + 4, height: 10 * k + 4 });
  gsap.set(letters, { opacity: 0, scale: 0, y: 0, rotation: 0, transformOrigin: '50% 90%' });
  gsap.set(sticker, { opacity: 0, scale: 0.3, rotation: -40 });
  gsap.set([sub, head], { opacity: 0, y: 16 });

  /* the bar fills in a second and a half */
  t.to(count, { v: 100, duration: 1.5, ease: 'power1.inOut', onUpdate: () => { bar.style.transform = `scaleX(${count.v / 100})`; loader.setAttribute('aria-valuenow', Math.floor(count.v)); } }, 0);

  layers.forEach((layer, i) => {
    const n = DROP_GAP * i;
    const land = n + FALL_TIME;
    t.call(() => setStatus(LABELS[i]), null, n + 0.05);
    t.fromTo(layer, { y: -vh * 1.1, autoAlpha: 0, scale: 0.8 }, { y: 0, autoAlpha: 1, scale: 1, duration: FALL_TIME, ease: 'power1.in', immediateRender: false }, n);
    t.fromTo(layer, { rotation: TILT[i] + (i % 2 ? -12 : 12) }, { rotation: TILT[i], duration: 0.45, ease: 'back.out(2.5)', immediateRender: false }, land);
    /* the stack takes the hit: squash, overshoot, settle */
    t.to(stack, { scaleY: 1 - SQUASH, scaleX: 1 + SQUASH / 2, duration: 0.06, ease: 'power2.out' }, land);
    t.to(stack, { scaleY: 1 + SQUASH / 4, scaleX: 1 - SQUASH / 6, duration: 0.08, ease: 'power1.inOut' }, land + 0.06);
    t.to(stack, { scaleY: 1, scaleX: 1, duration: 0.12, ease: 'power2.out' }, land + 0.14);
    /* the shadow on the board spreads with every layer, with a little push on the hit */
    const grow = 0.55 + 0.45 * ((i + 1) / layers.length);
    t.to(shadow, { scale: grow + 0.08, opacity: 1, duration: 0.06, ease: 'power2.out' }, land);
    t.to(shadow, { scale: grow, duration: 0.3, ease: 'power2.out' }, land + 0.06);
  });

  /* the cheddar drips stretch once it has landed, the patty starts to steam */
  const cheeseLand = DROP_GAP * 2 + FALL_TIME;
  if (cheeseDrips.length) t.to(cheeseDrips, { scaleY: 1, duration: 1.6, ease: 'sine.out' }, cheeseLand + 0.1);
  const pattyLand = DROP_GAP + FALL_TIME;
  steam.forEach((w, i) => {
    t.fromTo(w, { opacity: 0, y: 10 }, { keyframes: [{ opacity: 0.7, y: -6, duration: 0.5, ease: 'sine.out' }, { opacity: 0, y: -24, duration: 0.9, ease: 'sine.in' }], repeat: 1, immediateRender: false }, pattyLand + 0.2 + i * 0.3);
  });

  /* ready: crumbs fly out in a ring, the burger hops */
  const ready = DROP_GAP * (layers.length - 1) + FALL_TIME + 0.32;
  const r = rng(7);
  crumbs.forEach((c, i) => {
    const a = (i / crumbs.length) * Math.PI * 2;
    const d = (110 + 90 * r()) * k;
    t.fromTo(c, { x: 0, y: 0, scale: 0, autoAlpha: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 30 * k, scale: 0.6 + 1.5 * r(), autoAlpha: 0, duration: 0.8, ease: 'power2.out', immediateRender: false }, ready);
  });
  t.to(stack, { y: -50 * k, scale: 1.08, rotation: 2, duration: 0.4, ease: 'power2.out' }, ready + 0.3);
  t.to(stack, { y: 0, scale: 1, rotation: 0, duration: 0.5, ease: 'bounce.out' }, ready + 0.7);
  /* juice and sauce run down as soon as the top bun is on; while it hops the shadow shrinks and comes back */
  t.to(shadow, { scale: 0.78, opacity: 0.55, duration: 0.4, ease: 'power2.out' }, ready + 0.3);
  t.to(shadow, { scale: 1, opacity: 1, duration: 0.5, ease: 'bounce.out' }, ready + 0.7);
  t.to([juice, sauce], { scaleY: 1, duration: 1.1, ease: 'power2.out', stagger: 0.12 }, ready - 0.3);
  t.call(() => setStatus('Ready to bite!'), null, ready + 0.3);

  /* out: the status and the bar drop away, the burger flies up, the curtains lift */
  const out = ready + 1.2;
  t.to([status, barWrap], { y: 50, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, out - 0.4);
  t.to(stack, { y: -vh * 1.1, autoAlpha: 0, scale: 0.9, duration: 0.75, ease: 'power2.in' }, out);
  t.to(shadow, { scale: 0.2, opacity: 0, duration: 0.4, ease: 'power2.in' }, out);
  t.to(board, { y: 40, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, out - 0.25);
  const side = CURTAIN_TIME * 0.73;
  curtains.forEach((cu, i) => {
    const s = { l: 101, r: 101, c: 101 };
    const at = out + 0.15 + i * CURTAIN_GAP;
    t.to(s, { l: -1, r: -1, duration: side, ease: 'power2.inOut', onUpdate: () => curtainPath(cu, s) }, at);
    t.to(s, { c: -1, duration: CURTAIN_TIME, ease: 'power4.inOut', onUpdate: () => curtainPath(cu, s) }, at);
  });

  /* the page: the title pops in word by word, letter by letter */
  const page0 = out + 0.15 + 2 * CURTAIN_GAP + CURTAIN_TIME * 0.55;
  t.to(head, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, page0 - 0.2);
  t.fromTo(letters, { opacity: 0, scale: 0, y: () => gsap.utils.random(18, 40), rotation: () => gsap.utils.random(-16, 16) },
    { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.72, ease: 'back.out(2.35)', stagger: 0.055, immediateRender: false }, page0);
  t.to(sticker, { opacity: 1, scale: 1, rotation: 12, duration: 0.8, ease: 'back.out(2.6)' }, page0 + 0.55);
  t.to(sub, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, page0 + 0.5);
  t.set(loader, { autoAlpha: 0 }, out + 0.15 + 2 * CURTAIN_GAP + CURTAIN_TIME + 0.05);
  t.to(replay, { autoAlpha: 1, duration: 0.4, ease: 'power1.out' }, page0 + 1.2);
  return t;
}

function start() {
  if (again) again.kill();
  if (tl) tl.kill();
  tl = build();
  tl.timeScale(Math.max(0.05, SPEED));
}

replay.addEventListener('click', () => { if (done) start(); });

/* the ticker runs on its own, half of it at a time, so it loops without a seam */
if (!REDUCED) gsap.to(ticker, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });

/* the letters hop when the pointer passes over them */
if (!REDUCED) {
  letters.forEach((l) => l.addEventListener('pointerenter', () => {
    if (!done) return;
    gsap.fromTo(l, { y: 0 }, { y: -0.12 * l.offsetHeight, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: true });
  }));
}

/* on resize the fall heights and the crumbs are worked out again, from the same point */
let lastW = innerWidth, lastH = innerHeight;
addEventListener('resize', () => {
  if (innerWidth === lastW && innerHeight === lastH) return;
  lastW = innerWidth; lastH = innerHeight;
  if (!tl) return;
  const at = tl.time();
  const wasDone = done;
  if (again) again.kill();
  tl.kill();
  tl = build();
  tl.timeScale(Math.max(0.05, SPEED));
  tl.time(Math.min(at, tl.duration()), false);
  if (wasDone) { tl.progress(1); done = true; }
});

(document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
