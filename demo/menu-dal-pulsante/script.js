/* The menu that opens from its button
   A pill button with "Menu" and two lines. A press grows a black circle out of the button until it covers the whole
   page; the links rise out of their masks one after the other, leaning a little and straightening up, and the small
   links at the bottom fade in. Meanwhile the button turns white, its two lines meet and cross into an X, and "Menu"
   rolls up into "Close". Under the pointer the other links fade back and the one pointed at moves right while an arrow
   draws itself after it. Closing runs the other way: the links leave upwards, the circle shrinks back into the button.
   The circle is a clip-path, circle(radius at x y), centred on the button, with the radius reaching the farthest
   corner of the window; the radius is a number GSAP moves, so closing halfway through an opening starts from where
   the circle is. Esc closes, the Tab key stays inside the open menu, and the focus goes back to the button. */

/* ---- values to change ---- */
const OPEN = 0.9;               /* the seconds of the circle opening */
const CLOSE = 0.65;             /* the seconds of the circle closing */
const RISE = [0.9, 0.07];       /* the links rising: the seconds of each, and the gap between one and the next */
const TILT = 6;                 /* the degrees a link leans while it rises */
const DIM = 0.3;                /* how bright the other links stay while one is pointed at */
const NUDGE = 16;               /* the pixels the pointed link moves right */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const burger = document.querySelector('[data-burger]');
const name = burger.querySelector('[data-name]');
const wordOpen = burger.querySelector('[data-word-open]');
const wordClose = burger.querySelector('[data-word-close]');
const lines = [...burger.querySelectorAll('[data-line]')];
const menu = document.querySelector('[data-menu]');
const list = menu.querySelector('[data-links]');
const links = [...menu.querySelectorAll('[data-link]')];
const masks = links.map((l) => l.querySelector('.menu__mask'));
const words = links.map((l) => l.querySelector('[data-rise]'));
const arrows = links.map((l) => l.querySelector('.menu__arrow'));
const foot = menu.querySelector('[data-foot]');
root.style.setProperty('--dim', String(DIM));

/* the arrows draw themselves: each is a dash as long as its line, pushed out of sight */
const ARROW = arrows[0].querySelector('path').getTotalLength();
arrows.forEach((a) => gsap.set(a.querySelector('path'), { strokeDasharray: ARROW, strokeDashoffset: ARROW }));
gsap.set(wordClose, { yPercent: 100 });

/* the circle: its radius is a number, its centre the middle of the button */
const reveal = { r: 0 };
let centre = { x: 0, y: 0, far: 0 };
function measure() {
  const b = burger.getBoundingClientRect();
  const x = b.left + b.width / 2;
  const y = b.top + b.height / 2;
  centre = { x, y, far: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2 };
}
function draw() {
  menu.style.clipPath = `circle(${reveal.r.toFixed(1)}px at ${centre.x.toFixed(1)}px ${centre.y.toFixed(1)}px)`;
}
measure();
if (!REDUCED) draw();

let open = false;
let tl = null;
/* was the button pressed with the keyboard? Only then does the focus move into the menu: after a tap or a click,
   Safari on iPhone would draw the focus ring on the first link */
let keys = false;
burger.addEventListener('pointerdown', () => { keys = false; });
burger.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') keys = true; });

/* the button: white or black, the lines crossed or apart, Menu or Close */
function button(isOpen) {
  burger.classList.toggle('is-open', isOpen);
  burger.setAttribute('aria-expanded', String(isOpen));
  name.textContent = isOpen ? 'Close the menu' : 'Open the menu';
  const [a, b] = lines;
  gsap.killTweensOf([a, b, wordOpen, wordClose]);
  if (REDUCED) {
    gsap.set(a, { y: isOpen ? 5 : 0, rotation: isOpen ? 45 : 0 });
    gsap.set(b, { y: isOpen ? -5 : 0, rotation: isOpen ? -45 : 0 });
    gsap.set(wordOpen, { yPercent: isOpen ? -100 : 0 });
    gsap.set(wordClose, { yPercent: isOpen ? 0 : 100 });
    return;
  }
  gsap.to(wordOpen, { yPercent: isOpen ? -100 : 0, duration: 0.5, ease: 'power3.inOut' });
  gsap.to(wordClose, { yPercent: isOpen ? 0 : 100, duration: 0.5, ease: 'power3.inOut' });
  /* the lines meet in the middle, then cross; on the way back they straighten, then part */
  const t = gsap.timeline();
  if (isOpen) {
    t.to([a, b], { y: (i) => (i ? -5 : 5), duration: 0.18, ease: 'power2.in' })
      .to([a, b], { rotation: (i) => (i ? -45 : 45), duration: 0.45, ease: 'back.out(2.4)' });
  } else {
    t.to([a, b], { rotation: 0, duration: 0.2, ease: 'power2.in' })
      .to([a, b], { y: 0, duration: 0.45, ease: 'back.out(2.4)' });
  }
}

