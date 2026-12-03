import { useState } from 'react';
import { validatePortableSvm } from '../../../../../shared/lsv/unimet-svm-research.js';
import { validateUnimetRejectionResearch } from '../../../../../shared/lsv/unimet-rejection-research.js';

/**
 * Carga en memoria un modelo de consonantes autorizado localmente por el usuario.
 * No distribuye pesos de terceros ni los envía al servidor.
 * @param {{model: object|null, onModel: Function}} props Estado del piloto.
 * @returns {import('react').ReactElement} Importación guiada y advertencia de alcance.
 */
export function ConsonantPilotSetup({ model, onModel }) {
  const [error, setError] = useState('');
  const load = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    try {
      if (file.size > 1024 * 1024) throw new Error('Archivo demasiado grande');
      const parsed = JSON.parse(await file.text());
      validatePortableSvm(parsed);
      validateUnimetRejectionResearch(parsed, parsed.rejectionResearch);
      onModel(parsed);
    } catch {
      setError(
        'Este archivo no corresponde al modelo de consonantes UNIMET con rechazo calibrado.',
      );
    }
  };
  return (
    <section
      className="education-card flex flex-col gap-2"
      aria-label="Activar reconocimiento piloto"
    >
      <h3 className="[font:var(--type-h3)]">Reconocimiento de consonantes con cámara</h3>
      <p>
        {model
          ? 'Modelo piloto cargado. Selecciona una de las 19 consonantes estáticas y activa la cámara.'
          : 'Para utilizar el reconocimiento piloto, importa una vez el modelo JSON de consonantes con rechazo. Las vocales siguen funcionando sin este archivo.'}
      </p>
      <label htmlFor="pilot-consonant-model">Modelo de consonantes (.json)</label>
      <input
        id="pilot-consonant-model"
        type="file"
        accept=".json,application/json"
        onChange={load}
      />
      {error && <p role="alert">{error}</p>}
      <p className="text-muted">
        El archivo se procesa en tu navegador. Modelo orientativo, no validado con mano izquierda;
        puede dar falsos positivos o rechazos y no afecta las calificaciones.
      </p>
    </section>
  );
}
