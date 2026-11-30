/* The ticket to tear
   A concert ticket with its stub. Pulling the stub, the perforation gives way from the top: the more the hand pulls,
   the faster it tears, and the stub opens round the point where the paper still holds, its edge and the ticket's
   torn ragged. Let go halfway, the stub hangs open (paper does not mend); torn to the end, it flies out of the hand
   and falls turning, and the ticket gets its stamp. A button tears it for the keys, and brings a new ticket. */

/* ---- values to change ---- */
const HOLD = 8;                 /* the degrees the stub must be pulled open before the paper starts to give */
const RATE = 9;                 /* how fast the paper tears: pixels a second for each degree pulled beyond HOLD */
const OPEN = 30;                /* the degrees the stub can open, once it is torn all the way down */
const FALL = 1600;              /* the gravity on the stub torn off, in pixels a second each second */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const entry = document.querySelector('[data-entry]');
const ticket = entry.querySelector('[data-ticket]');
const bodyEl = entry.querySelector('[data-body]');
const stub = entry.querySelector('[data-stub]');
const rest = entry.querySelector('[data-rest]');
const flap = entry.querySelector('[data-flap]');
const paperBody = entry.querySelector('[data-paper-body]');
const paperRest = entry.querySelector('[data-paper-rest]');
const stamp = entry.querySelector('[data-stamp]');
const hint = entry.querySelector('[data-hint]');
const act = entry.querySelector('[data-act]');
const live = entry.querySelector('[data-live]');
const NOTCH = 9;                /* the half-round cut at the ends of the perforation */
const CORNER = 14;

/* the barcode on the stub, then the flap: a copy of the stub that shows only the part already torn */
entry.querySelector('[data-code]').innerHTML = Array.from({ length: 26 }, (_, k) => {
  const w = [1, 2, 1, 3, 1, 2][k % 6] * 0.9;
  return `<rect x="${(k * 2.3).toFixed(2)}" y="0" width="${w}" height="22" fill="#2a1a1f"/>`;
}).join('');
flap.innerHTML = rest.innerHTML.replace('data-paper-rest', 'data-paper-flap');
const paperFlap = flap.querySelector('[data-paper-flap]');

/* the ragged edge: one tooth every 5 pixels, the same teeth for the ticket and the stub, so the two edges fit */
const TEETH = Array.from({ length: 200 }, (_, k) => (k % 2 ? 1 : -1) * (1.2 + Math.random() * 2.4));

/* ---------------------------------------------------------------- the paper */
let W = 0;                      /* the ticket's width without the stub */
let S = 0;                      /* the stub's width */
let H = 0;                      /* the height */
let tear = NOTCH;               /* how far down the perforation is torn, in pixels from the top */
let alpha = 0;                  /* how far the stub is open, in degrees */

function bodyPath() {
  const t = Math.min(tear, H - NOTCH);
  let d = `M0 ${CORNER}A${CORNER} ${CORNER} 0 0 1 ${CORNER} 0L${W - NOTCH} 0A${NOTCH} ${NOTCH} 0 0 0 ${W} ${NOTCH}`;
  for (let y = NOTCH + 5, k = 1; y < t; y += 5, k++) d += `L${(W + TEETH[k]).toFixed(1)} ${y}`;
  d += `L${W} ${t.toFixed(1)}L${W} ${H - NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${W - NOTCH} ${H}L${CORNER} ${H}A${CORNER} ${CORNER} 0 0 1 0 ${H - CORNER}Z`;
  return d;
}
function stubPath() {
  const t = Math.min(tear, H - NOTCH);
  let d = `M${NOTCH} 0L${S - CORNER} 0A${CORNER} ${CORNER} 0 0 1 ${S} ${CORNER}L${S} ${H - CORNER}A${CORNER} ${CORNER} 0 0 1 ${S - CORNER} ${H}L${NOTCH} ${H}A${NOTCH} ${NOTCH} 0 0 0 0 ${H - NOTCH}L0 ${t.toFixed(1)}`;
  const teeth = [];
  for (let y = NOTCH + 5, k = 1; y < t; y += 5, k++) teeth.push(`L${TEETH[k].toFixed(1)} ${y}`);
  d += teeth.reverse().join('');
  d += `L0 ${NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${NOTCH} 0Z`;
  return d;
}

