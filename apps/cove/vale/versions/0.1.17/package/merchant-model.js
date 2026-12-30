// The shop is part of the district mesh, so all its details share the same
// material and culling as the surrounding terrain. Coordinates face south.
export const lantern = [-1.77, 1.73, 0.68];

export function merchantStall({ x, z }, field, shapes, { timber, barrel, quad }) {
  const { triangle } = shapes;
  const dark = 0x482820,
    oak = 0x925128,
    iron = 0x383640,
    brass = 0xd48928,
    gold = 0xffd573;
  const teal = 0x0e918e,
    jade = 0x075057,
    silk = 0xffd17b;
  const point = (u, y, v) => [x + u, y, z + v];
  const board = (u, y, v, w, h, d, color) => shapes.box(x + u, y, z + v, w, h, d, color);
  const post = (u, y, v, r, h, color, taper = 1, n = 8) =>
    shapes.column(x + u, y, z + v, r, r, h, color, { n, taper });
  const rod = (a, b, r, color, end = r, n = 6) => timber(point(...a), point(...b), r, color, end, n);
  const diamond = (u, y, v, w, h, color) =>
    quad(point(u, y + h, v), point(u + w, y, v), point(u, y - h, v), point(u - w, y, v), color);
  const { blot, speck } = field;
  blot(x + 0.43, z + 0.32, 3.43, 2.3, '#191821ee');
  blot(x, z, 2.93, 1.77, '#090818e5');
  speck(x + 0.43, z + 0.25, 2.21, 1.21, 0.11, '#18100e59');

  // Folded travelling rug, timber counter, iron corner plates and a footrail.
  board(0, 0.018, 0.49, 2.67, 0.02, 2.46, 0x723127);
  for (const offset of [-1.26, 1.26]) board(offset, 0.04, 0.49, 0.057, 0.012, 2.37, brass);
  for (const offset of [1.45, 1.62]) board(0, 0.04, offset, 2.52, 0.012, 0.048, gold);
  for (let i = -8; i <= 8; i++) board(i * 0.151, 0.036, 1.735, 0.036, 0.019, i % 2 ? 0.14 : 0.22, 0xefbb65);
  board(0, 0.1, -0.69, 2.62, 1.52, 0.18, dark);
  board(0, 0.2, -0.09, 2.72, 0.25, 1.48, oak);
  board(0, 0.08, 0.84, 2.56, 0.72, 0.55, dark);
  for (let i = -5; i <= 5; i++) board(i * 0.226, 0.1, 1.12, 0.214, 0.63, 0.047, i % 2 ? 0xb46c3a : oak);
  for (const y of [0.12, 0.65]) board(0, y, 1.17, 2.63, 0.078, 0.055, iron);
  for (const u of [-1.24, -0.61, 0, 0.61, 1.24]) board(u, 0.12, 1.186, 0.049, 0.59, 0.042, brass);
  board(0, 0.76, 0.87, 2.78, 0.103, 0.8, 0xb9723c);
  board(0, 0.8, 1.267, 2.79, 0.048, 0.058, gold);
  board(0, 0.09, 1.23, 0.84, 0.77, 0.058, jade);
  diamond(0, 0.46, 1.265, 0.32, 0.38, gold);
  diamond(0, 0.46, 1.275, 0.215, 0.27, teal);
  diamond(0, 0.46, 1.285, 0.07, 0.12, 0xffef8b);
  for (const side of [-1, 1]) {
    const u = side * 1.275;
    for (const v of [-0.7, 0.58]) {
      post(u, 0.02, v, 0.107, 1.97, dark, 0.8);
      for (const y of [0.13, 0.71, 1.86]) post(u, y, v, 0.124, 0.097, brass);
      rod([u, 1.31, v], [u - side * 0.43, 2.03, v], 0.064, oak);
    }
    board(u, 0.09, -0.12, 0.108, 0.49, 1.48, dark);
    rod([u, 1.92, -0.75], [u, 2.651, -0.17], 0.066, oak);
    rod([u, 2.651, -0.17], [u, 1.91, 0.59], 0.066, oak);
  }
  barrel(x - 1.62, z + 0.14);
  barrel(x + 1.62, z - 0.25);

  // Rows of corked flasks and a pyramid of oranges on the display table.
  const flask = (u, v, h, color) => {
    post(u, 0.86, v, 0.091, 0.14 * h, color, 1.35);
    post(u, 0.86 + 0.14 * h, v, 0.124, 0.115 * h, color, 0.47);
    post(u, 0.86 + 0.255 * h, v, 0.053, 0.081 * h, gold);
    post(u, 0.86 + 0.336 * h, v, 0.043, 0.049, oak);
    post(u - 0.037, 0.86 + 0.153 * h, v + 0.106, 0.026, 0.069, 0xffefdb, 0.34, 5);
  };
  flask(-0.99, 0.85, 1.32, 0x3deafe);
  flask(-0.73, 1.03, 0.83, 0x9646ea);
  flask(-1.03, 1.13, 0.85, 0xe92950);
  for (let i = 0; i < 6; i++) {
    const u = 0.58 + (i % 3) * 0.19 + (i > 2 ? -0.05 : 0),
      v = 0.93 + Math.floor(i / 3) * 0.16;
    post(u, 0.863, v, 0.096, 0.081, i % 2 ? 0xffb718 : 0xed5825, 1.1, 6);
    post(u, 0.944, v, 0.104, 0.085, i % 2 ? 0xffdb4d : 0xff892d, 0.35, 6);
  }
  for (let i = 0; i < 3; i++) post(0.65 + i * 0.134, 0.999, 1.02, 0.095, 0.13, 0xffb51d, 0.66, 7);
  for (const v of [0.76, 1.21]) board(0.77, 0.86, v, 0.82, 0.09, 0.045, oak);
  for (const u of [0.36, 1.18]) board(u, 0.86, 0.99, 0.055, 0.09, 0.49, oak);

  // A hooded vendor leaning on the counter.
  post(0, 0.46, 0.28, 0.295, 0.73, 0x9a3031, 1.13);
  post(0, 1.15, 0.36, 0.344, 0.24, 0x692029, 0.88);
  post(0, 1.34, 0.36, 0.29, 0.39, 0xb64030, 0.64);
  post(0, 1.715, 0.36, 0.19, 0.098, 0xe59436, 0.24);
  post(0, 1.31, 0.54, 0.204, 0.345, 0xc17545, 0.97);
  post(0, 1.1, 0.66, 0.09, 0.287, 0x643228, 2.08);
  post(0, 1.36, 0.75, 0.063, 0.093, 0xe19b6e, 0.79);
  board(0, 1.59, 0.69, 0.42, 0.073, 0.067, gold);
  for (const side of [-1, 1]) {
    board(0.085 * side, 1.476, 0.724, 0.077, 0.042, 0.041, 0x321b21);
    rod([0.227 * side, 1.15, 0.37], [0.298 * side, 0.98, 0.84], 0.138, 0xb94231, 0.11);
    post(0.296 * side, 0.865, 0.912, 0.094, 0.136, 0xec9853);
  }

  // Silk bands follow the sloping ribs. Each has a rolled gold border and
  // a separate scallop so it catches light from the side as well as above.
  const roof = (u, v, dy = 0) =>
    point(
      u,
      2.886 -
        Math.abs(v + 0.19) * 0.924 -
        0.115 * Math.sin(((u + 1.55) * Math.PI) / 3.1) +
        0.02 * Math.cos((u * 18 * Math.PI) / 3.1) +
        dy,
      v,
    );
  for (let i = 0; i < 9; i++) {
    const left = -1.55 + (i * 3.1) / 9,
      right = left + 3.1 / 9,
      mid = (left + right) / 2;
    const cloth = i % 2 ? silk : teal;
    for (const [a, b] of [
      [left, mid],
      [mid, right],
    ]) {
      for (const [v, w] of [
        [-1.03, -0.19],
        [-0.19, 0.55],
        [0.55, 0.63],
      ]) {
        quad(
          roof(a, v),
          roof(b, v),
          roof(b, w),
          roof(a, w),
          v === 0.55 ? brass : cloth,
          a === left ? 1.13 : 0.94,
        );
      }
    }
    const tail = (u, d = 0) => point(u, 2.026 - 0.106 * Math.sin(((u + 1.55) * Math.PI) / 3.1) + d, 0.64);
    quad(roof(left, 0.63), roof(right, 0.63), tail(right), tail(left), cloth);
    triangle(tail(left), tail(right), tail(mid, -0.162), i % 2 ? brass : jade);
    post(mid, tail(mid, -0.21)[1], 0.65, 0.031, 0.084, gold, 0.8, 5);
  }
  rod([-1.69, 2.852, -0.19], [1.69, 2.852, -0.19], 0.077, brass);
  for (const u of [-1.505, 1.505]) {
    post(u, 2.84, -0.19, 0.086, 0.125, dark);
    post(u, 2.949, -0.19, 0.121, 0.103, brass, 1.15);
    post(u, 3.05, -0.19, 0.139, 0.26, gold, 0);
  }

  // Brass-edged trade emblem sewn into the center of the canopy.
  const emblem = (radius, v, dy, color) =>
    quad(
      roof(0, v - radius * 0.75, dy),
      roof(radius, v, dy),
      roof(0, v + radius * 0.75, dy),
      roof(-radius, v, dy),
      color,
    );
  emblem(0.34, 0.19, 0.078, gold);
  emblem(0.267, 0.19, 0.102, jade);
  emblem(0.158, 0.19, 0.125, 0xfcdf6d);
  emblem(0.076, 0.19, 0.137, 0xfff9e5);
  // Enamel coin sign suspended by a pair of chains.
  rod([1.28, 2.15, 0.46], [2.31, 2.15, 0.46], 0.066, dark);
  rod([1.28, 1.77, 0.46], [1.61, 2.15, 0.46], 0.045, brass);
  for (const u of [1.75, 2.05]) rod([u, 2.15, 0.46], [u, 1.84, 0.46], 0.022, gold);
  rod([1.9, 1.52, 0.39], [1.9, 1.52, 0.56], 0.401, brass, 0.401, 12);
  rod([1.9, 1.52, 0.55], [1.9, 1.52, 0.59], 0.329, jade, 0.329, 12);
  diamond(1.9, 1.52, 0.608, 0.226, 0.268, gold);
  diamond(1.9, 1.52, 0.616, 0.112, 0.14, 0xfff1be);

  // The weather particle pass supplies the lantern's animated halo.
  const [u, y, v] = lantern;
  rod([-1.27, 2.12, 0.61], [u - 0.12, 2.12, v], 0.061, dark);
  post(u, y - 0.19, v, 0.18, 0.38, 0xffeb78, 0.92, 6);
  post(u, y - 0.23, v, 0.19, 0.062, iron);
  post(u, y + 0.17, v, 0.229, 0.133, brass, 0.36);
  post(u, y + 0.3, v, 0.046, 0.12, iron);
  for (const a of [-0.123, 0.123]) post(u + a, y - 0.17, v + 0.082, 0.022, 0.34, iron, 1, 4);
  blot(x + u, z + v, 0.87, 0.68, '#ff9d3177');
}
