/* I ponti: quello che passa sopra la piega e continua sull'altra pagina di una doppia.
   Ogni ponte lo disegnano tutte e due le pagine, nelle coordinate della doppia (1588 x 1104, la piega a x 794):
   la pagina di destra lo vede spostato di una pagina. Le due pagine entrano nello stesso istante, quindi i loro
   ponti si muovono insieme. La chiave è "pagina sinistra-pagina destra" (i numeri di pagine.js). */
window.ARTBOOK_PONTI = {
  /* Born in the dark | The letters: il buio continua da una pagina all'altra, la luce anamorfica del caricamento
     le attraversa tutte e due, e il pennarello segue il rombo che vola dalla foto alla parola */
  '2-3'(f, tl, { AB }) {
    const { el, penne } = AB;
    const defs = el('defs', {}, f.s);
    const lg = el('linearGradient', { id: 'ponte-luce', x1: '0', x2: '1' }, defs);
    [['0', 0], ['.18', .55], ['.42', .8], ['.5', .95], ['.58', .8], ['.82', .55], ['1', 0]].forEach(([o, a]) => el('stop', { offset: o, 'stop-color': '#ffd9b0', 'stop-opacity': a }, lg));
    const sf = el('filter', { id: 'ponte-sfoca', x: '-10%', y: '-200%', width: '120%', height: '500%' }, defs);
    el('feGaussianBlur', { stdDeviation: '5' }, sf);
    const raggio = el('g', {}, f.s);
    el('rect', { x: 300, y: 267, width: 1288, height: 2, fill: 'url(#ponte-luce)' }, raggio);
    el('rect', { x: 300, y: 259, width: 1288, height: 18, fill: 'url(#ponte-luce)', opacity: .35, filter: 'url(#ponte-sfoca)' }, raggio);
    tl.fromTo(raggio, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, svgOrigin: '794 268', duration: 1.6, ease: 'expo.out' }, 1.1);
    /* la luce respira insieme sulle due pagine */
    tl.add(() => gsap.to(raggio, { opacity: .55, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }), 2.8);
    f.freccia([[606, 146], [690, 92], [794, 78], [884, 100], [934, 168]], { ...penne.marcatore, strokeWidth: 1.6, roughness: 1.4, seed: 77 }, 2.3);
    f.nota(586, 6, 'and then it flies to the next page', 'pennarello', -1.5, 2.5, 19, '#ffb27a');
  },

  /* The shutter | Three skins: in fondo alle due pagine la scalinata del sito, le stesse quattro colonne
     (22, 18, 38 e 22 per cento, qui della doppia), ferme a metà del loro giro: la larga per prima */
  '4-5'(f, tl, { AB }) {
    const { el, $$ } = AB;
    const BORDI = [0, 349.36, 635.2, 1238.64, 1588];
    const ALTI = [64, 18, 76, 40];
    const ORDINE = [2, 0, 3, 1];
    /* ogni colonna è un rettangolo che cresce dal fondo: si anima l'altezza, non la scala */
    const col = [0, 1, 2, 3].map((i) => {
      const r = el('rect', { x: BORDI[i], width: BORDI[i + 1] - BORDI[i] + .5, fill: '#072a29' }, f.s);
      const l = el('rect', { x: BORDI[i], width: BORDI[i + 1] - BORDI[i] + .5, height: 1, fill: '#1c817b', opacity: .6 }, f.s);
      const c = { h: 0, r, l, set() { r.setAttribute('y', 1104 - c.h); r.setAttribute('height', Math.max(0, c.h)); l.setAttribute('y', 1104 - c.h); l.setAttribute('opacity', c.h > 1 ? .6 : 0); } };
      c.set(); return c;
    });
    const inOrdine = ORDINE.map((i) => col[i]);
    tl.to(inOrdine, { h: (k) => ALTI[ORDINE[k]], duration: 1.0, ease: 'expo.out', stagger: .14, onUpdate() { this.targets().forEach((c) => c.set()); } }, 1.3);
    /* poi la scalinata respira: le colonne salgono e scendono a turno, sulle due pagine insieme (la larga resta, sotto la scritta) */
    const ALTRI = [30, 70, 76, 20];
    tl.add(() => gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.4, defaults: { ease: 'expo.inOut', duration: 1.1 } })
      .to(inOrdine, { h: (k) => ALTRI[ORDINE[k]], stagger: .12, onUpdate() { this.targets().forEach((c) => c.set()); } }, 1.2), 2.6);
    f.nota(668, 1034, 'the staircase between dark and light sections: the same four columns', 'penna', -1, 2.6, 18, '#cfebe5');
    /* i piedi della pagina si leggono anche sopra le colonne */
    $$('.piede').forEach((p) => { p.style.color = '#ece4d6'; p.style.mixBlendMode = 'difference'; p.style.zIndex = 31; });
  },

  /* The library | Eleven families: il numero della libreria scritto a mano, sopra la piega */
  '8-9'(f, tl, { AB }) {
    const { el, penne } = AB;
    const t = el('text', { x: 548, y: 372, 'font-family': 'Mona Sans', 'font-weight': 740, 'font-size': 168, 'letter-spacing': -7,
      fill: 'none', stroke: '#ff8a3d', 'stroke-width': 2.2, 'stroke-linejoin': 'round', style: 'font-stretch:118%' }, f.s);
    t.textContent = '1000+';
    const L = 2600;
    t.style.strokeDasharray = L;
    tl.fromTo(t, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.4, ease: 'power1.inOut' }, 1.2);
    f.nota(820, 392, 'and counting, every one from scratch', 'pennarello', -2, 2.9, 19);
    f.freccia([[812, 402], [782, 398], [760, 380]], { ...penne.marcatore, strokeWidth: 1.4 }, 3.0);
  },

  /* The rearing ribbon | How the ribbon works: dalla demo viva ai suoi fotogrammi */
  '10-11'(f, tl, { AB }) {
    const { penne } = AB;
    f.freccia([[640, 262], [740, 232], [834, 252], [892, 312]], { ...penne.marcatore, stroke: '#ff8a3d', strokeWidth: 1.8, roughness: 1.3, seed: 81 }, 1.6);
    f.nota(600, 196, 'the same piece, frame by frame', 'pennarello', -2, 1.8, 20, '#ff8a3d');
  },

  /* How the ink works | Ink that reveals: una macchia d'inchiostro passa dalla carta alla demo vera */
  '12-13'(f, tl, { AB }) {
    const { el } = AB;
    /* una macchia morbida, uguale nelle due pagine: il rumore è fatto coi seni, senza caso */
    const macchia = (cx, cy, r, fase) => {
      const n = 14, pts = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, k = r * (1 + .22 * Math.sin(i * 2.3 + fase) + .12 * Math.sin(i * 5.1 + fase * 1.7));
        pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k * .82]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      return d + 'Z';
    };
    const g = el('g', {}, f.s);
    const grande = el('path', { d: macchia(794, 792, 58, 0), fill: '#101010' }, g);
    const gocce = [[712, 760, 9], [738, 846, 6], [872, 744, 11], [902, 826, 7], [680, 812, 4], [930, 784, 5]].map(([x, y, r], i) => el('path', { d: macchia(x, y, r, i), fill: '#101010' }, g));
    tl.fromTo(grande, { scale: 0 }, { scale: 1, svgOrigin: '794 792', duration: 1.6, ease: 'expo.out' }, 1.4)
      .fromTo(gocce, { scale: 0 }, { scale: 1, transformOrigin: '50% 50%', duration: .8, ease: 'back.out(2)', stagger: .08 }, 1.6);
    /* poi respira, piano, sulle due pagine insieme */
    tl.add(() => gsap.to(grande, { attr: { d: macchia(794, 792, 60, 1.4) }, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }), 3.0);
    f.nota(470, 754, 'it leaks onto the facing page', 'penna', -1.5, 2.6, 17);
  },

  /* The components | Six departments: il timbro del collaudo, battuto sopra la piega */
  '14-15'(f, tl, { AB }) {
    const { el, html, penne } = AB;
    const g = el('g', { transform: 'rotate(-6 800 362)' }, f.s);
    const t1 = f.rc.rectangle(560, 324, 480, 76, { stroke: '#ff8a3d', strokeWidth: 2.2, roughness: 1.2, seed: 61 });
    const t2 = f.rc.rectangle(568, 332, 464, 60, { stroke: '#ff8a3d', strokeWidth: 1, roughness: 1.4, seed: 62 });
    g.appendChild(t1); g.appendChild(t2);
    const fo = el('foreignObject', { x: 572, y: 340, width: 456, height: 46 }, g);
    html('div', '', fo, 'Tested with a keyboard, a finger,<br>reduced motion and Safari on iPhone').style.cssText = "font:700 15px/1.15 'Mona Sans';font-stretch:118%;color:#ff8a3d;text-align:center;letter-spacing:-.01em";
    tl.fromTo(g, { scale: 1.5, opacity: 0 }, { scale: 1, opacity: .9, svgOrigin: '800 362', duration: .45, ease: 'back.out(2.6)' }, 2.1);
  },

  /* On the bench | How they move: le cose al centro si misurano due volte */
  '16-17'(f, tl, { AB }) {
    const { el, penne } = AB;
    const guida = el('line', { x1: 40, x2: 1550, y1: 576, y2: 576, stroke: '#f26a1f', 'stroke-width': 1, 'stroke-dasharray': '6 5' }, f.s);
    [[397, 423], [397, 798]].forEach(([x, y], i) => {
      const c = el('g', {}, f.s);
      el('line', { x1: x - 18, x2: x + 18, y1: y, y2: y, stroke: '#f26a1f', 'stroke-width': 1.2 }, c);
      el('line', { x1: x, x2: x, y1: y - 18, y2: y + 18, stroke: '#f26a1f', 'stroke-width': 1.2 }, c);
      el('circle', { cx: x, cy: y, r: 9, fill: 'none', stroke: '#f26a1f', 'stroke-width': 1 }, c);
      tl.from(c, { scale: 0, opacity: 0, svgOrigin: `${x} ${y}`, duration: .5, ease: 'back.out(2.4)' }, 2.0 + i * .15);
    });
    tl.fromTo(guida, { attr: { x2: 40 } }, { attr: { x2: 1550 }, duration: 1.2, ease: 'power2.inOut' }, 1.6);
    f.nota(830, 582, 'what sits in the middle is measured twice, within 1.5 px', 'penna', -1, 2.4, 17, '#c2410c');
  },

  /* How the card turns | The card and the ticket: la lamina olografica esce dalla carta e passa sopra la piega */
  '18-19'(f, tl, { AB }) {
    const { el } = AB;
    const defs = el('defs', {}, f.s);
    const lg = el('linearGradient', { id: 'lamina', gradientUnits: 'userSpaceOnUse', x1: 560, x2: 1060, y1: 0, y2: 0 }, defs);
    ['#ff6ec7', '#ffd36e', '#7cf2c4', '#6ec3ff', '#b07cff', '#ff6ec7'].forEach((c, i) => el('stop', { offset: i / 5, 'stop-color': c }, lg));
    const nastro = el('path', { d: 'M560 286 C640 250 720 300 800 270 S960 240 1060 280', fill: 'none', stroke: 'url(#lamina)', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .85 }, f.s);
    const L = 560; nastro.style.strokeDasharray = L;
    tl.fromTo(nastro, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 1.6);
    /* la lamina scorre, come quando la carta si inclina */
    tl.add(() => gsap.to(lg, { attr: { x1: 760, x2: 1260 }, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }), 3.0);
    f.nota(580, 300, 'the foil, out of the card', 'pennarello', -2, 2.6, 18);
  },

  /* The journal | How we take a site apart: le palette vere dei siti, una striscia attaccata sopra la piega */
  '20-21'(f, tl, { AB }) {
    const { el } = AB;
    const COL = ['#F7F7F7', '#000000', '#B880FF', '#F5E3CD', '#F91814', '#FFD750', '#EF6F2E', '#4C0016', '#FFFFFF', '#171717', '#737373', '#FF633D', '#D5312F', '#919E44', '#BEC1CA'];
    const g = el('g', { transform: 'rotate(-1.5 800 56)' }, f.s);
    el('rect', { x: 420, y: 30, width: 760, height: 52, fill: '#f7f3ea' }, g);
    const chip = COL.map((c, i) => el('rect', { x: 428 + i * 50, y: 37, width: 44, height: 38, fill: c, stroke: 'rgba(0,0,0,.08)' }, g));
    el('rect', { x: 760, y: 24, width: 80, height: 18, fill: 'rgba(236,226,196,.75)' }, g);
    tl.from(g, { y: -40, opacity: 0, duration: .8, ease: 'back.out(1.6)' }, 1.3)
      .from(chip, { scaleY: 0, transformOrigin: '50% 0%', duration: .4, stagger: .04, ease: 'back.out(2)' }, 1.7);
    f.nota(440, 90, 'Hayler, Crav, 197 Historias, bleibtgleich: their own colours', 'penna', -1, 2.4, 16, '#ffb27a');
  },

  /* Hayler | The column shutter: la scalinata nel lilla di Hayler, quello che abbiamo lasciato */
  '22-23'(f, tl, { AB }) {
    const { el, $$ } = AB;
    const BORDI = [0, 349.36, 635.2, 1238.64, 1588], ALTI = [34, 14, 44, 24], ORDINE = [2, 0, 3, 1];
    const col = [0, 1, 2, 3].map((i) => {
      const r = el('rect', { x: BORDI[i], width: BORDI[i + 1] - BORDI[i] + .5, fill: '#B880FF' }, f.s);
      const c = { h: 0, set() { r.setAttribute('y', 1104 - c.h); r.setAttribute('height', Math.max(0, c.h)); } }; c.set(); return c;
    });
    const inOrdine = ORDINE.map((i) => col[i]);
    tl.to(inOrdine, { h: (k) => ALTI[ORDINE[k]], duration: 1.0, ease: 'expo.out', stagger: .05, onUpdate() { this.targets().forEach((c) => c.set()); } }, 1.4);
    tl.add(() => gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.6 }).to(inOrdine, { h: (k) => [20, 30, 44, 10][ORDINE[k]], duration: 1, ease: 'expo.inOut', stagger: .05, onUpdate() { this.targets().forEach((c) => c.set()); } }), 2.8);
    f.nota(660, 1068, 'their lilac, and the order: the wide one first', 'penna', -1, 2.4, 17, '#ffffff');
    $$('.piede').forEach((p) => { p.style.color = '#ece4d6'; p.style.mixBlendMode = 'difference'; p.style.zIndex = 31; });
  },

  /* Crav Burgers | The burger stack: la corda degli ingredienti passa da una pagina all'altra e dondola */
  '24-25'(f, tl, { AB }) {
    const { el } = AB;
    const corda = el('path', { d: 'M640 300 C700 250 760 300 800 268 S920 220 1010 250', fill: 'none', stroke: '#4C0016', 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }, f.s);
    const PEZZI = [[660, 282, '#F91814', 11], [706, 268, '#7cbf4a', 9], [752, 284, '#FFD750', 10], [800, 268, '#EF6F2E', 12], [850, 246, '#F91814', 9], [900, 236, '#7cbf4a', 10], [950, 240, '#FFD750', 8], [1000, 250, '#4C0016', 9]];
    const pezzi = PEZZI.map(([x, y, c, r], i) => {
      const g = el('g', {}, f.s);
      if (i % 3 === 1) el('path', { d: `M${x - r} ${y} q${r / 2} ${-r} ${r} 0 q${r / 2} ${r} ${r} 0`, fill: c, stroke: '#4C0016', 'stroke-width': 1.2 }, g);
      else { el('circle', { cx: x, cy: y, r, fill: c, stroke: '#4C0016', 'stroke-width': 1.2 }, g); el('circle', { cx: x - r * .3, cy: y - r * .3, r: r * .25, fill: 'rgba(255,255,255,.5)' }, g); }
      return g;
    });
    const L = 500; corda.style.strokeDashoffset = L;
    tl.fromTo(corda, { opacity: 0 }, { opacity: 1, duration: .6 }, 1.5)
      .from(pezzi, { y: -60, opacity: 0, duration: .7, ease: 'bounce.out', stagger: .07 }, 1.6);
    /* dondola piano, sulle due pagine insieme */
    tl.add(() => pezzi.forEach((p, i) => gsap.to(p, { y: Math.sin(i) * 6 + 5, rotation: (i % 2 ? 8 : -8), transformOrigin: '50% 0%', duration: 1.6 + (i % 3) * .3, ease: 'sine.inOut', yoyo: true, repeat: -1 })), 2.8);
    f.nota(816, 192, 'the ingredient rope, across the gutter', 'pennarello', -2, 2.3, 18, '#c2410c');
  },
};
