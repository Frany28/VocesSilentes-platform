import { useState } from 'react';
import { Alert } from '../../../components/ui/Alert.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { ConfirmationDialog } from '../../../components/ui/ConfirmationDialog.jsx';

/**
 * Explica dónde se guarda el lote y solicita confirmación antes de vaciarlo.
 * @param {{collection: object, busy?: boolean}} props Lote actual y operaciones pendientes.
 * @returns {import('react').ReactElement} Estado de la copia y controles de guardado y borrado.
 */
export function TrainingDraftControls({ collection, busy }) {
  const [confirm, setConfirm] = useState(false);
  const { draft, samples } = collection;
  const saved = draft.copy?.samples === samples;
  return (
    <>
      <p className="text-muted">
        Puedes conservar los puntos y sus metadatos en este navegador, para esta cuenta y este
        flujo. Usa códigos seudónimos. La copia local no incluye videos y no se sincroniza entre
        dispositivos. Exporta un respaldo JSON por separado.
      </p>
      <p role="status">
        {draft.loading
          ? 'Abriendo la copia local…'
          : draft.pending
            ? 'Guardando cambios en el navegador…'
            : saved
              ? 'Lote guardado en este navegador.'
              : 'El lote actual está en memoria.'}
      </p>
      {draft.error && (
        <Alert tone="error" title="Copia local">
          {draft.error}
        </Alert>
      )}
      <div className="camera-actions">
        <Button
          variant="secondary"
          icon={null}
          disabled={busy || saved || !draft.available || draft.copy?.samples === null}
          onClick={collection.saveDraft}
        >
          Guardar lote en este navegador
        </Button>
        <Button
          variant="secondary"
          icon={null}
          disabled={busy || (!samples.length && !draft.copy)}
          onClick={() => setConfirm(true)}
        >
          Vaciar lote local
        </Button>
      </div>
      {confirm && (
        <ConfirmationDialog
          title="¿Vaciar el lote local?"
          confirm="Vaciar lote"
          pending={draft.pending}
          onCancel={() => setConfirm(false)}
          onConfirm={async () => {
            await collection.clearBatch();
            setConfirm(false);
          }}
          danger
        >
          Se eliminarán las muestras de este lote y su copia en el navegador. Los respaldos JSON que
          hayas descargado se pueden volver a importar.
        </ConfirmationDialog>
      )}
    </>
  );
}
