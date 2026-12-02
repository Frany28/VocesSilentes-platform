import { useState } from 'react';
import { Input } from '../../../components/ui/Input.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Alert } from '../../../components/ui/Alert.jsx';
import { TrainingSampleRow } from './TrainingSampleRow.jsx';
import { TrainingSampleImport } from './TrainingSampleImport.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { LSV_LABELS } from '../../../../../shared/lsv/labels.js';
import { TrainingDraftControls } from './TrainingDraftControls.jsx';

/**
 * Conserva revisión declarada por ejecución y exportación de lotes, sin aprobar datos automáticamente.
 * @param {{collection: object, onPreview?: Function, busy?: boolean}} props Lote y acceso al archivo original.
 * @returns {import('react').ReactElement} Inspección, revisión, descarte y descarga local.
 */
export function TrainingSamples({ collection, onPreview, busy }) {
  const [reviewer, setReviewer] = useState('');
  const [letter, setLetter] = useState('');
  const { samples, lastExport } = collection;
  const pending = samples.filter((sample) => sample.reviewStatus !== 'APPROVED_LSV').length;
  const saved = collection.draft?.copy?.samples === samples;
  const visible = letter ? samples.filter((sample) => sample.label === letter) : samples;
  return (
    <section
      className="education-card flex min-w-0 flex-col gap-4"
      aria-label="Muestras recopiladas"
    >
      <h2 className="[font:var(--type-h3)]">
        {saved ? 'Muestras guardadas' : 'Muestras en memoria'}: {samples.length}
      </h2>
      <p role="status">Pendientes de revisión LSV: {pending}.</p>
      <p className="text-muted">
        {collection.experimental
          ? 'Confirma provisionalmente la etiqueta tras observar la ejecución. No es revisión experta LSV.'
          : 'Confirma revisión LSV solo si una persona competente observó la ejecución original.'}
      </p>
      {collection.draft?.configured && (
        <TrainingDraftControls collection={collection} busy={busy} />
      )}
      <Input
        label={
          collection.experimental
            ? 'Código de quien confirma la etiqueta'
            : 'Código de quien revisa LSV'
        }
        value={reviewer}
        onChange={(event) => setReviewer(event.target.value.toLowerCase())}
        help="Código sin nombres personales."
      />
      <TrainingSampleImport collection={collection} busy={busy} />
      {samples.length > 0 && (
        <Select
          label="Consultar muestras por letra"
          value={letter}
          onChange={(event) => setLetter(event.target.value)}
        >
          <option value="">Todas las muestras</option>
          {(collection.labels ?? LSV_LABELS).map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </Select>
      )}
      {letter && !visible.length && <p role="status">Sin muestras de {letter} en el lote.</p>}
      <ul className="flex w-full list-none flex-col gap-3 p-0">
        {visible.map((sample) => (
          <TrainingSampleRow
            key={sample.id}
            sample={sample}
            reviewer={reviewer}
            collection={collection}
            onPreview={onPreview}
            busy={busy}
          />
        ))}
      </ul>
      <Button disabled={!collection.samples.length || busy} onClick={collection.download}>
        Exportar muestras (.json)
      </Button>
      <p className="text-muted">
        La descarga guarda el lote completo en tu dispositivo. Comprueba el archivo antes de cerrar.
        Puedes volver a importarlo después.
      </p>
      {lastExport && (
        <p role="status">
          Descarga solicitada para {lastExport.samples}{' '}
          {lastExport.samples === 1 ? 'muestra' : 'muestras'}. {lastExport.filename}
        </p>
      )}
      {collection.error && (
        <Alert tone="error" title="Revisa los datos">
          {collection.error}
        </Alert>
      )}
      <p className="text-muted">
        {collection.experimental
          ? 'El entrenamiento usa etiquetas confirmadas y ejecuciones con consentimiento y permiso documentados.'
          : 'El entrenador exige consentimiento, revisión y personas independientes, sin ejecuciones duplicadas.'}
      </p>
    </section>
  );
}
