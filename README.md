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

## The library (chapter)

- `the-library/`: the chapter opener, the twelve most loved animations on a light table, with a loupe.
- `the-library/eleven-families/`: the families and their shapes, each moving the way its family does.
- `the-library/the-rearing-ribbon/` and `how-the-ribbon-works/`: the real demo, live, and how it is made (real frames, the rooms, knobs that move the sketch).
- `the-library/how-the-ink-works/` and `ink-that-reveals/`: how the WebGL ink works, and the real demo, live.

The two live demos are copies of the library's own (`demo/`); frames and posters are in `the-library/immagini/`.

`index.html` is the book, open on two pages like a real one: each leaf has a front (a right page) and a back (the left page of the next spread) and turns on the gutter in 3D, with the bend, the light and the shadow on the pages below. Closed, only the cover shows, in the middle; opened, the book slides into place and the endpaper is behind the cover. Turn a page with the arrows, the keys, a click on its corner, or by taking the page and dragging it: the leaf follows the hand, and let go halfway it finishes turning or falls back. The book fits the screen and zooms (scroll, pinch, double-click, + and -); `#the-letters` opens it on that spread. Some spreads share something across the gutter (`comune/ponti.js`): the loader's light and the gem's flight on Born in the dark and The letters, the site's staircase under The shutter and Three skins. A page opened on its own goes to the book; add `?fermo` for the still version, ready to print (210 x 292 mm).

`comune/` holds what the pages share: `pagine.js` (the order and the leaves), `ponti.js` (what crosses the gutter), `libro.js` (the book: fit, zoom, turning), `artbook.css`, `artbook.js` (each page: waiting for its turn, hand drawing with Rough.js, the real mark), fonts and libraries.

Fonts: Mona Sans, JetBrains Mono, Reenie Beanie, Covered By Your Grace (SIL Open Font License). Libraries: GSAP, Rough.js.
