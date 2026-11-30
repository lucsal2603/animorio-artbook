/* The holographic card
   A museum pass that leans towards the pointer, on springs, and gets a little bigger under it. Its engraved lines
   are stroked with a rainbow foil that slides as the card tilts, the title shines with another one, a band of light
   crosses it and a glare sits where the light would hit; the words float a little over the card. Pressed (a click,
   a tap, Enter or Space) it turns over on a spring and shows its back, with the code to scan at the door. When
   nobody touches it, it sways slowly by itself, so the foil never stands still.
   Everything follows two springs worked out by hand on GSAP's ticker, one for the tilt and one for the turn. */

/* ---- values to change ---- */
const TILT = 16;                /* the most the card leans towards the pointer, in degrees */
const SPRING = [170, 0.5];      /* the tilt's spring: how stiff, and how much it is held back (1 = no bounce) */
const LIFT = 1.045;             /* how much bigger the card gets under the pointer */
const SWAY = 4;                 /* how far the card sways by itself when nobody touches it, in degrees */
const TURN = [120, 0.6];        /* the spring that turns the card over */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const card = document.querySelector('[data-card]');
const foil = document.querySelector('[data-foil]');
const engraving = document.querySelector('[data-engraving]');
const code = document.querySelector('[data-code]');
const hint = document.querySelector('[data-hint]');
const pass = document.querySelector('[data-pass]');
const front = card.querySelector('.card__face--front');
const back = card.querySelector('.card__face--back');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ---------------------------------------------------------------- the engraving and the code, drawn once */
/* a rosette: rings that wave, each a little turned from the one inside it, so they cross into a pattern */
function ring(cx, cy, r, amp, waves, turn) {
  let d = '';
  for (let k = 0; k <= 180; k++) {
    const t = (k / 180) * Math.PI * 2;
    const rr = r + amp * Math.sin(waves * t + turn);
    d += `${k ? 'L' : 'M'}${(cx + rr * Math.cos(t)).toFixed(1)} ${(cy + rr * Math.sin(t)).toFixed(1)}`;
  }
  return `${d}Z`;
}
let lines = '';
for (let i = 0; i < 16; i++) lines += `<path d="${ring(232, 300, 70 + i * 11, 7 + i * 0.4, 14, i * 0.42)}"/>`;
for (let i = 0; i < 7; i++) lines += `<path d="${ring(232, 300, 40 + i * 5, 4, 9, -i * 0.6)}"/>`;
/* and fine waves across the foot */
for (let i = 0; i < 9; i++) {
  let d = '';
  for (let x = 0; x <= 340; x += 6) d += `${x ? 'L' : 'M'}${x} ${(400 + i * 8 + 4 * Math.sin(x / 19 + i * 0.7)).toFixed(1)}`;
  lines += `<path d="${d}"/>`;
}
engraving.innerHTML = lines;

/* the code: bars of four widths from a fixed sequence, black on a white label */
let bars = '<rect width="220" height="64" rx="8" fill="#fff"/>';
let seed = 7;
for (let x = 14; x < 206;) {
  seed = (seed * 9301 + 49297) % 233280;
  const w = 1 + (seed % 4);
  bars += `<rect x="${x}" y="10" width="${w}" height="44" fill="#0b0a10"/>`;
  x += w + 1 + ((seed >> 3) % 3);
}
code.innerHTML = bars;

/* ---------------------------------------------------------------- the springs */
const s = {
  rx: 0, vrx: 0, ry: 0, vry: 0,       /* the tilt */
  turn: 0, vturn: 0,                  /* the turn: 0 is the front, 180 the back */
  lift: 1, vlift: 0,
};
const want = { rx: 0, ry: 0, turn: 0, lift: 1 };
let pointer = null;                   /* where the pointer is over the card, from -1 to 1, or null */
let still = 0;                        /* seconds since the pointer last moved */
let clock = 0;
let drawn = '';
let shown = null;                     /* which face is showing: false the front, true the back */

function spring(key, k, damp, h) {
  const v = `v${key}`;
  s[v] += ((want[key] - s[key]) * k - s[v] * 2 * Math.sqrt(k) * damp) * h;
  s[key] += s[v] * h;
}

