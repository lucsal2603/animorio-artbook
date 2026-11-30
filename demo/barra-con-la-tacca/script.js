/* The notched tab bar
   A dark tab bar with five icons. A notch is cut in its top edge, and a coral disc floats in the notch over the tab
   that is on, with that tab's icon raised into it and its name underneath. Choosing another tab, the notch and the
   disc slide there on a spring: the notch widens while it runs, the disc dips into the bar and squashes like a drop,
   the old icon drops back into the bar and the new one rises into the disc and plays its own little move: the
   house hops, the lens wiggles, the plus spins, the heart beats, the head nods.
   The bar's outline is one SVG path the script redraws on every frame from where the notch is. */

/* ---- values to change ---- */
const START = 0;                /* the tab that is on when the page opens (0 is the first) */
const SPRING = [210, 0.62];     /* the notch and the disc: how stiff, and how much they are held back */
const NOTCH = [42, 34];         /* the notch at rest: half its width and its depth, in pixels */
const STRETCH = 0.03;           /* how much the notch widens with its speed */
const DIP = 0.012;              /* how far the disc dips into the bar with its speed */
const RISE = 40;                /* how far an icon rises into the disc, in pixels */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.querySelector('[data-bar]');
const path = bar.querySelector('[data-path]');
const bubble = bar.querySelector('[data-bubble]');
const label = bar.querySelector('[data-label]');
const tabs = [...bar.querySelectorAll('[data-tab]')];
const icons = tabs.map((t) => t.querySelector('svg'));
const H = 76;                   /* the bar's height */
const CORNER = 20;              /* its corners */
const PAD = 28;                 /* the room at its two ends */

let W = bar.clientWidth;
let xs = [];
let on = Math.min(tabs.length - 1, Math.max(0, START));
const s = { c: 0, v: 0, target: 0, open: 1 };
let drawn = '';

function place() {
  W = bar.clientWidth;
  xs = tabs.map((_, i) => PAD + ((W - 2 * PAD) * (i + 0.5)) / tabs.length);
  tabs.forEach((t, i) => (t.style.left = `${xs[i]}px`));
}

/* ---------------------------------------------------------------- the outline, with the notch at c */
function outline(c, half, depth) {
  /* the notch never eats into the rounded corners */
  half = Math.max(8, Math.min(half, c - CORNER, W - CORNER - c));
  const a = c - half;
  const b = c + half;
  const f = (n) => n.toFixed(2);
  return `M0 ${CORNER}Q0 0 ${CORNER} 0L${f(a)} 0`
    + `C${f(a + half * 0.42)} 0 ${f(c - half * 0.64)} ${f(depth)} ${f(c)} ${f(depth)}`
    + `C${f(c + half * 0.64)} ${f(depth)} ${f(b - half * 0.42)} 0 ${f(b)} 0`
    + `L${W - CORNER} 0Q${W} 0 ${W} ${CORNER}L${W} ${H - CORNER}Q${W} ${H} ${W - CORNER} ${H}L${CORNER} ${H}Q0 ${H} 0 ${H - CORNER}Z`;
}

function draw() {
  const speed = REDUCED ? 0 : Math.abs(s.v);
  const key = `${s.c.toFixed(2)} ${speed.toFixed(0)} ${s.open.toFixed(3)} ${W}`;
  if (key === drawn) return;
  drawn = key;
  const half = NOTCH[0] + Math.min(26, speed * STRETCH);
  path.setAttribute('d', outline(s.c, half, NOTCH[1] * s.open));
  /* the disc: on the notch, lower and wider the faster it goes */
  const dip = Math.min(13, speed * DIP);
  const squash = Math.min(0.2, speed * 0.00034);
  bubble.style.transform = `translate(${s.c.toFixed(2)}px, ${(dip + (1 - s.open) * -50).toFixed(2)}px) scale(${(1 + squash).toFixed(3)}, ${(1 / (1 + squash)).toFixed(3)})`;
  label.style.transform = `translateX(${s.c.toFixed(2)}px)`;
}

gsap.ticker.add((time, dt) => {
  const t = Math.min(dt, 50) / 1000;
  if (REDUCED) {
    s.c = s.target;
    s.v = 0;
  } else {
    const k = SPRING[0];
    const c = 2 * Math.sqrt(k) * SPRING[1];
    /* small steps of 4 ms at most: a stiff spring on a slow frame would otherwise blow up */
    const steps = Math.max(1, Math.ceil(t / 0.004));
    for (let n = 0; n < steps; n++) {
      const h = t / steps;
      s.v += ((s.target - s.c) * k - s.v * c) * h;
      s.c += s.v * h;
    }
  }
  draw();
});

