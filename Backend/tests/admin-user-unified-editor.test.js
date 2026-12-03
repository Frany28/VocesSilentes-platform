import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../../Frontend/src/features/admin/', import.meta.url);

test('el detalle de usuario presenta acciones sensibles solo dentro de Editar cuenta', async () => {
  const detail = await readFile(new URL('pages/AdminUserDetail.jsx', root), 'utf8');
  const editor = await readFile(new URL('forms/UserForm.jsx', root), 'utf8');
  assert.match(detail, /Editar cuenta/);
  for (const action of ['UserPasswordAction', 'UserStateAction', 'UserDeleteAction']) {
    assert.doesNotMatch(detail, new RegExp(action));
    assert.match(editor, new RegExp('<' + action));
  }
  assert.match(editor, /Datos personales/);
  assert.match(editor, /Contraseña/);
  assert.match(editor, /Estado de la cuenta/);
  assert.match(
    editor,
    /disabled=\{operation\.pending \|\| securityPending \|\| \(dirty && section !== item\.id\)\}/,
  );
  assert.match(editor, /onPendingChange=\{setSecurityPending\}/);
});

test('cambio de contraseña conserva confirmación y operaciones de estado conservan diálogos', async () => {
  const password = await readFile(new URL('components/UserPasswordAction.jsx', root), 'utf8');
  const state = await readFile(new URL('components/UserStateAction.jsx', root), 'utf8');
  const deletion = await readFile(new URL('components/UserDeleteAction.jsx', root), 'utf8');
  assert.match(password, /api\.resetPassword\(user\.id, password\)/);
  assert.match(password, /password !== confirmation/);
  assert.match(state, /<ConfirmationDialog/);
  assert.match(deletion, /<ConfirmationDialog/);
});