gsap.ticker.add((time, dt) => {
  const t = Math.min(dt, 50) / 1000;
  clock += t;
  still += t;
  if (!pointer || (!pointer.inside && still > 1.2)) {
    /* nobody over the card: a slow sway, so the foil keeps moving */
    want.rx = SWAY * Math.sin(clock * 0.7);
    want.ry = SWAY * 1.3 * Math.sin(clock * 0.53 + 1.2);
    want.lift = 1;
  }
  if (REDUCED) {
    s.rx = 0;
    s.ry = 0;
    s.turn = want.turn;
    s.lift = 1;
  } else {
    /* small steps of 4 ms at most: a stiff spring on a slow frame would otherwise blow up */
    const steps = Math.max(1, Math.ceil(t / 0.004));
    for (let n = 0; n < steps; n++) {
      const h = t / steps;
      spring('rx', SPRING[0], SPRING[1], h);
      spring('ry', SPRING[0], SPRING[1], h);
      spring('lift', 260, 0.55, h);
      spring('turn', TURN[0], TURN[1], h);
    }
  }
  draw();
});

function draw() {
  const key = `${s.rx.toFixed(2)} ${s.ry.toFixed(2)} ${s.turn.toFixed(2)} ${s.lift.toFixed(4)}`;
  if (key === drawn) return;
  drawn = key;
  /* half way through the turn the card is seen edge on: it shrinks a little there */
  const edge = Math.abs(Math.sin((s.turn * Math.PI) / 180));
  card.style.transform = `rotateX(${s.rx.toFixed(2)}deg) rotateY(${(s.ry + s.turn).toFixed(2)}deg) scale(${(s.lift * (1 - 0.06 * edge)).toFixed(4)})`;
  /* the light: from the tilt, on the side the card faces */
  const nx = clamp(s.ry / TILT, -1.4, 1.4);
  const ny = clamp(-s.rx / TILT, -1.4, 1.4);
  const away = Math.cos((s.turn * Math.PI) / 180) < 0;
  /* the face turned away is hidden by the script as well, the moment the card is edge on: Safari does not always
     hide it on its own (backface-visibility) when what it holds has a transform of its own */
  if (away !== shown) {
    shown = away;
    front.style.visibility = away ? 'hidden' : '';
    back.style.visibility = away ? '' : 'hidden';
  }
  card.style.setProperty('--gx', `${(50 + nx * 42 * (away ? -1 : 1)).toFixed(1)}%`);
  card.style.setProperty('--gy', `${(40 + ny * 46).toFixed(1)}%`);
  card.style.setProperty('--glare', (0.45 + 0.55 * Math.min(1, Math.hypot(nx, ny))).toFixed(3));
  card.style.setProperty('--sheen', `${(nx * 28).toFixed(1)}%`);
  card.style.setProperty('--title', `${(50 + nx * 40 + ny * 18).toFixed(1)}%`);
  card.style.setProperty('--px', `${(nx * 5).toFixed(2)}px`);
  card.style.setProperty('--py', `${(ny * 5).toFixed(2)}px`);
  foil.setAttribute('gradientTransform', `translate(${(nx * 150).toFixed(1)} ${(ny * 190).toFixed(1)})`);
}

/* ---------------------------------------------------------------- the pointer */
function aim(e) {
  const r = card.getBoundingClientRect();
  const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const inside = Math.abs(nx) <= 1 && Math.abs(ny) <= 1;
  /* over the card it leans fully towards the pointer; from further away only a little */
  const pull = inside ? 1 : 0.3;
  pointer = { nx: clamp(nx, -1.3, 1.3), ny: clamp(ny, -1.3, 1.3), inside };
  still = 0;
  want.ry = pointer.nx * TILT * pull;
  want.rx = -pointer.ny * TILT * pull;
  want.lift = inside ? LIFT : 1;
}
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' && !e.buttons) return;
  aim(e);
});
card.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') aim(e);
});
const rest = () => {
  pointer = null;
};
document.documentElement.addEventListener('pointerleave', rest);
addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') rest();
});

/* ---------------------------------------------------------------- turning over */
let turned = false;
card.addEventListener('click', () => {
  turned = !turned;
  want.turn = turned ? 180 : 0;
  card.setAttribute('aria-pressed', String(turned));
  card.setAttribute('aria-label', turned ? 'Annual pass, the back. Turn it over' : 'Annual pass. Turn it over');
  hint.textContent = turned ? 'Press to see the front' : 'Press to turn it over';
  if (REDUCED) {
    /* (the fade is on the wrapper: an opacity on the card itself would flatten its two faces into one) */
    gsap.fromTo(pass, { opacity: 0.2 }, { opacity: 1, duration: 0.3, clearProps: 'opacity' });
    return;
  }
  /* a little kick sideways, so the turn starts with a lean */
  s.vry += turned ? -60 : 60;
});

/* ---------------------------------------------------------------- it comes in */
draw();
if (!REDUCED) {
  s.rx = 24;
  s.ry = -30;
  s.lift = 0.9;
  gsap.from(pass, { opacity: 0, duration: 0.6, ease: 'power2.out', clearProps: 'opacity' });
  gsap.from(hint, { y: 10, opacity: 0, duration: 0.6, delay: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
}
