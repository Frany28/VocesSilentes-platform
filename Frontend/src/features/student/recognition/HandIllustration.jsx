import { handReferencePolicy } from '../resources/hand-reference-policy.js';
import './hand-reference.css';

/**
 * Reutiliza la ficha sin rótulo y muestra la letra fuera de la imagen para poder reflejarla.
 * @param {{resource: object, letter: string, hand: string, alt?: string, showLabel?: boolean,
 * loading?: 'lazy'|'eager'}} props Imagen, mano y prioridad de carga.
 * @returns {import('react').ReactElement} Ilustración con letra HTML legible; sin archivos duplicados.
 */
export function HandIllustration({ resource, letter, hand, alt = '', showLabel = true, loading }) {
  const mirrored = hand === 'Left' && handReferencePolicy(letter).mode === 'STATIC_MIRROR_PREVIEW';
  return (
    <span className="manual-hand" data-mirrored={mirrored || undefined}>
      <img src={resource.url} alt={alt} loading={loading} />
      {showLabel && (
        <span className="manual-hand-letter" aria-hidden="true">
          {letter}
        </span>
      )}
    </span>
  );
}
