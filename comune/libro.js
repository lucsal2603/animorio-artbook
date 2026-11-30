/* Animorio, the artbook: il libro.
   Aperto, mostra due pagine, come un libro vero: ogni foglio ha un davanti (la pagina destra) e un dietro (la
   pagina sinistra della doppia dopo) e gira sulla piega, in 3D, con la curva, la luce e l'ombra sulle pagine sotto.
   Chiuso, si vede solo la copertina, al centro; aprendola il libro scivola al suo posto e dietro c'è il risguardo.
   Si gira coi tasti, le frecce, un clic sull'angolo, oppure prendendo la pagina e trascinandola: il foglio segue
   il dito, e lasciato a metà finisce di girare o torna giù. Il libro sta tutto nello schermo e si ingrandisce
   (rotellina, pizzico, doppio clic, + e -). Ogni pagina è un iframe isolato (artbook.js), che manda qui i suoi gesti. */
(function () {
  /* ---- valori da cambiare ---- */
  const GIRO = 1.2;            /* secondi per girare un foglio */
  const APERTURA = 1.6;        /* secondi per aprire la copertina */
  const ZOOM_MASSIMO = 5;
  const SPESSORE = 2.6;        /* px di bordo per ogni foglio della pila */
  const ANGOLO = 46;           /* px della striscia sul bordo che solleva l'angolo */

  const RADICE = new URL('../', document.currentScript.src).href;
  const P = window.ARTBOOK_PAGINE, F = window.ARTBOOK_FOGLI;
  const LARGO = 1588, ALTO = 1104, PAG = 794, CHIUSO = -397;
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = matchMedia('(hover: hover)').matches;
  /* sul telefono il libro si alleggerisce: le pagine nuove entrano a foglio fermo, non mentre gira, e quelle vicine
     si caricano dopo, una alla volta, non tutte insieme mentre la pagina entra */
  const LEGGERO = !HOVER || matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  const $ = (s, d = document) => d.querySelector(s);
  const div = (cls, padre, h) => { const e = document.createElement('div'); e.className = cls; if (h != null) e.innerHTML = h; if (padre) padre.appendChild(e); return e; };

  const scena = $('.scena');
  const libro = $('#libro');
  const sposta = div('sposta', libro);
  const pilaSx = div('pila pila--sx', sposta), pilaDx = div('pila pila--dx', sposta);

  /* ---- i fogli e le loro facce ---- */
  const faccia = (padre, cls, contenuto, lato) => {
    const el = div('faccia ' + cls, padre);
    const x = { el, contenuto, lato, iframe: null, pronta: false, coda: null, entrata: false, stato: null, foto: null, tipo: null };
    if (contenuto === 0) el.appendChild($('#copertina'));
    else if (contenuto === 'risguardo') el.classList.add('risguardo');
    else if (contenuto === 'quarta') { el.classList.add('quarta-faccia'); el.appendChild($('#quarta')); }
    else el.style.background = P[contenuto][2];
    x.ombra = div('ombra-sotto ombra-sotto--' + lato, el);
    x.piega = div('piega piega--' + lato, el);
    return x;
  };
  const fogli = F.map((d, k) => {
    const f = div('foglio', sposta); f.dataset.k = k;
    return { k, f, fronte: faccia(f, 'fronte', d.fronte, 'dx'), retro: faccia(f, 'retro', d.retro, 'sx'), angolo: 0 };
  });
  const gola = div('gola', sposta);
  const angoloDx = div('angolo angolo--dx', sposta), angoloSx = div('angolo angolo--sx', sposta);

  function carica(x) {
    if (!x || typeof x.contenuto !== 'number' || x.contenuto === 0 || x.iframe) return;
    const fr = document.createElement('iframe');
    fr.src = RADICE + P[x.contenuto][0] + '?libro';
    fr.title = P[x.contenuto][1];
    fr.setAttribute('scrolling', 'no');
    fr.style.background = P[x.contenuto][2];
    /* sul telefono la pagina vera si carica sotto la sua foto e prende il suo posto solo quando è pronta */
    if (LEGGERO) fr.style.opacity = '0';
    x.el.insertBefore(fr, x.ombra);
    x.iframe = fr; x.pronta = false; x.stato = null;
  }
  function scarica(x) {
    if (!x) return;
    x.coda = null; x.entrata = false;
    if (!x.iframe) return;
    x.iframe.remove(); x.iframe = null; x.pronta = false; x.stato = null;
  }
  /* ---- sul telefono: le foto delle pagine ----
     Safari su iPhone chiude la pagina quando la memoria finisce («si è verificato un errore ripetuto»), e ogni pagina
     vera è un documento intero, con le sue animazioni. Così sul telefono le pagine vere sono solo le due aperte: quelle
     accanto, e quelle sul foglio che gira, sono foto (foto/<pagina>-inizio.webp, com'è un attimo prima di entrare, e
     -fine.webp, com'è finita), leggere da tenere e da far girare. */
  function foto(x, tipo) {
    if (!x || typeof x.contenuto !== 'number' || x.contenuto === 0) return;
    if (!x.foto) {
      x.foto = document.createElement('img'); x.foto.className = 'foto'; x.foto.alt = ''; x.foto.decoding = 'async';
      x.el.insertBefore(x.foto, x.ombra);
    }
    if (x.tipo !== tipo) { x.tipo = tipo; x.foto.src = RADICE + 'foto/' + x.contenuto + '-' + tipo + '.webp'; }
    x.foto.style.visibility = '';
  }
  function togliFoto(x) { if (x && x.foto) { x.foto.remove(); x.foto = null; x.tipo = null; } }
  /* le due pagine aperte partono insieme, quando sono pronte tutte e due: quello che passa sopra la piega resta unito */
  function partiInsieme() {
    const vis = [sinistra(), destra()].filter((y) => y && y.iframe);
    if (!vis.every((y) => y.pronta)) return;
    vis.forEach((y) => {
      const w = y.iframe.contentWindow;
      if (y.stato) w.postMessage({ artbook: true, comando: y.stato }, '*');
      if (y.coda) { w.postMessage({ artbook: true, comando: y.coda }, '*'); y.coda = null; }
      if (y.iframe.style.opacity === '0') {
        const fr = y.iframe;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (y.iframe !== fr) return; fr.style.opacity = ''; if (y.foto) y.foto.style.visibility = 'hidden'; }));
      }
    });
  }
  /* una pagina che non si vede dorme: le sue animazioni si fermano e le demo vive dentro si spengono. Mentre il foglio
     gira, quella che se ne va si trattiene (si ferma senza spegnere niente), così il telefono pensa solo al foglio */
  function stato(x, s) {
    if (!x || !x.iframe || x.stato === s) return;
    x.stato = s;
    if (x.pronta) x.iframe.contentWindow.postMessage({ artbook: true, comando: s }, '*');
  }
  function comanda(x, comando) {
    if (!x || typeof x.contenuto !== 'number' || x.contenuto === 0) return;
    if (x.entrata) return; x.entrata = true;
    if (LEGGERO) { x.coda = comando; partiInsieme(); return; }
    if (x.pronta) x.iframe.contentWindow.postMessage({ artbook: true, comando }, '*'); else x.coda = comando;
  }
  const facce = () => fogli.flatMap((f) => [f.fronte, f.retro]);

  /* ---- dove siamo: g = fogli già girati ---- */
  const ancore = P.map(([p]) => window.ARTBOOK_ANCORA(p));
  const daAncora = () => { const p = ancore.indexOf(location.hash.slice(1)); if (p < 1) return 0; const d = window.ARTBOOK_DOPPIA(p); return d ? d.giri : 0; };
  let g = daAncora();
  let girando = false;
  /* fin dove si gira: se l'ultimo foglio ha dietro la quarta di copertina, si può girare anche quello e il libro si chiude */
  const CHIUDE = F[F.length - 1].retro === 'quarta';
  const MAXG = CHIUDE ? F.length : F.length - 1;
  const sinistra = (n = g) => (n > 0 ? fogli[n - 1].retro : null);
  const destra = (n = g) => fogli[n] ? fogli[n].fronte : null;

  /* chi si vede: le due pagine aperte. Sono caricate anche le pagine che servono per girare avanti o indietro (ferme,
     nascoste); il resto è scaricato */
  let caricaDopo = null;
  function sistema() {
    const ora = new Set([sinistra(), destra()].filter(Boolean));
    if (LEGGERO) return sistemaLeggero(ora);
    const servono = new Set([...ora, fogli[g] && fogli[g].retro, fogli[g + 1] && fogli[g + 1].fronte, fogli[g - 1] && fogli[g - 1].fronte, fogli[g - 2] && fogli[g - 2].retro].filter(Boolean));
    clearTimeout(caricaDopo);
    fogli.forEach((x, k) => {
      x.f.style.visibility = k === g - 1 || k === g ? 'visible' : 'hidden';
      x.f.style.zIndex = k < g ? 10 + k : 100 - k;
      x.angolo = k < g ? -180 : 0;
      posa(x, x.angolo);
      [x.fronte, x.retro].forEach((y) => { if (!servono.has(y)) scarica(y); else if (ora.has(y) || !LEGGERO) carica(y); });
    });
    facce().forEach((y) => stato(y, ora.has(y) ? 'sveglia' : 'dorme'));
    gsap.set(sposta, { x: g === 0 ? CHIUSO : g === F.length ? -CHIUSO : 0 });
  }
  /* sul telefono: vere solo le due pagine aperte; foto quelle che si scoprono girando avanti (com'erano prima di
     entrare) e indietro (finite); il resto non c'è proprio */
  function sistemaLeggero(ora) {
    const avanti = [fogli[g] && fogli[g].retro, fogli[g + 1] && fogli[g + 1].fronte];
    const indietro = [fogli[g - 1] && fogli[g - 1].fronte, fogli[g - 2] && fogli[g - 2].retro];
    fogli.forEach((x, k) => {
      x.f.style.visibility = k === g - 1 || k === g ? 'visible' : 'hidden';
      x.f.style.zIndex = k < g ? 10 + k : 100 - k;
      x.angolo = k < g ? -180 : 0;
      posa(x, x.angolo);
      [x.fronte, x.retro].forEach((y) => {
        if (ora.has(y)) {
          if (!y.iframe || !y.pronta || y.iframe.style.opacity === '0') foto(y, y.tipo || 'inizio');
          carica(y); stato(y, 'sveglia');
          /* arrivata dalla sua foto vuota entra, dalla foto finita si mostra finita (anche un foglio che ricade) */
          comanda(y, y.tipo === 'fine' ? 'fine' : 'entra');
        } else {
          scarica(y);
          if (avanti.includes(y)) foto(y, 'inizio'); else if (indietro.includes(y)) foto(y, 'fine'); else togliFoto(y);
        }
      });
    });
    gsap.set(sposta, { x: g === 0 ? CHIUSO : g === F.length ? -CHIUSO : 0 });
    partiInsieme();
  }

  /* ---- la posa di un foglio a un angolo: rotazione, piega, luce, ombre, quale lato si vede ---- */
  function posa(x, a, piega = 0) {
    x.angolo = a;
    const s = Math.sin(-a * Math.PI / 180), dietro = a < -90;
    /* fermo, il foglio non è in 3D: aperto non ha trasformazioni, girato è solo specchiato (lo stesso disegno di una
       rotazione di 180 gradi sulla piega). Così il telefono non tiene in memoria pagine intere in 3D */
    if (!piega && (a === 0 || a === -180)) { gsap.set(x.f, { clearProps: 'transform' }); x.f.style.transform = a ? 'scaleX(-1)' : ''; }
    else gsap.set(x.f, { rotationY: a, skewY: piega * s, scaleX: 1, scaleY: 1, rotation: 0, x: 0, y: 0, transformOrigin: '0% 50%' });
    /* quale lato si vede lo decidiamo noi: Chrome non nasconde sempre il lato girato */
    x.fronte.el.style.visibility = dietro ? 'hidden' : '';
    x.retro.el.style.visibility = dietro ? '' : 'hidden';
    x.fronte.piega.style.opacity = dietro ? 0 : (s * .95).toFixed(3);
    x.retro.piega.style.opacity = dietro ? (s * .85).toFixed(3) : 0;
    /* le ombre sulle pagine che il foglio copre o scopre */
    const sotto = fogli[x.k + 1], prima = fogli[x.k - 1];
    if (sotto) sotto.fronte.ombra.style.opacity = dietro ? 0 : (s * .7).toFixed(3);
    if (prima) prima.retro.ombra.style.opacity = dietro ? (s * .7).toFixed(3) : 0;
    /* la copertina apre il libro: scivola dal centro al suo posto */
    if (x.k === 0) gsap.set(sposta, { x: CHIUSO * (1 + a / 180) });
    /* e l'ultimo lo richiude: la quarta di copertina scivola al centro */
    if (CHIUDE && x.k === F.length - 1) gsap.set(sposta, { x: -CHIUSO * (-a / 180) });
  }

  /* ---- girare un foglio (anche da metà, quando lo si lascia) ---- */
  const corsaFoglio = { a: 0 };
  function gira(verso, opz = {}) {
    if (girando && !opz.daMano) return;
    const k = verso > 0 ? g : g - 1;
    if ((verso > 0 && g >= MAXG) || (verso < 0 && g <= 0)) return;
    const x = fogli[k];
    girando = true; scena.classList.add('gira');
    preparaGiro(k, verso);
    const da = opz.da ?? (verso > 0 ? 0 : -180), a = verso > 0 ? -180 : 0;
    const copertina = k === 0;
    const pieno = RIDOTTO ? .01 : copertina ? APERTURA : GIRO;
    const d = Math.max(.25, pieno * Math.abs(a - da) / 180);
    const piega = copertina ? 0 : (opz.piega ?? (verso > 0 ? -2.2 : 2.2));
    corsaFoglio.a = da;
    gsap.killTweensOf(corsaFoglio);
    let mandato = false;
    gsap.to(corsaFoglio, { a, duration: d, ease: opz.daMano ? 'power2.out' : copertina ? 'power3.inOut' : 'power2.inOut',
      onUpdate: () => {
        posa(x, corsaFoglio.a, piega);
        if (!LEGGERO && !mandato && verso > 0 && corsaFoglio.a < -55) { mandato = true; entraDoppia(g + 1); }
      },
      onComplete: () => finisci(verso) });
    if (verso < 0) entraDoppia(g - 1, 'fine');
  }
  function preparaGiro(k, verso) {
    const x = fogli[k];
    x.f.style.zIndex = 200;
    /* le pagine che si scoprono si svegliano, quelle che se ne vanno si trattengono */
    const altra = verso > 0 ? fogli[k + 1] : fogli[k - 1];
    if (altra) altra.f.style.visibility = 'visible';
    x.f.style.visibility = 'visible';
    const dopo = [sinistra(g + verso), destra(g + verso)].filter(Boolean);
    if (LEGGERO) {
      /* sul telefono gira solo carta: le pagine che se ne vanno diventano la loro foto finita, quelle che arrivano
         sono già foto; le pagine vere arrivano a foglio fermo */
      [sinistra(), destra()].forEach((y) => { if (y && !dopo.includes(y)) { foto(y, 'fine'); scarica(y); } });
      dopo.forEach((y) => { if (!y.iframe) foto(y, verso > 0 ? 'inizio' : 'fine'); });
    } else {
      dopo.forEach((y) => { carica(y); stato(y, 'sveglia'); });
      stato(verso > 0 ? x.fronte : x.retro, 'trattieni');
    }
    gsap.to('#apri', { autoAlpha: 0, y: 20, duration: .3 });
    gsap.to(gola, { opacity: 1, duration: .4 });
  }
  function entraDoppia(n, comando = 'entra') { comanda(sinistra(n), comando); comanda(destra(n), comando); }
  function finisci(verso) {
    g += verso; girando = false; scena.classList.remove('gira');
    sistema(); aggiorna();
    entraDoppia(g);
  }
  /* torna giù: il foglio lasciato prima di metà */
  function ricadi(k, verso, da) {
    const x = fogli[k];
    const a = verso > 0 ? 0 : -180;
    gsap.to(corsaFoglio, { a, duration: .45, ease: 'back.out(1.2)', onStart: () => { corsaFoglio.a = da; },
      onUpdate: () => posa(x, corsaFoglio.a, verso > 0 ? -1.4 : 1.4),
      onComplete: () => { girando = false; scena.classList.remove('gira'); sistema(); aggiorna(); } });
  }

  function aggiorna() {
    const sx = sinistra(), dx = destra();
    const nomi = [sx && typeof sx.contenuto === 'number' ? P[sx.contenuto][1] : null, dx && typeof dx.contenuto === 'number' && dx.contenuto > 0 ? P[dx.contenuto][1] : null].filter(Boolean);
    const capitolo = [dx, sx].map((y) => (y && typeof y.contenuto === 'number' ? P[y.contenuto][3] : '')).find(Boolean) || '';
    $('#nome').innerHTML = g === 0 ? 'Cover' : g === F.length ? 'Back cover' : `<b>${capitolo}</b> &middot; ${nomi.join(' &middot; ')}`;
    $('[data-vai="-1"]').setAttribute('aria-disabled', String(g === 0));
    $('[data-vai="1"]').setAttribute('aria-disabled', String(g >= MAXG));
    const qui = dx && typeof dx.contenuto === 'number' && dx.contenuto > 0 ? dx.contenuto : sx && typeof sx.contenuto === 'number' ? sx.contenuto : 0;
    history.replaceState(null, '', qui ? '#' + ancore[qui] : location.pathname + location.search);
    document.title = qui ? `${nomi.join(', ')} · Animorio, the artbook` : 'Animorio, the artbook';
    /* la pila: a destra i fogli che restano, a sinistra quelli girati */
    gsap.to(pilaDx, { width: g === F.length ? 0 : (F.length - g) * SPESSORE + 2, duration: .5, ease: 'power2.out' });
    gsap.to(pilaSx, { width: g === 0 || g === F.length ? 0 : g * SPESSORE + 2, duration: .5, ease: 'power2.out' });
    gsap.to(gola, { opacity: g === 0 || g === F.length ? 0 : 1, duration: .4 });
    gsap.to('#apri', { autoAlpha: g === 0 ? 1 : 0, y: g === 0 ? 0 : 20, duration: .4 });
    gsap.to('#daccapo', { autoAlpha: g === F.length ? 1 : 0, y: g === F.length ? 0 : 20, duration: .4 });
    angoloDx.style.display = g < MAXG ? '' : 'none';
    angoloSx.style.display = g > 0 ? '' : 'none';
    copertinaViva(g === 0);
  }

  /* più fogli: si girano uno dopo l'altro */
  function vaiA(n) {
    n = gsap.utils.clamp(0, MAXG, n);
    const passo = () => { if (g === n) return; gira(n > g ? 1 : -1); const t = setInterval(() => { if (!girando) { clearInterval(t); passo(); } }, 40); };
    passo();
  }

  /* ---- il libro nello schermo, e lo zoom ---- */
  const vista = { s0: 1, z: 1, x: 0, y: 0 };
  const fit = () => {
    const W = innerWidth, H = innerHeight;
    const s = Math.min((W - 48) / LARGO, (H - 24) / ALTO);
    return LARGO * s + 2 * 190 > W ? Math.min((W - 48) / LARGO, (H - 116) / ALTO) : s;
  };
  const S = () => vista.s0 * vista.z;
  function applica() { libro.style.transform = `translate(${vista.x}px, ${vista.y}px) scale(${S()})`; scena.classList.toggle('zoom', vista.z > 1.01); }
  function limita() {
    const w = LARGO * S(), h = ALTO * S(), W = innerWidth, H = innerHeight, M = 16;
    const libero = LARGO * vista.s0 + 2 * 190 > W ? 92 : 0;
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
    const prima = S(), dopo = vista.s0 * nz;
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
  /* dal libro allo schermo e ritorno */
  const spostaX = () => gsap.getProperty(sposta, 'x');
  const aSchermo = (bx, by) => ({ x: vista.x + (spostaX() + bx) * S(), y: vista.y + by * S() });
  const daSchermo = (x, y) => ({ x: (x - vista.x) / S() - spostaX(), y: (y - vista.y) / S() });

  /* ---- i gesti: quelli fatti qui e quelli che arrivano dalle pagine passano dagli stessi punti ---- */
  const dita = new Map(); let pizzico = null, partenza = null, ultimoTocco = 0, trascinando = false, mano = null;
  function giu(id, x, y, tipo, libero, tasto, zona) {
    dita.set(id, { x, y });
    if (dita.size === 2) {
      const [a, b] = [...dita.values()];
      pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: vista.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      partenza = null; trascinando = true; if (mano) lasciaFoglio(x, 0);
    } else if (dita.size === 1 && (libero || zona)) partenza = { x, y, vx: vista.x, vy: vista.y, t: performance.now(), tipo, tasto, zona, storia: [[x, performance.now()]] };
  }
  function muovi(id, x, y) {
    if (!dita.has(id)) return;
    dita.set(id, { x, y });
    if (pizzico && dita.size >= 2) {
      const [a, b] = [...dita.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      vista.x += mx - pizzico.mx; vista.y += my - pizzico.my; pizzico.mx = mx; pizzico.my = my;
      zoomA(pizzico.z * Math.hypot(a.x - b.x, a.y - b.y) / pizzico.d, mx, my);
      return;
    }
    if (!partenza) return;
    partenza.storia.push([x, performance.now()]); if (partenza.storia.length > 6) partenza.storia.shift();
    const dx = x - partenza.x, dy = y - partenza.y;
    if (mano) return trascinaFoglio(x, y);
    if (vista.z > 1.01 && !partenza.zona) {
      if (!trascinando && Math.hypot(dx, dy) > 5) { trascinando = true; scena.classList.add('trascina'); }
      if (trascinando) { vista.x = partenza.vx + dx; vista.y = partenza.vy + dy; limita(); applica(); }
      return;
    }
    /* prendere la pagina: un tratto in orizzontale, verso la piega */
    if (!trascinando && !girando && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      const b = daSchermo(partenza.x, partenza.y);
      if (b.x > PAG && dx < 0 && g < MAXG) prendiFoglio(g, 1, partenza.x, partenza.y);
      else if (b.x < PAG && dx > 0 && g > 0) prendiFoglio(g - 1, -1, partenza.x, partenza.y);
      if (mano) { trascinando = true; trascinaFoglio(x, y); }
    }
  }
  function su(id, x, y) {
    if (!dita.has(id)) return;
    dita.delete(id);
    if (dita.size < 2) pizzico = null;
    if (dita.size > 0) return;
    if (mano) { const st = partenza ? partenza.storia : [[x, performance.now()]]; const [x0, t0] = st[0]; const v = (x - x0) / Math.max(1, performance.now() - t0); lasciaFoglio(x, v); }
    else if (!trascinando && partenza) {
      const dx = x - partenza.x, dy = y - partenza.y;
      if (partenza.zona && Math.hypot(dx, dy) < 8) gira(partenza.zona === 'dx' ? 1 : -1);
      else if (partenza.tipo === 'touch' && Math.hypot(dx, dy) < 10 && !partenza.tasto) {
        const ora = performance.now();
        if (ora - ultimoTocco < 320) { zoomAnimato(vista.z > 1.3 ? 1 : 2.6, x, y); ultimoTocco = 0; } else ultimoTocco = ora;
      }
    }
    trascinando = false; partenza = null; scena.classList.remove('trascina');
  }

  /* ---- il foglio in mano ---- */
  function prendiFoglio(k, verso, x0, y0) {
    const x = fogli[k];
    girando = true; scena.classList.add('gira', 'trascina');
    gsap.killTweensOf(corsaFoglio); gsap.killTweensOf(x.f);
    preparaGiro(k, verso);
    /* tornando indietro, le pagine che si scoprono sono già finite */
    if (verso < 0) entraDoppia(g - 1, 'fine');
    /* il bordo del foglio segue il dito, alla distanza a cui lo si è preso */
    const spina = aSchermo(PAG, 0).x, largo = PAG * S();
    const bordo = spina + Math.cos(x.angolo * Math.PI / 180) * largo;
    const alto = aSchermo(0, ALTO / 2).y, mezzo = ALTO * S() / 2;
    mano = { k, verso, scarto: bordo - x0, spina, largo, piega: gsap.utils.clamp(-1, 1, (y0 - alto) / mezzo) * (verso > 0 ? -4 : 4), mandato: false };
  }
  function trascinaFoglio(x) {
    const m = mano, f = fogli[m.k];
    const c = gsap.utils.clamp(-1, 1, (x + m.scarto - m.spina) / m.largo);
    const a = -Math.acos(c) * 180 / Math.PI;
    posa(f, a, m.piega);
    if (!LEGGERO && m.verso > 0 && !m.mandato && a < -70) { m.mandato = true; entraDoppia(g + 1); }
  }
  function lasciaFoglio(x, v) {
    const m = mano; mano = null; scena.classList.remove('trascina');
    const a = fogli[m.k].angolo;
    const va = m.verso > 0 ? (a < -90 || v < -.45) : (a > -90 || v > .45);
    if (va) gira(m.verso, { da: a, daMano: true, piega: m.piega });
    else ricadi(m.k, m.verso, a);
  }

  function rotella(x, y, dy, dm, ctrl) { gsap.killTweensOf(corsa); zoomA(vista.z * Math.exp(-dy * (dm === 1 ? 16 : 1) * (ctrl ? 0.012 : 0.0022)), x, y); }
  function tasto(k) {
    if (k === 'ArrowRight' || k === 'PageDown') return gira(1);
    if (k === 'ArrowLeft' || k === 'PageUp') return gira(-1);
    const t = { '+': 'piu', '=': 'piu', '-': 'meno', '_': 'meno', '0': 'intera' }[k];
    if (t) comando(t);
  }
  const comando = (t) => zoomAnimato(t === 'intera' ? 1 : vista.z * (t === 'piu' ? 1.6 : 1 / 1.6));

  /* i gesti fatti sul libro (copertina, angoli, bordi) */
  scena.addEventListener('pointerdown', (e) => {
    /* gli angoli e la copertina: un tocco gira, un trascinamento prende il foglio */
    const zona = e.target.closest('.angolo--dx, #copertina') ? 'dx' : e.target.closest('.angolo--sx') ? 'sx' : null;
    giu('q' + e.pointerId, e.clientX, e.clientY, e.pointerType, true, !!zona, zona);
  });
  addEventListener('pointermove', (e) => muovi('q' + e.pointerId, e.clientX, e.clientY));
  addEventListener('pointerup', (e) => su('q' + e.pointerId, e.clientX, e.clientY));
  addEventListener('pointercancel', (e) => su('q' + e.pointerId, e.clientX, e.clientY));
  scena.addEventListener('wheel', (e) => { e.preventDefault(); rotella(e.clientX, e.clientY, e.deltaY, e.deltaMode, e.ctrlKey); }, { passive: false });
  scena.addEventListener('dblclick', (e) => { if (e.target.closest('#copertina, .angolo')) return; zoomAnimato(vista.z > 1.3 ? 1 : 2.6, e.clientX, e.clientY); });
  addEventListener('keydown', (e) => { if (['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown', '+', '=', '-', '_', '0'].includes(e.key)) { e.preventDefault(); tasto(e.key); } });

  /* l'angolo si solleva quando ci si passa sopra: si può prendere */
  const sbircia = (verso, su) => {
    if (girando || mano || RIDOTTO) return;
    const k = verso > 0 ? g : g - 1; const x = fogli[k]; if (!x) return;
    const a = su ? (verso > 0 ? -13 : -167) : (verso > 0 ? 0 : -180);
    const sotto = fogli[verso > 0 ? k + 1 : k - 1];
    gsap.to(corsaFoglio, { a, duration: su ? .5 : .4, ease: su ? 'back.out(2)' : 'power2.out', onStart: () => { corsaFoglio.a = x.angolo; x.f.style.zIndex = su ? 200 : x.f.style.zIndex; if (su && sotto) sotto.f.style.visibility = 'visible'; },
      onUpdate: () => posa(x, corsaFoglio.a, verso > 0 ? -3 : 3), onComplete: () => { if (!su && !girando) sistema(); } });
  };
  if (HOVER) {
    angoloDx.addEventListener('pointerenter', () => sbircia(1, true)); angoloDx.addEventListener('pointerleave', () => { if (!mano) sbircia(1, false); });
    angoloSx.addEventListener('pointerenter', () => sbircia(-1, true)); angoloSx.addEventListener('pointerleave', () => { if (!mano) sbircia(-1, false); });
  }

  /* i gesti che arrivano dalle pagine: le coordinate sono della pagina; dopo il primo tocco si usano quelle dello
     schermo, che non cambiano quando il foglio ruota */
  const scarti = new Map();
  addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.artbook) return;
    const y = facce().find((x) => x.iframe && x.iframe.contentWindow === e.source);
    if (!y) return;
    const base = (px, py) => aSchermo((y.lato === 'dx' ? PAG : 0) + px, py);
    const id = 'f' + m.id;
    switch (m.tipo) {
      case 'pronta': y.pronta = true; if (LEGGERO) { partiInsieme(); break; } if (y.stato) y.iframe.contentWindow.postMessage({ artbook: true, comando: y.stato }, '*'); if (y.coda) { const c = y.coda; y.coda = null; y.iframe.contentWindow.postMessage({ artbook: true, comando: c }, '*'); } break;
      case 'vai': { const d = window.ARTBOOK_DOPPIA(y.contenuto); if (d) vaiA(gsap.utils.clamp(0, MAXG, g + Math.sign(m.passo) * Math.ceil(Math.abs(m.passo) / 2))); break; }
      case 'vaiA': { const d = window.ARTBOOK_DOPPIA(m.pagina); if (d) vaiA(d.giri); break; }
      case 'tasto': tasto(m.key); break;
      case 'wheel': { const p = base(m.x, m.y); rotella(p.x, p.y, m.dy, m.dm, m.ctrl); break; }
      case 'dblclick': { const p = base(m.x, m.y); zoomAnimato(vista.z > 1.3 ? 1 : 2.6, p.x, p.y); break; }
      case 'pointerdown': { const p = base(m.x, m.y); scarti.set(id, { x: p.x - m.sx, y: p.y - m.sy }); giu(id, p.x, p.y, m.pt, m.libero, m.tasto, null); break; }
      case 'pointermove': { const s = scarti.get(id); if (s) muovi(id, m.sx + s.x, m.sy + s.y); break; }
      case 'pointerup': case 'pointercancel': { const s = scarti.get(id); if (s) su(id, m.sx + s.x, m.sy + s.y); scarti.delete(id); break; }
    }
  });

  /* ---- i comandi intorno ---- */
  document.querySelector('.barra--zoom').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) comando(b.dataset.zoom); });
  document.querySelector('.barra--nav').addEventListener('click', (e) => { const a = e.target.closest('[data-vai]'); if (!a) return; e.preventDefault(); gira(+a.dataset.vai); });
  $('#apri').addEventListener('click', () => gira(1));
  /* a libro chiuso: si ricomincia dalla copertina, senza risfogliare tutto */
  $('#daccapo').addEventListener('click', () => {
    if (girando) return;
    gsap.timeline().to(libro, { autoAlpha: 0, y: 20, duration: .45, ease: 'power2.in' })
      .add(() => { g = 0; sistema(); aggiorna(); })
      .to(libro, { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out' });
  });
  gsap.to('.aiuto', { autoAlpha: 0, duration: .8, delay: 7 });

  /* ---- la copertina: si piega verso il puntatore, un lucido la segue ---- */
  const cop = $('#copertina'), lucido = $('#lucido');
  let viva = false;
  function copertinaViva(si) { viva = si; if (!si) { gsap.to(cop, { rotationY: 0, rotationX: 0, duration: .4 }); gsap.to(lucido, { opacity: 0, duration: .3 }); } }
  if (HOVER && !RIDOTTO) {
    cop.addEventListener('pointermove', (e) => {
      if (!viva || girando) return;
      const r = cop.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      gsap.to(cop, { rotationY: (px - .5) * 6, rotationX: -(py - .5) * 5, duration: .6, ease: 'power3.out' });
      lucido.style.setProperty('--lx', px * 100 + '%'); lucido.style.setProperty('--ly', py * 100 + '%');
      gsap.to(lucido, { opacity: .55, duration: .3 });
    });
    cop.addEventListener('pointerleave', () => { gsap.to(cop, { rotationY: 0, rotationX: 0, duration: .9, ease: 'elastic.out(1, .5)' }); gsap.to(lucido, { opacity: 0, duration: .4 }); });
  }

  /* l'indirizzo cambiato a mano (o un link a una pagina): il libro ci va sfogliando */
  addEventListener('hashchange', () => { const n = daAncora(); if (n !== g && !girando) vaiA(n); });

  /* ---- si comincia ---- */
  sistema(); aggiorna();
  const tl = gsap.timeline();
  if (g === 0 && !RIDOTTO) {
    tl.from(libro, { autoAlpha: 0, duration: .5 }, 0)
      .from(cop, { y: 60, rotationX: 18, scale: .94, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.out' }, 0)
      .from('#apri', { y: 30, autoAlpha: 0, duration: .8, ease: 'back.out(1.6)' }, .7)
      .to('#riflesso', { backgroundPosition: '-30% 0', duration: 1.2, ease: 'power2.inOut' }, .9);
  } else {
    tl.from(libro, { autoAlpha: 0, y: 20, duration: .6, ease: 'power2.out' }, 0);
    entraDoppia(g);
  }
  requestAnimationFrame(() => { window.pronta = true; });
  window.LIBRO = { gira, vaiA, get g() { return g; }, get girando() { return girando; } };
})();
