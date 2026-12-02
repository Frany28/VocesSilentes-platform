import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { SignPracticeWorkspace } from '../practice/SignPracticeWorkspace.jsx';
import '../lesson/lesson.css';

/**
 * Entrada de práctica real con cámara bajo los mismos guards USER, sin activarla al abrir la ruta.
 * @returns {import('react').ReactElement} Abecedario con referencia, cámara local y recorrido educativo.
 */
export function StudentCameraPractice() {
  return (
    <div className="flex flex-col gap-6">
      <StudentPageHeader
        title="Practicar con cámara"
        description="Practica cualquier letra del abecedario manual LSV."
      />
      <SignPracticeWorkspace />
    </div>
  );
}
