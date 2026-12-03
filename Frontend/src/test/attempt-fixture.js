import { act, fireEvent, screen } from '@testing-library/react';
import { createElement } from 'react';
import { expect, vi } from 'vitest';
import { trainCollectedModel } from '../../../shared/lsv/collected-training.js';
import { syntheticExperimental } from '../../../Backend/tests/fixtures/lsv-experimental-synthetic.js';
import { RecognitionModelContext } from '../features/student/recognition/model-context.js';

// Geometría sintética de prueba (A/NONE): valida el software, no reconoce LSV real.
export const samples = ['A', 'NONE'].map((label) => syntheticExperimental(label));
const collectedModel = trainCollectedModel(samples).model;

/**
 * Proporciona el modelo numérico de prueba sin descargar ni instalar un artefacto público.
 * @param {{children: import('react').ReactNode}} props Pantalla bajo prueba.
 * @returns {import('react').ReactElement} Contexto de sesión para las pruebas del intento.
 */
export function WithCollectedModel({ children }) {
  return createElement(
    RecognitionModelContext.Provider,
    { value: { model: collectedModel } },
    children,
  );
}

/**
 * Cámara simulada que entrega frames manualmente; no simula reconocimiento.
 * @returns {object} Estado live y suscripción.
 */
export function fakeCamera() {
  // Varios suscriptores a la vez, como useHandCamera: captura, captura automática e indicaciones.
  const listeners = new Set();
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  // Igual que useHandCamera: Set.forEach también entrega el frame a quien se suscribe durante el reparto.
  const receive = (result, timing) => listeners.forEach((listener) => listener(result, timing));
  return { state: 'live', sessionId: 'test', subscribe, receive };
}

/**
 * Pulsa capturar, recorre la cuenta atrás y entrega los frames sintéticos de A.
 * @param {object} camera Cámara simulada.
 * @param {string} hand Lateralidad declarada en los frames.
 * @returns {Promise<void>} Intento terminado.
 */
export async function attempt(camera, hand) {
  vi.useFakeTimers();
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Analizar mi seña' }));
    expect(screen.getByText('Prepárate: la captura empieza en 3…')).toBeVisible();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText('Capturando… realiza la seña dentro del encuadre.')).toBeVisible();
    const origin = performance.now();
    act(() => {
      for (const frame of samples[0].frames)
        camera.receive(
          {
            landmarks: [frame.points.map(([x, y, z]) => ({ x, y, z }))],
            handedness: [[{ categoryName: hand }]],
          },
          { time: origin + frame.t, width: 640, height: 480 },
        );
      vi.advanceTimersByTime(3000);
    });
  } finally {
    vi.useRealTimers();
  }
}
