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
};
