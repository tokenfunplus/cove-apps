import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreFor, scoreTitle, renderScore} from '../apps/cove/spire-of-tides/versions/1.0.2/package/scores.js';

const bellFloors = [10,20,30,40,50];
const areas = bellFloors.map(floor => scoreFor(floor, 'explore'));
const bosses = bellFloors.map(floor => scoreFor(floor, 'keeper'));
const scenes = [...areas, ...bosses, scoreFor(1,'fight'), scoreFor(4,'market'), scoreFor(50,'victory')];

test('each keeper, the skirmish theme and the five regional explorations have distinct scores', () => {
  assert.equal(new Set(scenes).size, 13);
  for (let floor = 1; floor <= 50; floor++) {
    assert.equal(scoreFor(floor, 'explore'), areas[Math.floor((floor-1)/10)]);
    assert.equal(scoreFor(floor, 'fight'), 'skirmish');
  }
  assert.equal(bosses.at(-1),'abyss');
});

test('each bilingual score renders an audible, seamless loop with headroom for its live percussion layer', () => {
  const fingerprints = new Set();
  for (const scene of scenes) {
    const {music, pressure, sampleRate} = renderScore(scene);
    assert.match(scoreTitle(scene, 'en'), /[A-Z]/);
    assert.match(scoreTitle(scene, 'zh'), /\p{Script=Han}/u);
    assert.equal(music.length, pressure.length);
    assert.ok(music.length / sampleRate >= 12);
    let peak = 0, energy = 0, drumEnergy = 0;
    for (let i = 0; i < music.length; i++) {
      peak = Math.max(peak, Math.abs(music[i]), Math.abs(music[i] + pressure[i]));
      energy += music[i] ** 2;
      drumEnergy += pressure[i] ** 2;
    }
    assert.ok(peak < 1 && energy / music.length > .002, scene);
    assert.ok(Math.abs(music[0] - music.at(-1)) < .002, scene);
    if (!['home', 'market'].includes(scene)) assert.ok(drumEnergy > 1, scene);
    fingerprints.add(energy.toFixed(3));
  }
  assert.equal(fingerprints.size, scenes.length);
});