function openMenu() {
  if (open) return;
  open = true;
  if (tl) tl.kill();
  measure();
  menu.inert = false;
  menu.classList.add('is-open');
  root.classList.add('is-locked');
  button(true);
  /* at the end of the opening the circle is measured again: if the window changed size meanwhile, it still covers it */
  tl = gsap.timeline({ onComplete: () => { if (open && !REDUCED) { measure(); reveal.r = centre.far; draw(); } } });
  if (REDUCED) {
    tl.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' })
      .set(words, { yPercent: 0, rotation: 0 }, 0)
      .set(foot, { opacity: 1 }, 0);
  } else {
    tl.to(reveal, { r: centre.far, duration: OPEN, ease: 'power3.inOut', onUpdate: draw })
      .fromTo(words, { yPercent: 118, rotation: TILT, transformOrigin: '0% 100%' }, {
        yPercent: 0, rotation: 0, duration: RISE[0], ease: 'power4.out', stagger: RISE[1],
      }, OPEN * 0.38)
      .fromTo(foot, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, OPEN * 0.7);
  }
  /* opened with the keyboard, the focus goes into the menu once it covers the page */
  if (keys) tl.call(() => { if (open) links[0].focus({ preventScroll: true }); }, null, REDUCED ? 0.05 : OPEN * 0.5);
}

function closeMenu() {
  if (!open) return;
  open = false;
  if (tl) tl.kill();
  measure();
  unpoint();
  button(false);
  const hadFocus = menu.contains(document.activeElement);
  tl = gsap.timeline({
    onComplete: () => {
      menu.classList.remove('is-open');
      menu.inert = true;
      root.classList.remove('is-locked');
    },
  });
  if (REDUCED) {
    tl.to(menu, { opacity: 0, duration: 0.25, ease: 'power1.in' });
  } else {
    tl.to(words, { yPercent: -118, rotation: -TILT / 2, duration: 0.45, ease: 'power3.in', stagger: { each: 0.04, from: 'end' } })
      .to(foot, { opacity: 0, y: -8, duration: 0.3, ease: 'power2.in' }, 0)
      .to(reveal, { r: 0, duration: CLOSE, ease: 'power3.inOut', onUpdate: draw }, 0.18);
  }
  if (hadFocus) burger.focus({ preventScroll: true });
}

burger.addEventListener('click', () => (open ? closeMenu() : openMenu()));

/* a link pointed at, by the mouse or reached with the keyboard: the others fade, it moves right, its arrow draws */
let here = null;
function point(link) {
  if (here === link) return;
  here = link;
  list.classList.add('is-pointing');
  links.forEach((l, i) => {
    const on = l === link;
    l.classList.toggle('is-here', on);
    if (REDUCED) return;
    gsap.to(masks[i], { x: on ? NUDGE : 0, duration: on ? 0.55 : 0.45, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(arrows[i], { x: on ? NUDGE : 0, opacity: on ? 1 : 0, duration: on ? 0.55 : 0.3, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(arrows[i].querySelector('path'), { strokeDashoffset: on ? 0 : ARROW, duration: on ? 0.6 : 0.3, ease: on ? 'power2.out' : 'power2.in', overwrite: 'auto' });
  });
  if (REDUCED) arrows.forEach((a, i) => gsap.set([a, a.querySelector('path')], { opacity: links[i] === link ? 1 : 0, strokeDashoffset: 0 }));
}
function unpoint() {
  if (!here) return;
  here = null;
  list.classList.remove('is-pointing');
  links.forEach((l, i) => {
    l.classList.remove('is-here');
    gsap.to(masks[i], { x: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(arrows[i], { x: 0, opacity: 0, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(arrows[i].querySelector('path'), { strokeDashoffset: ARROW, duration: 0.3, ease: 'power2.in', overwrite: 'auto' });
  });
}
links.forEach((l) => {
  l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(l); });
  l.addEventListener('focus', () => { if (l.matches(':focus-visible')) point(l); });
  /* a link leads somewhere: here it only closes the menu */
  l.addEventListener('click', (e) => { e.preventDefault(); closeMenu(); });
});
list.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') unpoint(); });
menu.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) unpoint(); });
foot.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

/* the keyboard: Esc closes, the Tab key goes round inside the open menu and its button */
addEventListener('keydown', (e) => {
  if (!open) return;
  if (e.key === 'Escape') {
    closeMenu();
    return;
  }
  if (e.key !== 'Tab') return;
  const stops = [burger, ...menu.querySelectorAll('a')];
  const i = stops.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) {
    e.preventDefault();
    stops[stops.length - 1].focus();
  } else if (!e.shiftKey && i === stops.length - 1) {
    e.preventDefault();
    stops[0].focus();
  }
});

/* a new window size: the circle keeps covering the page */
addEventListener('resize', () => {
  measure();
  if (REDUCED) return;
  if (open && !(tl && tl.isActive())) reveal.r = centre.far;
  draw();
});

/* the button arrives */
if (!REDUCED) gsap.from(burger, { autoAlpha: 0, scale: 0.6, duration: 0.8, ease: 'back.out(2)', delay: 0.15, clearProps: 'transform' });
