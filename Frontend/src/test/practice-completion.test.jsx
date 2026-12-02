import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test, vi } from 'vitest';
import { SignPracticeWorkspace } from '../features/student/practice/SignPracticeWorkspace.jsx';
import { RecognitionModelProvider } from '../features/student/recognition/RecognitionModelProvider.jsx';

// Aísla el contrato de navegación de los controles de cámara.
vi.mock('../features/student/recognition/CameraPracticeLoader.jsx', () => ({
  CameraPracticeLoader: ({ letter, onContinue }) => (
    <button onClick={onContinue}>Continuar intento de prueba {letter}</button>
  ),
}));

test('seleccionar no completa; continuar cuenta una vez y la última letra ofrece salida y repetición', () => {
  render(
    <MemoryRouter>
      <RecognitionModelProvider>
        <SignPracticeWorkspace />
      </RecognitionModelProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Letra E' }));
  expect(screen.getByText(/0 letras recorridas/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Continuar intento de prueba E' }));
  expect(screen.getByRole('button', { name: 'Continuar intento de prueba F' })).toBeVisible();
  expect(screen.getByText(/1 letra recorrida/)).toBeVisible();
  fireEvent.click(screen.getByRole('radio', { name: 'Letra E' }));
  fireEvent.click(screen.getByRole('button', { name: 'Continuar intento de prueba E' }));
  expect(screen.getByText(/1 letra recorrida/)).toBeVisible();
  fireEvent.click(screen.getByRole('radio', { name: 'Letra Z' }));
  expect(screen.queryByRole('region', { name: 'Fin de la práctica' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Continuar intento de prueba Z' }));
  expect(screen.getByRole('region', { name: 'Fin de la práctica' })).toBeVisible();
  expect(screen.getByText(/2 letras recorridas/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Ir a la lección de vocales' })).toHaveAttribute(
    'href',
    '/student/modules/vowels',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Practicar otra vez' }));
  expect(screen.getByRole('button', { name: 'Continuar intento de prueba Z' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Fin de la práctica' })).toBeNull();
});
