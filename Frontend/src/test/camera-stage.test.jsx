import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { cameraStage } from '../features/student/recognition/camera-stage.js';
import { WorkspaceAttempt } from '../features/student/recognition/WorkspaceAttempt.jsx';

const model = { labels: ['A', 'E', 'I', 'O', 'U', 'NONE'], prototypes: [{ hand: 'Right' }] };

function sources({ camera = {}, attempt = {}, operation = {}, capture = {} } = {}) {
  return {
    camera: {
      state: 'live',
      hands: 0,
      error: '',
      detection: null,
      subscribe: () => () => {},
      start: vi.fn(),
      stop: vi.fn(),
      ...camera,
    },
    attempt: {
      busy: false,
      live: true,
      sameSession: true,
      supported: true,
      shown: false,
      countdown: { count: null },
      manual: vi.fn(),
      ...attempt,
    },
    operation: { model, loadError: '', result: null, error: '', clear: vi.fn(), ...operation },
    capture: { frames: null, error: '', clear: vi.fn(), ...capture },
    target: 'E',
  };
}

const shown = (result) =>
  sources({ attempt: { shown: true }, operation: { result }, capture: { frames: [{}] } });

test.each([
  ['off', sources({ camera: { state: 'off' } })],
  ['preparing', sources({ camera: { state: 'loading' } })],
  ['searching', sources({ operation: { model: null } })],
  ['error', sources({ camera: { state: 'error', error: 'Permiso denegado' } })],
  ['observation', sources({ operation: { model: null }, camera: { hands: 1 } })],
  ['searching', sources()],
  ['detected', sources({ camera: { hands: 1 } })],
  ['capturing', sources({ attempt: { busy: true, countdown: { count: 2 } } })],
  ['match', shown({ reason: 'CANDIDATE', label: 'E' })],
  ['different', shown({ reason: 'CANDIDATE', label: 'A' })],
  ['uncertain', shown({ reason: 'AMBIGUOUS', label: null })],
  ['uncertain', shown({ reason: 'CANDIDATE', label: 'E', captureIssue: 'PARTIAL_HAND' })],
  ['uncertain', sources({ capture: { error: 'Secuencia insuficiente' } })],
])('distingue la etapa %s con evidencia real', (id, input) => {
  expect(cameraStage(input).id).toBe(id);
});

test('una coincidencia se presenta como salida experimental, no como certificación', () => {
  const stage = cameraStage(shown({ reason: 'CANDIDATE', label: 'E' }));
  expect(stage.title).toBe('Coincidencia experimental');
  expect(stage.guidance).toMatch(/coincidencia con la vocal E/);
  expect(stage.detail).toMatch(/no constituye una validación lingüística definitiva/);
  const issue = cameraStage(
    shown({ reason: 'CANDIDATE', label: 'E', captureIssue: 'RAPID_MOVEMENT' }),
  );
  expect(issue.title).toBe('Resultado incierto');
  expect(cameraStage(shown({ reason: 'OUT_OF_DISTRIBUTION' })).guidance).toMatch(
    /No pudimos reconocer la vocal/,
  );
});

test('el panel muestra estado, etapa actual y acciones de repetición junto a la cámara', async () => {
  const user = userEvent.setup();
  const input = shown({ reason: 'CANDIDATE', label: 'A' });
  const reference = vi.fn();
  render(<WorkspaceAttempt {...input} onReference={reference} />);
  expect(screen.getByRole('status')).toHaveTextContent('Otra vocal detectada');
  expect(screen.getByRole('status')).toHaveTextContent('Observa la referencia de la E');
  expect(screen.getByText('Resultado')).toHaveAttribute('aria-current', 'step');
  await user.click(screen.getByRole('button', { name: 'Intentar nuevamente' }));
  expect(input.attempt.manual).toHaveBeenCalledTimes(1);
  await user.click(screen.getByRole('button', { name: 'Ver referencia' }));
  expect(reference).toHaveBeenCalled();
});

test('sin mano visible orienta el encuadre y ofrece capturar manualmente', () => {
  render(<WorkspaceAttempt {...sources()} />);
  expect(screen.getByRole('status')).toHaveTextContent('Buscando tu mano');
  expect(screen.getByText('Mano')).toHaveAttribute('aria-current', 'step');
  expect(screen.getByRole('button', { name: 'Analizar mi seña' })).toBeEnabled();
  expect(screen.queryByRole('button', { name: 'Intentar nuevamente' })).toBeNull();
});

test('con la cámara apagada el panel ofrece activarla junto al estado', async () => {
  const user = userEvent.setup();
  const input = sources({ camera: { state: 'off' }, attempt: { live: false } });
  render(<WorkspaceAttempt {...input} />);
  expect(screen.getByRole('status')).toHaveTextContent('Cámara desactivada');
  await user.click(screen.getByRole('button', { name: 'Activar cámara' }));
  expect(input.camera.start).toHaveBeenCalled();
});
