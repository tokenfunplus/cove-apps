import * as T from './three.js';
import { dissolve, release } from './regions.js';
import { cloudLight } from './landscape.js';

// A woven border and double lozenge stay crisp while the cloth ripples.
function pennant() {
  const width = 128,
    height = 64;
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const margin = Math.min(y, height - 1 - y);
      const thread = Math.abs(x - 42) + Math.abs(y - 31.5);
      const gold = (thread > 12 && thread < 17) || thread < 6 || margin === 4 || x === 8;
      const ink = margin < 2 || x < 6 ? 0x702326 : gold ? 0xffe197 : 0xd7301c;
      const n = (y * width + x) * 4;
      pixels[n] = ink >> 16;
      pixels[n + 1] = (ink >> 8) & 255;
      pixels[n + 2] = ink & 255;
      pixels[n + 3] = 255;
    }
  const map = new T.DataTexture(pixels, width, height);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}

// One draw for the painted timberwork, one for the gold lamp, one for cloth.
// The pennant's horizontal axis follows the valley gusts that move embers.
export function waypost(scene, site, shared, cover) {
  const root = new T.Group();
  const maple = 0x964224,
    oak = 0x512c29,
    paint = 0x193e49,
    brass = 0xea9136,
    linen = 0xffecaa,
    vermilion = 0xc53220;
  const pos = [],
    rgb = [],
    norm = [];
  function add(shape, color, x, y, z, rz = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.rotateZ(rz);
    g.translate(x, y, z);
    const c = new T.Color(color);
    pos.push(...g.attributes.position.array);
    norm.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) rgb.push(c.r, c.g, c.b);
    shape.dispose();
    if (g !== shape) g.dispose();
  }
  function band(r, s, y, length, tint) {
    add(new T.CylinderGeometry(r, s, length, 8), tint, 0, y, 0);
  }
  function box(x, y, z, w, h, d, color, a = 0) {
    add(new T.BoxGeometry(w, h, d), color, x, y, z, a);
  }
  band(0.062, 0.119, 1.25, 3.52, maple);
  for (const h of [0.22, 0.63, 2.01, 2.33, 2.94]) band(0.116, 0.119, h, 0.055, brass);
  band(0.135, 0.226, 0.18, 0.64, paint);
  band(0.124, 0.144, 0.39, 0.062, brass);
  // Framed letter with a wax seal on each face of the sign.
  box(0, 1.6, 0, 0.78, 0.56, 0.13, oak);
  for (const dir of [-1, 1]) {
    box(0, 1.6, 0.074 * dir, 0.73, 0.51, 0.037, brass);
    box(0, 1.6, 0.1 * dir, 0.677, 0.451, 0.04, paint);
    box(0, 1.6, 0.128 * dir, 0.48, 0.297, 0.029, linen);
    for (const s of [-1, 1]) box(s * 0.12, 1.666, 0.146 * dir, 0.278, 0.024, 0.012, oak, 0.55 * s);
    add(new T.IcosahedronGeometry(0.066, 1), vermilion, 0, 1.584, 0.154 * dir);
  }
  band(0.265, 0.123, 3.043, 0.155, oak);
  band(0.275, 0.265, 3.133, 0.04, brass);
  for (let i = 0; i < 4; i++)
    box(0.149 * (i % 2 ? 1 : -1), 3.354, 0.149 * (i < 2 ? 1 : -1), 0.035, 0.45, 0.035, paint);
  band(0.269, 0.305, 3.571, 0.07, brass);
  band(0.054, 0.29, 3.704, 0.202, paint);
  add(new T.OctahedronGeometry(0.074), brass, 0, 3.858, 0);
  const wood = new T.BufferGeometry();
  for (const [name, values] of [
    ['position', pos],
    ['normal', norm],
    ['color', rgb],
  ])
    wood.setAttribute(name, new T.Float32BufferAttribute(values, 3));
  const body = new T.Mesh(wood, new T.MeshLambertMaterial({ vertexColors: true }));
  cloudLight(body.material, shared);
  body.receiveShadow = body.castShadow = true;
  body.rotation.y = site.a < 1 ? -site.a : Math.PI - site.a;
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.18, 0.16, 0.425, 8),
    new T.MeshBasicMaterial({ color: 0xffdf70 }),
  );
  glass.position.y = 3.351;
  const cloth = new T.PlaneGeometry(1, 1, 14, 6);
  const banner = new T.Mesh(cloth, new T.MeshLambertMaterial({ map: pennant(), side: T.DoubleSide }));
  const stitch = [];
  const edge = cloth.attributes.position;
  for (let i = 0; i < edge.count; i++) {
    const u = edge.getX(i) + 0.5,
      v = edge.getY(i);
    stitch.push([u * (1.66 - 0.54 * Math.pow(u, 4) * (1 - Math.abs(2 * v))), v]);
  }
  cloth.boundingSphere = new T.Sphere(new T.Vector3(0.8, 2.6, 0), 1.9);
  banner.rotation.y = Math.atan2(0.74, 0.67);
  root.add(body, glass, banner);
  for (const node of root.children) dissolve(node.material, cover);
  scene.add(root);
  let delay = 10;
  return {
    dispose() {
      banner.material.map.dispose();
      release(root);
    },
    update(n, time, gust, range, waiting) {
      root.visible = cover.value > 0;
      if (!root.visible) return;
      root.position.set(site.lamp[0], n.ground(...site.lamp), site.lamp[1]);
      if (range > 45 && time - delay >= 0 && time - delay < 0.093) return;
      delay = time;
      for (let i = 0; i < stitch.length; i++) {
        const [u, v] = stitch[i],
          p = 5 * time - u * 5.5;
        edge.setXYZ(
          i,
          0.06 + u * (0.82 + 0.15 * gust),
          2.612 + v * 0.555 + u * (0.041 * Math.sin(p) - 0.265 + 0.223 * gust),
          u * (0.094 + 0.062 * gust) * Math.sin(p + 0.3),
        );
      }
      edge.needsUpdate = true;
      cloth.computeVertexNormals();
      if (waiting) glass.material.color.setRGB(0.25, 1, 0.68 + 0.1 * Math.sin(time * 4));
      else glass.material.color.setRGB(1, 0.68 + 0.091 * Math.sin(time * 5), 0.21);
    },
  };
}
