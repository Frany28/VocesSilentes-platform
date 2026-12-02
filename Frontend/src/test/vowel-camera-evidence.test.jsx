import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useVowelProgress } from '../features/student/curriculum/use-vowel-progress.js';

vi.mock('../features/auth/use-auth.js', () => ({ useAuth: () => ({ user: { id: 'fixture' } }) }));

test.each(['A', 'E', 'I', 'O', 'U'])(
  'separa coincidencia y captura insuficiente para %s',
  (letter) => {
    const { result } = renderHook(() => useVowelProgress('mod', 'lesson'));
    const candidate = { reason: 'CANDIDATE', label: letter };
    act(() => {
      result.current.recordCamera('guided', letter, candidate);
      result.current.recordCamera('guided', letter, { ...candidate, captureIssue: 'PARTIAL_HAND' });
    });
    expect(result.current.progress.camera.guided.attempts[letter]).toEqual({
      total: 2,
      matches: 1,
      uncertain: 1,
    });
  },
);