/* ---------------------------------------------------------------- each icon's little move, once it is in the disc */
const MOVES = [
  (el) => gsap.timeline().to(el, { scaleX: 1.18, scaleY: 0.82, duration: 0.1, transformOrigin: '50% 100%' }).to(el, { y: -6, scaleX: 0.92, scaleY: 1.1, duration: 0.16, ease: 'power2.out' }).to(el, { y: 0, scaleX: 1, scaleY: 1, duration: 0.4, ease: 'bounce.out' }),
  (el) => gsap.timeline().to(el, { rotation: -28, duration: 0.14, ease: 'power2.out', transformOrigin: '45% 45%' }).to(el, { rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)' }),
  (el) => gsap.fromTo(el, { rotation: 0 }, { rotation: 180, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 50%' }),
  (el) => gsap.timeline().to(el, { scale: 1.3, duration: 0.12, ease: 'power2.out', transformOrigin: '50% 60%' }).to(el, { scale: 0.92, duration: 0.12 }).to(el, { scale: 1.14, duration: 0.12 }).to(el, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' }),
  (el) => gsap.timeline().to(el, { y: 3, rotation: 6, duration: 0.14, ease: 'power2.out', transformOrigin: '50% 100%' }).to(el, { y: -2, rotation: -4, duration: 0.16 }).to(el, { y: 0, rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)' }),
];

/* ---------------------------------------------------------------- choosing a tab */
function mark(i) {
  tabs.forEach((t) => t.removeAttribute('data-autoclic'));
  tabs[i].setAttribute('data-autoclic', '');
}

function choose(i, first = false) {
  if (i === on && !first) return;
  const old = on;
  on = i;
  s.target = xs[i];
  tabs.forEach((t, j) => {
    t.classList.toggle('is-on', j === i);
    if (j === i) t.setAttribute('aria-current', 'page');
    else t.removeAttribute('aria-current');
  });
  const name = tabs[i].dataset.tab;
  if (first || REDUCED) {
    s.c = s.target;
    tabs.forEach((t, j) => gsap.set(t, { y: j === i ? -RISE : 0 }));
    label.textContent = name;
  } else {
    /* the old icon drops back into the bar, the new one rises into the disc as the disc gets there */
    gsap.to(tabs[old], { y: 0, duration: 0.42, ease: 'power3.inOut', overwrite: 'auto' });
    const far = Math.abs(xs[i] - xs[old]);
    gsap.to(tabs[i], { y: -RISE, duration: 0.55, ease: 'back.out(2.2)', delay: Math.min(0.32, 0.08 + far / 900), overwrite: 'auto', onComplete: () => MOVES[i % MOVES.length](icons[i]) });
    gsap.timeline()
      .to(label, { opacity: 0, y: 6, duration: 0.15, ease: 'power2.in', overwrite: 'auto' })
      .call(() => (label.textContent = name))
      .to(label, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }, '+=0.12');
  }
  mark((i + 1) % tabs.length);
}

tabs.forEach((t, i) => {
  t.addEventListener('click', () => choose(i));
  t.addEventListener('keydown', (e) => {
    const n = tabs.length;
    let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % n;
    else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = n - 1;
    if (j === null) return;
    e.preventDefault();
    tabs[j].focus();
  });
});

/* ---------------------------------------------------------------- the size */
new ResizeObserver(() => {
  place();
  s.target = xs[on];
  s.c = s.target;
  s.v = 0;
  drawn = '';
  draw();
}).observe(bar);

/* ---------------------------------------------------------------- it comes in: the notch opens and the disc drops in */
place();
choose(on, true);
draw();
if (!REDUCED) {
  s.open = 0;
  gsap.timeline()
    .from(bar, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
    .to(s, { open: 1, duration: 0.8, ease: 'elastic.out(1, 0.55)' }, 0.35)
    .from(tabs.filter((_, j) => j !== on), { y: 14, opacity: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.05, clearProps: 'opacity' }, 0.3)
    .from(label, { opacity: 0, duration: 0.4 }, 0.8)
    .add(() => MOVES[on % MOVES.length](icons[on]), 0.9);
}
