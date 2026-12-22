// La scène : une seule baie, un seul canvas, trois actes pilotés par le défilement.
//   film    : assemblage → escalier en spirale → la baie se remonte et montre les compétences
//   objets  : les projets IA, trois objets qui glissent (voir objets.js)
//   final   : la baie se remonte
import * as THREE from '../vendor/three.module.js?v=min';
import { creerObjets } from './objets.js';
import { VERT, boite, fusionner, adoucir, borne, lisse, melange, chemin } from './outils3d.js';

const U = 0.27, L = 2.3, P = 1.8, JEU = 0.03;
const PORT0 = 0.27, PAS_PORT = 0.078, BALAI = 0.17; // ports du routeur, hauteur du passe-câbles à balais
const NEUTRE = new THREE.Color(0x1b1c1e), ACTIF = new THREE.Color(VERT);

export function creerScene(canvas, unitesDepart) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  const tactile = matchMedia('(pointer: coarse)').matches;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Qualité : jamais plus de pixels que la carte ne peut en dessiner, et un mode léger sans carte graphique
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const logiciel = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  const PIXELS = logiciel ? 0.6e6 : tactile ? 1.6e6 : 5.5e6;
  let frein = 1, densite = 1;
  renderer.shadowMap.enabled = !logiciel;
  renderer.shadowMap.autoUpdate = false; // l'ombre n'est recalculée que si quelque chose a bougé
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 80);

  // ---------- Lumière : studio photo blanc, avec des bandes sombres pour dessiner les reflets ----------
  function eclairageStudio() {
    const studio = new THREE.Scene();
    const mur = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0xd9dadb, side: THREE.BackSide }));
    studio.add(mur);
    const panneau = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); studio.add(m); };
    panneau(0, 5.8, 0, 11, 0.1, 11, new THREE.Color(1.9, 1.9, 1.9));
    panneau(-9.5, 1, 2, 0.1, 8, 5, new THREE.Color(2.4, 2.4, 2.4));
    panneau(9.5, 0, -2, 0.1, 9, 3, 0x202122);
    panneau(3, 0, 9.5, 3, 9, 0.1, 0x45474a);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(studio, 0.03).texture;
    scene.environmentIntensity = 0.78;
    pm.dispose();
  }
  eclairageStudio();
  const soleil = new THREE.DirectionalLight(0xffffff, 1.75);
  soleil.castShadow = true;
  soleil.shadow.mapSize.setScalar(tactile ? 1024 : 2048);
  soleil.shadow.radius = tactile ? 6 : 11;
  soleil.shadow.bias = -0.0005;
  soleil.shadow.normalBias = 0.012;
  scene.add(soleil, soleil.target);
  let champOmbre = 0, ombre = true;
  function eclairer(x, y, z, champ) {
    soleil.target.position.set(x, y, z);
    soleil.position.set(x - 4, y + 9, z + 6);
    if (champ === champOmbre) return;
    champOmbre = champ; ombre = true;
    Object.assign(soleil.shadow.camera, { left: -champ, right: champ, top: champ, bottom: -champ, near: 1, far: 26 });
    soleil.shadow.camera.updateProjectionMatrix();
  }
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.16 }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  // ---------- Matières ----------
  const M = {
    blanc: new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.42, metalness: 0.05 }),
    gris: new THREE.MeshStandardMaterial({ color: 0xd4d5d6, roughness: 0.35, metalness: 0.5 }),
    noir: new THREE.MeshStandardMaterial({ color: 0x101112, roughness: 0.32, metalness: 0.25 }),
    trou: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 }),
    trait: new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.32 }),
  };

  // Façade : tout le dessin (étiquette, perforations, vis) tient dans une image par machine
  function dessinerFacade(u, l, h) {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = Math.round(2048 * h / l);
    const g = c.getContext('2d'), H = c.height;
    g.fillStyle = '#f7f7f7'; g.fillRect(0, 0, c.width, H);
    const [id, ...reste] = u.code.split(/\s{2,}/), nom = reste.join(' ') || id;
    const haut = Math.min(H, 200), y0 = u.type === 'hote' ? 34 : (H - haut) / 2;
    // cartouche noir + nom
    g.fillStyle = '#0c0c0d';
    g.font = '600 54px "JetBrains Mono", monospace';
    const lId = g.measureText(id).width + 48;
    g.fillRect(150, y0 + haut * 0.2, lId, haut * 0.6);
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(id, 174, y0 + haut / 2 + 3);
    g.fillStyle = '#0c0c0d';
    g.font = '800 78px Archivo, sans-serif';
    g.fillText(nom, 150 + lId + 34, y0 + haut * 0.37);
    g.font = '400 36px "JetBrains Mono", monospace'; g.fillStyle = '#6d6e70';
    let sous = u.sous; const maxi = 1190 - (150 + lId + 34);
    while (g.measureText(sous).width > maxi && sous.includes(' ')) sous = sous.replace(/ ?[·]? ?\S+$/, '');
    g.fillText(sous, 150 + lId + 36, y0 + haut * 0.74);
    // vis
    for (const x of H > 300 ? [44, c.width - 44] : [44]) for (const y of (H > 300 ? [60, H - 60] : [H / 2])) {
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill();
      g.strokeStyle = '#8b8b8b'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke();
    }
    if (u.type === 'hote') { // grille en nid d'abeille
      g.fillStyle = '#17181a';
      for (let r = 0; r < 8; r++) for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(160 + k * 25 + (r % 2) * 12.5, 262 + r * 21, 8.4, 0, 7); g.fill(); }
    } else if (u.motif === 1) {
      g.fillStyle = '#17181a';
      for (let r = 0; r < 6; r++) for (let k = 0; k < 26; k++) { g.beginPath(); g.arc(1270 + k * 24 + (r % 2) * 12, 40 + r * 22 + (H - 200) / 2, 8, 0, 7); g.fill(); }
    } else if (u.motif === 2) {
      g.fillStyle = '#17181a';
      for (let k = 0; k < 23; k++) { g.beginPath(); g.roundRect(1270 + k * 27, H * 0.2, 12, H * 0.6, 6); g.fill(); }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  // ---------- La baie ----------
  const baie = new THREE.Group();
  scene.add(baie);
  const H = 12 * U + BALAI + 0.42;
  const chassis = { chapeau: new THREE.Group(), socle: new THREE.Group(), montants: [] };
  function monterChassis() {
    const { chapeau, socle } = chassis;
    chapeau.add(boite(L + 0.36, 0.11, P + 0.26, M.blanc, 0.02));
    for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(L * 0.72, 0.01, 0.06), M.trou); f.position.set(0, 0.056, -0.54 + i * 0.18); chapeau.add(f); }
    socle.add(boite(L + 0.36, 0.14, P + 0.26, M.blanc, 0.02));
    for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 24), M.noir);
      r.rotation.z = Math.PI / 2; r.position.set(a * L * 0.45, -0.11, b * P * 0.42); socle.add(r);
      const m = new THREE.Group();
      m.add(boite(0.1, H, 0.1, M.blanc, 0.012));
      for (let k = 0; k < 24; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.006), M.trou); t.position.set(0, -H / 2 + 0.24 + k * (H - 0.48) / 23, b * 0.05); m.add(t); }
      const g = fusionner(m); g.userData = { x: a * (L / 2 + 0.12), z: b * P / 2, a, b };
      chassis.montants.push(g); baie.add(g);
    }
    chassis.chapeau = fusionner(chapeau); chassis.socle = fusionner(socle);
    baie.add(chassis.chapeau, chassis.socle);
  }
  monterChassis();

  let blocs = [], leds = [], cables = [], unites = unitesDepart, hote = 1;
  const contenu = new THREE.Group(); baie.add(contenu);
  const geoLed = new THREE.CircleGeometry(0.02, 16), geoHalo = new THREE.CircleGeometry(0.046, 20);

  function monter(liste) {
    unites = liste; hote = liste.findIndex(u => u.type === 'hote');
    contenu.traverse(o => { if (o.geometry && o.geometry !== geoLed && o.geometry !== geoHalo) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } });
    contenu.clear(); blocs = []; leds = []; cables = [];
    let y = 0.24 + 12 * U + BALAI + 0.06;
    liste.forEach((u, i) => {
      const h = u.u * U - JEU, g = new THREE.Group(), fixe = new THREE.Group();
      y -= u.u * U;
      u.motif = u.type ? 0 : i % 3;
      const corps = boite(L - 0.05, h - 0.015, P - 0.1, M.blanc, 0.008); corps.position.z = -0.03; fixe.add(corps);
      const zF = P / 2 + 0.03;
      const cadre = boite(L + 0.1, h, 0.05, M.blanc, 0.012); cadre.position.z = P / 2; fixe.add(cadre);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.08, h - 0.02), new THREE.MeshStandardMaterial({ map: dessinerFacade(u, L + 0.08, h - 0.02), roughness: 0.5 }));
      face.position.z = zF - 0.002; face.receiveShadow = true;
      const ajoute = (w, hh, d, x, yy, z, m, r = 0.006) => { const b = boite(w, hh, d, m, r, false); b.position.set(x, yy, z); fixe.add(b); };
      if (u.type === 'routeur' || u.type === 'switch') {
        const n = u.type === 'switch' ? 8 : 10, r = u.type === 'switch' ? 2 : 1;
        for (let l = 0; l < r; l++) for (let k = 0; k < n; k++) ajoute(r > 1 ? 0.075 : 0.058, r > 1 ? 0.07 : 0.075, 0.03, PORT0 + k * (r > 1 ? 0.088 : PAS_PORT), r > 1 ? (l - 0.5) * 0.09 : 0.045, zF, M.noir);
      } else if (u.type === 'hote') {
        for (let k = 0; k < 8; k++) { ajoute(0.088, h * 0.82, 0.05, 0.25 + k * 0.1, 0, zF, M.noir); ajoute(0.05, 0.02, 0.03, 0.25 + k * 0.1, -h * 0.3, zF + 0.03, M.gris); }
      } else if (u.motif === 0) {
        for (let k = 0; k < 4; k++) { ajoute(0.19, h * 0.7, 0.05, 0.31 + k * 0.2, 0, zF, M.noir); ajoute(0.015, h * 0.42, 0.03, 0.38 + k * 0.2, 0, zF + 0.03, M.gris); }
      }
      if (!i) { // sous le routeur, le passe-câbles : tout file derrière la baie
        const yb = -h / 2 - JEU / 2 - BALAI / 2;
        const p = boite(L + 0.1, BALAI - JEU, 0.05, M.blanc, 0.012); p.position.set(0, yb, P / 2); fixe.add(p);
        ajoute(1, 0.075, 0.012, PORT0 + 4.5 * PAS_PORT, yb, zF, M.trou, 0.004);
        for (let k = 0; k < 76; k++) ajoute(0.005, 0.066, 0.01, PORT0 + 4.5 * PAS_PORT - 0.487 + k * 0.013, yb, zF + 0.006, M.noir, 0.001);
      }
      g.add(fusionner(fixe), face);
      for (let k = 0; k < 2; k++) {
        const base = k ? 0xffa400 : VERT;
        const m = new THREE.MeshBasicMaterial({ color: base }), mh = new THREE.MeshBasicMaterial({ color: base, transparent: true, opacity: 0.22, depthWrite: false });
        const l = new THREE.Mesh(geoLed, m), ha = new THREE.Mesh(geoHalo, mh);
        l.position.set(-L / 2 + 0.105, (k ? -0.045 : 0.045) + (u.type === 'hote' ? 0.13 : 0), zF + 0.003); ha.position.copy(l.position); ha.position.z -= 0.001;
        g.add(l, ha); leds.push({ m, mh, base, i, phase: Math.random() * 9, v: k ? 6 + Math.random() * 8 : 0.7 });
      }
      contenu.add(g); if (!i) y -= BALAI;
      // point de départ de l'assemblage : dispersé autour de la baie, en vrille
      const an = i * 2.4 + 0.6;
      blocs.push({ g, h, tiroir: 0, y: y + u.u * U / 2 + (i ? 0 : BALAI), u, w: 0,
        depart: new THREE.Vector3(Math.cos(an) * (3.4 + (i % 3)), (i % 2 ? 1 : -1) * (1.5 + (i % 4) * 0.8), 2.4 + Math.sin(an) * 2.2),
        vrille: new THREE.Euler((i % 2 ? 1 : -1) * 1.1, an, (i % 3 - 1) * 0.8) });
    });
    // Câblage : une petite boucle identique par machine, du port au passe-câbles. Rien ne traverse les façades.
    const zF = P / 2 + 0.03, h0 = blocs[0].h, yp = 0.045, yb = -h0 / 2 - JEU / 2 - BALAI / 2;
    blocs.slice(1, 11).forEach((b, k) => {
      const x = PORT0 + k * PAS_PORT, z = zF + 0.15;
      const c = chemin([[x, yp, zF], [x, yp, z], [x, yb, z], [x, yb, zF - 0.02]], 0.085);
      const mat = new THREE.MeshStandardMaterial({ color: NEUTRE, roughness: 0.45 });
      const m = new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.0135, 8), mat); m.castShadow = true; m.userData.total = m.geometry.index.count;
      const fiche = boite(0.042, 0.05, 0.07, mat, 0.006, false); fiche.position.set(x, yp, zF + 0.04);
      blocs[0].g.add(m, fiche); cables.push({ m, fiche, i: k + 1, on: 0 });
    });
  }
  monter(unitesDepart);

  // ---------- Autres acteurs ----------
  // Les objets IA se préparent pendant un temps mort, avant qu'on arrive dessus : aucun accroc au défilement
  let objets = null, themeVoulu = 0;
  function preparerObjets() {
    if (objets) return;
    objets = creerObjets(); objets.g.visible = false; objets.viser(themeVoulu); scene.add(objets.g);
    const images = []; objets.g.traverse(o => { if (o.material?.map) images.push(o.material.map); });
    const suivante = () => { const t = images.pop(); if (t) { renderer.initTexture(t); tempsMort(suivante); } };
    (renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve()).then(() => tempsMort(suivante)).catch(() => {});
  }
  const tempsMort = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60);
  setTimeout(() => tempsMort(preparerObjets), reduit ? 300 : 3200);

  // ---------- État ----------
  const e = { acte: 'film', explose: 0, actif: 0, range: 0, comp: 0, lien: [], montage: reduit ? 1 : 0, sx: 0, sy: 0, tour: 0, zoneY: 0 };
  const d = { ...e, ox: 0, oy: 0 };          // valeurs amorties
  const visee = new THREE.Vector3(0, 1.9, 0), viseeC = visee.clone(), oeil = new THREE.Vector3(4, 4, 16), oeilC = oeil.clone();
  let etroit = false, aspect = 1, vitesseTour = 0;
  function taille() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    densite = Math.max(0.6, Math.min(devicePixelRatio, 2, Math.sqrt(PIXELS / (w * h))) * frein);
    renderer.setPixelRatio(densite); renderer.setSize(w, h, false);
    aspect = w / h; etroit = aspect < 0.95; camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  let pret = false; // redimensionner vide l'image : on redessine tout de suite, sans éclair blanc
  new ResizeObserver(() => { taille(); if (pret) renderer.render(scene, camera); }).observe(canvas); taille();
  if (!tactile) addEventListener('pointermove', ev => { e.sx = ev.clientX / innerWidth - 0.5; e.sy = ev.clientY / innerHeight - 0.5; }, { passive: true });

  const orbite = (cible, az, el, dist) => { viseeC.copy(cible); oeilC.set(cible.x + Math.sin(az) * Math.cos(el) * dist, cible.y + Math.sin(el) * dist, cible.z + Math.cos(az) * Math.cos(el) * dist); };
  const v = new THREE.Vector3(), q = new THREE.Vector3(), ETAL = 2.25;

  let montageVu = -1;
  function animerBaie(dt, t) {
    // assemblage : 0 → 1 en ~3 s
    if (e.montage < 1 || montageVu !== e.montage) { ombre = true; montageVu = e.montage; }
    if (e.montage < 1) e.montage = Math.min(1, e.montage + dt / 2.9);
    const m = e.montage, x = d.explose, n = blocs.length;
    const cadre = adoucir(borne(m / 0.45));
    const yMid = H / 2 + 0.2;
    chassis.chapeau.position.set(0, H + 0.25 + (1 - cadre) * 5 + x * x * 8, 0); chassis.chapeau.rotation.y = (1 - cadre) * 1.4;
    chassis.socle.position.set(0, 0.2 - x * x * 8, 0);
    const taS = adoucir(borne(m / 0.25)); chassis.socle.scale.setScalar(Math.max(taS, 0.001));
    chassis.montants.forEach((g, i) => {
      const { x: mx, z: mz, a } = g.userData, k = adoucir(borne((m - 0.05 - i * 0.03) / 0.35));
      g.position.set(mx * (1 + x * 2.4) + a * x * x * 5, H / 2 + 0.22 + (1 - k) * 6 + (i % 2 ? 1 : -1) * x * x * 5, mz); g.rotation.z = -a * x * 0.5;
      g.visible = x < 0.97;
    });
    chassis.chapeau.visible = chassis.socle.visible = x < 0.97;
    // spirale : chaque machine tourne autour de l'axe, l'active fait face à la caméra
    const yActif = (blocs[Math.floor(borne(d.actif, 0, n - 1))].y * (1 - d.actif % 1) + blocs[Math.min(n - 1, Math.ceil(d.actif))].y * (d.actif % 1));
    blocs.forEach((b, i) => {
      const k = adoucir(borne((m - 0.16 - i * 0.042) / 0.36));
      const ecart = i - d.actif;
      b.w = Math.max(0, 1 - Math.abs(ecart)) * x;
      const rot = x * ecart * 0.52;
      const avance = 0.75 * lisse(b.w);
      const yEx = yMid + (b.y - yActif) * ETAL;
      const py = melange(b.y, yEx, x);
      const tiroir = b.tiroir;
      b.tiroir += ((e.lien.includes(i) && x < 0.02 && m >= 1 ? 0.42 : 0) - b.tiroir) * (reduit ? 1 : 1 - Math.pow(0.004, dt));
      if (Math.abs(b.tiroir - tiroir) > 2e-4) ombre = true;
      v.set(Math.sin(rot) * avance, py, Math.cos(rot) * avance + b.tiroir * (1 - x));
      b.g.position.lerpVectors(q.copy(b.depart).setY(b.y + b.depart.y), v, k);
      b.g.rotation.set(b.vrille.x * (1 - k), rot + b.vrille.y * (1 - k), b.vrille.z * (1 - k));
      b.g.scale.setScalar(Math.max(borne(k * 3), 0.001));
    });
    leds.forEach(l => {
      const allume = m > 0.62 + l.i * 0.03 && (l.v > 2 ? Math.sin(t * l.v + l.phase) > -0.1 : true);
      l.m.color.setHex(allume ? l.base : 0x2a2b2c); l.mh.opacity = allume ? 0.24 : 0;
    });
    cables.forEach(c => {
      const k = lisse(borne((m - 0.7 - c.i * 0.016) / 0.12));
      c.m.visible = c.fiche.visible = k > 0.001; c.m.geometry.setDrawRange(0, Math.floor(c.m.userData.total * k / 48) * 48);
      c.on += ((e.lien.includes(c.i) ? 1 : 0) - c.on) * Math.min(1, dt * 7); c.m.material.color.lerpColors(NEUTRE, ACTIF, c.on);
    });
    sol.position.y = 0.02; sol.material.opacity = 0.17 * (1 - borne(x * 2.2)) * borne(m * 3);
  }

  function filmer(t) {
    const x = d.explose, r = lisse(d.range);
    let ox = 0, oy = 0;
    if (e.acte === 'objets') {
      const large = etroit ? Math.min(25, 11.6 / aspect) : Math.max(12, 18.8 / aspect);
      orbite(q.set(0, 0.1, 0), -0.36 + e.sx * 0.3 + Math.sin(t * 0.25) * 0.05, 0.17 - e.sy * 0.15, large);
      ox = etroit ? 0 : 0.19; oy = etroit ? -0.2 : 0;
      eclairer(0, 0, 0, 4.5);
      sol.position.y = -2; sol.material.opacity = 0.15;
    } else if (e.acte === 'final') {
      orbite(q.set(0, H / 2 + 0.2, 0), -0.55 + Math.sin(t * 0.22) * 0.22 + e.sx * 0.4 + e.tour, 0.1 - e.sy * 0.15, etroit ? 16.5 : 10.6);
      ox = etroit ? 0 : 0.24; oy = etroit ? -0.265 : 0;
      eclairer(0, H / 2, 0, 3.8);
    } else {
      // accueil → spirale
      const A = orbite.a || (orbite.a = [new THREE.Vector3(), new THREE.Vector3()]);
      orbite(q.set(0, H / 2 + (etroit ? 0.2 : 0.22), 0), melange(-0.44, -0.5 + d.comp * 0.13, r) + e.sx * 0.55 + e.tour, 0.13 - e.sy * 0.16, etroit ? Math.max(16, 7.9 / aspect) : melange(13, 11.4, r));
      A[0].copy(viseeC); A[1].copy(oeilC);
      orbite(q.set(0, H / 2 + 0.2, 0.2), -0.34 + e.sx * 0.24, 0.24 - e.sy * 0.14, etroit ? Math.max(9.5, 4.7 / aspect) : 8.1);
      const s = lisse(x);
      viseeC.lerpVectors(A[0], viseeC, s); oeilC.lerpVectors(A[1], oeilC, s);
      ox = etroit ? 0 : melange(melange(-0.022, 0.2, r), 0.17, s); oy = etroit ? melange(melange(e.zoneY, -0.2, r), -0.2, s) : 0;
      eclairer(0, H / 2, 0, 3.8);
    }
    d.oxC = ox; d.oyC = oy;
  }

  // ---------- Boucle ----------
  let marche = true, avant = performance.now(), T = 0, acteVu = '';
  function image(now) {
    if (!marche) return;
    requestAnimationFrame(image);
    const dt = Math.min((now - avant) / 1000, 0.05); avant = now; T += dt;
    const k = reduit ? 1 : 1 - Math.pow(0.0012, dt), kl = reduit ? 1 : 1 - Math.pow(0.012, dt);
    for (const c of ['explose', 'actif', 'range', 'comp']) { if (d[c] === e[c]) continue; d[c] += (e[c] - d[c]) * k; if (Math.abs(e[c] - d[c]) < 1e-4) d[c] = e[c]; if (c === 'explose' || c === 'actif') ombre = true; }
    if (!saisie) { e.tour += vitesseTour * dt; vitesseTour *= Math.pow(0.1, dt); if (e.acte === 'film' && e.explose > 0.02) e.tour *= Math.pow(0.02, dt); }

    const saut = acteVu !== e.acte; acteVu = e.acte;
    const vox = e.acte === 'objets'; if (vox) preparerObjets(); if (vox || saut) ombre = true;
    if (objets) objets.g.visible = vox; if (vox && saut) objets.caler(); baie.visible = !vox;
    if (vox) objets.animer(dt, T, reduit);
    else {
      if (e.acte === 'final') { d.explose = 0; d.range = 0; }
      animerBaie(dt, T);
    }
    filmer(T);
    const ks = saut ? 1 : kl;
    visee.lerp(viseeC, ks); oeil.lerp(oeilC, ks);
    d.ox += (d.oxC - d.ox) * ks; d.oy += (d.oyC - d.oy) * ks;
    camera.position.copy(oeil); camera.lookAt(visee);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.setViewOffset(w, h, -d.ox * w, -d.oy * h, w, h);
    if (ombre) { renderer.shadowMap.needsUpdate = true; ombre = false; }
    renderer.render(scene, camera); pret = true;
    ajuster(now);
  }
  // Qualité automatique : si l'appareil peine, on baisse la définition par paliers. Si ça ne change rien
  // (écran bridé à 30 images/s, économie d'énergie), on rend la définition et on n'y touche plus.
  const mesure = { n: 0, t: 0, lent: 0, base: 0, palier: 0, fini: false };
  function ajuster(now) {
    if (mesure.fini || e.montage < 1 || document.hidden) { mesure.n = 0; return; }
    if (!mesure.n++) { mesure.t = now; return; }
    if (mesure.n < 50) return;
    const ms = (now - mesure.t) / 49; mesure.n = 0;
    if (ms < 21 || ms > 400) { mesure.lent = 0; return; }
    if (++mesure.lent < 2) return; // un accroc isolé ne compte pas
    mesure.lent = 0;
    if (!mesure.palier) mesure.base = ms;
    else if (mesure.palier === 2 && ms > mesure.base * 0.9) { frein = 1; mesure.fini = true; taille(); return; }
    if (++mesure.palier > 4) { mesure.fini = true; return; }
    frein *= 0.8; taille();
  }
  requestAnimationFrame(image);
  const relancer = () => { if (!marche) { marche = true; avant = performance.now(); requestAnimationFrame(image); } };
  canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); marche = false; });
  canvas.addEventListener('webglcontextrestored', () => { eclairageStudio(); ombre = true; if (voulu) relancer(); });
  let voulu = true;
  document.addEventListener('visibilitychange', () => { if (document.hidden) marche = false; else if (voulu) relancer(); });

  // Saisir la baie à la souris et la faire tourner
  let saisie = null;
  return {
    etat: e,
    theme: n => { themeVoulu = n; objets?.viser(n); },
    saisir(x) { saisie = { x, t: performance.now() }; },
    tourner(x) { if (!saisie) return; const n = performance.now(), dx = (x - saisie.x) / innerWidth * -5; e.tour += dx; vitesseTour = dx / Math.max((n - saisie.t) / 1000, 0.008); vitesseTour = borne(vitesseTour, -7, 7); saisie = { x, t: n }; },
    lacher() { saisie = null; },
    remonter() { if (!reduit) e.montage = 0; },
    changer(liste) { monter(liste); ombre = true; if (!reduit) e.montage = 0.12; },
    pause(p) { voulu = !p; if (p) marche = false; else relancer(); },
    infos: () => ({ appels: renderer.info.render.calls, triangles: renderer.info.render.triangles, densite, d: { ...d } }),
  };
}
