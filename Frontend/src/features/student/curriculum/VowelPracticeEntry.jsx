import { Link } from 'react-router';
import { letterResource } from '../resources/letter-resources.js';

/**
 * Acceso visual a las cinco vocales con fichas originales y acciones claras.
 * No registra avance ni inventa el estado del módulo de vocales.
 * @returns {import('react').ReactElement} Invitación accesible de aprendizaje y cámara.
 */
export function VowelPracticeEntry() {
  return (
    <section
      className="education-card vowel-entry-card"
      aria-label="Actividad de aprendizaje de vocales"
    >
      <div className="vowel-entry-copy">
        <p className="vowel-entry-eyebrow">APRENDE A TU RITMO · PRÁCTICA INTERACTIVA</p>
        <h2>Las cinco vocales</h2>
        <p className="vowel-entry-description">
          Descubre A, E, I, O y U con ilustraciones, ejercicios y práctica guiada. Puedes volver a
          estudiar cada vocal cuando quieras.
        </p>
        <div className="vowel-entry-actions">
          <Link
            className="vowel-entry-primary"
            to="/student/modules/vowels"
            state={{ reviewStep: 'intro' }}
          >
            Explorar vocales <span aria-hidden="true">→</span>
          </Link>
          <Link className="vowel-entry-secondary" to="/student/modules/vowels-camera">
            Practicar con cámara
          </Link>
        </div>
      </div>
      <div className="vowel-entry-visual" aria-hidden="true">
        {['A', 'E', 'I', 'O', 'U'].map((letter, index) => {
          const resource = letterResource(letter);
          return (
            <span className="vowel-entry-letter" key={letter} style={{ '--vowel-order': index }}>
              {resource.status === 'published' && resource.url ? (
                <img src={resource.url} alt="" loading="lazy" decoding="async" />
              ) : (
                <b>{letter}</b>
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
}
