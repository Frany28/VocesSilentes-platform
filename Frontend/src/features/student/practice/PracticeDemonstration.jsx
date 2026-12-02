import { useState } from 'react';
import { VowelDemonstration } from '../curriculum/VowelDemonstration.jsx';
import { LessonVideo } from '../resources/LessonVideo.jsx';
import { videosForLesson } from '../resources/lesson-videos.js';
import '../curriculum/vowel-experience.css';

/**
 * Ofrece solo los recursos existentes que corresponden a la selección de práctica.
 * @param {{letter: string, vowel: boolean, lessonId?: string}} props Letra y lección del catálogo.
 * @returns {import('react').ReactElement|null} Recurso bajo demanda que se detiene al cerrarse.
 */
export function PracticeDemonstration({ letter, vowel, lessonId }) {
  const [open, setOpen] = useState(false);
  const videos = videosForLesson(lessonId);
  if (!vowel && !videos.length) return null;
  return (
    <details className="practice-about" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{vowel ? `Demostración ilustrada de la ${letter}` : 'Videos de la lección'}</summary>
      {open && (
        <div className="flex flex-col gap-4">
          {vowel && <VowelDemonstration letter={letter} />}
          {videos.map((video) => (
            <LessonVideo key={video.id} video={video} />
          ))}
        </div>
      )}
    </details>
  );
}
