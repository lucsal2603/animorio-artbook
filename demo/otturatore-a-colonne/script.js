/* Otturatore a colonne
   Un solo gesto per il caricamento e per i passaggi fra pagine: quattro colonne di larghezze
   diverse cadono dall'alto in un ordine sparso (la più larga per prima), la pagina cambia sotto,
   poi le colonne continuano la corsa verso il basso e scoprono la pagina nuova a scalinata.
   In un sito vero: chiudi prima di cambiare pagina (location.href) e apri al caricamento. */

/* ---- valori da cambiare ---- */
const ORDINE = [2, 0, 3, 1];   /* in che ordine si muovono le colonne (indici da sinistra) */
const DURATA = 0.85;           /* secondi di ogni colonna */
const SFASATURA = 0.06;        /* secondi fra una colonna e la successiva */
const CURVA = 'expo.inOut';

const otturatore = document.querySelector('.otturatore');
const colonne = ORDINE.map((i) => otturatore.querySelectorAll('span')[i]);
const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
let occupato = false;

/* a otturatore aperto il contenitore è nascosto: Safari su iPhone altrimenti tinge le sue barre
   con il colore delle colonne, anche se sono ridotte a zero */
function chiudi() {
  otturatore.style.visibility = 'visible';
  return gsap.fromTo(colonne, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: DURATA, ease: CURVA, stagger: SFASATURA });
}
function apri() {
  return gsap.to(colonne, {
    scaleY: 0, transformOrigin: '50% 100%', duration: DURATA * 1.1, ease: CURVA, stagger: SFASATURA,
    onComplete: () => { otturatore.style.visibility = 'hidden'; },
  });
}

/* le righe del titolo salgono dalla loro maschera mentre l'otturatore si apre */
function entrata(pagina) {
  const titolo = pagina.querySelector('.titolo');
  if (!titolo.dataset.pronto) {
    titolo.innerHTML = titolo.textContent.split(' ').map((p) => `<span class="riga"><span>${p}</span></span>`).join(' ');
    titolo.dataset.pronto = '1';
  }
  const tl = gsap.timeline();
  tl.fromTo(titolo.querySelectorAll('.riga span'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.25)
    .fromTo(pagina.querySelectorAll('.sopra, .testo'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.45);
  return tl;
}

async function vai(nome) {
  const dove = document.querySelector(`[data-pagina="${nome}"]`);
  if (occupato || !dove || !dove.hidden) return;
  occupato = true;
  const cambia = () => {
    document.querySelectorAll('.pagina').forEach((p) => { p.hidden = p !== dove; });
    document.querySelectorAll('[data-vai]').forEach((b) => {
      const qui = b.dataset.vai === nome;
      b.toggleAttribute('aria-current', qui);
      if (qui) b.setAttribute('aria-current', 'page');
      /* l'anteprima automatica clicca sempre l'altra voce */
      b.toggleAttribute('data-autoclic', !qui);
    });
  };
  if (RIDOTTO) {
    cambia();
    occupato = false;
    return;
  }
  await chiudi();
  cambia();
  entrata(dove);
  await apri();
  occupato = false;
}

document.querySelectorAll('[data-vai]').forEach((b) => b.addEventListener('click', () => vai(b.dataset.vai)));

/* al caricamento l'otturatore è chiuso (style.css) e si apre */
if (RIDOTTO) { gsap.set(colonne, { scaleY: 0 }); otturatore.style.visibility = 'hidden'; }
else {
  gsap.delayedCall(0.3, () => { apri(); entrata(document.querySelector('.pagina:not([hidden])')); });
}
