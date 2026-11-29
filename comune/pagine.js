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
];
/* I fogli del libro, come in un libro vero: il davanti è una pagina destra, il dietro la pagina sinistra della
   doppia pagina dopo. 'risguardo' è il retro della copertina, petrolio coi rombi stampati.
   Le doppie pagine: [risguardo | The mark], [Born in the dark | The letters], [The shutter | Three skins],
   [Petrol and tungsten | The pill], [The library | Eleven families], [The rearing ribbon | How the ribbon works],
   [How the ink works | Ink that reveals]. */
window.ARTBOOK_FOGLI = [
  { fronte: 0, retro: 'risguardo' },
  { fronte: 1, retro: 2 },
  { fronte: 3, retro: 4 },
  { fronte: 5, retro: 6 },
  { fronte: 7, retro: 8 },
  { fronte: 9, retro: 10 },
  { fronte: 11, retro: 12 },
  { fronte: 13, retro: 'risguardo' },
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