/* each paper: a soft shadow, the paper itself, and on the ticket the wine band and a faint vineyard printed on it */
function build() {
  W = bodyEl.offsetWidth;
  S = stub.offsetWidth;
  H = bodyEl.offsetHeight;
  paperBody.setAttribute('viewBox', `0 0 ${W} ${H}`);
  paperRest.setAttribute('viewBox', `0 0 ${S} ${H}`);
  paperFlap.setAttribute('viewBox', `0 0 ${S} ${H}`);
  const rows = Array.from({ length: 6 }, (_, k) => `<path d="M${W * 0.52 + k * 26} ${H}C${W * 0.6 + k * 26} ${H * 0.7} ${W * 0.78 + k * 18} ${H * 0.62} ${W + 10} ${H * 0.58 + k * 9}" fill="none" stroke="#ead9bd" stroke-width="1.4"/>`).join('');
  paperBody.innerHTML = `<defs>
    <filter id="shade-body" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#3b2418" flood-opacity="0.16"/></filter>
    <clipPath id="clip-body"><path data-clip/></clipPath>
  </defs>
  <path fill="#f7efe1" filter="url(#shade-body)" data-shape/>
  <g clip-path="url(#clip-body)"><rect width="14" height="${H}" fill="#7a1f3d"/>${rows}</g>`;
  [paperRest, paperFlap].forEach((p, k) => {
    p.innerHTML = `<defs>
    <filter id="shade-stub-${k}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="${k ? 9 : 7}" stdDeviation="${k ? 9 : 8}" flood-color="#3b2418" flood-opacity="${k ? 0.22 : 0.16}"/></filter>
  </defs>
  <path fill="#f3e8d6" filter="url(#shade-stub-${k})" data-shape/>
  <path stroke="#c9b89c" stroke-width="1.6" stroke-dasharray="3 4" data-perf/>`;
  });
  draw();
}
function draw() {
  const b = bodyPath();
  const s = stubPath();
  const t = Math.min(tear, H - NOTCH);
  paperBody.querySelector('[data-shape]').setAttribute('d', b);
  paperBody.querySelector('[data-clip]').setAttribute('d', b);
  [paperRest, paperFlap].forEach((p) => {
    p.querySelector('[data-shape]').setAttribute('d', s);
    /* the dashes of the perforation, on what still holds */
    p.querySelector('[data-perf]').setAttribute('d', t < H - NOTCH - 2 ? `M1.6 ${t + 3}L1.6 ${H - NOTCH - 2}` : '');
  });
  if (state === 'gone') return;
  /* what still holds stays in its place below the tear; the flap shows only what is torn, and opens round the point
     where the paper still holds (the shadows may spill past the sides and the bottom, hence the negative insets) */
  rest.style.clipPath = `inset(${t.toFixed(1)}px -30px -40px -30px)`;
  flap.style.clipPath = `inset(-40px -30px ${(H - t).toFixed(1)}px -30px)`;
  flap.style.transformOrigin = `0px ${t.toFixed(1)}px`;
  flap.style.transform = `rotate(${alpha.toFixed(2)}deg)`;
}
const torn = () => Math.max(0, (tear - NOTCH) / (H - NOTCH * 2));

/* ---------------------------------------------------------------- pulling */
/* the pull is how far the hand has turned the stub round the point that still holds, plus how far it has moved away
   from the ticket; past HOLD degrees the paper gives, faster the harder the pull */
let state = 'whole';            /* whole, open (torn part of the way), gone */
let hold = null;
let pointer = { x: 0, y: 0 };
let vel = { x: 0, y: 0, t: 0 };
let awake = false;
const pivot = () => {
  const r = ticket.getBoundingClientRect();
  return { x: r.left + W, y: r.top + Math.min(tear, H - NOTCH) };
};
const angleFrom = (p, q) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
function tension() {
  if (hold.virtual) return hold.pull;
  const p = pivot();
  let da = angleFrom(p, pointer) - hold.a0;
  da = ((da + 540) % 360) - 180;
  return hold.base + Math.max(-10, da) + Math.max(0, pointer.x - hold.x0) * 0.22;
}

