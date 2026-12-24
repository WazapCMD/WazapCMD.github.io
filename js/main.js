// Chef d'orchestre : le défilement devient une ligne de temps, la scène et les textes la suivent.
import { t } from './langue.js';
import { INFRAS } from './donnees.js';
import './terminal.js';

if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const etroit = matchMedia('(max-width: 820px)');

// ---------- Ligne de temps du film, en hauteurs d'écran ----------
const PAS_U = 0.26, PAS_C = 0.17;
let unites = INFRAS[0].unites;
const T = {}, SVH = CSS.supports('height', '1svh') ? 'svh' : 'vh';
function minuter() {
  T.explose = [0.12, 0.95];
  T.unites = [1.0, 1.0 + unites.length * PAS_U];
  T.range = [T.unites[1] + 0.02, T.unites[1] + 0.8]; // la baie se remonte
  T.comp = [T.range[1] + 0.02, T.range[1] + 0.02 + 7 * PAS_C];
  T.fin = T.comp[1] + 0.05;
  $('#film').style.height = `${(T.fin + 1) * 100}${SVH}`;
  $('#lab').style.top = `${(T.unites[0] + 0.05) * 100}${SVH}`;
  $('#competences').style.top = `${(T.comp[0] + 0.05) * 100}${SVH}`;
}

// ---------- Fiches de la spirale ----------
const fiches = $('#fiches'), index = $('#index');
function remplir() {
  fiches.innerHTML = unites.map(u => `<article class="fiche-u"><span class="code">${u.code.replace(/\s+/g, ' ')}</span><h3>${u.titre}</h3><p>${u.texte}</p><p class="outils">${u.tags.join(', ')}</p></article>`).join('');
  index.innerHTML = unites.map((u, i) => `<li><button type="button" data-i="${i}" aria-label="${u.titre}"><span>${u.titre}</span></button></li>`).join('');
}
minuter(); remplir();
const ecran1 = $('.ecran'); let hauteur = ecran1.clientHeight;
const hautEcran = () => hauteur;
const allerA = v => scrollTo({ top: v * hautEcran(), behavior: 'smooth' });
index.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) allerA(T.unites[0] + (+b.dataset.i + 0.5) * PAS_U); });
$('#infras').innerHTML = INFRAS.map((f, i) => `<button type="button" aria-pressed="${!i}">${f.nom}</button>`).join('');
$('#infras').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
  $$('#infras button').forEach(x => x.setAttribute('aria-pressed', x === b));
  unites = INFRAS[$$('#infras button').indexOf(b)].unites;
  const i = borne(vu.u, 0, unites.length - 1);
  minuter(); mesurer(); remplir(); vu.u = -2; scene?.changer(unites);
  scrollTo({ top: (T.unites[0] + (i + 0.5) * PAS_U) * hautEcran(), behavior: 'instant' }); suivre();
});

