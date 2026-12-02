import { Button } from '../../../components/ui/Button.jsx';
import { SamplePreview } from './SamplePreview.jsx';
import { TrainingSampleReview } from './TrainingSampleReview.jsx';

/**
 * Ofrece inspección y revisión humana declarada por ejecución, sin aprobar geometría como LSV automáticamente.
 * @param {{sample: object, reviewer: string, collection: object, onPreview?: Function,
 * busy?: boolean}} props Muestra, código de revisor y acciones de lote.
 * @returns {import('react').ReactElement} Fila accesible con descarte y procedencia exportable.
 */
export function TrainingSampleRow({ sample, reviewer, collection, onPreview, busy }) {
  const approved = sample.reviewStatus === 'APPROVED_LSV';
  const experimental = collection.experimental;
  const confirmed = approved || (experimental && Boolean(sample.labelConfirmation));
  return (
    <li className="training-sample-row flex min-w-0 flex-col gap-3">
      <p>
        {sample.label} · {sample.participantId ?? sample.observedSignant ?? 'Persona sin confirmar'}{' '}
        · {sample.partition ?? sample.evaluationPartition ?? 'Sin partición'} ·{' '}
        {sample.frames.length} observaciones · mano{' '}
        {sample.frames[0].hand === 'Left' ? 'izquierda' : 'derecha'} · real
      </p>
      {experimental && (
        <p>
          {approved
            ? 'Etiqueta con revisión LSV registrada'
            : confirmed
              ? 'Etiqueta provisional confirmada'
              : 'Etiqueta por confirmar'}
          . Consentimiento: {sample.consent ? 'declarado' : 'documentación pendiente'}.
        </p>
      )}
      <p className="text-muted">
        {approved ? `Revisión declarada por ${sample.reviewerId}` : 'Pendiente de revisión LSV'}
      </p>
      {sample.source?.type === 'LOCAL_VIDEO' && (
        <details className="model-command">
          <summary>Procedencia de esta ejecución</summary>
          <p>{sample.source.origin}</p>
          <p>
            Autorización:{' '}
            {sample.source.authorization ??
              sample.source.authorizationStatus ??
              'Captura consentida'}
          </p>
          <p>
            Ejecución: {sample.source.executionId}. Intervalo: {sample.source.startMs / 1000}–
            {sample.source.endMs / 1000} s.
          </p>
        </details>
      )}
      <details>
        <summary>Inspeccionar puntos extraídos</summary>
        <SamplePreview sample={sample} />
      </details>
      {!confirmed && (
        <TrainingSampleReview
          sample={sample}
          reviewer={reviewer}
          collection={collection}
          busy={busy}
        />
      )}
      <div className="camera-actions">
        {sample.source?.type === 'LOCAL_VIDEO' && onPreview && (
          <Button
            density="compact"
            variant="secondary"
            icon={null}
            disabled={busy}
            onClick={() => onPreview(sample)}
          >
            Ver video original
          </Button>
        )}
        <Button
          density="compact"
          variant="secondary"
          icon={null}
          disabled={busy}
          onClick={() => collection.remove(sample.id)}
        >
          Descartar muestra
        </Button>
      </div>
    </li>
  );
}
