// Atmosphere presets keep the original three persisted weather IDs.
const seasons = [
  [
    "#0c1432",
    "#454370",
    "#ee8879",
    "#feb78a",
    0xcbd8ff,
    1.04,
    0xffdec0,
    1.17,
    0x99baff,
    0x312f52,
    0.029,
    4,
    8,
    6,
  ],
  [
    "#101d36",
    "#3a4a67",
    "#807895",
    "#98a6b2",
    0xbcd7ff,
    1.12,
    0xffedcd,
    0.94,
    0x95b7ff,
    0x364969,
    0.046,
    -4,
    8,
    6,
  ],
  [
    "#91c7de",
    "#c9e1ea",
    "#fff1c7",
    "#feb78a",
    0xfff8e5,
    1.98,
    0xfff1cc,
    2.18,
    0xffbf88,
    0xf0cbba,
    0.021,
    4,
    8,
    6,
  ],
  [
    "#928ea7",
    "#f6b978",
    "#ffe1a7",
    "#f0b579",
    0xffdeb2,
    1.77,
    0xffbf7c,
    2.3,
    0xff9863,
    0xe9b484,
    0.031,
    -6,
    4.5,
    4,
  ],
  [
    "#284362",
    "#7d9cb6",
    "#fbd8d6",
    "#ebddec",
    0xd0e6ff,
    1.73,
    0xb3d1ff,
    1.3,
    0xe8cfff,
    0x97b0ca,
    0.03,
    2,
    8,
    2,
  ],
  [
    "#090e26",
    "#343360",
    "#a35681",
    "#ed9172",
    0xbaaaf9,
    1.08,
    0xffba87,
    1.6,
    0xef77a9,
    0x312244,
    0.036,
    -4,
    6,
    4,
  ],
];
function falling(snow) {
  const r = rng(snow ? 23 : 404),
    count = snow ? 440 : 58;
  const shape = snow ? new T.IcosahedronGeometry(0.016) : new T.OctahedronGeometry(0.065);
  if (!snow) shape.scale(1, 0.35, 0.62);
  const mesh = new T.InstancedMesh(
    shape,
    new T.MeshBasicMaterial({ transparent: true, opacity: snow ? 0.83 : 1, depthWrite: false }),
    count,
  );
  const pose = new T.Object3D();
  const specs = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, new T.Color(snow ? 0xeaf6ff : [0xc05e20, 0xe49920, 0xc94521, 0xe4ae44][i % 4]));
    return [r() * 21 - 11, r() * 9, r() * 7 - 1, 0.48 + 0.84 * r(), r() * 7];
  });
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.userData.advance = (t) => {
    specs.forEach(([x, y, z, s, p], i) => {
      const u = p + t * 0.86;
      pose.position.set(
        x + Math.sin(u) * s,
        ((y + 9 - ((t * (snow ? 0.65 : 1.23) * s) % 9)) % 9) - 0.45,
        z + 0.38 * Math.cos(u),
      );
      pose.scale.setScalar(s);
      if (!snow) pose.rotation.set(u * 3, x + u * 2, Math.sin(u));
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  mesh.userData.advance(0);
  return mesh;
}
