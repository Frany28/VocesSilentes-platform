import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { LSV_LETTERS, LSV_MOTION_LETTERS } from '../../../shared/lsv/labels.js';
import { TrainingLetterReference } from '../features/student/recognition/TrainingLetterReference.jsx';
import { letterResource } from '../features/student/resources/letter-resources.js';

test('la captura reutiliza una ficha por letra y reserva la guía temporal para J, Ñ y Z', () => {
  const view = render(<TrainingLetterReference letter="NONE" />);
  const urls = new Set();
  for (const letter of LSV_LETTERS) {
    view.rerender(<TrainingLetterReference letter={letter} />);
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('alt', `Ilustración de referencia de la letra ${letter} en LSV`);
    expect(image).toHaveAttribute('src', letterResource(letter).url);
    urls.add(image.getAttribute('src'));
    expect(Boolean(screen.queryByText(/Registra la ejecución temporal completa/))).toBe(
      LSV_MOTION_LETTERS.includes(letter),
    );
    expect(screen.getByText('Comparación con el manual de Mérida')).toBeVisible();
    if (letter === 'Ñ') expect(screen.getByText(/pasa de N a O/)).toBeInTheDocument();
  }
  expect(urls.size).toBe(27);
  view.rerender(<TrainingLetterReference letter="NONE" />);
  expect(screen.queryByRole('img')).toBeNull();
  expect(screen.getByText(/una mano visible/)).toBeVisible();
});
