# Animorio, the artbook

The Art of Digital Motion. An animated digital artbook: every page enters like the site, shows real animations you can play with, and keeps the sketches, notes and unpublished drafts behind them.

## The mark (chapter)

- `index.html`: the cover. It opens the book.
- `the-mark/`: the chapter opener.
- `the-mark/born-in-the-dark/`: the home loader, live, with the film strip to scrub it.
- `the-mark/the-letters/`: the word that leaves from the wake of the gem, with a ruler of keyframes.
- `the-mark/the-shutter/`: the four columns that open every page, to try.
- `the-mark/three-skins/`: the everyday mark, the Halloween pumpkin and the Christmas bauble.
- `the-mark/petrol-and-tungsten/`: the palette, with contrast measured live.
- `the-mark/the-pill/`: the elastic button, with the square key that went away.

`index.html` is the book: every page is a leaf (an isolated iframe) that turns on the spine in 3D, with the bend, the light and the shadow on the leaf below; the cover opens like a hardback, with the endpaper behind it. The book fits the screen and zooms (scroll, pinch, double-click, + and -). Arrows, keys or a swipe turn the page; `#the-letters` opens the book on that page. A page opened on its own goes to the book; add `?fermo` for the still version, ready to print (210 x 292 mm).

`comune/` holds what the pages share: `pagine.js` (the order), `libro.js` (the book: fit, zoom, turning), `artbook.css`, `artbook.js` (each page: waiting for its turn, hand drawing with Rough.js, the real mark), fonts and libraries.

Fonts: Mona Sans, JetBrains Mono, Reenie Beanie, Covered By Your Grace (SIL Open Font License). Libraries: GSAP, Rough.js.
