import { lazy, Suspense } from 'react';
import { DataFeedback } from '../components/DataFeedback.jsx';

const CameraExercise = lazy(() =>
  import('./CameraExercise.jsx').then((module) => ({ default: module.CameraExercise })),
);

/**
 * Difiere la interfaz y el código de cámara hasta elegir practicar, conservando un estado de carga accesible.
 * @param {import('react').ComponentProps<typeof CameraExercise>} props Referencia, panel y avance opcional.
 * @returns {import('react').ReactElement} Práctica cargada bajo demanda; el permiso sigue siendo una acción posterior.
 */
export function CameraPracticeLoader(props) {
  return (
    <Suspense fallback={<DataFeedback kind="loading" />}>
      <CameraExercise key={props.letter} {...props} />
    </Suspense>
  );
}
