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

## The components (chapter)

- `the-components/` and `six-departments/`: the twelve most loved components pinned up on black, and the six departments with symbols that move.
- `on-the-bench/` and `how-they-move/`: the notched tab bar and the button menu, live, and their real frames.
- `how-the-card-turns/` and `the-card-and-the-ticket/`: the holographic card and the ticket to tear, frames and live.

## The journal (chapter)

- `the-journal/` and `how-we-take-a-site-apart/`: the homes of the sites pinned up, and the method of every article.
- `hayler/` and `the-column-shutter/`: the site we took the shutter from, its palette and the shutter live.
- `crav-burgers/` and `the-burger-stack/`: the burger that stacks itself, its palette, its award and the loader live.

## Make it yours (chapter)

- `make-it-yours/` and `a-playground/`: how the Playground reads the code, and the loader's real values as knobs that rewrite the code and rebuild the mark.
- `eight-kinds-of-site/` and `a-shop-in-order/`: the eight packages, and the e-commerce one walked from the door to the stores on the map.

## Objects and Animo (chapter)

- `objects-and-animo/` and `the-drop-agent/`: the 3D objects, and the drop agent live in Three.js with its four animations.
- `animo/` and `how-animo-understands/`: Animo, who breathes, follows the pointer and hops; and how he understands a question.

## The studio and the end

- `the-studio/` and `the-rules/`: the day of the studio on a dial, and the rules pinned above the desk.
- `the-end/colophon/` and `the-end/`: the colophon with the width axis to move, and the last page. Turning it closes the book on the back cover, with Read it again.

`index.html` is the book, open on two pages like a real one: each leaf has a front (a right page) and a back (the left page of the next spread) and turns on the gutter in 3D, with the bend, the light and the shadow on the pages below. Closed, only the cover shows, in the middle; opened, the book slides into place and the endpaper is behind the cover. Turn a page with the arrows, the keys, a click on its corner, or by taking the page and dragging it: the leaf follows the hand, and let go halfway it finishes turning or falls back. The book fits the screen and zooms (scroll, pinch, double-click, + and -); `#the-letters` opens it on that spread. Some spreads share something across the gutter (`comune/ponti.js`): the loader's light and the gem's flight on Born in the dark and The letters, the site's staircase under The shutter and Three skins. A page opened on its own goes to the book; add `?fermo` for the still version, ready to print (210 x 292 mm).

`comune/` holds what the pages share: `pagine.js` (the order and the leaves), `ponti.js` (what crosses the gutter), `libro.js` (the book: fit, zoom, turning), `artbook.css`, `artbook.js` (each page: waiting for its turn, hand drawing with Rough.js, the real mark), fonts and libraries.

Fonts: Mona Sans, JetBrains Mono, Reenie Beanie, Covered By Your Grace (SIL Open Font License). Libraries: GSAP, Rough.js, Three.js (in the live 3D demo).
