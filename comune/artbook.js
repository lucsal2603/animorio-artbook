/* Animorio, the artbook: il motore comune a tutte le pagine.
   - il foglio sta sempre tutto nello schermo e si ingrandisce (rotellina, pizzico, doppio clic, + e -), si sposta trascinando;
   - si sfoglia con le frecce, la tastiera o il dito; fra una pagina e l'altra passa l'otturatore del sito (22/18/38/22, la larga per prima);
   - gli strumenti per disegnare a mano (rough.js), le note che si scrivono, il rombo vero e la sua nascita.
   ?fermo = la versione ferma da stampare, tutto al suo posto. */
(function () {
  const script = document.currentScript;
  const RADICE = new URL('../', script.src).href;

  /* il capitolo, in ordine: [indirizzo, nome] */
  const PAGINE = [
    ['', 'Cover'],
    ['the-mark/', 'The mark'],
    ['the-mark/born-in-the-dark/', 'Born in the dark'],
    ['the-mark/the-letters/', 'The letters'],
    ['the-mark/the-shutter/', 'The shutter'],
    ['the-mark/three-skins/', 'Three skins'],
    ['the-mark/petrol-and-tungsten/', 'Petrol and tungsten'],
    ['the-mark/the-pill/', 'The pill'],
  ];
  const qui = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '');
  const indice = Math.max(0, PAGINE.findIndex(([p]) => RADICE + p === qui));

  const FERMO = /[?&]fermo/.test(location.search);
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = matchMedia('(hover: hover)').matches;
  if (FERMO) document.documentElement.classList.add('fermo');

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const el = (tag, attrs = {}, padre) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (padre) padre.appendChild(e); return e; };
  const html = (tag, cls, padre, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.innerHTML = testo; if (padre) padre.appendChild(e); return e; };

  const pagina = $('.pagina');
  const scena = $('.scena');

  /* ---- la grana della carta ---- */
  const grana = el('svg', { class: 'grana', width: 794, height: 1104 }, pagina);
  const fg = el('filter', { id: 'grana-f' }, grana);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.85', numOctaves: 3, seed: 7, stitchTiles: 'stitch' }, fg);
  el('feColorMatrix', { values: '0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .2  0 0 0 -1.3 1.05' }, fg);
  el('rect', { width: '100%', height: '100%', filter: 'url(#grana-f)' }, grana);

  /* ---- intorno al foglio ---- */
  const freccia = (verso) => `<svg viewBox="0 0 14 14"><path d="${verso < 0 ? 'M12 7H2M6.5 2.5 2 7l4.5 4.5' : 'M2 7h10M7.5 2.5 12 7l-4.5 4.5'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const nav = html('nav', 'barra barra--nav', document.body);
  nav.setAttribute('aria-label', 'Pages');
  const prima = PAGINE[indice - 1], dopo = PAGINE[indice + 1];
  nav.innerHTML = `<a href="${prima ? RADICE + prima[0] : '#'}" data-vai="-1" aria-label="Previous page"${prima ? '' : ' aria-disabled="true"'}>${freccia(-1)}</a>
    <a href="${dopo ? RADICE + dopo[0] : '#'}" data-vai="1" aria-label="Next page"${dopo ? '' : ' aria-disabled="true"'}>${freccia(1)}</a>
    <span class="barra__nome">${indice ? '<b>The mark</b> &middot; ' : ''}${PAGINE[indice][1]}</span>`;
  const zoomBarra = html('div', 'barra barra--zoom', document.body);
  zoomBarra.innerHTML = `<button type="button" data-zoom="meno" aria-label="Zoom out"><svg viewBox="0 0 14 14"><path d="M2 7h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <button type="button" data-zoom="piu" aria-label="Zoom in"><svg viewBox="0 0 14 14"><path d="M2 7h10M7 2v10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <button type="button" data-zoom="intera">Whole page</button>`;
  const aiuto = html('div', 'aiuto', document.body, HOVER ? 'Scroll or double-click to zoom. Arrows to turn the page.' : 'Pinch or double-tap to zoom. Swipe to turn the page.');
  const velario = html('div', 'velario', document.body, '<i></i><i></i><i></i><i></i>');
  const ORDINE = [2, 0, 3, 1];
  const colonne = ORDINE.map((i) => velario.children[i]);

  /* ---- il foglio nello schermo, e lo zoom ---- */
  const ZOOM_MASSIMO = 5;
  const vista = { s0: 1, z: 1, x: 0, y: 0 };
  let trascinando = false, appenaTrascinato = false;
  const fit = () => {
    const W = innerWidth, H = innerHeight;
    const s = Math.min((W - 24) / 794, (H - 24) / 1104);
    /* se ai lati non c'è posto per le barre, il foglio lascia libero il fondo */
    return 794 * s + 2 * 190 > W ? Math.min((W - 24) / 794, (H - 120) / 1104) : s;
  };
  function applica() {
    if (FERMO) return;
    pagina.style.transform = `translate(${vista.x}px, ${vista.y}px) scale(${vista.s0 * vista.z})`;
    scena.classList.toggle('zoom', vista.z > 1.01);
  }
  function limita() {
    const S = vista.s0 * vista.z, w = 794 * S, h = 1104 * S, W = innerWidth, H = innerHeight, M = 16;
    const libero = 794 * vista.s0 + 2 * 190 > W ? 96 : 0;
    vista.x = w <= W ? (W - w) / 2 : gsap.utils.clamp(W - w - M, M, vista.x);
    vista.y = h <= H - libero ? (H - libero - h) / 2 + 6 : gsap.utils.clamp(H - h - M - libero, M, vista.y);
  }
  function misura() {
    const S = vista.s0 * vista.z;
    const cx = (innerWidth / 2 - vista.x) / S, cy = (innerHeight / 2 - vista.y) / S;
    vista.s0 = fit();
    const N = vista.s0 * vista.z;
    vista.x = innerWidth / 2 - cx * N; vista.y = innerHeight / 2 - cy * N;
    limita(); applica();
  }
  function zoomA(nz, px, py) {
    nz = gsap.utils.clamp(1, ZOOM_MASSIMO, nz);
    const S = vista.s0 * vista.z, N = vista.s0 * nz;
    vista.x = px - (px - vista.x) * N / S; vista.y = py - (py - vista.y) * N / S; vista.z = nz;
    limita(); applica();
  }
  const corsa = { z: 1 };
  function zoomAnimato(nz, px = innerWidth / 2, py = innerHeight / 2) {
    gsap.killTweensOf(corsa); corsa.z = vista.z;
    gsap.to(corsa, { z: gsap.utils.clamp(1, ZOOM_MASSIMO, nz), duration: RIDOTTO ? 0 : .55, ease: 'power3.out', onUpdate: () => zoomA(corsa.z, px, py) });
  }

  /* ---- sfogliare: l'otturatore si chiude, si va, si riapre ---- */
  let partendo = false;
  function vai(passo) {
    const p = PAGINE[indice + passo];
    if (!p || partendo) return;
    partendo = true;
    const dove = RADICE + p[0] + (FERMO ? '?fermo' : '');
    if (RIDOTTO) { location.href = dove; return; }
    gsap.killTweensOf(colonne);
    /* come il sito: si chiude dall'alto in 0,7 s, la larga per prima */
    gsap.fromTo(colonne, { scaleY: 0, transformOrigin: '50% 0%' },
      { scaleY: 1, duration: .7, ease: 'expo.inOut', stagger: .06, onComplete: () => { location.href = dove; } });
  }
  function apriVelario(dopo) {
    if (RIDOTTO || FERMO) { gsap.set(velario, { autoAlpha: 0 }); dopo && dopo(); return; }
    gsap.set(velario, { autoAlpha: 1 }); gsap.set(colonne, { scaleY: 1 });
    /* e si apre verso il basso in 0,95 s, 0,07 s fra una colonna e l'altra */
    gsap.to(colonne, { scaleY: 0, transformOrigin: '50% 100%', duration: .95, ease: 'expo.inOut', stagger: .07, onComplete: () => gsap.set(velario, { autoAlpha: 0 }) });
    dopo && gsap.delayedCall(.25, dopo);
  }
  /* il ritorno dalla cache del browser (tasto indietro) riapre l'otturatore */
  addEventListener('pageshow', (e) => { if (e.persisted) { partendo = false; apriVelario(); } });

  if (!FERMO) {
    vista.s0 = fit(); limita(); applica();
    addEventListener('resize', misura);
    scena.addEventListener('wheel', (e) => {
      e.preventDefault(); gsap.killTweensOf(corsa);
      const k = e.ctrlKey ? 0.012 : 0.0022;
      zoomA(vista.z * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : 1) * k), e.clientX, e.clientY);
    }, { passive: false });
    const dita = new Map(); let pizzico = null, partenza = null, ultimoTocco = 0;
    const libero = (t) => !t.closest('[data-tieni], .barra');
    scena.addEventListener('pointerdown', (e) => {
      dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dita.size === 2) {
        const [a, b] = [...dita.values()];
        pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y), z: vista.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        partenza = null; trascinando = true;
      } else if (dita.size === 1 && libero(e.target)) {
        partenza = { x: e.clientX, y: e.clientY, vx: vista.x, vy: vista.y, t: performance.now(), tipo: e.pointerType };
      }
    });
    addEventListener('pointermove', (e) => {
      if (!dita.has(e.pointerId)) return;
      dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pizzico && dita.size >= 2) {
        const [a, b] = [...dita.values()];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        vista.x += mx - pizzico.mx; vista.y += my - pizzico.my; pizzico.mx = mx; pizzico.my = my;
        zoomA(pizzico.z * Math.hypot(a.x - b.x, a.y - b.y) / pizzico.d, mx, my);
      } else if (partenza && vista.z > 1.01) {
        const dx = e.clientX - partenza.x, dy = e.clientY - partenza.y;
        if (!trascinando && Math.hypot(dx, dy) > 5) { trascinando = true; scena.classList.add('trascina'); }
        if (trascinando) { vista.x = partenza.vx + dx; vista.y = partenza.vy + dy; limita(); applica(); }
      }
    });
    const fine = (e) => {
      if (!dita.has(e.pointerId)) return;
      dita.delete(e.pointerId);
      if (dita.size < 2) pizzico = null;
      if (dita.size === 0) {
        if (trascinando) { appenaTrascinato = true; setTimeout(() => { appenaTrascinato = false; }, 0); }
        else if (partenza && partenza.tipo === 'touch') {
          const dx = e.clientX - partenza.x, dy = e.clientY - partenza.y;
          if (vista.z <= 1.01 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4 && performance.now() - partenza.t < 700) vai(dx < 0 ? 1 : -1);
          else if (Math.hypot(dx, dy) < 10) {
            const ora = performance.now();
            if (ora - ultimoTocco < 320) { zoomAnimato(vista.z > 1.3 ? 1 : 2.6, e.clientX, e.clientY); ultimoTocco = 0; } else ultimoTocco = ora;
          }
        }
        trascinando = false; partenza = null; scena.classList.remove('trascina');
      }
    };
    addEventListener('pointerup', fine); addEventListener('pointercancel', fine);
    addEventListener('click', (e) => { if (appenaTrascinato) { e.stopPropagation(); e.preventDefault(); } }, true);
    scena.addEventListener('dblclick', (e) => { if (!libero(e.target) || e.target.closest('button, a, .tocca')) return; zoomAnimato(vista.z > 1.3 ? 1 : 2.6, e.clientX, e.clientY); });
    const comando = (t) => zoomAnimato(t === 'intera' ? 1 : vista.z * (t === 'piu' ? 1.6 : 1 / 1.6));
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); vai(1); return; }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); vai(-1); return; }
      const t = { '+': 'piu', '=': 'piu', '-': 'meno', '_': 'meno', '0': 'intera' }[e.key];
      if (t) { e.preventDefault(); comando(t); }
    });
    zoomBarra.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) comando(b.dataset.zoom); });
    nav.addEventListener('click', (e) => { const a = e.target.closest('[data-vai]'); if (!a) return; e.preventDefault(); vai(+a.dataset.vai); });
    gsap.to(aiuto, { autoAlpha: 0, duration: .8, delay: 6 });
  }

  /* ---- disegnare a mano ---- */
  const tratti = []; /* [nodo, istante] */
  const scritte = []; /* [elemento, istante] */
  const penne = {
    matita: { stroke: '#3d3a35', strokeWidth: .7, roughness: 1.1, bowing: 1.2, seed: 4 },
    biro: { stroke: '#3a35d6', strokeWidth: 1.05, roughness: 1.3, bowing: 1.4, seed: 9 },
    marcatore: { stroke: '#f26a1f', strokeWidth: 1.7, roughness: 1.6, bowing: 1.6, seed: 2 },
    gesso: { stroke: '#ffb27a', strokeWidth: 1.5, roughness: 1.6, bowing: 1.5, seed: 5 },
  };
  /* un foglio da disegno: un svg grande come la pagina, sopra o sotto gli altri pezzi */
  function foglio(id, sopra = false) {
    const s = el('svg', { class: 'a', id, width: 794, height: 1104, style: `left:0;top:0;pointer-events:none;${sopra ? 'z-index:15' : ''}` }, pagina);
    const rc = rough.svg(s);
    return {
      s, rc,
      /* aggiunge un tratto che si disegna all'istante t dell'entrata */
      tratto(nodo, t = 1) { s.appendChild(nodo); tratti.push([nodo, t]); return nodo; },
      nota(x, y, testo, cls = 'penna', rot = 0, t = 1, size, colore) {
        const f = el('foreignObject', { x, y, width: 420, height: 110, transform: `rotate(${rot} ${x} ${y})` }, s);
        const d = html('div', cls, null, testo); d.style.display = 'inline-block';
        if (size) d.style.fontSize = size + 'px'; if (colore) d.style.color = colore;
        f.appendChild(d); scritte.push([d, t]); return d;
      },
      freccia(pts, o, t = 1) {
        const g = el('g');
        g.appendChild(rc.curve(pts, o));
        const [a, b] = pts.slice(-2); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        [-0.5, 0.5].forEach((d) => g.appendChild(rc.line(b[0], b[1], b[0] - 9 * Math.cos(ang + d), b[1] - 9 * Math.sin(ang + d), o)));
        return this.tratto(g, t);
      },
    };
  }

  /* ---- il rombo vero (src/components/Rombo.astro del sito) ---- */
  const FACCE = [
    ['M2 16 16 2 16 9 9 16Z', '#ffc896'], ['M16 2 30 16 23 16 16 9Z', '#ffb27a'],
    ['M30 16 16 30 16 23 23 16Z', '#d9602a'], ['M16 30 2 16 9 16 16 23Z', '#ef7430'],
    ['M16 9 23 16 16 23 9 16Z', '#ff8a3d'],
  ];
  function rombo(padre, colori) {
    const g = el('g', {}, padre);
    const f = FACCE.map(([d, c], i) => el('path', { d, fill: colori ? colori[i] : c }, g));
    const bd = el('path', { d: 'M16 9 23 16 16 23 9 16Z', fill: 'none', stroke: '#07201f', 'stroke-width': .8, 'stroke-opacity': .45, 'stroke-linejoin': 'round' }, g);
    const b = el('path', { d: 'M16 2 30 16 16 30 2 16Z', fill: 'none', stroke: '#07201f', 'stroke-width': 1.7, 'stroke-linejoin': 'round' }, g);
    return { g, f, bd, b };
  }
  let lampi = 0;
  function lampoIn(g) {
    const id = 'lampo-clip-' + (lampi++);
    if (!document.getElementById('lampo-luce')) {
      const d = el('defs', {}, grana);
      const lg = el('linearGradient', { id: 'lampo-luce', x1: '0', x2: '1' }, d);
      [['0', 0], ['.42', 0], ['.5', .95], ['.58', 0], ['1', 0]].forEach(([o, a]) => el('stop', { offset: o, 'stop-color': '#fffaf2', 'stop-opacity': a }, lg));
    }
    const cp = el('clipPath', { id }, g); el('path', { d: 'M16 2 30 16 16 30 2 16Z' }, cp);
    const gg = el('g', { 'clip-path': `url(#${id})` }, g);
    const sp = el('g', {}, el('g', { transform: 'skewX(-18) translate(5 0)' }, gg));
    el('rect', { x: -4, y: -4, width: 40, height: 40, fill: 'url(#lampo-luce)' }, sp);
    gsap.set(sp, { autoAlpha: 0 });
    return sp;
  }
  /* la stessa coreografia di marchioCheNasce() in src/scripts/app.js */
  function nascita(r, lampo, durata = 1.6) {
    const [f1, f2, f3, f4, f5] = r.f;
    [r.b, r.bd].forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    const tl = gsap.timeline({ paused: true });
    tl.from([f1, f2, f3, f4], {
      x: (i) => [-8, 8, 8, -8][i], y: (i) => [-8, -8, 8, 8][i], rotation: (i) => [-35, 35, -35, 35][i],
      scale: 0.6, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.9, ease: 'expo.out', stagger: 0.07, immediateRender: true,
    }, 0.1)
      .from(f5, { scale: 0, rotation: 90, transformOrigin: '50% 50%', duration: 0.75, ease: 'back.out(1.8)', immediateRender: true }, 0.38)
      .to([r.b, r.bd], { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut', stagger: 0.12 }, 0.28);
    if (lampo) tl.fromTo(lampo, { x: -34, autoAlpha: 1 }, { x: 34, duration: 0.75, ease: 'power2.inOut', immediateRender: true }, 0.72).set(lampo, { autoAlpha: 0 }, 1.47);
    if (tl.duration() < durata) tl.to({}, { duration: durata - tl.duration() });
    return tl;
  }

  /* un pezzo che si alza in hover (campioni, foglietti, polaroid) */
  function alzati(nodo, { y = -8, s = 1.04, r } = {}) {
    if (!HOVER || RIDOTTO) return;
    const r0 = r ?? (gsap.getProperty(nodo, 'rotation') || 0);
    nodo.addEventListener('pointerenter', () => gsap.to(nodo, { y, scale: s, rotation: r0 * .3, duration: .45, ease: 'back.out(2)', zIndex: 18 }));
    nodo.addEventListener('pointerleave', () => gsap.to(nodo, { y: 0, scale: 1, rotation: r0, duration: .5, ease: 'power3.out', zIndex: '' }));
  }
  /* una bozza non pubblicata che si apre in hover (o col tocco) su un'idea scartata */
  function bozza(innesco, scheda, crea) {
    let tl = null, aperta = false;
    const apri = () => {
      aperta = true; gsap.killTweensOf(scheda);
      if (!tl) tl = crea(scheda.querySelector('.polaroid__schermo') || scheda);
      tl && tl.play && tl.play();
      gsap.fromTo(scheda, { autoAlpha: 0, y: 16, rotation: 6, scale: .92 }, { autoAlpha: 1, y: 0, rotation: -2 + Math.random() * 4, scale: 1, duration: RIDOTTO ? .2 : .6, ease: 'back.out(1.6)' });
      gsap.to(innesco, { color: '#f26a1f', duration: .2 });
    };
    const chiudi = () => {
      aperta = false;
      gsap.to(scheda, { autoAlpha: 0, y: 10, scale: .96, duration: .25, ease: 'power2.in', onComplete: () => { if (!aperta && tl && tl.pause) tl.pause(); } });
      gsap.to(innesco, { color: '', duration: .3 });
    };
    innesco.style.pointerEvents = 'auto';
    if (HOVER) { innesco.addEventListener('pointerenter', apri); innesco.addEventListener('pointerleave', chiudi); }
    else innesco.addEventListener('click', () => (aperta ? chiudi() : apri()));
  }
  function larghezza(testo, font) { const c = document.createElement('canvas').getContext('2d'); c.font = font; return c.measureText(testo).width; }

  /* ---- la pagina: aspetta i caratteri, costruisce, entra ---- */
  function avvia(costruisci) {
    const fonti = ['26px Penna', '20px Pennarello', '700 20px "Mona Sans"', '430 12px "Mona Sans"', '10px "JetBrains Mono"'];
    Promise.all(fonti.map((f) => document.fonts.load(f))).then(() => document.fonts.ready).then(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      const pezzo = costruisci(tl) || {};
      /* i tratti si disegnano, le note si scrivono */
      tratti.forEach(([g]) => g.querySelectorAll('path').forEach((p) => {
        if (p.getAttribute('stroke-dasharray')) return;
        const L = Math.ceil(p.getTotalLength()) + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      }));
      tratti.forEach(([g, t]) => {
        const paths = $$('path', g);
        const piene = paths.filter((p) => p.style.strokeDasharray), tratteggi = paths.filter((p) => !p.style.strokeDasharray);
        if (piene.length) tl.to(piene, { strokeDashoffset: 0, duration: .55, ease: 'power1.inOut', stagger: .02 }, t);
        if (tratteggi.length) tl.from(tratteggi, { opacity: 0, duration: .4 }, t);
      });
      scritte.forEach(([d, t]) => tl.fromTo(d, { clipPath: 'inset(-20% 102% -20% -4%)' }, { clipPath: 'inset(-20% -4% -20% -4%)', duration: .3 + d.textContent.length * .022, ease: 'power1.inOut' }, t));
      if (FERMO) { tl.progress(1); pezzo.fermo && pezzo.fermo(); apriVelario(); }
      else if (RIDOTTO) { tl.progress(1); pezzo.ridotto ? pezzo.ridotto() : pezzo.fermo && pezzo.fermo(); apriVelario(); }
      else apriVelario(() => { tl.play(); pezzo.via && pezzo.via(); });
      requestAnimationFrame(() => { window.pronta = true; });
    });
  }

  window.AB = { RADICE, PAGINE, indice, FERMO, RIDOTTO, HOVER, $, $$, el, html, pagina, foglio, penne, rombo, nascita, lampoIn, FACCE, alzati, bozza, larghezza, avvia, vai,
    get trascinando() { return trascinando; } };
})();
