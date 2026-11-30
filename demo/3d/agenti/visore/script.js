/* Gli agenti
   Tre personaggi 3D su fondo nero: la goccia blu con le due goccioline, la stella crema e lilla con l'anello acceso e
   le due lune, il cubo verde col germoglio. Ogni GLB porta due animazioni: «fluttua» (il giro di 4 s: respira,
   ondeggia, sbatte le palpebre) e «salto». Qui fluttuano tutti, si girano un poco verso il puntatore, e chi clicchi
   salta: si carica, parte con un giro intero, atterra schiacciandosi e si assesta. Si vedono insieme
   (data-quale="tutti") o uno per volta (data-quale="goccia", "stella", "germoglio"). */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ---- valori da cambiare ---- */
const SEGUI = 0.32;         /* quanto si girano verso il puntatore, in radianti */
const MOLLA = 5;            /* quanto in fretta seguono il puntatore */
const PASSO = 2.75;         /* distanza fra un agente e l'altro, quando sono insieme */
const BAGLIORE = 0.55;      /* il bagliore dell'anello */
const ARIA = 0.8;           /* quanto spazio prendono nel riquadro (1 = fino ai bordi) */

const palco = document.querySelector('[data-palco]');
const tela = document.querySelector('[data-tela]');
const attesa = document.querySelector('[data-attesa]');
const Q = new URLSearchParams(location.search);
const QUALE = Q.get('quale') || palco.dataset.quale || 'tutti';
/* il palco della pagina Bot Avatar (?palco): uno alla volta, ma carica tutti e tre, e la pagina lo comanda coi
   messaggi (quale, stato, velocità, misura, pausa) */
const PALCO = Q.has('palco');
/* l'avatar piccolo della finta chat (?mini): niente scritte, l'agente riempie il tondo */
const MINI = Q.has('mini');
/* i sei agenti (i tre del primo disegno e i tre del secondo, 25/10/2026) */
const TUTTI = ['goccia', 'stella', 'germoglio', 'nuvola', 'robot', 'triangolo'];
const NOMI = QUALE === 'tutti' || PALCO ? TUTTI : [QUALE];
const STATI = ['fluttua', 'lavora', 'dorme'];
let mostra = PALCO && QUALE !== 'tutti' ? QUALE : 'goccia';
let statoScelto = STATI.includes(Q.get('stato')) ? Q.get('stato') : 'fluttua';
let misura = 1;
const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = new URLSearchParams(location.search).get('l') === 'en';
const TOCCO = matchMedia('(hover: none)').matches;
const UNO = NOMI.length === 1 || PALCO;
const CHI = { goccia: EN ? 'the drop' : 'la goccia', stella: EN ? 'the star' : 'la stella', germoglio: EN ? 'the sprout' : 'il germoglio', nuvola: EN ? 'the cloud' : 'la nuvola', robot: EN ? 'the robot' : 'il robot', triangolo: EN ? 'the triangle' : 'il triangolo' };
/* chi ha qualcosa che si accende (l'anello, le cuffie): solo con loro il bagliore */
const LUCI = ['stella', 'triangolo'];
document.documentElement.lang = EN ? 'en' : 'it';
attesa.textContent = UNO ? (EN ? `${cap(CHI[PALCO ? mostra : QUALE])} is on its way` : `${cap(CHI[PALCO ? mostra : QUALE])} sta arrivando`) : (EN ? 'The agents are on their way' : 'Gli agenti stanno arrivando');
document.querySelector('[data-nota]').textContent = UNO
  ? (EN ? `${TOCCO ? 'Tap' : 'Click'} it and it jumps.` : `${TOCCO ? 'Toccalo' : 'Cliccalo'} e salta.`)
  : (EN ? `${TOCCO ? 'Tap' : 'Click'} one of them: that one jumps.` : `${TOCCO ? 'Tocca' : 'Clicca'} un agente: salta quello.`);
tela.setAttribute('aria-label', EN
  ? 'Little 3D characters on black: a blue blob, a cream and lilac star with a glowing ring, a green cube with a sprout, a white cloud, an orange robot with headphones, a purple triangle with a ring'
  : 'Piccoli personaggi 3D sul nero: una goccia blu, una stella crema e lilla con un anello acceso, un cubo verde col germoglio, una nuvola bianca, un robot arancio con le cuffie, un triangolo viola con l’anello');
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

const QA = new URLSearchParams(location.search).has('qa');
/* nelle foto dell'anteprima niente scritte */
if (QA || PALCO) document.querySelector('[data-nota]').hidden = true;
if (MINI) attesa.hidden = true;
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: QA });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 1);

