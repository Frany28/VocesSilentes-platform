import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeUnimetWorldPose,
  validateUnimetWorldResearch,
  nearestUnimetWorldReferences,
} from '../../shared/lsv/unimet-world-pose.js';

const makePose = () =>
  Array.from({ length: 21 }, (_, index) => [
    index * 0.007,
    Math.sin(index / 4) * 0.02,
    Math.cos(index / 5) * 0.005,
  ]);
const hash = (character) => character.repeat(64);
const research = (points) => ({
  format: 'UNIMET_WORLD_STATIC_RESEARCH_V1',
  coordinateConvention: 'MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED',
  samples: [{ label: 'B', sourceSha256: hash('a'), points }],
});

test('normalización WORLD UNIMET: invariancia a traslación y escala uniforme positiva', () => {
  const original = makePose();
  const shifted = original.map((point) => point.map((v, i) => v * 3 + [1, -2, 7][i]));
  const first = normalizeUnimetWorldPose(original);
  const second = normalizeUnimetWorldPose(shifted);
  first.forEach((point, index) =>
    point.forEach((value, axis) => assert.ok(Math.abs(value - second[index][axis]) < 1e-10)),
  );
  assert.ok(Math.abs(Math.max(...first.map((point) => Math.hypot(...point))) - 1) < 1e-10);
});

test('solo compara posturas WORLD auténticas normalizadas; no crea puntuaciones LSV', () => {
  const pose = makePose();
  const artifact = research(normalizeUnimetWorldPose(pose));
  assert.equal(validateUnimetWorldResearch(artifact), artifact);
  const nearest = nearestUnimetWorldReferences(artifact, pose);
  assert.equal(nearest.length, 1);
  assert.equal(nearest[0].label, 'B');
  assert.ok(nearest[0].distance < 1e-12);
  assert.equal(nearest[0].confidence, undefined);
  assert.equal(nearest[0].correct, undefined);
});

test('rechaza secuencias inventadas, letras dinámicas, NONE y muestras con puntos inválidos', () => {
  const valid = normalizeUnimetWorldPose(makePose());
  assert.throws(
    () => normalizeUnimetWorldPose(Array.from({ length: 21 }, () => [0, 0, 0])),
    /palma/,
  );
  assert.throws(() => normalizeUnimetWorldPose([[0, 0, 0]]), /21 puntos/);
  assert.throws(() => validateUnimetWorldResearch(research([[0, 0, 0]])), /21 puntos/);
  for (const label of ['J', 'Ñ', 'Z', 'NONE']) {
    const invalid = research(valid);
    invalid.samples[0].label = label;
    assert.throws(() => validateUnimetWorldResearch(invalid), /Etiqueta/);
  }
  const duplicate = research(valid);
  duplicate.samples.push({ ...duplicate.samples[0] });
  assert.throws(() => validateUnimetWorldResearch(duplicate), /duplicado/);
});