// ---------- L'île ----------
const ile = $('#ile'), titreIle = $('#ileTitre'), boutonIle = $('#ileBouton');
let menu = false, lecteur = false;
function tailleIle() {
  const l = menu ? [Math.min(372, innerWidth - 20), 46 + $('#ileMenu').scrollHeight] : lecteur ? [Math.min(372, innerWidth - 20), 92] : [boutonIle.scrollWidth, 40];
  ile.dataset.etat = menu ? 'menu' : lecteur ? 'lecteur' : 'compact';
  ile.style.setProperty('--w', l[0] + 'px'); ile.style.setProperty('--h', l[1] + 'px');
}
function chapitre(t) { if (titreIle.textContent !== t) { titreIle.textContent = t; tailleIle(); } }
const ouvrirMenu = o => { if (menu === o) return; menu = o; boutonIle.setAttribute('aria-expanded', o); tailleIle(); };
let dernierPointeur = '';
ile.addEventListener('pointerenter', e => { dernierPointeur = e.pointerType; if (e.pointerType === 'mouse') ouvrirMenu(true); });
ile.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') ouvrirMenu(false); });
ile.addEventListener('click', e => { if (e.target.closest('a')) return ouvrirMenu(false); if (dernierPointeur !== 'mouse' || e.detail === 0) ouvrirMenu(!menu); });
document.addEventListener('pointerdown', e => { if (!ile.contains(e.target)) ouvrirMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') ouvrirMenu(false); });
ile.addEventListener('focusout', e => { if (!ile.contains(e.relatedTarget) && dernierPointeur !== 'mouse') ouvrirMenu(false); });
document.fonts.ready.then(tailleIle);
// Changer de langue recharge la page : on revient à la même section
document.querySelectorAll('[data-langue]').forEach(a => a.addEventListener('click', () => {
  const v = scrollY / hautEcran();
  let id = v < 0.5 ? '' : v < T.range[1] ? '#lab' : '#competences';
  for (const s of ['projets', 'ia', 'certifs', 'parcours', 'terminal', 'contact']) if ($('#' + s).getBoundingClientRect().top < innerHeight * 0.5) id = '#' + s;
  a.hash = id;
}));

// ---------- Défilement ----------
let scene = null;
const vu = { u: -2, c: -2, a: -1, mot: '' };
const savoirs = $$('#savoirs li'), actes = $$('.acte'), themes = $$('#themes button'), motGeant = $('#motGeant');
const ia = $('#ia'), N_T = actes.length; let theme = -1;
const activer = (els, n) => els.forEach((el, i) => { el.classList.toggle('actif', i === n); el.classList.toggle('avant', i < n); });
const ecrits = new Map(); // n'écrit dans la page que ce qui a changé
const ecrire = (el, prop, v) => { let m = ecrits.get(el); if (!m) ecrits.set(el, m = {}); if (m[prop] === v) return; m[prop] = v; el.style.setProperty(prop, v); };
const montrer = (el, o) => { o = Math.round(o * 100) / 100; ecrire(el, 'opacity', o); ecrire(el, 'visibility', o < 0.01 ? 'hidden' : 'visible'); };
// Quelles machines prouvent quelle compétence (numéros affichés en façade)
const PREUVES = [['PVE', '110', '107'], ['RTR-01', '109', 'FW', 'SW'], ['106', '104', 'DNS'], ['103', 'MON', '105'], ['108', 'CLOUD'], ['113', '105'], ['104', '113', 'DOCKER']];
const liens = n => { const l = unites.map((u, i) => PREUVES[n].includes(u.code.split(/\s+/)[0]) ? i : -1).filter(i => i >= 0); return l.length ? l : [unites.findIndex(u => u.type === 'hote')]; };
savoirs.forEach((li, i) => li.firstChild.addEventListener('click', () => allerA(T.comp[0] + (i + 0.5) * PAS_C)));
function mot(m) {
  if (m === vu.mot) return; vu.mot = m;
  if (m) { motGeant.textContent = m; motGeant.style.setProperty('--t', `min(${(98 / (m.length * 0.455)).toFixed(1)}vw, 92svh)`); }
  motGeant.style.opacity = m ? 1 : 0;
}
const sections = [['#projets', 'Projets'], ['#ia', "Projets avec l'IA"], ['.methode', 'Ma méthode'], ['#certifs', 'Certifications'], ['#parcours', 'Parcours'], ['#terminal', 'Terminal'], ['#contact', 'Contact']].map(([s, nom]) => [$(s), t(nom)]);

// Positions des sections : mesurées une fois, puis seulement quand la page change de taille
const el = Object.fromEntries(['film', 'accueil', 'nom', 'nomG', 'nomD', 'spirale', 'savoir', 'contact', 'anneau'].map(i => [i, $('#' + i)]));
const discrets = ['.role', '.appel', '.indice'].map($), P = { sections: [] };
function mesurer() {
  hauteur = ecran1.clientHeight;
  const y = scrollY, lire = x => { const r = x.getBoundingClientRect(); return [r.top + y, r.bottom + y]; };
  P.film = lire(el.film); P.ia = lire(ia); P.contact = lire(el.contact); P.sections = sections.map(([x, t]) => [lire(x)[0], t]);
  P.total = document.documentElement.scrollHeight - innerHeight;
}

function suivre() {
  const h = hautEcran(), y = scrollY, v = y / h, film = { bottom: P.film[1] - y };
  ecrire(el.anneau, '--reste', Math.round(1000 - 1000 * y / P.total) / 10);
  const ph = (a) => borne((v - a[0]) / (a[1] - a[0]));
  const x = ph(T.explose), o = ph(T.range);

  // accueil : le nom s'écarte et sort de l'écran
  const s = borne(v / 0.6);
  montrer(el.accueil, v > 0.75 ? 0 : 1); montrer(el.nom, v > 0.75 ? 0 : 1);
  ecrire(el.nomG, '--x', `${-s * s * 75}vw`); ecrire(el.nomD, '--x', `${s * s * 75}vw`);
  for (const q of discrets) ecrire(q, 'opacity', 1 - borne(v / 0.25));

  // spirale
  const u = v < T.unites[0] - 0.22 || o > 0.06 ? -1 : borne(Math.floor((v - T.unites[0]) / PAS_U), 0, unites.length - 1);
  montrer(el.spirale, borne((x - 0.6) * 3) * (1 - borne(o * 12)));
  if (u !== vu.u) { vu.u = u; activer([...fiches.children], u); [...index.querySelectorAll('button')].forEach((b, i) => b.classList.toggle('ici', i === u)); }

  // compétences
  montrer(el.savoir, borne((o - 0.72) * 4));
  const cv = (v - T.comp[0]) / PAS_C, n7 = o < 0.8 ? -1 : borne(Math.floor(cv), 0, 6);
  if (n7 !== vu.c) { vu.c = n7; savoirs.forEach((li, i) => li.classList.toggle('ici', i === Math.max(0, n7))); }

  const rc = { top: P.ia[0] - y, bottom: P.ia[1] - y }, th = borne(Math.floor(-rc.top / (P.ia[1] - P.ia[0] - h) * N_T), 0, N_T - 1);
  if (th !== theme) { theme = th; activer(actes, th); themes.forEach((b, i) => b.setAttribute('aria-pressed', i === th)); scene?.theme(th); }
  const dansFilm = film.bottom > 0, final = P.contact[0] - y < innerHeight;
  mot(!dansFilm || film.bottom < h * 0.5 ? '' : u >= 0 ? unites[u].mot : '');
  const surCubes = rc.top < innerHeight && rc.bottom > 0;
  const l = surCubes && !etroit.matches && innerHeight > 540 && theme === 1 && rc.top <= h * 0.1 && rc.bottom > h * 0.6;
  if (l !== lecteur) { lecteur = l; tailleIle(); }
  let titre = t(v < 0.5 ? 'Disponible en septembre 2027' : u >= 0 || o < 0.5 ? 'La baie' : 'Compétences');
  for (const [haut, nom] of P.sections) if (haut - y < innerHeight * 0.5) titre = nom;
  chapitre(titre);

  if (!scene) return;
  const e = scene.etat, avant = e.acte;
  const ouvert = x * (1 - o); e.explose = ouvert * ouvert * (3 - 2 * ouvert);
  // l'escalier tourne par crans : un temps d'arrêt sur chaque machine
  const brut = borne((v - T.unites[0]) / PAS_U - 0.5, 0, unites.length - 1) , n = Math.floor(brut), f = borne((brut - n - 0.2) / 0.6);
  e.actif = n + f * f * (3 - 2 * f);
  e.range = o; e.comp = borne(cv, 0, 6); e.lien = n7 >= 0 && film.bottom > h * 0.4 ? liens(n7) : [];
  e.acte = final ? 'final' : surCubes ? 'objets' : dansFilm ? 'film' : avant;
  if (e.acte === 'final' && avant !== 'final') { e.tour = 0; scene.remonter(); }
  if (e.acte === 'film' && avant === 'final') e.montage = 1;
  scene.pause(!(dansFilm || surCubes || final));
}
let attente = false;
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(() => { attente = false; suivre(); }); } }, { passive: true });

