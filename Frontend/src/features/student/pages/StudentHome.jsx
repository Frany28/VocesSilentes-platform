import { Link, useOutletContext } from 'react-router';
import { useStudent } from '../data/use-student.js';
import { moduleProgress } from '../data/module-progress.js';
import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { StudentHero } from '../components/StudentHero.jsx';
import { ProgressSummary } from '../components/ProgressSummary.jsx';
import { LessonPreview } from '../components/LessonPreview.jsx';
import { StudentLoading } from '../components/StudentLoading.jsx';
import { DataFeedback } from '../components/DataFeedback.jsx';
import { ModuleJourneyGraphic } from '../lesson/ModuleJourneyGraphic.jsx';
import '../lesson/module-contents.css';
import './student-modules-dashboard.css';
import './student-home-dashboard.css';

/**
 * Inicio visual del estudiante: continuidad, avance auténtico y accesos rápidos.
 * Todos los indicadores usan exclusivamente el catálogo y el progreso persistidos.
 * @returns {import('react').ReactElement} Inicio interactivo y accesible.
 */
export function StudentHome() {
  const { status, snapshot, retry } = useStudent();
  const { onOpen } = useOutletContext();
  const modules = snapshot?.modules || [];
  const current = modules.find((module) => moduleProgress(module).total > 0) ?? modules[0];
  const next = modules.find(
    (module) => module !== current && moduleProgress(module).state === 'available',
  );
  const lessonModule = current && moduleProgress(current).state === 'completed' ? next : current;
  const lesson = lessonModule?.nextLesson;
  const demo = snapshot?.source === 'demo';
  return (
    <div className="student-home-dashboard flex flex-col gap-6">
      <StudentPageHeader
        status={status}
        moduleState={current && moduleProgress(current).state}
        demo={demo}
        preview={current?.preview}
      />
      {status === 'loading' ? (
        <StudentLoading />
      ) : status === 'error' ? (
        <DataFeedback kind="error" onRetry={retry} />
      ) : snapshot.source === 'unavailable' ? (
        <DataFeedback kind="unavailable" />
      ) : !current ? (
        <DataFeedback kind="empty" />
      ) : (
        <>
          <div className="student-home-feature-grid">
            <div className="student-home-featured">
              <StudentHero module={current} next={next} onOpen={onOpen} />
            </div>
            <div className="student-home-progress">
              <ProgressSummary module={current} catalog />
              <Link to="/student/progress" className="student-home-progress-link">
                Ver mi progreso completo <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <nav className="student-home-quicklinks" aria-label="Accesos rápidos de aprendizaje">
            <Link to="/student/modules" className="student-home-quicklink">
              <span className="student-home-quick-icon" aria-hidden="true">
                ✦
              </span>
              <span>
                <strong>Mis módulos</strong>
                <small>Explora las lecciones disponibles</small>
              </span>
              <span className="student-home-quick-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link to="/student/practice" className="student-home-quicklink">
              <span className="student-home-quick-icon" aria-hidden="true">
                ✋
              </span>
              <span>
                <strong>Practicar con cámara</strong>
                <small>Repasa las señas a tu ritmo</small>
              </span>
              <span className="student-home-quick-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </nav>

          {moduleProgress(current).total > 0 && <ModuleJourneyGraphic module={current} />}

          <div className="student-home-bottom-grid">
            {lesson && (
              <div className="student-home-next-lesson">
                <LessonPreview lesson={lesson} module={lessonModule} onOpen={onOpen} />
              </div>
            )}
            <aside className="student-home-guidance" aria-label="Consejo de aprendizaje">
              <span className="student-home-guidance-symbol" aria-hidden="true">
                ✦
              </span>
              <div>
                <p className="student-home-guidance-eyebrow">CONSEJO PARA APRENDER</p>
                <h2>Mira las manos. También la expresión.</h2>
                <p>
                  La posición de las manos y las expresiones faciales son parte de la comunicación
                  en LSV. Observa la referencia antes de practicar.
                </p>
                <Link to="/student/practice">
                  Ir a practicar <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
