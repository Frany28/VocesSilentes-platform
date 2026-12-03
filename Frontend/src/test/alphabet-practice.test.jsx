import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { AlphabetCoverageTable } from '../features/student/recognition/AlphabetCoverageTable.jsx';
import { TrainingCoverage } from '../features/student/recognition/TrainingCoverage.jsx';
import { RecognitionModelContext } from '../features/student/recognition/model-context.js';
import { useAlphabetPracticeProgress } from '../features/student/recognition/use-alphabet-practice-progress.js';
import { trainCollectedModel } from '../../../shared/lsv/collected-training.js';
import { syntheticRecording } from '../../../Backend/tests/fixtures/lsv-synthetic.js';
import { LetterPractice } from '../features/student/curriculum/LetterPractice.jsx';
import publishedDemo from '../../public/models/lsv-vowels-demo-v1.json';

test('la cobertura del laboratorio refleja la demo activada y mantiene las consonantes pendientes', () => {
  render(
    <RecognitionModelContext.Provider value={{ demo: publishedDemo }}>
      <AlphabetCoverageTable samples={[]} />
    </RecognitionModelContext.Provider>,
  );
  fireEvent.click(screen.getByText('Cobertura de las 27 letras'));
  const vowel = screen.getByRole('rowheader', { name: 'E' }).closest('tr');
  expect(vowel).toHaveTextContent('Der. activa');
  expect(vowel).toHaveTextContent('Sin prueba independiente');
  expect(screen.getByRole('rowheader', { name: /^Ñ/ }).closest('tr')).toHaveTextContent(
    'Sin modelo',
  );
});

vi.mock('../features/student/recognition/CameraPracticeLoader.jsx', () => ({
  CameraPracticeLoader: ({ letter, trackAlphabetProgress }) => (
    <div data-track={trackAlphabetProgress}>Cámara para {letter}</div>
  ),
}));

test('la tabla nombra cada letra y distingue un modelo listo de uno habilitado', () => {
  const samples = [syntheticRecording('Ñ', 'train'), syntheticRecording('NONE', 'train')];
  const training = trainCollectedModel(samples);
  const view = render(
    <RecognitionModelContext.Provider value={{ model: null }}>
      <AlphabetCoverageTable samples={samples} training={training} />
    </RecognitionModelContext.Provider>,
  );
  screen.getByText('Cobertura de las 27 letras').click();
  const table = screen.getByRole('table', { name: /evaluación del abecedario/ });
  expect(within(table).getAllByRole('rowheader')).toHaveLength(27);
  const enye = within(table).getByRole('rowheader', { name: /^Ñ/ }).closest('tr');
  expect(enye).toHaveTextContent('Modelo disponible para activar');
  expect(enye).toHaveTextContent('Sin prueba independiente');
  view.rerender(
    <RecognitionModelContext.Provider value={{ model: training.model }}>
      <AlphabetCoverageTable samples={samples} training={training} />
    </RecognitionModelContext.Provider>,
  );
  expect(enye).toHaveTextContent('Reconocimiento habilitado');
  expect(within(table).getByRole('rowheader', { name: 'E' }).closest('tr')).toHaveTextContent(
    'Sin muestras en el lote',
  );
});

test('la cobertura revisada muestra ambas manos por grupo, Ñ y NONE, sin afirmar suficiencia', () => {
  render(<TrainingCoverage samples={[syntheticRecording('Ñ', 'train')]} />);
  const table = screen.getByRole('table', { name: 'Ejecuciones revisadas por mano y grupo' });
  const rows = within(table);
  expect(rows.getAllByRole('rowheader')).toHaveLength(28);
  const enye = rows.getByRole('rowheader', { name: 'Ñ' }).closest('tr');
  const [train, validation, test] = within(enye).getAllByRole('cell');
  expect(train).toHaveTextContent('Izquierda 0');
  expect(train).toHaveTextContent('Derecha 1');
  expect(validation).toHaveTextContent('Derecha 0');
  expect(test).toHaveTextContent('Derecha 0');
  expect(enye).toHaveTextContent('Requiere más datos');
  expect(rows.getByRole('rowheader', { name: 'NONE' }).closest('tr')).toHaveTextContent(
    'Sin muestras revisadas',
  );
});

test('desde la actividad de consonantes Ñ abre el mismo flujo con registro formativo', () => {
  const model = trainCollectedModel([
    syntheticRecording('Ñ', 'train'),
    syntheticRecording('NONE', 'train'),
  ]).model;
  render(
    <RecognitionModelContext.Provider value={{ model }}>
      <LetterPractice
        cards={[
          { letter: 'N', studyHint: 'Observa la ficha.' },
          { letter: 'Ñ', studyHint: 'Observa la ficha.' },
        ]}
      />
    </RecognitionModelContext.Provider>,
  );
  expect(screen.getByRole('button', { name: 'Practicar N frente a la cámara' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Practicar Ñ con cámara' }));
  expect(screen.getByText('Cámara para Ñ')).toHaveAttribute('data-track', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Volver a las letras' }));
  expect(screen.getByRole('button', { name: 'Practicar Ñ con cámara' })).toBeVisible();
});

test('el progreso formativo conserva los tres resultados sin almacenar puntos ni tocar el progreso de vocales', () => {
  const key = 'vs:alphabet-camera-progress:alphabet-fixture';
  const legacy = 'vs:vowel-progress:alphabet-fixture:m:l';
  localStorage.setItem(legacy, '{"version":1}');
  try {
    const first = renderHook(() => useAlphabetPracticeProgress('alphabet-fixture'));
    act(() => {
      first.result.current.record('Ñ', { reason: 'CANDIDATE', label: 'Ñ', frames: ['privado'] });
      first.result.current.record('Ñ', { reason: 'CANDIDATE', label: 'N' });
      first.result.current.record('Ñ', {
        reason: 'CANDIDATE',
        label: 'Ñ',
        captureIssue: 'PARTIAL_HAND',
      });
    });
    first.unmount();
    const resumed = renderHook(() => useAlphabetPracticeProgress('alphabet-fixture'));
    expect(resumed.result.current.letters).toEqual({
      Ñ: { matches: 1, different: 1, uncertain: 1 },
    });
    expect(localStorage.getItem(key)).not.toContain('privado');
    expect(localStorage.getItem(legacy)).toBe('{"version":1}');
  } finally {
    localStorage.removeItem(key);
    localStorage.removeItem(legacy);
  }
});
