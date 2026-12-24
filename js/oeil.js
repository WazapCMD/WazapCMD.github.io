// L'œil en caractères de l'application L'Œil, repris tel quel. Rend la fonction qui le dessine dans une toile.
const PALETTE = ['#000', '#5f0000', '#870000', '#af0000', '#d70000', '#f00', '#f00', '#ff5f00', '#ff8700', '#ffaf5f', '#ffd787', '#ffffaf', '#fff'];
const GLYPHES = ['    ', ".,'`", '-:;~', '+=/|', 'vxoa', 'ZXC%', 'KHNO', 'A8WM', 'W##M', '@M@W', '@#@8', '@@@#', '@@@@'];

export function creerOeil(toile, D) {
  const C = 132, R = 34, W = 8, H = 16, g = toile.getContext('2d'), { sin, cos, exp, hypot, abs, min, max, atan2, floor } = Math;
  toile.width = C * W * D; toile.height = R * H * D;
  const atlas = Object.assign(document.createElement('canvas'), { width: 52 * W * D, height: H * D }), a2 = atlas.getContext('2d');
  a2.scale(D, D); a2.font = '600 13.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'; a2.textAlign = 'center'; a2.textBaseline = 'middle';
  for (let i = 4; i < 52; i++) {
    const l = i >> 2; if (l > 5) { a2.fillStyle = PALETTE[l - 5]; a2.fillRect(i * W, 0, W, H); }
    a2.fillStyle = PALETTE[l]; a2.fillText(GLYPHES[l][i % 4], i * W + W / 2, H / 2 + 0.5);
  }
  const cases = [], s = min(C / 2.26, R * 2 / 1.17); // tout ce qui ne bouge pas est calculé une fois
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const x = (i + 0.5 - C / 2) / s, y = (j + 0.5 - R / 2) * 2 / s + 0.071 * x, a = 1 - x * x; if (a <= 0) continue;
    const n = (((i * 314159 + j * 27183 + i * j * 139) ^ ((i + j) * 997)) % 997) / 997, veine = abs(sin(y * 21 + sin(11 * x) * 1.75 + sin(23 * x) * 0.48 + 3 * x));
    cases.push([i, j, x, y, a, n, hypot(x + 0.085, (y + 0.085) * 1.05) < 0.034 ? 12 : 0, 3.1 * exp(-34 * ((x + 0.1) ** 2 + (y + 0.1) ** 2)), 1.6 + 2.6 * abs(x) - 1.4 * max(0, 1 - veine * 4)]);
  }
  // paupiere : 0 ouverte, 1 fermée ; cx, cy : le regard ; pupille : son rayon
  return (paupiere, cx, cy, pupille) => {
    g.clearRect(0, 0, toile.width, toile.height);
    for (const [i, j, x, y, a, n, reflet, halo, blanc] of cases) {
      const haut = (-0.352 + 0.426 * paupiere) * a, bas = (0.303 - 0.229 * paupiere) * a; let v = 0;
      if (haut < y && y < bas) {
        const u = x - cx, z = y - cy, r = hypot(u, z), d = r / pupille;
        if (d < 1) v = max(0, halo * 0.47 - 1.1);
        else if (r < 0.46) {
          const th = atan2(z, u), an = th + 0.038 * sin(12 * th + 6 * r) + 0.015 * sin(34 * th - 8 * r), anneau = 0.276 + 0.015 * sin(17 * an) + 0.008 * cos(29 * th);
          v = 4.2 + (sin(38 * an) + 0.8 * sin(71 * an + 9 * r) + 0.55 * cos(117 * an - 3 * r)) * 0.91 + n * 0.9 + 1.45 * cos(24 * an + 4 * r) + 2.1 * exp(-(((r - anneau) / 0.022) ** 2)) + 1.2 * sin(52 * r + sin(9 * th));
          if (r > 0.414) v *= 0.7; if (d < 1.12) v += 1.8;
          v += 2.6 * exp(-(((d - 1.25) / 0.3) ** 2)) - 0.5; v = v * min(1, (0.46 - r) * 19) + halo * 0.51;
        } else v = blanc * 0.88 + n;
        v *= min(1, a * 2.7, (y - haut) * 14, (bas - y) * 32);
        if (bas - y < 0.024 && a > 0.25) v = max(v, 4 + 4 * n);
        v = max(v, reflet);
      } else { v = max(5.1 - abs(y - haut + 0.126 * a) * 55 / a, 4.6 - abs(y - bas - 0.055 * a) * 49 / a, 2.4 - abs(y - bas - 0.171 * a) * 24 / a); v = (v + n * 1.95 - 1) * min(1, a * 2); }
      const l = max(0, min(12, floor(v)));
      if (l) g.drawImage(atlas, (l * 4 + floor(n * 4)) * W * D, 0, W * D, H * D, i * W * D, j * H * D, W * D, H * D);
    }
  };
}