function tick(time, deltaMs) {
  const dt = Math.min(0.05, deltaMs / 1000);
  if (hold && state !== 'gone') {
    const pull = tension();
    if (pull > HOLD) tear = Math.min(H - NOTCH, tear + (pull - HOLD) * RATE * dt);
    /* the flap opens up to OPEN degrees; pulled further it barely gives */
    alpha = pull <= OPEN ? Math.max(0, pull) : OPEN + (pull - OPEN) * 0.15;
    draw();
    if (tear >= H - NOTCH - 0.5) tearOff();
  }
  if (!hold && !falling) {
    gsap.ticker.remove(tick);
    awake = false;
  }
}
function wake() {
  if (awake) return;
  awake = true;
  gsap.ticker.add(tick);
}

stub.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || state === 'gone' || pretending) return;
  gsap.killTweensOf(swing);
  pointer = { x: e.clientX, y: e.clientY };
  vel = { x: 0, y: 0, t: e.timeStamp };
  hold = { id: e.pointerId, a0: angleFrom(pivot(), pointer), x0: e.clientX, base: alpha };
  stub.setPointerCapture(e.pointerId);
  stub.classList.add('is-held');
  wake();
});
stub.addEventListener('pointermove', (e) => {
  if (!hold || hold.virtual || e.pointerId !== hold.id) return;
  const dt = Math.max(1, e.timeStamp - vel.t) / 1000;
  vel = { x: (e.clientX - pointer.x) / dt, y: (e.clientY - pointer.y) / dt, t: e.timeStamp };
  pointer = { x: e.clientX, y: e.clientY };
});
function letGo(e) {
  if (!hold || hold.virtual || e.pointerId !== hold.id) return;
  stub.classList.remove('is-held');
  release();
}
stub.addEventListener('pointerup', letGo);
stub.addEventListener('pointercancel', letGo);

/* let go before the end, the stub swings back to hang open as far as it is torn */
const swing = { a: 0 };
function release() {
  hold = null;
  if (state === 'gone') return;
  if (torn() > 0.03) {
    state = 'open';
    say('Keep pulling to tear it off');
  }
  swing.a = alpha;
  gsap.to(swing, {
    a: torn() > 0.03 ? 4 + 8 * torn() : 0,
    duration: REDUCED ? 0 : 0.9,
    ease: 'elastic.out(1, 0.4)',
    onUpdate: () => {
      alpha = swing.a;
      draw();
    },
  });
}

/* ---------------------------------------------------------------- torn off */
let falling = null;
function tearOff() {
  const wasHeld = hold && !hold.virtual;
  hold = null;
  stub.classList.remove('is-held');
  state = 'gone';
  tear = H - NOTCH;
  pretending = false;
  if (pretendCall) pretendCall.kill();
  pretendCall = null;
  rest.style.visibility = 'hidden';
  flap.style.clipPath = 'none';
  /* the flap's turn round the point that held becomes a turn round its own middle, so it can fly free */
  const a = (alpha * Math.PI) / 180;
  const cx = S / 2;
  const cy = H / 2;
  const py = H - NOTCH;
  const dx = cx * Math.cos(a) - (cy - py) * Math.sin(a) - cx;
  const dy = cx * Math.sin(a) + (cy - py) * Math.cos(a) + py - cy;
  flap.style.transformOrigin = '50% 50%';
  falling = {
    x: dx, y: dy, r: alpha,
    vx: wasHeld ? Math.max(-900, Math.min(900, vel.x)) * 0.6 + 140 : 260,
    vy: wasHeld ? Math.max(-900, Math.min(600, vel.y)) * 0.6 - 120 : -220,
    vr: 160 + Math.random() * 220,
    life: 0,
  };
  if (REDUCED) {
    flap.style.transform = `translate(${dx}px, ${dy}px) rotate(${alpha}deg)`;
    gsap.to(flap, { opacity: 0, duration: 0.3 });
    falling = null;
  } else {
    gsap.ticker.add(fall);
  }
  admitted();
}
function fall(time, deltaMs) {
  const dt = Math.min(0.05, deltaMs / 1000);
  const f = falling;
  f.life += dt;
  f.vy += FALL * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  f.r += f.vr * dt;
  flap.style.transform = `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) rotate(${f.r.toFixed(1)}deg)`;
  flap.style.opacity = String(Math.max(0, Math.min(1, (1.5 - f.life) / 0.5)));
  if (f.life > 1.6) {
    gsap.ticker.remove(fall);
    falling = null;
    flap.style.visibility = 'hidden';
  }
}

