import * as T from './three.js';
import { createTraveler } from './traveler.js';
import { houses } from './cabin-layout.js';
import { domesticLife } from './homelife.js';
import { furnish } from './cabin-art.js';
import { windowFeed } from './window-feed.js';
import { stairs, deckAt, slope } from './cabin-stairs.js';

// One room and one shared exterior render target, irrespective of the
// number of houses visited or the number of windows in the room.
export function roomScene(atlas, height) {
  const feed = windowFeed(height);
  let last, scene, room, family, traveler, state, shadow;
  const hush = { id: -1, age: -1, rate: 1, gust: 0, strength: 0 };
  return (renderer, camera, p, dt, time, distance, outside) => {
    const r = p.room;
    if (last !== r.id) {
      if (scene) {
        scene.remove(traveler.root, shadow);
        family.dispose();
        room.dispose();
      }
      scene = new T.Scene();
      const house = houses[r.id];
      room = furnish(scene, house, atlas, feed.texture);
      family = domesticLife(scene, house);
      if (!traveler) {
        traveler = createTraveler((x) => (state.y > 0 && state.y < stairs.height ? deckAt(x) : state.y));
        state = Object.create(p);
        shadow = new T.Mesh(
          new T.PlaneGeometry(1.16, 0.84),
          new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            vertexShader: `varying vec2 point;void main(){point=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
            fragmentShader: `varying vec2 point;void main(){float a=1.-smoothstep(.01,1.,dot(point,point));gl_FragColor=vec4(.09,.035,.018,.34*a*a);}`,
          }),
        );
        shadow.rotation.x = -Math.PI * 0.5;
      }
      scene.add(traveler.root, shadow);
      last = r.id;
    }
    state.x = r.x;
    feed.render(renderer, camera, houses[r.id], r, outside);
    state.y = r.y;
    state.z = r.z;
    state.yaw = r.yaw;
    traveler.root.visible = distance > 1.12;
    traveler.root.position.set(r.x, r.y, r.z);
    traveler.root.rotation.y = -r.yaw;
    const ascending = r.y > 0 && r.y < stairs.height;
    shadow.position.set(r.x, r.y + (ascending ? 0.13 : 0.037), r.z);
    shadow.visible = traveler.root.visible;
    shadow.rotation.y = ascending ? -Math.atan(slope) : 0;
    traveler.update(dt, state, 0);
    room.update(p, time, camera);
    family.update(p, dt, time);
    renderer.render(scene, camera);
    return { weather: hush, phase: traveler.phase };
  };
}
