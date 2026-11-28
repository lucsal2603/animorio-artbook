/* Le pagine del libro, in ordine: [indirizzo, nome, colore del foglio].
   Ogni pagina resta anche un file a sé (con ?fermo è la versione ferma da stampare). */
window.ARTBOOK_PAGINE = [
  ['', 'Cover', '#e9e3d7'],
  ['the-mark/', 'The mark', '#041b1a'],
  ['the-mark/born-in-the-dark/', 'Born in the dark', '#ece4d6'],
  ['the-mark/the-letters/', 'The letters', '#ece4d6'],
  ['the-mark/the-shutter/', 'The shutter', '#ece4d6'],
  ['the-mark/three-skins/', 'Three skins', '#ece4d6'],
  ['the-mark/petrol-and-tungsten/', 'Petrol and tungsten', '#ece4d6'],
  ['the-mark/the-pill/', 'The pill', '#ece4d6'],
];
/* I fogli del libro, come in un libro vero: il davanti è una pagina destra, il dietro la pagina sinistra della
   doppia pagina dopo. 'risguardo' è il retro della copertina, petrolio coi rombi stampati.
   Le doppie pagine: [risguardo | The mark], [Born in the dark | The letters], [The shutter | Three skins],
   [Petrol and tungsten | The pill]. */
window.ARTBOOK_FOGLI = [
  { fronte: 0, retro: 'risguardo' },
  { fronte: 1, retro: 2 },
  { fronte: 3, retro: 4 },
  { fronte: 5, retro: 6 },
  { fronte: 7, retro: 'risguardo' },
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