/* the stamp comes down on the ticket and the ticket gives under it */
function admitted() {
  say('Enjoy the concert');
  act.textContent = 'New ticket';
  live.textContent = 'The stub is torn off: ticket admitted';
  if (REDUCED) {
    gsap.set(stamp, { opacity: 0.9, scale: 1, rotation: -12 });
    return;
  }
  gsap.timeline({ delay: 0.25 })
    .fromTo(stamp, { opacity: 0, scale: 1.9, rotation: -4 }, { opacity: 0.9, scale: 1, rotation: -12, duration: 0.22, ease: 'power4.in' })
    .to(bodyEl, { y: 3, duration: 0.06, ease: 'power2.out' })
    .to(bodyEl, { y: 0, duration: 0.5, ease: 'elastic.out(1, 0.35)' });
}

function say(text) {
  if (hint.textContent === text) return;
  hint.textContent = text;
  if (!REDUCED) gsap.fromTo(hint, { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
}

/* ---------------------------------------------------------------- a new ticket */
function fresh() {
  if (falling) {
    gsap.ticker.remove(fall);
    falling = null;
  }
  state = 'whole';
  tear = NOTCH;
  alpha = 0;
  rest.style.visibility = '';
  flap.style.visibility = '';
  gsap.set(flap, { clearProps: 'opacity' });
  gsap.set(stamp, { opacity: 0 });
  draw();
  act.textContent = 'Tear the stub';
  say('Pull the stub to tear it off');
}
function newTicket() {
  live.textContent = 'A new ticket';
  if (REDUCED) {
    fresh();
    return;
  }
  gsap.timeline()
    .to(ticket, { x: -50, opacity: 0, duration: 0.3, ease: 'power2.in' })
    .add(fresh)
    .fromTo(ticket, { x: 60, opacity: 0, rotation: 2 }, { x: 0, opacity: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
}

/* ---------------------------------------------------------------- the button and the pretend hand */
/* a pull from a script: the same tearing, driven by a number instead of the hand */
let pretending = false;
let pretendCall = null;
function pretendPull(to, holdFor) {
  if (REDUCED) {
    tear = holdFor ? NOTCH + (H - NOTCH * 2) * 0.45 : H - NOTCH;
    if (holdFor) {
      alpha = 2 + 10 * torn();
      state = 'open';
      draw();
      say('Keep pulling to tear it off');
    } else tearOff();
    return;
  }
  pretending = true;
  hold = { virtual: true, pull: alpha };
  wake();
  gsap.to(hold, { pull: to, duration: 0.4, ease: 'power2.out' });
  pretendCall = gsap.delayedCall(holdFor || 3, () => {
    pretending = false;
    pretendCall = null;
    if (hold && hold.virtual) release();
  });
}
act.addEventListener('click', () => {
  if (pretending) return;
  if (state === 'gone') newTicket();
  else pretendPull(40);
});

/* how the page is being used: the rings of the focus show for the keys, not after a finger or the mouse */
addEventListener('keydown', () => (document.documentElement.dataset.using = 'keys'), true);
addEventListener('pointerdown', () => (document.documentElement.dataset.using = 'pointer'), true);
addEventListener('resize', build);

/* ---------------------------------------------------------------- the library's preview */
/* a click from a script (detail 0) is a pretend hand: it tears the stub halfway and lets go, then tears it off, then
   takes a new ticket */
entry.addEventListener('click', (e) => {
  if (e.detail !== 0 || e.target !== entry || pretending || hold || falling) return;
  if (state === 'gone') newTicket();
  else if (state === 'whole') pretendPull(24, 0.55);
  else pretendPull(40);
});

/* ---------------------------------------------------------------- it comes in */
document.fonts.ready.then(() => {
  build();
  if (!REDUCED) {
    gsap.from(ticket, { y: 24, opacity: 0, rotation: -2, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.from(entry.querySelector('.entry__row'), { y: 10, opacity: 0, duration: 0.6, delay: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
});
build();
