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
};
