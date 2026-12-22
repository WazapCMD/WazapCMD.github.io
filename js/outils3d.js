// Petits outils partagés : boîtes biseautées, fusion par matière, courbes d'animation.
import * as THREE from '../vendor/three.module.js?v=min';

export const VERT = 0x00c853;
export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lisse = t => t * t * (3 - 2 * t);
export const melange = (a, b, t) => a + (b - a) * t;
export const adoucir = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t) * (1 - t); // expo : rapide puis très doux

const trait = new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.34 });

// Boîte aux arêtes biseautées : c'est le biseau qui accroche la lumière et fait « vrai métal »
export function boite(w, h, d, matiere, b = 0.01, arete = true) {
  b = Math.min(b, w / 3, h / 3, d / 3);
  const f = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b;
  f.moveTo(-x, -y); f.lineTo(x, -y); f.lineTo(x, y); f.lineTo(-x, y); f.closePath();
  const g = new THREE.ExtrudeGeometry(f, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  const m = new THREE.Mesh(g, matiere); m.castShadow = m.receiveShadow = true;
  if (arete) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), trait); m.add(l); }
  return m;
}

// Réunit toutes les pièces d'un groupe : un seul appel de dessin par matière
export function fusionner(groupe) {
  groupe.updateMatrixWorld(true);
  const inv = groupe.matrixWorld.clone().invert(), lots = new Map(), sortie = new THREE.Group();
  groupe.traverse(o => {
    if (!o.isMesh && !o.isLineSegments) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!lots.has(o.material)) lots.set(o.material, { ligne: !!o.isLineSegments, gs: [] });
    lots.get(o.material).gs.push(g);
  });
  lots.forEach(({ ligne, gs }, mat) => {
    const g = new THREE.BufferGeometry();
    for (const [nom, n] of ligne ? [['position', 3]] : [['position', 3], ['normal', 3], ['uv', 2]]) {
      const tab = new Float32Array(gs.reduce((s, x) => s + x.attributes[nom].array.length, 0)); let i = 0;
      gs.forEach(x => { tab.set(x.attributes[nom].array, i); i += x.attributes[nom].array.length; });
      g.setAttribute(nom, new THREE.BufferAttribute(tab, n));
    }
    const m = ligne ? new THREE.LineSegments(g, mat) : new THREE.Mesh(g, mat);
    if (!ligne) m.castShadow = m.receiveShadow = true;
    sortie.add(m);
  });
  return sortie;
}

// Chemin fait de segments droits aux angles arrondis : c'est ce qui donne un câblage peigné
export function chemin(points, rayon) {
  const p = points.map(v => new THREE.Vector3(...v)).filter((v, i, t) => !i || v.distanceTo(t[i - 1]) > 1e-3);
  const c = new THREE.CurvePath(); let avant = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1].clone().sub(p[i]), b = p[i + 1].clone().sub(p[i]), r = Math.min(rayon, a.length() * 0.48, b.length() * 0.48);
    const e = p[i].clone().addScaledVector(a.normalize(), r), s = p[i].clone().addScaledVector(b.normalize(), r);
    c.add(new THREE.LineCurve3(avant, e)); c.add(new THREE.QuadraticBezierCurve3(e, p[i], s)); avant = s;
  }
  c.add(new THREE.LineCurve3(avant, p[p.length - 1]));
  return c;
}
