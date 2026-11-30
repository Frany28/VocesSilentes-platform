import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { VowelReferenceLibrary } from '../features/student/curriculum/VowelLearningContent.jsx';

test('las fichas conservan imagen, texto, comparación y animación como referencia opcional', async () => {
  const user = userEvent.setup();
  const viewed = vi.fn();
  render(<VowelReferenceLibrary onViewed={viewed} />);

  expect(screen.queryByRole('heading', { name: 'Conoce la vocal A' })).toBeNull();
  await user.click(screen.getByText('Consultar fichas y explicaciones de las vocales'));

  expect(screen.getByRole('heading', { name: 'Conoce la vocal A' })).toBeVisible();
  expect(screen.getAllByRole('img', { name: /referencia de la letra A en LSV/i })[0]).toBeVisible();
  expect(screen.getByText(/cuatro dedos aparecen recogidos/i)).toBeVisible();
  expect(screen.getByText('Compárala con E')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Reproducir' })).toBeVisible();
  expect(viewed).toHaveBeenCalledWith('A');

  await user.click(screen.getByRole('button', { name: 'U' }));
  expect(screen.getByRole('heading', { name: 'Conoce la vocal U' })).toBeVisible();
  expect(screen.getByText('Compárala con I')).toBeVisible();
  expect(viewed).toHaveBeenCalledWith('U');
});
