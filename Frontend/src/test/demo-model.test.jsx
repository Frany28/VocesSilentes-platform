import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useLocalModel } from '../features/student/recognition/use-local-model.js';
import { RecognitionModelProvider } from '../features/student/recognition/RecognitionModelProvider.jsx';
import { trainExperimentalModel } from '../../../shared/lsv/experimental-train.js';
import { trainCollectedModel } from '../../../shared/lsv/collected-training.js';
import { createDemoRelease } from '../../../shared/lsv/demo-release.js';
import { syntheticExperimental } from '../../../Backend/tests/fixtures/lsv-experimental-synthetic.js';
import { predictSequence, validateModel } from '../../../shared/lsv/classifier.js';
import publishedDemo from '../../public/models/lsv-vowels-demo-v1.json';

const load = (hook, model) => {
  const file = { size: 10000, text: async () => JSON.stringify(model) };
  return act(() => hook.result.current.load({ target: { files: [file], value: '' } }));
};

test('un artefacto importado en el laboratorio no activa la demostración de práctica', async () => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  vi.stubGlobal('location', { protocol: 'https:', hostname: 'example.test' });
  const samples = ['A', 'NONE'].map((label) => syntheticExperimental(label));
  const demo = createDemoRelease(trainExperimentalModel(samples).model);
  const hook = renderHook(useLocalModel, { wrapper: RecognitionModelProvider });
  try {
    await load(hook, demo);
    expect(hook.result.current.model).toBeNull();
    act(() => hook.result.current.predict(samples[0].frames));
    expect(hook.result.current.result).toBeNull();
    expect(request).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

test('un modelo propio puede activarse explícitamente en contexto seguro e inferir sin red', async () => {
  const request = vi.fn();
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('fetch', request);
  const samples = ['Ñ', 'NONE'].map((label) => syntheticExperimental(label));
  const { model } = trainCollectedModel(samples);
  const hook = renderHook(useLocalModel, { wrapper: RecognitionModelProvider });
  try {
    expect(hook.result.current.model).toBeNull();
    await load(hook, model);
    expect(hook.result.current.model.usage).toBe('COLLECTED_SESSION_PRACTICE');
    act(() => hook.result.current.predict(samples[0].frames));
    expect(hook.result.current.result.label).toBe('Ñ');
    act(() => hook.result.current.predict(samples[1].frames));
    expect(hook.result.current.result.reason).toBe('BACKGROUND');
    expect(request).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

test('el artefacto publicado distingue sus prototipos A y E y se abstiene con la izquierda', () => {
  const model = validateModel(publishedDemo);
  const examples = model.prototypes.filter(({ label }) => ['A', 'E'].includes(label));
  expect(examples.filter(({ label }) => label === 'E')).toHaveLength(2);
  for (const { hand, label, sequence } of examples) {
    expect(hand).toBe('Right');
    expect(predictSequence(model, sequence, 'Right')).toMatchObject({ label, reason: 'CANDIDATE' });
    expect(predictSequence(model, sequence, 'Left')).toMatchObject({
      label: null,
      reason: 'UNSUPPORTED_HAND',
    });
  }
});
