// Home lab en 3D : une baie « maquette d'architecte » (blanc mat, arêtes noires, voyants).
// Chaque unité = une machine réelle du lab. Rendu à la demande, pause hors écran.
import * as THREE from './vendor/three.module.js?v=min';

export function creerLab(canvas, unites) {
  let renderer;
  try {
    // sur écran haute densité (Retina, téléphones), l'anticrénelage coûte cher pour rien
    renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  // appareils modestes (téléphones, 4 cœurs ou 4 Go) : moins de pixels et d'ombres
  const faible = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  renderer.setPixelRatio(Math.min(devicePixelRatio, faible ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  // Deux ambiances : maquette blanche le jour, maquette grise la nuit (seuls les voyants restent en couleur)
  const PALETTES = {
    jour: { blanc: 0xf4f3ef, casse: 0xe9e8e3, encre: 0x111111, op: 0.55, trou: 0x2a2a28, eteint: 0x3a3a36,
      ciel: 0xffffff, terre: 0xb9b7b0, ambiance: 2.1, soleil: 2.2, ombre: 0.14, etiq: ['#f4f3ef', '#111', '#6b6a64'] },
    nuit: { blanc: 0x2c2c31, casse: 0x252529, encre: 0xe6e5e1, op: 0.32, trou: 0x0b0b0d, eteint: 0x1a1a1d,
      ciel: 0xaab0c4, terre: 0x1a1a1e, ambiance: 1.25, soleil: 1.05, ombre: 0.42, etiq: ['#2c2c31', '#e6e5e1', '#9a9994'] },
  };
  let pal = PALETTES[document.documentElement.dataset.theme === 'nuit' ? 'nuit' : 'jour'];

  // Lumières : ciel doux + soleil rasant pour les ombres portées
  const ciel = new THREE.HemisphereLight(pal.ciel, pal.terre, pal.ambiance);
  scene.add(ciel);
  const soleil = new THREE.DirectionalLight(0xffffff, pal.soleil);
  soleil.position.set(-4, 9, 6);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(faible ? 1024 : 2048, faible ? 1024 : 2048);
  Object.assign(soleil.shadow.camera, { left: -5, right: 5, top: 6, bottom: -2, near: 1, far: 30 });
  soleil.shadow.bias = -0.0004;
  soleil.shadow.radius = 6;
  scene.add(soleil);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: pal.ombre }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  // Matériaux : tout en blanc mat, une seule encre pour les arêtes
  const blanc = new THREE.MeshStandardMaterial({ color: pal.blanc, roughness: 0.9, metalness: 0 });
  const blancCasse = new THREE.MeshStandardMaterial({ color: pal.casse, roughness: 0.95 });
  const encre = new THREE.LineBasicMaterial({ color: pal.encre, transparent: true, opacity: pal.op });
  const trou = new THREE.MeshBasicMaterial({ color: pal.trou });

  const aretes = (mesh) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 20), encre);
    mesh.add(l);
    return mesh;
  };
  const boite = (w, h, d, mat = blanc) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = true; m.receiveShadow = true;
    return aretes(m);
  };

  // Dimensions de la baie
  const L = 2.2, P = 1.7, U = 0.26, JEU = 0.035;
  const nbU = unites.reduce((s, u) => s + u.u, 0);
  const H = nbU * U + 0.5;
  const baie = new THREE.Group();
  scene.add(baie);

  // Montants, socle, chapeau, roulettes
  const montant = (x, z) => { const m = boite(0.09, H, 0.09); m.position.set(x, H / 2 + 0.12, z); baie.add(m); };
  [[-L / 2 - 0.05, P / 2], [L / 2 + 0.05, P / 2], [-L / 2 - 0.05, -P / 2], [L / 2 + 0.05, -P / 2]].forEach(p => montant(...p));
  const socle = boite(L + 0.3, 0.12, P + 0.2); socle.position.y = 0.12; baie.add(socle);
  const chapeau = boite(L + 0.3, 0.1, P + 0.2); chapeau.position.y = H + 0.17; baie.add(chapeau);
  for (let i = 0; i < 6; i++) { // grille d'aération du chapeau
    const f = new THREE.Mesh(new THREE.BoxGeometry(L * 0.7, 0.012, 0.04), trou);
    f.position.set(0, H + 0.225, -0.5 + i * 0.2); baie.add(f);
  }
  const flanc = boite(0.02, H - 0.1, P, blancCasse); flanc.position.set(-L / 2 - 0.1, H / 2 + 0.12, 0); baie.add(flanc);
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), trou);
    r.rotation.z = Math.PI / 2; r.position.set(a * (L / 2), 0.03, b * (P / 2 - 0.1)); baie.add(r);
  });

  // Étiquette dessinée (police à chasse fixe), posée sur la façade
  function etiquette(texte, sous) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = pal.etiq[0]; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = pal.etiq[1]; g.font = '600 52px "JetBrains Mono", ui-monospace, monospace';
    g.textBaseline = 'middle'; g.fillText(texte, 18, 46);
    g.fillStyle = pal.etiq[2]; g.font = '400 34px "JetBrains Mono", ui-monospace, monospace';
    g.fillText(sous, 18, 98);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.13), new THREE.MeshBasicMaterial({ map: t }));
  }

  // Les unités, de haut en bas (reconstruites quand on change d'infra)
  let leds = [], blocs = [], contenu = null, courantes = unites;
  function monter(unites) {
    courantes = unites;
    if (contenu) {
      baie.remove(contenu);
      contenu.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); });
    }
    contenu = new THREE.Group();
    baie.add(contenu);
    leds = []; blocs = [];
    let y = H + 0.12 - 0.25;
    unites.forEach((u, i) => {
      const h = u.u * U - JEU;
      y -= u.u * U;
      const g = new THREE.Group();
      g.position.set(0, y + u.u * U / 2, 0);
      contenu.add(g);

      const corps = boite(L - 0.04, h, P - 0.12);
      g.add(corps);
      const facade = boite(L + 0.08, h + 0.004, 0.05, blancCasse);
      facade.position.z = P / 2 - 0.02;
      g.add(facade);
      const zF = P / 2 + 0.006;

      // oreilles de fixation et vis
      [-1, 1].forEach(s => {
        const v = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 12), trou);
        v.rotation.x = Math.PI / 2; v.position.set(s * (L / 2 + 0.005), 0, zF); g.add(v);
      });

      // détail de façade selon le type
      if (u.type === 'routeur' || u.type === 'switch') {
        const nbP = u.type === 'switch' ? 8 : 5;
        for (let k = 0; k < nbP; k++) { // ports réseau
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.02), trou);
          p.position.set((u.type === 'switch' ? 0.05 : 0.25) + k * 0.1, 0, zF); g.add(p);
        }
      } else if (u.type === 'hote') {
        for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) { // grille d'aération
          const p = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), trou);
          p.position.set(0.18 + k * 0.05, -0.12 + r * 0.07, zF + 0.001); g.add(p);
        }
        const bouton = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), blanc);
        bouton.rotation.x = Math.PI / 2; bouton.position.set(-0.95, -0.12, zF); aretes(bouton); g.add(bouton);
      } else {
        for (let k = 0; k < 10; k++) { // fentes
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.012, h * 0.5, 0.01), trou);
          p.position.set(0.32 + k * 0.045, 0, zF); g.add(p);
        }
      }
      const e = etiquette(u.code, u.sous);
      e.position.set(-0.38, u.type === 'hote' ? 0.1 : 0, zF + 0.002);
      g.add(e);

      // voyants : vert = en service, ambre = activité disque
      const nb = u.type === 'routeur' ? 3 : 2;
      for (let k = 0; k < nb; k++) {
        const mat = new THREE.MeshBasicMaterial({ color: k === 1 ? 0xd9a21b : 0x2fbf5b });
        const l = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), mat);
        l.position.set(-0.98 + k * 0.05 + (u.type === 'hote' ? 0.08 : 0), u.type === 'hote' ? 0.12 : 0, zF + 0.003);
        g.add(l);
        leds.push({ mat, base: k === 1 ? 0xd9a21b : 0x2fbf5b, phase: Math.random() * 10, vitesse: k === 1 ? 7 + Math.random() * 9 : 0.6 });
      }
      blocs.push({ g, sortie: 0, cible: 0, corps });
    });

    // Câbles à l'arrière (courbes simples, encre)
    const cables = new THREE.Group();
    contenu.add(cables);
    blocs.forEach((b, i) => {
      if (i === 0) return;
      const y0 = b.g.position.y, y1 = blocs[0].g.position.y;
      const courbe = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.7 + i * 0.12, y0, -P / 2 + 0.05),
        new THREE.Vector3(-0.7 + i * 0.12, y0, -P / 2 - 0.25),
        new THREE.Vector3(-0.8 + i * 0.05, (y0 + y1) / 2, -P / 2 - 0.35),
        new THREE.Vector3(0.6, y1, -P / 2 - 0.2),
        new THREE.Vector3(0.6, y1, -P / 2 + 0.05),
      ]);
      const t = new THREE.Mesh(new THREE.TubeGeometry(courbe, 40, 0.012, 6), trou);
      t.castShadow = true;
      cables.add(t);
    });
  }
  monter(unites);

  // ---- caméra et état ----
  const etat = { mode: 'accueil', actif: -1, decalX: 1.4, zone: null, souris: { x: 0, y: 0 }, t: 0 };
  const visee = new THREE.Vector3(0, H / 2, 0);
  const viseeCible = visee.clone();
  const pos = new THREE.Vector3(9, 5, 12);
  const posCible = pos.clone();
  let angle = -0.55, angleCible = -0.55;

  function taille() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    etat.etroit = w / h < 0.9;
  }
  new ResizeObserver(taille).observe(canvas);
  taille();

  function cadrer() {
    const dx = etat.etroit ? 0 : etat.decalX;
    if (etat.mode === 'accueil' || etat.actif < 0) {
      const dh = etat.etroit ? 0 : 4.2; // sur ordinateur, la baie se range à droite du nom
      // sur téléphone : la baie, plus petite, se loge entre le nom (en haut) et le socle (en bas)
      let recul = 15.5;
      if (etat.etroit && etat.zone) {
        // distance pour que la baie occupe ~80 % de la hauteur libre
        const f = Math.max(etat.zone.bas - etat.zone.haut, 0.2) * 0.88;
        recul = (H * 1.2) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * f);
      } else if (etat.etroit) recul = 17;
      viseeCible.set(-dh, H / 2 + 0.25, 0);
      posCible.set(-dh, H / 2 + (etat.etroit ? 1.2 : 2.2), recul);
      angleCible = -0.6 + etat.souris.x * 0.25;
    } else {
      const b = blocs[etat.actif];
      const yb = b.g.position.y;
      // sur téléphone, l'unité se place dans le tiers haut (le texte occupe le bas)
      viseeCible.set(-dx, etat.etroit ? yb - 1.5 : yb, 0.6);
      posCible.set(-dx, yb + (etat.etroit ? 0.6 : 1.6), etat.etroit ? 12.5 : 7.6);
      angleCible = -0.42 + etat.souris.x * 0.12;
    }
    blocs.forEach((b, i) => { b.cible = etat.mode === 'lab' && i === etat.actif ? 0.9 : 0; });
  }

  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => {
    etat.souris.x = e.clientX / innerWidth - 0.5;
    etat.souris.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  let enMarche = true, derniere = performance.now();
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function boucle(now) {
    if (!enMarche) return;
    requestAnimationFrame(boucle);
    // au repos (caméra arrivée), 30 images/s suffisent pour les voyants
    if (calme && now - derniere < 32) return;
    const dt = Math.min((now - derniere) / 1000, 0.05);
    derniere = now;
    etat.t += dt;
    cadrer();
    const k = reduit ? 1 : 1 - Math.pow(0.0025, dt);
    visee.lerp(viseeCible, k);
    pos.lerp(posCible, k);
    angle += (angleCible - angle) * k;
    // la caméra tourne autour de la baie (angle), sans faire tourner la baie
    const r = Math.hypot(pos.z, 0.0001);
    camera.position.set(visee.x + Math.sin(angle) * r, pos.y - etat.souris.y * 0.6, Math.cos(angle) * r);
    camera.lookAt(visee);
    const cibleY = (etat.etroit && etat.zone && etat.mode === 'accueil') ? (0.5 - (etat.zone.haut + etat.zone.bas) / 2) : 0;
    vueY += (cibleY - vueY) * k;
    if (Math.abs(vueY) > 0.001) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      camera.setViewOffset(w, h, 0, vueY * h, w, h);
    } else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    // changement d'infra : la baie part sur le côté, on remonte les unités, elle revient
    if (glisse.t < 1) {
      glisse.t = Math.min(1, glisse.t + dt / (reduit ? 0.01 : 0.7));
      if (glisse.t >= 0.5 && !glisse.fait) { glisse.fait = true; monter(glisse.suite); }
      const e = glisse.t < 0.5 ? glisse.t * 2 : (1 - glisse.t) * 2; // 0 → 1 → 0
      const lisse = e * e * (3 - 2 * e);
      baie.position.x = (glisse.t < 0.5 ? -glisse.dir : glisse.dir) * lisse * 7;
      baie.rotation.y = (glisse.t < 0.5 ? -glisse.dir : glisse.dir) * lisse * 0.35;
      if (glisse.t >= 1) { baie.position.x = 0; baie.rotation.y = 0; }
    }
    blocs.forEach(b => {
      b.sortie += (b.cible - b.sortie) * k;
      b.g.position.z = b.sortie;
    });
    leds.forEach(l => {
      const on = l.vitesse > 2 ? (Math.sin(etat.t * l.vitesse + l.phase) > 0.2) : (Math.sin(etat.t * l.vitesse + l.phase) > -0.85);
      l.mat.color.setHex(on || reduit ? l.base : pal.eteint);
    });
    // qualité automatique : si l'appareil peine (plus de 22 ms par image), on allège
    if (!calme && dt > 0) {
      mesure.n++; mesure.t += dt;
      if (mesure.n >= 60) {
        const moy = mesure.t / mesure.n * 1000;
        if (moy > 22 && niveau === 0) { niveau = 1; renderer.setPixelRatio(1); taille(); }
        else if (moy > 22 && niveau === 1) { niveau = 2; soleil.castShadow = false; renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
        mesure.n = 0; mesure.t = 0;
      }
    }
    calme = visee.distanceToSquared(viseeCible) < 1e-4 && pos.distanceToSquared(posCible) < 1e-4 && blocs.every(b => Math.abs(b.cible - b.sortie) < 1e-3) && glisse.t >= 1;
    renderer.render(scene, camera);
  }
  let calme = false, niveau = 0, vueY = 0;
  const glisse = { t: 1, dir: 1, suite: null, fait: true };
  const mesure = { n: 0, t: 0 };
  requestAnimationFrame(boucle);
  let pauseScroll = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) enMarche = false;
    else if (!pauseScroll && !enMarche) { enMarche = true; derniere = performance.now(); requestAnimationFrame(boucle); }
  });

  return {
    // zone libre de l'accueil sur téléphone, en fractions de la hauteur d'écran
    zone(haut, bas) { etat.zone = { haut, bas }; },
    accueil() { etat.mode = 'accueil'; etat.actif = -1; },
    unite(i) { etat.mode = 'lab'; etat.actif = i; },
    pause(p) {
      pauseScroll = p;
      if (p && enMarche) enMarche = false;
      else if (!p && !enMarche) { enMarche = true; derniere = performance.now(); requestAnimationFrame(boucle); }
    },
    decalage(x) { etat.decalX = x; },
    // mode jour / nuit : nouvelles couleurs, étiquettes redessinées
    theme(nom) {
      pal = PALETTES[nom === 'nuit' ? 'nuit' : 'jour'];
      blanc.color.setHex(pal.blanc); blancCasse.color.setHex(pal.casse); trou.color.setHex(pal.trou);
      encre.color.setHex(pal.encre); encre.opacity = pal.op;
      ciel.color.setHex(pal.ciel); ciel.groundColor.setHex(pal.terre); ciel.intensity = pal.ambiance;
      soleil.intensity = pal.soleil; sol.material.opacity = pal.ombre;
      if (glisse.t >= 1) { const sorties = blocs.map(b => b.sortie); monter(courantes); blocs.forEach((b, i) => { b.sortie = sorties[i] || 0; b.g.position.z = b.sortie; }); }
      calme = false;
      renderer.render(scene, camera);
    },
    // passer à une autre baie (dir : 1 = vers la droite, -1 = vers la gauche)
    changer(unites, dir = 1) {
      Object.assign(glisse, { t: 0, dir, suite: unites, fait: false });
      calme = false;
      if (!enMarche && !pauseScroll) { enMarche = true; derniere = performance.now(); requestAnimationFrame(boucle); }
    },
  };
}
