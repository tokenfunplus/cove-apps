import test from 'node:test';
import assert from 'node:assert/strict';
import { coats, styleCloth } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pile.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { makeSewn, disposeObject } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';

test('fabric changes update both the backing and pile without replacing the toy', () => {
  const toy = makeSewn(makePattern([examplePath('cat')]), [], { fibers: 100 });
  const body = toy.parts[0];
  const materials = [body.material, body.children[0].material];
  const style = { color: '#cf9867', fluffy: true, accent: '#abdaca' };
  for (const [index, print] of coats.entries()) {
    styleCloth(toy.controls, { ...style, print });
    for (const { uniforms } of materials) {
      assert.equal(uniforms.coatIndex.value, index);
      assert.equal(uniforms.shag.value, 1);
      assert.equal(uniforms.tint.value.getHexString('srgb-linear'), 'cf9867');
      assert.equal(uniforms.accent.value.getHexString('srgb-linear'), 'abdaca');
    }
  }
  for (const print of [undefined, 'unknown']) {
    styleCloth(toy.controls, { color: style.color, print });
    assert.equal(toy.controls.coatIndex.value, 0);
    assert.equal(toy.controls.shag.value, 0);
    assert.equal(toy.controls.accent.value.getHexString('srgb-linear'), 'fff2de');
  }
  disposeObject(toy.root);
});
