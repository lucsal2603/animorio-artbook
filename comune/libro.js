/* Animorio, the artbook: il libro.
   Tutte le pagine stanno in un documento solo, ognuna su un foglio (un iframe isolato, così le animazioni non si
   toccano). Il foglio gira sul dorso a sinistra, in 3D, con la piega, l'ombra sul foglio sotto e la luce che scorre;
   la copertina si apre come un libro rigido e dietro ha il risguardo. Il libro sta sempre tutto nello schermo e si
   ingrandisce (rotellina, pizzico, doppio clic, + e -); si sfoglia con le frecce, i tasti o il dito.
   I gesti fatti dentro una pagina arrivano qui da artbook.js con postMessage. */
(function () {
  /* ---- valori da cambiare ---- */
  const GIRO = 1.15;           /* secondi per girare un foglio */
  const APERTURA = 1.6;        /* secondi per aprire la copertina */
  const ZOOM_MASSIMO = 5;
  const SPESSORE = 1.7;        /* px di bordo per ogni foglio della pila */

  const RADICE = new URL('../', document.currentScript.src).href;
  const P = window.ARTBOOK_PAGINE;
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = matchMedia('(hover: hover)').matches;
  const $ = (s, d = document) => d.querySelector(s);
  const div = (cls, padre, h) => { const e = document.createElement('div'); e.className = cls; if (h != null) e.innerHTML = h; if (padre) padre.appendChild(e); return e; };

  const scena = $('.scena');
  const libro = $('#libro');
  const pilaSx = div('pila pila--sx', libro), pilaDx = div('pila pila--dx', libro);

  /* ---- i fogli ---- */
  const fogli = P.map(([p, nome, colore], i) => {
    const f = div('foglio', libro); f.dataset.i = i;
    const fronte = div('faccia fronte', f); fronte.style.background = colore;
    const retro = div('faccia retro' + (i === 0 ? ' retro--risguardo' : ''), f);
    if (i === 0) fronte.appendChild($('#copertina'));
    const ombraSotto = div('ombra-sotto', fronte);
    const piega = div('piega', fronte);
    const luceRetro = div('piega piega--retro', retro);
    return { i, f, fronte, retro, ombraSotto, piega, luceRetro, iframe: null, pronta: false, coda: null, entrata: false };
  });

  function carica(i) {
    const x = fogli[i];
    if (!x || i === 0 || x.iframe) return;
    const fr = document.createElement('iframe');
    fr.src = RADICE + P[i][0] + '?libro';
    fr.title = P[i][1];
    fr.setAttribute('scrolling', 'no');
    fr.style.background = P[i][2];
    x.fronte.insertBefore(fr, x.ombraSotto);
    x.iframe = fr; x.pronta = false;
  }
  function scarica(i) {
    const x = fogli[i];
    if (!x || !x.iframe) return;
    x.iframe.remove(); x.iframe = null; x.pronta = false; x.coda = null; x.entrata = false;
  }
  function comanda(i, comando) {
    const x = fogli[i];
    if (!x || i === 0) return;
    if (comando === 'entra' || comando === 'fine') { if (x.entrata) return; x.entrata = true; }
    if (x.pronta) x.iframe.contentWindow.postMessage({ artbook: true, comando }, '*');
    else x.coda = comando;
  }

  /* ---- dove siamo ---- */
  const ancore = P.map(([p]) => window.ARTBOOK_ANCORA(p));
  let cur = Math.max(0, ancore.indexOf(location.hash.slice(1)));
  let girando = false;
  function mostra() {
    fogli.forEach((x, i) => {
      gsap.set(x.f, { rotationY: 0, opacity: 1, skewY: 0 });
      x.f.style.visibility = i === cur ? 'visible' : 'hidden';
      x.f.style.zIndex = i === cur ? 2 : 1;
    });
    for (let i = 1; i < P.length; i++) { if (Math.abs(i - cur) <= 1) carica(i); else if (Math.abs(i - cur) > 2) scarica(i); }
  }
  function aggiorna() {
    history.replaceState(null, '', cur ? '#' + ancore[cur] : location.pathname + location.search);
    $('#nome').innerHTML = cur ? `<b>The mark</b> &middot; ${P[cur][1]}` : P[cur][1];
    $('[data-vai="-1"]').setAttribute('aria-disabled', String(cur === 0));
    $('[data-vai="1"]').setAttribute('aria-disabled', String(cur === P.length - 1));
    document.title = cur ? `${P[cur][1]} · Animorio, the artbook` : 'Animorio, the artbook';
    /* la pila: a destra i fogli che restano, a sinistra quelli già girati (la copertina non conta) */
    gsap.to(pilaDx, { width: cur === 0 ? 0 : (P.length - 1 - cur) * SPESSORE + 2, duration: .5, ease: 'power2.out' });
    gsap.to(pilaSx, { width: cur <= 1 ? (cur === 1 ? 3 : 0) : (cur - 1) * SPESSORE + 3, duration: .5, ease: 'power2.out' });
    gsap.to('#apri', { autoAlpha: cur === 0 ? 1 : 0, y: cur === 0 ? 0 : 20, duration: .4 });
    copertinaViva(cur === 0);
  }

  /* ---- girare ---- */
  /* oltre i 90 gradi si vede il rovescio: lo decidiamo noi, Chrome non sempre nasconde il davanti (le ombre delle immagini) */
  const lati = (x) => () => { const dietro = gsap.getProperty(x.f, 'rotationY') < -90; x.fronte.style.visibility = dietro ? 'hidden' : ''; x.retro.style.visibility = dietro ? 'visible' : 'hidden'; };
  const rimetti = (x) => { x.fronte.style.visibility = ''; x.retro.style.visibility = 'hidden'; };
  fogli.forEach(rimetti);
  function avanti() {
    if (cur >= P.length - 1 || girando) return;
    const a = fogli[cur], b = fogli[cur + 1];
    girando = true; scena.classList.add('gira');
    carica(cur + 1); carica(cur + 2);
    b.f.style.visibility = 'visible'; b.f.style.zIndex = 2; a.f.style.zIndex = 3;
    const copertina = cur === 0;
    const d = RIDOTTO ? .01 : copertina ? APERTURA : GIRO;
    if (copertina) gsap.to('#apri', { autoAlpha: 0, y: 20, duration: .3 });
    if (RIDOTTO) { a.f.style.visibility = 'hidden'; finisci(1); return; }
    gsap.timeline({ onUpdate: lati(a), onComplete: () => { a.f.style.visibility = 'hidden'; gsap.set(a.f, { rotationY: 0, opacity: 1, skewY: 0 }); rimetti(a); a.f.style.zIndex = 1; finisci(1); } })
      /* la copertina rigida si apre piano e senza piegarsi; un foglio si piega un po' mentre gira */
      .to(a.f, { rotationY: -180, duration: d, ease: copertina ? 'power3.inOut' : 'power2.inOut' }, 0)
      .fromTo(a.f, { skewY: 0 }, { keyframes: [{ skewY: copertina ? 0 : -2.2, duration: d * .5, ease: 'sine.out' }, { skewY: 0, duration: d * .5, ease: 'sine.in' }] }, 0)
      .fromTo(a.piega, { opacity: 0, backgroundPosition: '100% 0' }, { keyframes: [{ opacity: .9, duration: d * .5 }, { opacity: 0, duration: d * .5 }], backgroundPosition: '0% 0', duration: d, ease: 'sine.inOut' }, 0)
      .fromTo(a.luceRetro, { opacity: .8 }, { opacity: 0, duration: d * .5, ease: 'power1.out' }, d * .5)
      .fromTo(b.ombraSotto, { opacity: .7 }, { opacity: 0, duration: d * .9, ease: 'power2.in' }, 0)
      /* girato del tutto, il foglio si posa a sinistra e sparisce nella pila */
      .to(a.f, { opacity: 0, duration: d * .22, ease: 'power1.in' }, d * .78)
      .add(() => comanda(cur + 1, 'entra'), d * (copertina ? .45 : .3));
  }
  function indietro() {
    if (cur <= 0 || girando) return;
    const a = fogli[cur - 1], b = fogli[cur];
    girando = true; scena.classList.add('gira');
    carica(cur - 1);
    comanda(cur - 1, 'fine');
    a.f.style.visibility = 'visible'; a.f.style.zIndex = 3; b.f.style.zIndex = 2;
    const copertina = cur === 1;
    const d = RIDOTTO ? .01 : copertina ? APERTURA * .85 : GIRO;
    if (RIDOTTO) { b.f.style.visibility = 'hidden'; finisci(-1); return; }
    gsap.set(a.f, { rotationY: -180, opacity: 0, skewY: 0 }); lati(a)();
    gsap.timeline({ onUpdate: lati(a), onComplete: () => { rimetti(a); b.f.style.visibility = 'hidden'; b.f.style.zIndex = 1; finisci(-1); } })
      .to(a.f, { opacity: 1, duration: d * .2, ease: 'power1.out' }, 0)
      .to(a.f, { rotationY: 0, duration: d, ease: copertina ? 'power3.inOut' : 'power2.inOut' }, 0)
      .fromTo(a.f, { skewY: 0 }, { keyframes: [{ skewY: copertina ? 0 : 2.2, duration: d * .5, ease: 'sine.out' }, { skewY: 0, duration: d * .5, ease: 'sine.in' }] }, 0)
      .fromTo(a.luceRetro, { opacity: 0 }, { opacity: .8, duration: d * .5, ease: 'power1.in' }, 0)
      .fromTo(a.piega, { opacity: 0, backgroundPosition: '0% 0' }, { keyframes: [{ opacity: .9, duration: d * .5 }, { opacity: 0, duration: d * .5 }], backgroundPosition: '100% 0', duration: d, ease: 'sine.inOut' }, 0)
      .fromTo(b.ombraSotto, { opacity: 0 }, { opacity: .7, duration: d, ease: 'power2.in' }, 0);
  }
  function finisci(passo) {
    cur += passo; girando = false; scena.classList.remove('gira');
    fogli.forEach((x) => gsap.set(x.ombraSotto, { opacity: 0 }));
    mostra(); aggiorna();
    if (cur > 0) comanda(cur, 'entra');
  }
  function vai(passo) { if (passo > 0) for (let k = 0; k < passo; k++) setTimeout(avanti, k * (GIRO * 1000 + 60)); else for (let k = 0; k < -passo; k++) setTimeout(indietro, k * (GIRO * 1000 + 60)); }
  /* più fogli insieme: si gira uno dopo l'altro, svelti */
  function vaiA(i) {
    if (i === cur || girando) return;
    const passo = i > cur ? 1 : -1; let resta = Math.abs(i - cur);
    const uno = () => { if (!resta) return; resta--; (passo > 0 ? avanti : indietro)(); const t = setInterval(() => { if (!girando) { clearInterval(t); uno(); } }, 40); };
    uno();
  }

  /* ---- il libro nello schermo, e lo zoom ---- */
  const vista = { s0: 1, z: 1, x: 0, y: 0 };
  const LARGO = 794, ALTO = 1104;
  const fit = () => {
    const W = innerWidth, H = innerHeight;
    const s = Math.min((W - 40) / LARGO, (H - 24) / ALTO);
    return LARGO * s + 2 * 190 > W ? Math.min((W - 40) / LARGO, (H - 120) / ALTO) : s;
  };
  const S = () => vista.s0 * vista.z;
  function applica() { libro.style.transform = `translate(${vista.x}px, ${vista.y}px) scale(${S()})`; scena.classList.toggle('zoom', vista.z > 1.01); }
  function limita() {
    const w = LARGO * S(), h = ALTO * S(), W = innerWidth, H = innerHeight, M = 16;
    const libero = LARGO * vista.s0 + 2 * 190 > W ? 96 : 0;
    vista.x = w <= W ? (W - w) / 2 : gsap.utils.clamp(W - w - M, M, vista.x);
    vista.y = h <= H - libero ? (H - libero - h) / 2 + 6 : gsap.utils.clamp(H - h - M - libero, M, vista.y);
  }
  function misura() {
    const cx = (innerWidth / 2 - vista.x) / S(), cy = (innerHeight / 2 - vista.y) / S();
    vista.s0 = fit();
    vista.x = innerWidth / 2 - cx * S(); vista.y = innerHeight / 2 - cy * S();
    limita(); applica();
  }
  function zoomA(nz, px, py) {
    nz = gsap.utils.clamp(1, ZOOM_MASSIMO, nz);
    const prima = S(); const dopo = vista.s0 * nz;
    vista.x = px - (px - vista.x) * dopo / prima; vista.y = py - (py - vista.y) * dopo / prima; vista.z = nz;
    limita(); applica();
  }
  const corsa = { z: 1 };
  function zoomAnimato(nz, px = innerWidth / 2, py = innerHeight / 2) {
    gsap.killTweensOf(corsa); corsa.z = vista.z;
    gsap.to(corsa, { z: gsap.utils.clamp(1, ZOOM_MASSIMO, nz), duration: RIDOTTO ? 0 : .55, ease: 'power3.out', onUpdate: () => zoomA(corsa.z, px, py) });
  }
  vista.s0 = fit(); limita(); applica();
  addEventListener('resize', misura);

  /* ---- i gesti: quelli fatti qui e quelli che arrivano dalle pagine passano dagli stessi punti ---- */
  const dita = new Map(); let pizzico = null, partenza = null, ultimoTocco = 0, trascinando = false;
  function giu(id, x, y, tipo, libero, tasto) {
    dita.set(id, { x, y });
    if (dita.size === 2) {
      const [a, b] = [...dita.values()];
      pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: vista.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      partenza = null; trascinando = true;
    } else if (dita.size === 1 && libero) partenza = { x, y, vx: vista.x, vy: vista.y, t: performance.now(), tipo, tasto };
  }
  function muovi(id, x, y) {
    if (!dita.has(id)) return;
    dita.set(id, { x, y });
    if (pizzico && dita.size >= 2) {
      const [a, b] = [...dita.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      vista.x += mx - pizzico.mx; vista.y += my - pizzico.my; pizzico.mx = mx; pizzico.my = my;
      zoomA(pizzico.z * Math.hypot(a.x - b.x, a.y - b.y) / pizzico.d, mx, my);
    } else if (partenza && vista.z > 1.01) {
      const dx = x - partenza.x, dy = y - partenza.y;
      if (!trascinando && Math.hypot(dx, dy) > 5) { trascinando = true; scena.classList.add('trascina'); }
      if (trascinando) { vista.x = partenza.vx + dx; vista.y = partenza.vy + dy; limita(); applica(); }
    }
  }
  function su(id, x, y) {
    if (!dita.has(id)) return;
    dita.delete(id);
    if (dita.size < 2) pizzico = null;
    if (dita.size === 0) {
      if (!trascinando && partenza && partenza.tipo === 'touch') {
        const dx = x - partenza.x, dy = y - partenza.y;
        /* col dito: strisciare gira il foglio, due tocchi ingrandiscono */
        if (vista.z <= 1.01 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && performance.now() - partenza.t < 800) (dx < 0 ? avanti : indietro)();
        else if (Math.hypot(dx, dy) < 10 && !partenza.tasto) {
          const ora = performance.now();
          if (ora - ultimoTocco < 320) { zoomAnimato(vista.z > 1.3 ? 1 : 2.6, x, y); ultimoTocco = 0; } else ultimoTocco = ora;
        }
      }
      trascinando = false; partenza = null; scena.classList.remove('trascina');
    }
  }
  function rotella(x, y, dy, dm, ctrl) { gsap.killTweensOf(corsa); zoomA(vista.z * Math.exp(-dy * (dm === 1 ? 16 : 1) * (ctrl ? 0.012 : 0.0022)), x, y); }
  function tasto(k) {
    if (k === 'ArrowRight' || k === 'PageDown') return avanti();
    if (k === 'ArrowLeft' || k === 'PageUp') return indietro();
    const t = { '+': 'piu', '=': 'piu', '-': 'meno', '_': 'meno', '0': 'intera' }[k];
    if (t) comando(t);
  }
  const comando = (t) => zoomAnimato(t === 'intera' ? 1 : vista.z * (t === 'piu' ? 1.6 : 1 / 1.6));

  const liberoQui = (t) => !t.closest('.barra, .apri, #copertina');
  scena.addEventListener('pointerdown', (e) => giu('q' + e.pointerId, e.clientX, e.clientY, e.pointerType, liberoQui(e.target), !!e.target.closest('#copertina')));
  addEventListener('pointermove', (e) => muovi('q' + e.pointerId, e.clientX, e.clientY));
  addEventListener('pointerup', (e) => su('q' + e.pointerId, e.clientX, e.clientY));
  addEventListener('pointercancel', (e) => su('q' + e.pointerId, e.clientX, e.clientY));
  scena.addEventListener('wheel', (e) => { e.preventDefault(); rotella(e.clientX, e.clientY, e.deltaY, e.deltaMode, e.ctrlKey); }, { passive: false });
  scena.addEventListener('dblclick', (e) => { if (e.target.closest('#copertina')) return; zoomAnimato(vista.z > 1.3 ? 1 : 2.6, e.clientX, e.clientY); });
  addEventListener('keydown', (e) => { if (['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown', '+', '=', '-', '_', '0'].includes(e.key)) { e.preventDefault(); tasto(e.key); } });

  /* dalle pagine: le coordinate sono del foglio, qui diventano dello schermo */
  addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.artbook) return;
    const i = fogli.findIndex((x) => x.iframe && x.iframe.contentWindow === e.source);
    if (i < 0) return;
    const X = (x) => vista.x + x * S(), Y = (y) => vista.y + y * S();
    switch (m.tipo) {
      case 'pronta': fogli[i].pronta = true; if (fogli[i].coda) { const c = fogli[i].coda; fogli[i].coda = null; fogli[i].iframe.contentWindow.postMessage({ artbook: true, comando: c }, '*'); } break;
      case 'vai': vaiA(gsap.utils.clamp(0, P.length - 1, cur + m.passo)); break;
      case 'tasto': tasto(m.key); break;
      case 'wheel': rotella(X(m.x), Y(m.y), m.dy, m.dm, m.ctrl); break;
      case 'dblclick': zoomAnimato(vista.z > 1.3 ? 1 : 2.6, X(m.x), Y(m.y)); break;
      case 'pointerdown': if (i === cur) giu('f' + m.id, X(m.x), Y(m.y), m.pt, m.libero, m.tasto); break;
      case 'pointermove': muovi('f' + m.id, X(m.x), Y(m.y)); break;
      case 'pointerup': case 'pointercancel': su('f' + m.id, X(m.x), Y(m.y)); break;
    }
  });

  /* ---- i comandi intorno ---- */
  document.querySelector('.barra--zoom').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) comando(b.dataset.zoom); });
  document.querySelector('.barra--nav').addEventListener('click', (e) => { const a = e.target.closest('[data-vai]'); if (!a) return; e.preventDefault(); (+a.dataset.vai > 0 ? avanti : indietro)(); });
  $('#apri').addEventListener('click', avanti);
  gsap.to('.aiuto', { autoAlpha: 0, duration: .8, delay: 6 });

  /* ---- la copertina: si piega verso il puntatore, un lucido la segue, un clic la apre ---- */
  const cop = $('#copertina'), lucido = $('#lucido');
  let viva = false;
  function copertinaViva(si) { viva = si; if (!si) { gsap.to(cop, { rotationY: 0, rotationX: 0, duration: .4 }); gsap.to(lucido, { opacity: 0, duration: .3 }); } }
  if (HOVER && !RIDOTTO) {
    cop.addEventListener('pointermove', (e) => {
      if (!viva || girando) return;
      const r = cop.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      gsap.to(cop, { rotationY: (px - .5) * 8, rotationX: -(py - .5) * 6, duration: .6, ease: 'power3.out' });
      lucido.style.setProperty('--lx', px * 100 + '%'); lucido.style.setProperty('--ly', py * 100 + '%');
      gsap.to(lucido, { opacity: .55, duration: .3 });
    });
    cop.addEventListener('pointerleave', () => { gsap.to(cop, { rotationY: 0, rotationX: 0, duration: .9, ease: 'elastic.out(1, .5)' }); gsap.to(lucido, { opacity: 0, duration: .4 }); });
  }
  cop.addEventListener('click', () => { if (cur === 0) { gsap.to(cop, { rotationY: 0, rotationX: 0, duration: .25 }); avanti(); } });

  /* ---- si comincia ---- */
  mostra(); aggiorna();
  const tl = gsap.timeline();
  if (cur === 0 && !RIDOTTO) {
    tl.from(libro, { autoAlpha: 0, duration: .5 }, 0)
      .from(cop, { y: 60, rotationX: 18, scale: .94, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.out' }, 0)
      .from('#apri', { y: 30, autoAlpha: 0, duration: .8, ease: 'back.out(1.6)' }, .7)
      .to('#riflesso', { backgroundPosition: '-30% 0', duration: 1.2, ease: 'power2.inOut' }, .9);
  } else {
    tl.from(libro, { autoAlpha: 0, y: 20, duration: .6, ease: 'power2.out' }, 0);
    comanda(cur, 'entra');
  }
  requestAnimationFrame(() => { window.pronta = true; });
  window.LIBRO = { avanti, indietro, vaiA, get cur() { return cur; }, get girando() { return girando; } };
})();
