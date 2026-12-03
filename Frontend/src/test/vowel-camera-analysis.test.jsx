import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { syntheticExperimental } from '../../../Backend/tests/fixtures/lsv-experimental-synthetic.js';
import { syntheticRecording } from '../../../Backend/tests/fixtures/lsv-synthetic.js';
import { trainCollectedModel } from '../../../shared/lsv/collected-training.js';
import { RecognitionModelContext } from '../features/student/recognition/model-context.js';
import { useLocalModel } from '../features/student/recognition/use-local-model.js';
import { useModelAttempt } from '../features/student/recognition/use-model-attempt.js';
import { useSequenceCapture } from '../features/student/recognition/use-sequence-capture.js';
import { WorkspaceAttempt } from '../features/student/recognition/WorkspaceAttempt.jsx';
import { fakeCamera } from './attempt-fixture.js';

// Figuras sintéticas para verificar captura y clasificación reales, sin medir precisión en LSV.
const samples = ['A', 'E', 'NONE'].map((label) => ({
  ...syntheticExperimental(label),
  frames: syntheticRecording(label, 'train', label === 'E' ? 0.1 : 0).frames,
}));
const { model } = trainCollectedModel(samples);

function Practice({ camera }) {
  const operation = useLocalModel();
  const capture = useSequenceCapture(camera, { allowBriefLoss: true });
  const attempt = useModelAttempt({ camera, capture, operation, target: 'E', lab: false });
  return <WorkspaceAttempt {...{ camera, capture, operation, attempt }} target="E" />;
}

function feed(camera, frames, hand = 'Right', absent = false) {
  const start = performance.now();
  for (const frame of frames) {
    camera.receive(
      {
        landmarks: absent ? [] : [frame.points.map(([x, y, z]) => ({ x, y, z }))],
        handedness: absent ? [] : [[{ categoryName: hand, score: 0.99 }]],
      },
      { time: start + frame.t, width: 640, height: 480 },
    );
  }
  vi.advanceTimersByTime(3000);
}

test('E encadena coincidencia, otra vocal, abstención y fallos sin conservar resultados anteriores', () => {
  vi.stubGlobal('isSecureContext', true);
  vi.useFakeTimers();
  try {
    const [a, e, none] = samples;
    const camera = { ...fakeCamera(), hands: 1, hand: 'Right' };
    render(
      <RecognitionModelContext.Provider value={{ model }}>
        <Practice camera={camera} />
      </RecognitionModelContext.Provider>,
    );
    const panel = screen.getByRole('region', { name: 'Tu intento' });
    const check = (button, frames, hand, absent) => {
      fireEvent.click(within(panel).getByRole('button', { name: button }));
      expect(panel).toHaveAttribute('data-stage', 'capturing');
      expect(
        within(panel).queryByText(/coincidencia con la vocal E|posible vocal distinta/),
      ).toBeNull();
      act(() => vi.advanceTimersByTime(3000));
      act(() => feed(camera, frames, hand, absent));
    };
    check('Analizar mi seña', e.frames);
    expect(panel).toHaveAttribute('data-stage', 'match');
    expect(panel).toHaveTextContent(
      '¡Muy bien! El modelo reconoció una coincidencia con la vocal E',
    );
    expect(panel).toHaveTextContent('no constituye una validación lingüística definitiva');
    check('Intentar nuevamente', a.frames);
    expect(panel).toHaveAttribute('data-stage', 'different');
    expect(panel).toHaveTextContent('posible vocal distinta (A)');
    check('Intentar nuevamente', none.frames);
    expect(panel).toHaveAttribute('data-stage', 'uncertain');
    expect(panel).toHaveTextContent('No pudimos reconocer la vocal en este intento');
    check('Intentar nuevamente', e.frames, 'Left');
    expect(panel).toHaveTextContent('no tiene cobertura para E con la mano izquierda');
    check('Intentar nuevamente', e.frames, 'Right', true);
    expect(panel).toHaveTextContent('No podemos ver tu mano');
    check('Intentar nuevamente', e.frames.slice(0, 1));
    expect(panel).toHaveTextContent('La captura no reunió una secuencia suficiente');
    expect(panel).not.toHaveTextContent(/incorrect[oa]/i);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
