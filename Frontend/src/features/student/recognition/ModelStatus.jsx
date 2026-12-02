import { modelHands } from './recognition-support.js';

const handNames = { Right: 'derecha', Left: 'izquierda' };

/**
 * Estado e importación explícita del modelo de la sesión en el laboratorio.
 * @param {{operation: object}} props Resultado de useLocalModel en laboratorio.
 * @returns {import('react').ReactElement} Estado accesible del modelo.
 */
export function ModelStatus({ operation }) {
  const { model } = operation;
  const source =
    model?.usage === 'EDUCATIONAL_DEMONSTRATION' ? 'Demostración histórica' : 'Modelo activo';
  const message = model
    ? `${source}: ${model.labels.filter((label) => label !== 'NONE').join(', ')}. Ejemplos con la mano ${modelHands(
        model,
      )
        .map((hand) => handNames[hand])
        .join(' y ')}.`
    : 'La cámara detecta puntos. Para reconocer letras, entrena con tus muestras o importa un modelo.';
  return (
    <section className="flex flex-col gap-3" aria-label="Reconocimiento experimental">
      <p className="model-status" data-state={model ? 'ready' : 'idle'} aria-live="polite">
        {message}
      </p>
      <details className="model-settings">
        <summary>Cargar un modelo entrenado</summary>
        <label className="model-file-label">
          Importar modelo LSV entrenado (.json)
          <input type="file" accept=".json,application/json" onChange={operation.load} />
        </label>
      </details>
    </section>
  );
}