const scena = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scena.environmentIntensity = 0.32;
const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

/* la luce: una chiave morbida in alto a sinistra (il riflesso lungo sulla pelle), un riempimento freddo, un controluce */
const chiave = new THREE.DirectionalLight('#ffffff', 1.45);
chiave.position.set(-3, 4, 5);
const riempi = new THREE.DirectionalLight('#cfe0ff', 0.3);
riempi.position.set(4, -1, 3);
const contro = new THREE.DirectionalLight('#ffffff', 1.1);
contro.position.set(1, 3, -5);
scena.add(chiave, riempi, contro, new THREE.HemisphereLight('#ffffff', '#101018', 0.15));

/* il bagliore: solo quello che si accende (l'anello) supera la soglia */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scena, camera));
const bagliore = new UnrealBloomPass(new THREE.Vector2(256, 256), BAGLIORE, 0.45, 9);
composer.addPass(bagliore);
composer.addPass(new OutputPass());

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const agenti = [];

Promise.all(NOMI.map((k) => loader.loadAsync(new URL(`../../agente-${k}/agente-${k}.glb`, import.meta.url).href))).then((gltf) => {
  gltf.forEach((g, i) => {
    const radice = new THREE.Group();
    radice.add(g.scene);
    radice.position.x = UNO ? 0 : (i - 1) * PASSO;
    scena.add(radice);
    const mixer = new THREE.AnimationMixer(g.scene);
    const clip = (n) => g.animations.find((a) => a.name === n);
    /* gli stati: «fluttua», «lavora», «dorme» (i GLB vecchi hanno solo «fluttua») e il salto */
    const azioni = Object.fromEntries(STATI.map((n) => [n, clip(n) ? mixer.clipAction(clip(n)) : null]));
    const fluttua = azioni.fluttua;
    const salto = mixer.clipAction(clip('salto'));
    salto.setLoop(THREE.LoopOnce, 1);
    salto.clampWhenFinished = true;
    const a = { nome: NOMI[i], radice, scena: g.scene, mixer, fluttua, azioni, salto, guarda: new THREE.Vector2() };
    a.ora = azioni[statoScelto] || fluttua;
    /* ognuno parte in un punto diverso del suo giro: non respirano all'unisono */
    a.ora.time = i * 1.37;
    a.ora.play();
    if (RIDOTTO) a.ora.paused = true;
    mixer.addEventListener('finished', (e) => {
      if (e.action !== salto) return;
      a.ora.enabled = true;
      a.ora.crossFadeFrom(salto, 0.18, false).play();
    });
    radice.visible = !PALCO || a.nome === mostra;
    agenti.push(a);
  });
  inquadra();
  attesa.classList.add('via');
  if (QA) window.qa = { pronto: true, tempo, salta: (i) => salta(agenti[i]), avanti: (dt) => { agenti.forEach((a) => a.mixer.update(dt)); composer.render(); } };
});

/* il salto di chi è stato cliccato: riparte da capo anche se era già in aria */
function salta(a) {
  if (!a) return;
  if (RIDOTTO) return;
  a.salto.reset();
  a.salto.enabled = true;
  a.salto.setEffectiveWeight(1);
  a.salto.play();
  a.salto.crossFadeFrom(a.ora, 0.08, false);
}

/* cambia stato con una dissolvenza */
function stato(a, n) {
  const nuova = a.azioni[n];
  if (!nuova || nuova === a.ora) return;
  nuova.reset();
  nuova.enabled = true;
  nuova.play();
  if (RIDOTTO) nuova.paused = true;
  nuova.crossFadeFrom(a.ora, 0.35, false);
  a.ora = nuova;
}

/* i comandi della pagina Bot Avatar */
let fermo = false;
addEventListener('message', (e) => {
  const m = e.data && e.data.agente;
  if (!m || !PALCO) return;
  if (m.quale && m.quale !== mostra) {
    mostra = m.quale;
    agenti.forEach((a) => { a.radice.visible = a.nome === mostra; });
  }
  if (m.stato && STATI.includes(m.stato)) { statoScelto = m.stato; agenti.forEach((a) => stato(a, m.stato)); }
  if (typeof m.velocita === 'number') agenti.forEach((a) => { a.mixer.timeScale = m.velocita; });
  if (typeof m.misura === 'number') misura = m.misura;
  if (typeof m.pausa === 'boolean') fermo = m.pausa;
  if (m.salta) salta(agenti.find((a) => a.nome === mostra));
});

