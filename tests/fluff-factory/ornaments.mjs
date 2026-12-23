import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { extraArt, featureSize, makeFeature } from '../../apps/cove/fluff-factory/versions/0.9.0/package/features.js';
import { clothControls } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pile.js';
import { disposeObject } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';

test('each accessory fits its selectable area and deforms with the plush', () => {
  const controls = clothControls();
  for (const kind of Object.keys(extraArt)) {
    const feature = makeFeature(kind, controls);
    const { min, max } = new T.Box3().setFromObject(feature);
    const [width, height] = featureSize[kind];
    assert.ok(Math.max(-min.x, max.x) <= width + 0.001, kind);
    assert.ok(Math.max(-min.y, max.y) <= height + 0.001, kind);
    assert.ok(max.z > 0 && max.z - min.z > 0.04, kind);
    for (const { geometry, material } of feature.children) {
      const { position, normal, color } = geometry.attributes;
      assert.equal(normal.count, position.count);
      if (color) assert.equal(color.count, position.count);
      if (geometry.index)
        assert.ok(
          geometry.index.array.every((i) => i < position.count),
          kind
        );
      const shader = { uniforms: {}, vertexShader: '#include <project_vertex>' };
      material.onBeforeCompile(shader);
      assert.equal(shader.uniforms.pressure, controls.pressure);
    }
    disposeObject(feature);
  }
});
