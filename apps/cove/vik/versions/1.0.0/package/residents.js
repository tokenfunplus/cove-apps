import { rounds } from './hamlet.js';
import { hearths } from './hearths.js';
import { shelter } from './lean-to.js';
import { posts } from './wander.js';
import { waypost } from './wander-art.js';
import { tailorVillager } from './villager.js';
import { cloudLight } from './landscape.js';
import { dissolve, release } from './regions.js';
import { smooth } from './valley.js';

// The route lives in the simulation even while nobody can see the actor.
// Use its entire footprint so a long errand can never outrun the model.
export function residents(regions, scene, shared, routes = rounds) {
  const population = routes === rounds ? routes.concat(posts.map((s) => s.path)) : routes;
  population.forEach((path, i) => {
    const home = routes === rounds ? hearths[i] : null;
    const postIndex = i - routes.length;
    const post = posts[postIndex];
    const id = post?.actor ?? i;
    const xs = path.map((a) => a[0]),
      zs = path.map((a) => a[1]);
    if (home) {
      xs.push(home.x);
      zs.push(home.z);
    }
    const x = (Math.min(...xs) + Math.max(...xs)) * 0.5;
    const z = (Math.min(...zs) + Math.max(...zs)) * 0.5;
    const reach = Math.max(
      home ? Math.hypot(x - home.x, z - home.z) : 0,
      ...path.map(([a, b]) => Math.hypot(x - a, z - b)),
    );
    regions.add({
      x,
      z,
      radius: 142 + reach,
      lead: 112,
      retain: 76,
      *build() {
        const model = yield* tailorVillager(id, post);
        const { root, outline } = model;
        const cover = { value: 0 },
          ink = { value: 0 },
          outdoor = { value: 0 };
        root.traverse((o) => {
          if (id === 2) o.layers.enable(1);
          if (o.material?.isMeshLambertMaterial) {
            cloudLight(o.material, shared);
            dissolve(o.material, cover);
          }
        });
        dissolve(outline.material, ink);
        regions.gpu?.compile(root);
        if (regions.gpu) regions.gpu.upload(root.children[0].geometry);
        root.visible = false;
        scene.add(root);
        const lamp = post && waypost(scene, post, shared, outdoor);
        const camp = home?.tent ? shelter(scene, home, shared, outdoor, post?.wool) : null;
        let delay = 0,
          previous = null;
        return {
          dispose() {
            camp?.dispose();
            lamp?.dispose();
            release(root);
          },
          update(p, dt, time, gust, d, age) {
            const n = post ? p.wanderers[postIndex] : p.locals[id];
            const range = Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z);
            const speaking = p.speaker === n;
            const inside = n.inside || 0;
            outdoor.value = speaking ? 1 : age * (1 - smooth(100, 142, range));
            camp?.update(n, p);
            cover.value = outdoor.value * (1 - smooth(0.48, 0.95, inside));
            lamp?.update(n, time, gust, range, postIndex === p.post?.to);
            root.visible = cover.value > 0;
            if (!root.visible) {
              previous = null;
              return;
            }
            root.position.set(n.x, n.y, n.z);
            if (inside && home) {
              root.position.x -= Math.sin(home.yaw) * inside * 1.29;
              root.position.z -= Math.cos(home.yaw) * inside * 1.29;
            }
            root.rotation.y = -n.yaw;
            ink.value = (1 - smooth(21, 28, range)) * cover.value;
            outline.visible = ink.value > 0;
            delay += dt;
            if (n !== previous || range < 36 || delay > 0.105 || speaking) {
              n.wind = gust;
              model.update(delay, n);
              delay = 0;
              previous = n;
            }
          },
        };
      },
    });
  });
}
