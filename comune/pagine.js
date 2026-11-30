/* Le pagine del libro, in ordine: [indirizzo, nome, colore del foglio, capitolo].
   Ogni pagina resta anche un file a sé (con ?fermo è la versione ferma da stampare). */
window.ARTBOOK_PAGINE = [
  ['', 'Cover', '#e9e3d7', ''],
  ['the-mark/', 'The mark', '#041b1a', 'The mark'],
  ['the-mark/born-in-the-dark/', 'Born in the dark', '#ece4d6', 'The mark'],
  ['the-mark/the-letters/', 'The letters', '#ece4d6', 'The mark'],
  ['the-mark/the-shutter/', 'The shutter', '#ece4d6', 'The mark'],
  ['the-mark/three-skins/', 'Three skins', '#ece4d6', 'The mark'],
  ['the-mark/petrol-and-tungsten/', 'Petrol and tungsten', '#ece4d6', 'The mark'],
  ['the-mark/the-pill/', 'The pill', '#ece4d6', 'The mark'],
  ['the-library/', 'The library', '#0b0a08', 'The library'],
  ['the-library/eleven-families/', 'Eleven families', '#ece4d6', 'The library'],
  ['the-library/the-rearing-ribbon/', 'The rearing ribbon', '#111111', 'The library'],
  ['the-library/how-the-ribbon-works/', 'How the ribbon works', '#ece4d6', 'The library'],
  ['the-library/how-the-ink-works/', 'How the ink works', '#ece4d6', 'The library'],
  ['the-library/ink-that-reveals/', 'Ink that reveals', '#f3f1ec', 'The library'],
  ['the-components/', 'The components', '#000000', 'The components'],
  ['the-components/six-departments/', 'Six departments', '#ece4d6', 'The components'],
  ['the-components/on-the-bench/', 'On the bench', '#ece4d6', 'The components'],
  ['the-components/how-they-move/', 'How they move', '#ece4d6', 'The components'],
  ['the-components/how-the-card-turns/', 'How the card turns', '#ece4d6', 'The components'],
  ['the-components/the-card-and-the-ticket/', 'The card and the ticket', '#ece4d6', 'The components'],
  ['the-journal/', 'The journal', '#0b0a08', 'The journal'],
  ['the-journal/how-we-take-a-site-apart/', 'How we take a site apart', '#ece4d6', 'The journal'],
  ['the-journal/hayler/', 'Hayler', '#f7f7f7', 'The journal'],
  ['the-journal/the-column-shutter/', 'The column shutter', '#ece4d6', 'The journal'],
  ['the-journal/crav-burgers/', 'Crav Burgers', '#f5e3cd', 'The journal'],
  ['the-journal/the-burger-stack/', 'The burger stack', '#ece4d6', 'The journal'],
  ['make-it-yours/', 'Make it yours', '#ece4d6', 'Make it yours'],
  ['make-it-yours/a-playground/', 'A playground', '#ece4d6', 'Make it yours'],
  ['make-it-yours/eight-kinds-of-site/', 'Eight kinds of site', '#ece4d6', 'Make it yours'],
  ['make-it-yours/a-shop-in-order/', 'A shop, in order', '#ece4d6', 'Make it yours'],
  ['objects-and-animo/', 'Objects', '#0b0a08', 'Objects and Animo'],
  ['objects-and-animo/the-drop-agent/', 'The drop agent', '#ece4d6', 'Objects and Animo'],
  ['objects-and-animo/animo/', 'Animo', '#072a29', 'Objects and Animo'],
  ['objects-and-animo/how-animo-understands/', 'How Animo understands', '#ece4d6', 'Objects and Animo'],
  ['the-studio/', 'The studio', '#ece4d6', 'The studio'],
  ['the-studio/the-rules/', 'The rules', '#ece4d6', 'The studio'],
  ['the-end/colophon/', 'Colophon', '#ece4d6', 'The end'],
  ['the-end/', 'The end', '#041b1a', 'The end'],
];
/* I fogli del libro, come in un libro vero: il davanti è una pagina destra, il dietro la pagina sinistra della
   doppia pagina dopo. 'risguardo' è il retro della copertina, petrolio coi rombi stampati.
   Le doppie pagine: [risguardo | The mark], [Born in the dark | The letters], [The shutter | Three skins],
   [Petrol and tungsten | The pill], [The library | Eleven families], [The rearing ribbon | How the ribbon works],
   [How the ink works | Ink that reveals], [The components | Six departments], [On the bench | How they move],
   [How the card turns | The card and the ticket], [The journal | How we take a site apart],
   [Hayler | The column shutter], [Crav Burgers | The burger stack], [Make it yours | A playground],
   [Eight kinds of site | A shop, in order], [Objects | The drop agent], [Animo | How Animo understands],
   [The studio | The rules], [Colophon | The end], e chiuso: la quarta di copertina. */
window.ARTBOOK_FOGLI = [
  { fronte: 0, retro: 'risguardo' },
  { fronte: 1, retro: 2 },
  { fronte: 3, retro: 4 },
  { fronte: 5, retro: 6 },
  { fronte: 7, retro: 8 },
  { fronte: 9, retro: 10 },
  { fronte: 11, retro: 12 },
  { fronte: 13, retro: 14 },
  { fronte: 15, retro: 16 },
  { fronte: 17, retro: 18 },
  { fronte: 19, retro: 20 },
  { fronte: 21, retro: 22 },
  { fronte: 23, retro: 24 },
  { fronte: 25, retro: 26 },
  { fronte: 27, retro: 28 },
  { fronte: 29, retro: 30 },
  { fronte: 31, retro: 32 },
  { fronte: 33, retro: 34 },
  { fronte: 35, retro: 36 },
  /* l'ultimo foglio: girato, il libro si chiude e mostra la quarta di copertina */
  { fronte: 37, retro: 'quarta' },
];
/* la doppia pagina in cui sta una pagina: [sinistra, destra] (numeri delle pagine, o 'risguardo') */
window.ARTBOOK_DOPPIA = (p) => {
  const F = window.ARTBOOK_FOGLI;
  for (let k = 0; k < F.length; k++) {
    if (F[k].fronte === p) return { sx: k > 0 ? F[k - 1].retro : null, dx: p, lato: 'dx', giri: k };
    if (F[k].retro === p) return { sx: p, dx: F[k + 1] ? F[k + 1].fronte : null, lato: 'sx', giri: k + 1 };
  }
  return null;
};
/* il nome della pagina nell'indirizzo del libro: #the-letters */
window.ARTBOOK_ANCORA = (p) => (p ? p.replace(/\/$/, '').split('/').pop() : '');
