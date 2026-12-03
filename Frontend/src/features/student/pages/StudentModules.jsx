import { useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { Button } from '../../../components/ui/Button.jsx';
import { useStudent } from '../data/use-student.js';
import { filterModules, moduleProgress } from '../data/module-progress.js';
import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { StudentHero } from '../components/StudentHero.jsx';
import { ProgressSummary } from '../components/ProgressSummary.jsx';
import { ModuleFilters } from '../components/ModuleFilters.jsx';
import { ModuleCard } from '../components/ModuleCard.jsx';
import { StudentNote } from '../components/StudentNote.jsx';
import { DataFeedback } from '../components/DataFeedback.jsx';
import { StudentLoading } from '../components/StudentLoading.jsx';
import { VowelPracticeEntry } from '../curriculum/VowelPracticeEntry.jsx';
import './student-modules-dashboard.css';

/**
 * Catálogo filtrable; diferencia falta de integración, catálogo vacío y consulta sin resultados.
 * @returns {import('react').ReactElement} Mis módulos y estados de lectura.
 */
export function StudentModules() {
  const { status, snapshot, retry } = useStudent();
  const { onOpen } = useOutletContext();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const modules = snapshot?.modules || [];
  const results = filterModules(modules, query, filter);
  const demo = snapshot?.source === 'demo';
  const current = modules.find((module) => moduleProgress(module).total > 0);
  return (
    <div className="student-modules-dashboard flex flex-col gap-6">
      <StudentPageHeader
        catalog
        status={status}
        demo={demo}
        preview={modules.some((module) => module.preview)}
      />
      <VowelPracticeEntry />
      {status === 'loading' ? (
        <StudentLoading catalog />
      ) : status === 'error' ? (
        <DataFeedback kind="error" catalog onRetry={retry} />
      ) : snapshot.source === 'unavailable' ? (
        <DataFeedback kind="unavailable" />
      ) : !modules.length ? (
        <DataFeedback kind="empty" catalog />
      ) : (
        <>
          {current ? (
            <div className="student-overview-grid grid items-start">
              <StudentHero module={current} catalog onOpen={onOpen} />
              <div className="student-summary-slot">
                <ProgressSummary module={current} catalog />
              </div>
            </div>
          ) : (
            <DataFeedback kind="unpublished" catalog />
          )}
          <nav className="student-dashboard-shortcuts" aria-label="Accesos rápidos de aprendizaje">
            <Link to="/student/practice" className="student-dashboard-shortcut">
              <span className="student-shortcut-icon" aria-hidden="true">
                ✋
              </span>
              <span>
                <strong>Practicar señas</strong>
                <small>Repite con tu cámara</small>
              </span>
              <span className="student-shortcut-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link to="/student/progress" className="student-dashboard-shortcut">
              <span className="student-shortcut-icon" aria-hidden="true">
                ✦
              </span>
              <span>
                <strong>Mi progreso</strong>
                <small>Consulta tus avances</small>
              </span>
              <span className="student-shortcut-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </nav>
          <ModuleFilters
            modules={modules}
            query={query}
            filter={filter}
            onQuery={setQuery}
            onFilter={setFilter}
          />
          {results.length ? (
            <section className="flex flex-col gap-6" aria-labelledby="student-level">
              <div className="flex flex-col gap-2">
                <h2 id="student-level" className="[font:var(--type-h3)]">
                  Tu plan de aprendizaje
                </h2>
                <p className="text-muted" role="status" aria-live="polite">
                  {results.length} módulos ·{' '}
                  {results.filter((module) => moduleProgress(module).state === 'progress').length}{' '}
                  en progreso · Aprende en orden, sin prisa.
                </p>
              </div>
              <div className="student-catalog grid gap-6">
                {results.map((module) => (
                  <ModuleCard key={module.id} module={module} illustrated onOpen={onOpen} />
                ))}
              </div>
            </section>
          ) : (
            <>
              <DataFeedback kind="no-results" catalog />
              <Button
                variant="secondary"
                className="w-auto! self-start"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
              >
                Ver todos los módulos
              </Button>
            </>
          )}
          <StudentNote catalog demo={snapshot.source === 'demo'} />
        </>
      )}
    </div>
  );
}