/* l'inquadratura: tutti dentro, con un po' d'aria, alla larghezza o all'altezza del riquadro */
function inquadra() {
  const w = palco.clientWidth;
  const h = palco.clientHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  /* in un riquadro stretto (il telefono) i tre stanno a triangolo: la stella sopra, gli altri due sotto */
  /* insieme: tre colonne e due file; nel riquadro stretto (il telefono) due colonne e tre file */
  const stretto = !UNO && camera.aspect < 1.25;
  const POSTI = stretto
    ? [[-1.45, 2.7], [1.45, 2.7], [-1.45, 0], [1.45, 0], [-1.45, -2.7], [1.45, -2.7]]
    : [[-PASSO, 1.45], [0, 1.45], [PASSO, 1.45], [-PASSO, -1.45], [0, -1.45], [PASSO, -1.45]];
  agenti.forEach((a, i) => { if (!UNO) a.radice.position.set(POSTI[i][0], POSTI[i][1], 0); });
  const largo = MINI ? 2.2 : UNO ? 2.9 : stretto ? 5.9 : PASSO * 2 + 2.9;
  const alto = MINI ? 2.2 : UNO ? 3.1 : stretto ? 8.6 : 6.9;
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const dAlto = alto / 2 / Math.tan(fov / 2) / ARIA;
  const dLargo = largo / 2 / Math.tan(fov / 2) / camera.aspect / ARIA;
  camera.position.set(0, 0.35, Math.max(dAlto, dLargo));
  camera.lookAt(0, stretto ? 0.1 : 0.15, 0);
  camera.updateProjectionMatrix();
}
addEventListener('resize', inquadra);
new ResizeObserver(inquadra).observe(palco);

/* il puntatore: dove guardano, e chi sta sotto */
const ray = new THREE.Raycaster();
const punta = new THREE.Vector2(0, 0);
let dentro = false;
function chiDi(e) {
  const r = tela.getBoundingClientRect();
  const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(p, camera);
  const colpo = ray.intersectObjects(agenti.filter((a) => a.radice.visible).map((a) => a.radice), true)[0];
  return { p, a: colpo ? agenti.find((a) => a.radice.getObjectById(colpo.object.id)) : null };
}
tela.addEventListener('pointermove', (e) => {
  const { p, a } = chiDi(e);
  punta.copy(p);
  dentro = true;
  tela.classList.toggle('sopra', !!a);
});
tela.addEventListener('pointerleave', () => { dentro = false; tela.classList.remove('sopra'); });
tela.addEventListener('pointerdown', (e) => {
  const { a } = chiDi(e);
  /* da solo salta anche se lo tocchi vicino */
  salta(a || (UNO ? agenti.find((x) => x.radice.visible) : null));
});

const orologio = new THREE.Clock();
function giro() {
  const dt = Math.min(orologio.getDelta(), 1 / 20);
  for (const a of agenti) {
    a.mixer.update(fermo ? 0 : dt);
    /* la misura scelta nel palco, con una molla */
    const s = a.radice.scale.x + ((PALCO ? misura : 1) - a.radice.scale.x) * Math.min(1, dt * 8);
    a.radice.scale.setScalar(s);
    /* si girano verso il puntatore, ognuno dal suo posto; senza puntatore guardano avanti */
    const verso = dentro && !RIDOTTO ? punta.x - a.radice.position.x / (PASSO * 1.6) : 0;
    const su = dentro && !RIDOTTO ? punta.y : 0;
    a.guarda.x += (verso * SEGUI - a.guarda.x) * Math.min(1, dt * MOLLA);
    a.guarda.y += (-su * SEGUI * 0.45 - a.guarda.y) * Math.min(1, dt * MOLLA);
    a.radice.rotation.y = a.guarda.x;
    a.radice.rotation.x = a.guarda.y;
  }
  /* il bagliore serve solo all'anello: senza la stella si spegne */
  bagliore.enabled = agenti.some((a) => LUCI.includes(a.nome) && a.radice.visible);
  composer.render();
  requestAnimationFrame(giro);
}
if (!QA) requestAnimationFrame(giro);

/* per le foto e il video dell'anteprima: tutti allo stesso istante del loro giro, e un fotogramma */
function tempo(t) {
  bagliore.enabled = agenti.some((a) => LUCI.includes(a.nome) && a.radice.visible);
  agenti.forEach((a, i) => {
    a.fluttua.time = (t + i * 1.37) % a.fluttua.getClip().duration;
    a.mixer.update(0);
  });
  composer.render();
}
