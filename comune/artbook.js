/* Animorio, the artbook: il motore comune a ogni pagina.
   Una pagina vive dentro il libro (index.html, comune/libro.js), che la carica come foglio con ?libro: lì aspetta
   il suo turno per entrare, e passa al libro i gesti (zoom, trascinamento, tasti, sfogliare).
   Aperta da sola, una pagina rimanda al libro aperto su di lei; con ?fermo resta qui, ferma e pronta da stampare.
   Qui ci sono anche gli strumenti per disegnare a mano (rough.js), le note che si scrivono, il rombo vero e la sua nascita. */
(function () {
  const script = document.currentScript;
  const RADICE = new URL('../', script.src).href;
  const PAGINE = window.ARTBOOK_PAGINE;
  const qui = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '');
  const indice = Math.max(0, PAGINE.findIndex(([p]) => RADICE + p === qui));

  const FERMO = /[?&]fermo/.test(location.search);
  /* ?fermo&inizio: la pagina ferma com'è un attimo prima di entrare (le foto del libro sul telefono) */
  const INIZIO = FERMO && /[?&]inizio/.test(location.search);
  const LIBRO = /[?&]libro/.test(location.search) && window.parent !== window;
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = matchMedia('(hover: hover)').matches;
  const LEGGERO = !HOVER || matchMedia('(pointer: coarse)').matches || (window.parent !== window ? window.parent.innerWidth : innerWidth) < 900;
  if (FERMO) document.documentElement.classList.add('fermo');
  if (LIBRO) document.documentElement.classList.add('nel-libro');
  /* da sola, la pagina si apre nel libro */
  if (!FERMO && !LIBRO) {
    document.documentElement.style.visibility = 'hidden';
    location.replace(RADICE + (indice ? '#' + window.ARTBOOK_ANCORA(PAGINE[indice][0]) : ''));
    return;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const el = (tag, attrs = {}, padre) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (padre) padre.appendChild(e); return e; };
  const html = (tag, cls, padre, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.innerHTML = testo; if (padre) padre.appendChild(e); return e; };

  const pagina = $('.pagina');

  /* ---- la grana della carta: un'immagine fissa (comune/grana.webp, la stessa turbolenza di prima già calcolata),
     non più un filtro da ricalcolare a ogni fotogramma né un colore da mescolare: sul telefono pesava tantissimo ---- */
  const granella = html('div', 'grana', pagina);
  /* sulle pagine scure la grana è più leggera (prima il nero la mangiava da solo) */
  { const c = getComputedStyle(pagina).backgroundColor.match(/[\d.]+/g) || [255, 255, 255];
    if ((.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) < 90) granella.classList.add('scura'); }
  /* le definizioni comuni dei disegni (la luce del lampo) */
  const grana = el('svg', { width: 0, height: 0, style: 'position:absolute' }, pagina);

  /* ---- dentro il libro: i gesti vanno al libro, che li fa suoi ---- */
  const manda = (m) => { if (LIBRO) window.parent.postMessage(Object.assign({ artbook: true }, m), '*'); };
  let trascinando = false, giu = null;
  if (LIBRO) {
    const libero = (t) => !t.closest('[data-tieni]');
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((tipo) => addEventListener(tipo, (e) => {
      if (tipo === 'pointerdown') { giu = { x: e.clientX, y: e.clientY }; trascinando = false; }
      else if (tipo === 'pointermove' && giu && Math.hypot(e.clientX - giu.x, e.clientY - giu.y) > 6) trascinando = true;
      manda({ tipo, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.screenX, sy: e.screenY, pt: e.pointerType, libero: tipo === 'pointerdown' ? libero(e.target) : undefined,
        tasto: tipo === 'pointerdown' ? !!e.target.closest('button, a, .tocca, [data-tieni]') : undefined });
      if (tipo === 'pointerup' || tipo === 'pointercancel') { giu = null; if (trascinando) setTimeout(() => { trascinando = false; }, 0); }
    }, true));
    /* dopo un trascinamento il clic non conta */
    addEventListener('click', (e) => { if (trascinando) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('wheel', (e) => { e.preventDefault(); manda({ tipo: 'wheel', x: e.clientX, y: e.clientY, dy: e.deltaY, dm: e.deltaMode, ctrl: e.ctrlKey }); }, { passive: false });
    addEventListener('dblclick', (e) => { if (e.target.closest('button, a, .tocca, [data-tieni]')) return; manda({ tipo: 'dblclick', x: e.clientX, y: e.clientY }); });
    addEventListener('keydown', (e) => {
      if (['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown', '+', '=', '-', '_', '0'].includes(e.key)) { e.preventDefault(); manda({ tipo: 'tasto', key: e.key }); }
    });
  }
  /* sfogliare da dentro una pagina (l'indice dell'apertura) */
  function vaiA(pagina) {
    if (LIBRO) { manda({ tipo: 'vaiA', pagina }); return; }
    const p = PAGINE[pagina]; if (p) location.href = RADICE + p[0] + '?fermo';
  }
  function vai(passo) {
    if (LIBRO) { manda({ tipo: 'vai', passo }); return; }
    const p = PAGINE[indice + passo]; if (p) location.href = RADICE + p[0] + '?fermo';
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
  function foglio(id, sopra = false, largo = 794, sinistra = 0) {
    const s = el('svg', { class: 'a', id, width: largo, height: 1104, style: `left:${sinistra}px;top:0;pointer-events:none;${sopra ? 'z-index:15' : ''}` }, pagina);
    const rc = rough.svg(s);
    return {
      s, rc,
      /* aggiunge un tratto che si disegna all'istante t dell'entrata */
      tratto(nodo, t = 1) { s.appendChild(nodo); tratti.push([nodo, t]); return nodo; },
      nota(x, y, testo, cls = 'penna', rot = 0, t = 1, size, colore) {
        const f = el('foreignObject', { x, y, width: 760, height: 110, transform: `rotate(${rot} ${x} ${y})` }, s);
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

  /* ---- dormire e svegliarsi: il libro ferma le pagine che non si vedono ---- */
  let ferma = false; const spente = [];
  /* le demo vive (GSAP, WebGL, Three) disegnano a ogni fotogramma: si fermano trattenendo i loro fotogrammi, e
     ripartono restituendoglieli. Così una demo WebGL non tiene il telefono occupato mentre il foglio gira */
  const demo = (fai) => $$('iframe').forEach((fr) => {
    try {
      const w = fr.contentWindow; if (!w) return;
      if (fai === 'pause' && !w.__artbookRaf) {
        w.__artbookRaf = w.requestAnimationFrame; w.__artbookCoda = [];
        w.requestAnimationFrame = (cb) => { w.__artbookCoda.push(cb); return 0; };
      } else if (fai === 'resume' && w.__artbookRaf) {
        const raf = w.__artbookRaf, coda = w.__artbookCoda;
        w.requestAnimationFrame = raf; w.__artbookRaf = null; w.__artbookCoda = null;
        coda.forEach((cb) => raf.call(w, cb));
      }
    } catch (e) { /* una demo non ancora pronta */ }
  });
  function dormi(spegni) {
    if (!ferma) { ferma = true; gsap.globalTimeline.pause(); demo('pause'); }
    /* le demo vive dentro la pagina (WebGL, Three) si tolgono: girerebbero anche nascoste. Tornano ripartendo da capo */
    if (spegni) $$('iframe').forEach((fr) => {
      if (!fr.getAttribute('src')) return;
      const poster = fr.nextElementSibling;
      if (poster && poster.classList.contains('poster')) gsap.set(poster, { autoAlpha: 1 });
      const segno = document.createComment('demo'); fr.replaceWith(segno); spente.push([segno, fr]);
    });
  }
  function sveglia() {
    if (ferma) { ferma = false; gsap.globalTimeline.resume(); demo('resume'); }
    while (spente.length) { const [segno, fr] = spente.shift(); segno.replaceWith(fr); }
  }

  /* ---- sul telefono le demo vive (WebGL, Three, GSAP) partono solo quando le si tocca: fino ad allora c'è la loro
     foto, e il telefono non scarica né disegna niente ---- */
  let accesa = false;
  function alTocco(via) {
    if (accesa) return via();
    const vuote = $$('iframe').filter((fr) => !fr.getAttribute('src'));
    if (!vuote.length) return via();
    const tasti = vuote.map((fr) => {
      fr.style.visibility = 'hidden';
      /* il tasto sta accanto alla demo, nello stesso contenitore: si muove con lei mentre la pagina entra */
      const b = html('button', 'a accendi', fr.parentNode, '<span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.2v7.6L10 6Z" fill="currentColor"/></svg>Tap to play</span>');
      b.type = 'button'; b.setAttribute('aria-label', 'Play the live demo');
      Object.assign(b.style, { left: fr.offsetLeft + 'px', top: fr.offsetTop + 'px', width: fr.offsetWidth + 'px', height: fr.offsetHeight + 'px' });
      gsap.from(b.firstChild, { y: 10, autoAlpha: 0, duration: .6, ease: 'back.out(2)', delay: .9 });
      return b;
    });
    const parti = () => {
      accesa = true;
      tasti.forEach((b) => gsap.to(b, { autoAlpha: 0, duration: .3, onComplete: () => b.remove() }));
      vuote.forEach((fr) => { fr.style.visibility = ''; });
      via();
    };
    tasti.forEach((b) => b.addEventListener('click', parti));
  }

  /* ---- la pagina: aspetta i caratteri, costruisce, entra ---- */
  function avvia(costruisci) {
    const fonti = ['26px Penna', '20px Pennarello', '700 20px "Mona Sans"', '430 12px "Mona Sans"', '10px "JetBrains Mono"'];
    Promise.all(fonti.map((f) => document.fonts.load(f))).then(() => document.fonts.ready).then(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      const pezzo = costruisci(tl) || {};
      /* il ponte: quello che passa sopra la piega e continua sull'altra pagina della doppia. Lo disegnano tutte e due
         le pagine, nelle coordinate della doppia (1588 x 1104): quella di destra lo vede spostato di una pagina */
      const doppia = window.ARTBOOK_DOPPIA && window.ARTBOOK_DOPPIA(indice);
      const ponte = doppia && window.ARTBOOK_PONTI && window.ARTBOOK_PONTI[doppia.sx + '-' + doppia.dx];
      if (ponte) {
        const f = foglio('ponte', true, 1588, doppia.lato === 'dx' ? -794 : 0);
        f.s.style.zIndex = 30;
        ponte(f, tl, { AB: window.AB, lato: doppia.lato });
      }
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
      let entrata = false;
      const entra = () => {
        if (entrata) return; entrata = true;
        if (RIDOTTO) { tl.progress(1); pezzo.ridotto ? pezzo.ridotto() : pezzo.fermo && pezzo.fermo(); }
        /* sul telefono la demo viva si accende quando la pagina è quasi entrata, non insieme */
        else { tl.play(); if (pezzo.via) LEGGERO ? alTocco(pezzo.via) : pezzo.via(); }
      };
      /* tutta già al suo posto: per chi torna indietro, la pagina si vede finita mentre il foglio scende */
      const finita = () => { if (entrata) return; entrata = true; tl.progress(1); if (RIDOTTO) { pezzo.ridotto ? pezzo.ridotto() : pezzo.fermo && pezzo.fermo(); } else if (pezzo.via) LEGGERO ? alTocco(pezzo.via) : pezzo.via(); };
      if (INIZIO) { /* resta all'inizio */ }
      else if (FERMO) { tl.progress(1); pezzo.fermo && pezzo.fermo(); }
      else {
        addEventListener('message', (e) => {
          if (e.source !== window.parent || !e.data || !e.data.artbook) return;
          if (e.data.comando === 'entra') entra();
          if (e.data.comando === 'fine') finita();
          if (e.data.comando === 'dorme') dormi(true);
          if (e.data.comando === 'trattieni') dormi(false);
          if (e.data.comando === 'sveglia') sveglia();
        });
        manda({ tipo: 'pronta' });
      }
      requestAnimationFrame(() => { window.pronta = true; });
    });
  }

  window.AB = { RADICE, PAGINE, indice, FERMO, LIBRO, RIDOTTO, HOVER, $, $$, el, html, pagina, foglio, penne, rombo, nascita, lampoIn, FACCE, alzati, bozza, larghezza, avvia, vai, vaiA,
    get trascinando() { return trascinando; } };
})();
