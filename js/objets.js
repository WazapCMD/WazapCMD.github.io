// Mes projets avec l'IA : trois vrais objets, posés côte à côte, qui glissent de l'un à l'autre.
//   0 : un écran qui affiche ce portfolio, et la baie qui en sort
//   1 : un MacBook qui s'ouvre, puis l'encoche qui se déplie (Hilo)
//   2 : l'œil de l'application L'Œil, qui regarde autour de lui et corrige une date
import { t } from './langue.js';
import * as THREE from '../vendor/three.module.js?v=min';
import { creerOeil } from './oeil.js';
import { VERT, boite, fusionner, borne, lisse, adoucir, melange } from './outils3d.js';

const ECART = 10; // distance entre deux objets : le voisin est hors cadre

// Plaque aux coins arrondis, tranche biseautée
function plaque(w, h, d, r, matiere, b = 0.015) {
  const x = w / 2 - b, y = h / 2 - b, s = new THREE.Shape();
  r = Math.min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  const m = new THREE.Mesh(g, matiere); m.castShadow = m.receiveShadow = true; return m;
}
// Image dessinée, posée sur une face
function dessin(w, h, px, peindre, options = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  peindre(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), options.eclaire ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: true }) : new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}
const rond = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

export function creerObjets() {
  const M = {
    blanc: new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.42, metalness: 0.05 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xcfd1d3, roughness: 0.34, metalness: 0.55 }),
    noir: new THREE.MeshStandardMaterial({ color: 0x0d0e0f, roughness: 0.3, metalness: 0.2 }),
    vert: new THREE.MeshStandardMaterial({ color: VERT, roughness: 0.4 }),
    led: new THREE.MeshBasicMaterial({ color: VERT }),
  };
  const g = new THREE.Group(), SOL = -2;

  // ---------- 0. Ce portfolio ----------
  const ecran = new THREE.Group();
  {
    const cadre = plaque(5, 3.05, 0.13, 0.13, M.alu); cadre.position.y = 0.42;
    const vitre = plaque(4.9, 2.95, 0.03, 0.1, M.noir, 0.008); vitre.position.set(0, 0.42, 0.065);
    const site = dessin(4.7, 2.75, 1880, (c, w, h) => {
      rond(c, 0, 0, w, h, 26, '#fff');
      rond(c, w / 2 - 190, 26, 380, 58, 29, '#000'); rond(c, w / 2 - 160, 49, 13, 13, 7, '#00c853');
      c.fillStyle = '#fff'; c.font = '600 25px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(t('Disponible en 2027'), w / 2 - 130, 57);
      c.fillStyle = '#0b0b0c'; c.font = '900 330px Archivo, sans-serif';
      const mot = (m, x, l) => { c.save(); c.translate(x, h * 0.49); c.scale(l / c.measureText(m).width, 1.25); c.fillText(m, 0, 0); c.restore(); };
      mot('NAEL', 60, 640); mot('TALBI', w - 700, 640);
      for (const [x, y, l] of [[64, 0.8, 380], [64, 0.845, 330], [64, 0.89, 210], [w - 470, 0.8, 400]]) rond(c, x, h * y, l, 17, 8, '#b9bbbe');
      rond(c, w - 470, h * 0.855, 190, 62, 31, '#0b0b0c'); c.strokeStyle = '#0b0b0c'; c.lineWidth = 4; c.beginPath(); c.roundRect(w - 262, h * 0.855 + 2, 190, 58, 29); c.stroke();
    });
    site.position.set(0, 0.42, 0.083);
    const cou = boite(0.62, 1.15, 0.07, M.alu, 0.02, false); cou.position.set(0, -1.5, -0.2); cou.rotation.x = -0.1;
    const pied = plaque(1.7, 1.15, 0.07, 0.12, M.alu); pied.rotation.x = -Math.PI / 2; pied.position.set(0, SOL + 0.035, -0.1);
    ecran.add(fusionner(new THREE.Group().add(cadre, vitre, cou, pied)), site);
  }
  const mini = new THREE.Group();
  {
    const f = new THREE.Group(), l = 0.98, h = 2.1, p = 0.72;
    for (const y of [-h / 2, h / 2]) { const b = boite(l + 0.12, 0.06, p + 0.1, M.blanc, 0.012); b.position.y = y; f.add(b); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const b = boite(0.05, h, 0.05, M.blanc, 0.008); b.position.set(x * (l / 2 + 0.03), 0, z * p / 2); f.add(b); }
    for (let i = 0; i < 9; i++) {
      const y = h / 2 - 0.16 - i * 0.222, b = boite(l, 0.2, p - 0.04, M.blanc, 0.008); b.position.y = y; f.add(b);
      const e = boite(0.17, 0.085, 0.02, M.noir, 0.004, false); e.position.set(-0.27, y, p / 2 - 0.01); f.add(e);
      const v = new THREE.Mesh(new THREE.CircleGeometry(0.017, 14), M.led); v.position.set(-0.41, y, p / 2 - 0.016); f.add(v);
      for (let k = 0; k < (i % 2 ? 4 : 9); k++) { const q = boite(i % 2 ? 0.085 : 0.018, 0.1, 0.02, M.noir, 0.003, false); q.position.set(0.04 + k * (i % 2 ? 0.105 : 0.044), y, p / 2 - 0.01); f.add(q); }
    }
    mini.add(fusionner(f)); mini.traverse(o => { if (o.material === M.led) o.castShadow = false; });
  }
  ecran.add(mini);

  // ---------- 1. Hilo ----------
  const mac = new THREE.Group(), capot = new THREE.Group(), ile = new THREE.Group(), LM = 4.9, PM = 3.3, HM = 3.15;
  const socle = plaque(LM, PM, 0.13, 0.2, M.alu); socle.rotation.x = -Math.PI / 2; socle.position.y = SOL + 0.09;
  const clavier = dessin(LM - 0.3, PM - 0.25, 1840, (c, w, h) => {
    rond(c, w * 0.07, h * 0.07, w * 0.86, h * 0.5, 22, '#1b1c1e');
    const rangs = [[14, 0.6], [14], [14], [13], [12]];
    rangs.forEach(([n], r) => { const x0 = w * 0.08, l = w * 0.84, lk = l / n, hk = h * 0.47 / 5; for (let k = 0; k < n; k++) { if (r === 4 && k > 3 && k < 8) continue; rond(c, x0 + k * lk + 4, h * 0.085 + r * hk + 4, lk - 8, hk - 8, 10, '#3a3c3f'); } if (r === 4) rond(c, x0 + 4 * lk + 4, h * 0.085 + r * hk + 4, lk * 4 - 8, hk - 8, 10, '#3a3c3f'); });
    rond(c, w * 0.31, h * 0.63, w * 0.38, h * 0.32, 20, '#b4b6b9'); rond(c, w * 0.31 + 3, h * 0.63 + 3, w * 0.38 - 6, h * 0.32 - 6, 18, '#c9cbcd');
  }, { eclaire: true });
  clavier.rotation.x = -Math.PI / 2; clavier.position.y = SOL + 0.157; clavier.receiveShadow = true;
  capot.position.set(0, SOL + 0.17, -PM / 2 + 0.06);
  {
    const dos = plaque(LM, HM, 0.08, 0.2, M.alu); dos.position.y = HM / 2;
    const bord = plaque(LM - 0.05, HM - 0.05, 0.02, 0.18, M.noir, 0.006); bord.position.set(0, HM / 2, 0.042);
    const image = dessin(LM - 0.26, HM - 0.26, 1860, (c, w, h) => {
      rond(c, 0, 0, w, h, 40, '#e4e5e7');
      c.save(); c.beginPath(); c.roundRect(0, 0, w, h, 40); c.clip();
      c.fillStyle = '#d6d8db'; c.beginPath(); c.arc(w * 0.78, h * 1.06, h * 0.72, 0, 7); c.fill(); c.fillStyle = '#c6c9cd'; c.beginPath(); c.arc(w * 0.24, h * 1.22, h * 0.72, 0, 7); c.fill();
      c.fillStyle = '#ffffffa8'; c.fillRect(0, 0, w, 50); c.restore();
      for (const [x, l] of [[34, 22], [80, 84], [186, 58], [264, 76], [w - 250, 60], [w - 170, 34], [w - 116, 82]]) rond(c, x, 17, l, 16, 8, '#2b2c2e');
      rond(c, w / 2 - 380, h - 128, 760, 100, 30, '#ffffffc8');
      ['#0b0b0c', '#1597b0', '#f6f6f6', '#00c853', '#66686b', '#0b0b0c', '#fff', '#9a9da1'].forEach((k, i) => rond(c, w / 2 - 356 + i * 90, h - 114, 72, 72, 18, k));
    });
    image.position.set(0, HM / 2, 0.0535);
    capot.add(fusionner(new THREE.Group().add(dos, bord)), image, ile);
  }
  // L'île : l'encoche qui grandit
  const LI = 2.75, HI = 0.86;
  const coque = plaque(LI, HI, 0.09, 0.24, M.noir); coque.position.y = -HI / 2; ile.add(coque); ile.position.set(0, HM - 0.1, 0.09);
  const lecteur = new THREE.Group(); ile.add(lecteur); lecteur.position.z = 0.048;
  const habillage = dessin(LI, HI, 1375, (c, w, h) => {
    rond(c, 58, 92, 260, 260, 58, '#1597b0');
    c.strokeStyle = '#fff'; c.lineWidth = 15; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(166, 268); c.lineTo(166, 172); c.lineTo(240, 154); c.lineTo(240, 250); c.stroke();
    for (const [x, y] of [[145, 268], [219, 250]]) { c.beginPath(); c.arc(x, y, 21, 0, 7); c.stroke(); }
    c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 66px Archivo, sans-serif'; c.fillText('Minuit sur la corniche', 372, 142);
    c.fillStyle = '#a5a7aa'; c.font = '400 50px Archivo, sans-serif'; c.fillText('Marseille après minuit', 372, 216);
    rond(c, 372, 300, 930, 18, 9, '#3a3b3d');
  }); habillage.position.y = -HI / 2; lecteur.add(habillage);
  const barre = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.036).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
  barre.position.set(-LI / 2 + 0.744, -0.618, 0.002); lecteur.add(barre);
  const egal = [0, 1, 2, 3, 4].map(i => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.28), new THREE.MeshBasicMaterial({ color: VERT, transparent: true })); b.position.set(LI / 2 - 0.38 + i * 0.056, -0.35, 0.002); lecteur.add(b); return b; });
  mac.add(socle, clavier, capot);

  // ---------- 2. L'Œil ----------
  const oeil = new THREE.Group(), carte = new THREE.Group();
  const LO = 4.9, HO = 3, iris = document.createElement('canvas'), regarder = creerOeil(iris, matchMedia('(max-width: 760px)').matches ? 1 : 1.5);
  regarder(1, 0, 0, 0.15);
  const image = new THREE.CanvasTexture(iris); image.colorSpace = THREE.SRGBColorSpace; image.anisotropy = 8;
  {
    const dalle = plaque(LO, HO, 0.16, 0.3, M.noir, 0.025);
    const vue = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6 * 34 * 16 / (132 * 8)), new THREE.MeshBasicMaterial({ map: image, transparent: true })); vue.position.set(0, 0.1, 0.084);
    oeil.add(dalle, vue, carte);
    const fond = plaque(2.3, 0.84, 0.07, 0.2, M.blanc, 0.012);
    const texte = dessin(2.3, 0.84, 1150, (c, w, h) => { // ce que fait l'application : l'erreur barrée, le bon fait
      c.textBaseline = 'middle'; c.font = '700 150px Archivo, sans-serif';
      c.fillStyle = '#8b8d90'; c.fillText('1899', 80, h / 2 + 8); const l = c.measureText('1899').width; rond(c, 68, h / 2 - 9, l + 24, 17, 8, '#e0231a');
      c.fillStyle = '#0b0b0c'; c.fillText('1889', 520, h / 2 + 8);
      c.strokeStyle = '#00c853'; c.lineWidth = 24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(962, h / 2 + 4); c.lineTo(994, h / 2 + 36); c.lineTo(1052, h / 2 - 34); c.stroke();
    }); texte.position.z = 0.037; carte.add(fond, texte);
  }
  let peint = -1;
  const acteurs = [ecran, mac, oeil];
  acteurs.forEach(a => g.add(a));
  for (const [a, k] of [[ecran, 0.92], [mac, 0.94], [oeil, 0.92]]) { a.scale.setScalar(k); a.position.y = SOL * (1 - k); }

  let but = 0, pos = 0, vit = 0; const vie = [0, 0, 0];
  return {
    g,
    viser(p) { but = p; },          // 0, 1, 2 ; valeur intermédiaire pendant que le doigt glisse
    caler() { pos = but; vit = 0; vie.fill(0); },
    animer(dt, t, calme) {
      if (calme) { pos = but; vie.fill(1); }
      else { // ressort amorti : il suit le doigt et repart sans à-coup, même interrompu
        const n = 4, h = dt / n; for (let i = 0; i < n; i++) { vit += ((but - pos) * 95 - vit * 19.5) * h; pos += vit * h; }
      }
      acteurs.forEach((a, i) => {
        const e = i - pos, p = Math.abs(e);
        a.visible = p < 0.98; if (!a.visible) { vie[i] = 0; return; }
        if (p < 0.45) vie[i] = Math.min(1, vie[i] + dt / 1.5);
        a.position.x = e * ECART; a.position.z = -p * 2.5; a.rotation.y = -e * 0.9;
      });
      const doux = calme ? 0 : 1;
      if (ecran.visible) { // la baie sort de l'écran
        const k = adoucir(borne((vie[0] - 0.15) / 0.7));
        mini.visible = k > 0.01; mini.scale.set(melange(0.8, 1, k), melange(0.8, 1, k), Math.max(k, 0.01));
        mini.position.set(0, 0.36 + Math.sin(t * 1.1) * 0.025 * doux, melange(-0.1, 0.75, k)); mini.rotation.y = 0.35 + Math.sin(t * 0.5) * 0.28 * doux;
      }
      if (mac.visible) { // le capot s'ouvre, puis l'encoche se déplie
        const o = lisse(borne(vie[1] / 0.6)); capot.rotation.x = melange(Math.PI / 2 - 0.02, -0.2, o);
        const q = borne((vie[1] - 0.6) / 0.4), r = q >= 1 ? 1 : 1 - Math.exp(-7 * q) * Math.cos(q * 8.5); // petit rebond
        ile.scale.set(melange(0.26, 1, r), melange(0.2, 1, r), 1);
        const f = borne((q - 0.35) / 0.4); lecteur.visible = f > 0; for (const m of lecteur.children) m.material.opacity = f;
        barre.scale.x = melange(0.2, 1.86, (t / 24) % 1);
        egal.forEach((b, i) => { b.scale.y = doux ? 0.35 + 0.65 * Math.abs(Math.sin(t * (3.1 + i * 0.7) + i * 1.7)) : 0.7; });
      }
      if (oeil.visible) { // l'œil s'ouvre, puis la correction se pose devant
        const v = vie[2], o = adoucir(borne(v / 0.5)), k = adoucir(borne((v - 0.4) / 0.5));
        oeil.position.y = -0.12 + Math.sin(t * 0.9) * 0.04 * doux; oeil.rotation.y += Math.sin(t * 0.45) * 0.1 * doux;
        carte.visible = k > 0.01; carte.position.set(melange(0.9, 1.35, k), -1.32, melange(0.1, 0.5, k)); carte.scale.setScalar(Math.max(k, 0.01));
        const n = Math.floor(t * 14); // 14 images par seconde suffisent à des caractères
        if (n !== peint && (doux || peint < 0 || v < 1)) {
          peint = n; const c = t % 5.2, cil = doux && c < 0.26 ? Math.sin(c / 0.26 * Math.PI) : 0;
          regarder(Math.max(1 - o, cil), (0.11 * Math.sin(t * 0.55) + 0.05 * Math.sin(t * 1.3)) * doux, 0.03 * Math.sin(t * 0.8) * doux, 0.15 + 0.012 * Math.sin(t * 1.1) * doux); image.needsUpdate = true;
        }
      }
    },
  };
}
