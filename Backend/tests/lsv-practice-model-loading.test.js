import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cameraStage } from '../../Frontend/src/features/student/recognition/camera-stage.js';

const common = (target, operation) => ({
  camera: { state: 'live', hands: 1, detection: { guidance: { ready: true } } },
  attempt: {
    busy: false,
    shown: false,
    sameSession: true,
    supported: false,
    handUnsupported: false,
  },
  operation,
  capture: { error: '' },
  target,
});

test('una vocal sin cargar no se anuncia como reconocimiento definitivamente no disponible', () => {
  const stage = cameraStage(common('A', { model: null, demoLoading: true }));
  assert.equal(stage.id, 'preparing');
  assert.match(stage.title, /Preparando/);
  assert.doesNotMatch(stage.guidance, /no disponible/i);
});

test('si la vocal no pudo cargarse muestra causa y reintento', () => {
  const stage = cameraStage(common('E', { model: null, demoError: 'Error de red' }));
  assert.equal(stage.id, 'preparing');
  assert.match(stage.title, /No se pudo preparar/);
});

test('una consonante sin modelo no se muestra falsamente habilitada', () => {
  const stage = cameraStage(common('B', { model: null }));
  assert.equal(stage.id, 'observation');
  assert.match(stage.title, /no disponible/i);
});
