import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, test, vi } from 'vitest';
import { SignPracticeWorkspace } from '../features/student/practice/SignPracticeWorkspace.jsx';
import { RecognitionModelProvider } from '../features/student/recognition/RecognitionModelProvider.jsx';
import { cameraFixture } from './camera-fixture.js';
import { LSV_LETTERS } from '../../../shared/lsv/labels.js';
import { letterResource } from '../features/student/resources/letter-resources.js';
import demoModel from '../../public/models/lsv-vowels-demo-v1.json';

const factory = vi.hoisted(() => vi.fn());
vi.mock('../features/student/recognition/hand-engine.js', () => ({ createHandEngine: factory }));

function setup() {
  const fixture = cameraFixture();
  factory.mockResolvedValue(fixture.engine);
  const transport = vi.fn().mockResolvedValue(new Response('', { status: 404 }));
  vi.stubGlobal('fetch', transport);
  render(
    <MemoryRouter>
      <RecognitionModelProvider>
        <SignPracticeWorkspace />
      </RecognitionModelProvider>
    </MemoryRouter>,
  );
  return { fixture, transport };
}

test('práctica muestra las 27 fichas autorizadas y reutiliza la cámara de la lección sin pedir permisos', async () => {
  const { fixture, transport } = setup();
  const picker = screen.getByRole('group', { name: 'Letra para practicar' });
  const options = within(picker).getAllByRole('radio');
  expect(options.map((option) => option.value)).toEqual(LSV_LETTERS);
  for (const option of options) {
    const letter = option.value;
    const resource = letterResource(letter);
    expect(resource.status).toBe('published');
    expect(option.closest('label').querySelector('img')).toHaveAttribute('src', resource.url);
    expect(option).toHaveAccessibleDescription('Observación');
  }
  expect(within(picker).getByRole('radio', { name: 'Letra A' })).toBeChecked();
  expect(await screen.findByRole('region', { name: 'Práctica con cámara' })).toHaveAttribute(
    'data-variant',
    'workspace',
  );
  fireEvent.click(within(picker).getByRole('radio', { name: 'Letra Ñ' }));
  const reference = await screen.findByRole('img', { name: /referencia de la letra Ñ/ });
  expect(reference).toHaveAttribute('src', letterResource('Ñ').url);
  expect(within(picker).getByRole('radio', { name: 'Letra Ñ' })).toBeChecked();
  expect(screen.queryByRole('img', { name: /referencia de la letra A/ })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Analizar mi seña' })).toBeNull();
  expect(fixture.getUserMedia).not.toHaveBeenCalled();
  expect(
    transport.mock.calls.every(([url, options]) => url.startsWith('/models/') && !options?.method),
  ).toBe(true);
});

test('cambiar la vocal detiene el vídeo anterior y exige activar de nuevo la cámara', async () => {
  const { fixture } = setup();
  await userEvent.click(await screen.findByRole('button', { name: 'Activar cámara' }));
  await screen.findByRole('button', { name: 'Detener cámara' });
  fireEvent.click(screen.getByRole('radio', { name: 'Letra E' }));
  await waitFor(() => expect(fixture.track.stop).toHaveBeenCalledTimes(1));
  expect(fixture.engine.close).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Activar cámara' })).toBeEnabled();
  expect(fixture.getUserMedia).toHaveBeenCalledTimes(1);
});

test('E puede cargar la demo de forma explícita tras un fallo, sin pedir cámara ni habilitar consonantes', async () => {
  const { fixture, transport } = setup();
  const user = userEvent.setup();
  await user.click(screen.getByRole('radio', { name: 'Letra E' }));
  expect(screen.getByRole('radio', { name: 'Letra E' })).toHaveAccessibleDescription('Observación');
  expect(transport).not.toHaveBeenCalled();
  await user.click(await screen.findByRole('button', { name: 'Cargar modelo de demostración' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el modelo');
  transport.mockResolvedValueOnce(Response.json(demoModel));
  await user.click(screen.getByRole('button', { name: 'Cargar modelo de demostración' }));
  expect(await screen.findByText(/mano derecha · sin evaluación independiente/)).toBeVisible();
  expect(screen.getByRole('radio', { name: 'Letra E' })).toHaveAccessibleDescription(
    'Experimental',
  );
  expect(screen.getByRole('radio', { name: 'Letra B' })).toHaveAccessibleDescription('Observación');
  expect(fixture.getUserMedia).not.toHaveBeenCalled();
  expect(transport).toHaveBeenLastCalledWith('/models/lsv-vowels-demo-v1.json', {
    credentials: 'omit',
    signal: expect.any(AbortSignal),
  });
});

test('el detector adapta la referencia sin selector ni otra solicitud de cámara', async () => {
  const { fixture } = setup();
  await userEvent.click(await screen.findByRole('button', { name: 'Activar cámara' }));
  await screen.findByRole('button', { name: 'Detener cámara' });
  expect(screen.queryByLabelText('Mano para practicar')).toBeNull();
  const video = document.querySelector('video');
  let time = 0;
  Object.defineProperties(video, {
    readyState: { value: 2 },
    videoWidth: { value: 640 },
    videoHeight: { value: 480 },
    currentTime: { get: () => time },
  });
  fixture.engine.detect.mockReturnValue({
    landmarks: [
      Array.from({ length: 21 }, (_, i) => ({ x: 0.4 + i * 0.005, y: 0.4 + i * 0.008, z: 0 })),
    ],
    handedness: [[{ categoryName: 'Left', score: 0.99 }]],
  });
  for (const now of [100, 200, 300])
    act(() => {
      time = now / 1000;
      fixture.tick(now);
    });
  expect(fixture.getUserMedia).toHaveBeenCalledTimes(1);
  expect(fixture.track.stop).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('radio', { name: 'Letra E' }));
  expect(screen.queryByLabelText('Mano para practicar')).toBeNull();
  expect(
    screen.getByRole('img', { name: /referencia de la letra E/ }).parentElement,
  ).toHaveAttribute('data-mirrored', 'true');
});