// ---------- Projets IA ----------
// Le défilement vertical n'est jamais bloqué : la section est collée, sa progression choisit le projet.
// Un swipe horizontal (doigt ou pavé tactile), un onglet ou une flèche passe d'un projet à l'autre.
const placeTheme = n => P.ia[0] + (P.ia[1] - P.ia[0] - hautEcran()) * (n + 0.5) / N_T;
function poser(n) { n = borne(n, 0, N_T - 1); if (n !== theme) scrollTo({ top: placeTheme(n), behavior: 'instant' }); suivre(); scene?.theme(theme); }
themes.forEach((b, i) => b.addEventListener('click', () => poser(i)));
const plateau = ia.querySelector('.ecran');
let prise = null;
plateau.addEventListener('pointerdown', ev => { if (ev.isPrimary && !ev.target.closest('button,a')) prise = { x: ev.clientX, t: performance.now(), d: 0, id: ev.pointerId }; });
plateau.addEventListener('pointermove', ev => {
  if (!prise || ev.pointerId !== prise.id) return;
  prise.d = (prise.x - ev.clientX) / Math.min(innerWidth, 700);
  if (Math.abs(prise.d) > 0.02 && !plateau.hasPointerCapture(ev.pointerId)) plateau.setPointerCapture(ev.pointerId);
  const p = theme + prise.d; scene?.theme(p < 0 ? p * 0.3 : p > N_T - 1 ? N_T - 1 + (p - N_T + 1) * 0.3 : p); // l'objet suit le doigt
});
const lacher = ev => {
  if (!prise || ev.pointerId !== prise.id) return;
  const { d, t } = prise, vite = Math.abs(d) / (performance.now() - t) > 0.0005; prise = null;
  poser(theme + (ev.type === 'pointerup' && (Math.abs(d) > 0.22 || (vite && Math.abs(d) > 0.05)) ? Math.sign(d) : 0));
};
plateau.addEventListener('pointerup', lacher); plateau.addEventListener('pointercancel', lacher);
// Pavé tactile à l'horizontale : un pas par geste, l'élan ne compte pas, un nouveau geste compte tout de suite
const roue = { t: 0, somme: 0, fait: 0, bas: 0 };
plateau.addEventListener('wheel', ev => {
  if (ev.ctrlKey || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return;
  ev.preventDefault(); // évite seulement le « page précédente » du navigateur
  const t = performance.now(), a = Math.abs(ev.deltaX);
  if (t - roue.t > 150 || (roue.fait && t - roue.fait > 260 && a > roue.bas * 1.6 + 10)) { roue.somme = 0; roue.fait = 0; }
  roue.t = t;
  if (roue.fait) { roue.bas = Math.min(roue.bas, a); return; }
  roue.somme += ev.deltaX;
  if (Math.abs(roue.somme) > 30) { roue.fait = t; roue.bas = a; poser(theme + Math.sign(roue.somme)); }
}, { passive: false });
addEventListener('keydown', ev => {
  const dir = { ArrowRight: 1, ArrowLeft: -1 }[ev.key], r = ia.getBoundingClientRect();
  if (dir && r.top <= 1 && r.bottom >= innerHeight - 1 && !ev.target.closest('input')) poser(theme + dir);
});

addEventListener('resize', () => { mesurer(); suivre(); tailleIle(); });
new ResizeObserver(() => { mesurer(); suivre(); }).observe(document.body); // fiche ouverte, polices chargées…

// ---------- Chargement de la 3D ----------
const accueil = $('#accueil');
(async () => {
  try {
    const [{ creerScene }] = await Promise.all([import('./scene.js'), Promise.race([Promise.all([document.fonts.load('800 78px Archivo'), document.fonts.load('600 54px "JetBrains Mono"')]), new Promise(r => setTimeout(r, 1500))])]);
    scene = creerScene($('#toile'), unites);
  } catch (e) { console.error(e); }
  if (!scene) { document.body.classList.add('sans-3d'); return; }
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__scene = scene; scene.theme(Math.max(theme, 0));
  if (scrollY > innerHeight * 0.3) scene.etat.montage = 1;
  const placer = () => { // téléphone : la baie se loge entre « Nael » et « Talbi »
    if (!etroit.matches) return void (scene.etat.zoneY = 0);
    const a = $('#nomG').getBoundingClientRect(), b = $('#nomD').getBoundingClientRect();
    scene.etat.zoneY = ((a.top + b.bottom) / 2) / innerHeight - 0.5;
  };
  placer(); addEventListener('resize', placer);
  // la baie atterrit entre les deux mots et les pousse
  if (scrollY < 40 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const e = etroit.matches ? 0 : 9;
    if (e) for (const [id, s] of [['#nomG', 1], ['#nomD', -1]]) $(id).animate([{ transform: `translateX(${s * e}vw)` }, { transform: `translateX(${s * e}vw)`, offset: 0.35 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2,1.2,.3,1)' });
  }
  if (matchMedia('(pointer: fine)').matches) {
    accueil.classList.add('saisissable');
    accueil.addEventListener('pointerdown', ev => { if (ev.target.closest('a')) return; accueil.setPointerCapture(ev.pointerId); scene.saisir(ev.clientX); });
    accueil.addEventListener('pointermove', ev => scene.tourner(ev.clientX));
    for (const t of ['pointerup', 'pointercancel']) accueil.addEventListener(t, () => scene.lacher());
  }
  suivre();
})();
mesurer(); suivre();
// Arrivée sur une section (#competences…) : sa place n'est connue que maintenant. Un rechargement garde sa position.
if (location.hash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });

// ---------- Certifications en éventail ----------
const CERTIFS = [
  ['Gemini Certified Educator', "Google for Education, décembre 2026. Utiliser l'IA de façon responsable pour préparer des formations adaptées à chaque public."],
  ['Gemini Certified Student', "Google for Education, décembre 2026, réussi à 83 %. IA générative, prompts efficaces, vérification critique des réponses."],
  ['SecNumacadémie', "ANSSI, octobre 2024, 96 % de moyenne. Panorama de la SSI, authentification, sécurité sur Internet, poste de travail et nomadisme."],
  ['SensCyber', "Cybermalveillance.gouv.fr, octobre 2024. Menaces actuelles, bonnes pratiques, et savoir sensibiliser ses collègues."],
  ['CCNA, en cours', "Cisco Networking Academy, module 1 validé. VLAN 802.1Q, routage inter-VLAN, Cisco IOS en ligne de commande."],
];
const cartes = $$('.carte');
function choisir(n) {
  cartes.forEach((c, i) => { c.style.setProperty('--i', i - 2); c.style.setProperty('--k', Math.abs(i - n)); c.classList.toggle('choisie', i === n); c.setAttribute('aria-pressed', i === n); });
  $('#certifTxt').innerHTML = `<h3>${t(CERTIFS[n][0])}</h3><p>${t(CERTIFS[n][1])}</p>`;
}
cartes.forEach((c, i) => { c.addEventListener('click', () => choisir(i)); c.addEventListener('focus', () => choisir(i)); });
choisir(0);

// Aide aux captures locales : ?v=3.2 ouvre la page à 3,2 écrans, ?s=ia à une section (+?d= décalage)
{ const q = new URLSearchParams(location.search); if (q.has('v') || q.has('s')) { document.documentElement.style.scrollBehavior = 'auto'; setTimeout(() => { scrollTo(0, (q.has('s') ? $('#' + q.get('s')).offsetTop / hautEcran() + +(q.get('d') || 0) : +q.get('v')) * hautEcran()); suivre(); }, 700); } }
