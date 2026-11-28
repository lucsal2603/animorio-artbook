/* Le pagine del libro, in ordine: [indirizzo, nome, colore del foglio].
   Il libro (index.html con comune/libro.js) le carica come fogli che si girano; ogni pagina resta anche un file a sé
   (con ?fermo è la versione ferma da stampare). */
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
/* il nome della pagina nell'indirizzo del libro: #the-letters */
window.ARTBOOK_ANCORA = (p) => (p ? p.replace(/\/$/, '').split('/').pop() : '');
