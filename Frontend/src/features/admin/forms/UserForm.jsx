import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert } from '../../../components/ui/Alert.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { ConfirmationDialog } from '../../../components/ui/ConfirmationDialog.jsx';
import { UserPasswordAction } from '../components/UserPasswordAction.jsx';
import { UserStateAction } from '../components/UserStateAction.jsx';
import { UserDeleteAction } from '../components/UserDeleteAction.jsx';
import { fullName } from '../data/admin-labels.js';
import { useUserDraft } from './use-user-draft.js';
import { UserFields } from './UserFields.jsx';
import { useUserSubmit } from './use-user-submit.js';
import '../styles/admin-user-editor.css';

const editSections = [
  { id: 'identity', title: 'Datos personales', hint: 'Nombre, correo, usuario y permisos' },
  { id: 'security', title: 'Contraseña', hint: 'Cambiar credenciales de acceso' },
  { id: 'access', title: 'Estado de la cuenta', hint: 'Activar, desactivar o eliminar' },
];

/**
 * Editor unificado: todos los controles editables viven en el mismo modal.
 * Mantiene operaciones independientes y confirmaciones para acciones sensibles.
 * @param {{user?: object}} props Cuenta vigente; undefined crea un usuario.
 * @returns {import('react').ReactElement} Modal único y accesible.
 */
export function UserForm({ user }) {
  const [confirm, setConfirm] = useState(false);
  const [section, setSection] = useState('identity');
  const [securityPending, setSecurityPending] = useState(false);
  const operation = useUserSubmit(user);
  const { values, dirty, change } = useUserDraft(user, operation.pending);
  const navigate = useNavigate();
  const leave = () =>
    navigate(user ? `/admin/users/${user.id}` : '/admin/users', {
      state: { focusAction: user ? 'edit' : 'create' },
    });
  const cancel = () => {
    if (operation.pending || securityPending) return;
    if (dirty) setConfirm(true);
    else leave();
  };
  const switchSection = (next) => {
    if (operation.pending || securityPending || dirty) return;
    setSection(next);
  };
  const accountSaved = () =>
    navigate(`/admin/users/${user.id}`, {
      replace: true,
      state: { message: 'El estado de acceso fue actualizado correctamente.' },
    });
  return (
    <>
      <Dialog
        title={user ? 'Editar cuenta' : 'Crear usuario'}
        className="admin-user-editor-dialog"
        onClose={cancel}
        pending={operation.pending || securityPending}
        initialFocus={user ? '[data-user-editor-tab="identity"]' : 'input[name="firstName"]'}
      >
        {user && (
          <div className="admin-user-editor-intro">
            <p className="admin-user-editor-eyebrow">ADMINISTRACIÓN DE CUENTAS</p>
            <h3>{fullName(user)}</h3>
            <p className="admin-muted">
              Modifica los datos, la contraseña y el acceso desde un mismo lugar. Cada sección
              guarda sus cambios por separado.
            </p>
          </div>
        )}
        {user && (
          <nav className="admin-user-editor-tabs" aria-label="Opciones de edición de cuenta">
            {editSections.map((item, index) => (
              <button
                key={item.id}
                type="button"
                data-user-editor-tab={item.id}
                aria-current={section === item.id ? 'page' : undefined}
                aria-controls={`admin-user-editor-${item.id}`}
                className={section === item.id ? 'active' : ''}
                disabled={operation.pending || securityPending || (dirty && section !== item.id)}
                onClick={() => switchSection(item.id)}
              >
                <span className="admin-user-editor-tab-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{item.title}</span>
              </button>
            ))}
          </nav>
        )}
        {user && dirty && (
          <p className="admin-user-editor-hint" role="status">
            Tienes cambios sin guardar. Guarda los datos o cancela la edición antes de cambiar de
            sección.
          </p>
        )}

        {(!user || section === 'identity') && (
          <section
            id="admin-user-editor-identity"
            className="admin-user-editor-section"
            aria-label="Datos personales"
          >
            <div className="admin-user-editor-section-heading">
              <h3>{user ? 'Datos personales y permisos' : 'Datos del nuevo usuario'}</h3>
              <p className="admin-muted">
                {user
                  ? 'Actualiza el perfil y el rol. Si cambias el correo, será necesario verificarlo.'
                  : 'Completa la identidad y los datos de acceso.'}
              </p>
            </div>
            <form
              className="admin-form"
              noValidate
              onSubmit={(event) => operation.submit(event, values)}
            >
              {operation.error && (
                <Alert
                  title={user ? 'No se pudo actualizar la cuenta' : 'No se pudo crear la cuenta'}
                  tone="error"
                >
                  {operation.error} Los datos del formulario se conservaron.
                </Alert>
              )}
              {Object.keys(operation.errors).length > 0 && (
                <Alert title="Revisa los campos indicados" tone="error">
                  Hay {Object.keys(operation.errors).length} campos por corregir.
                </Alert>
              )}
              <fieldset disabled={operation.pending} aria-busy={operation.pending}>
                <UserFields
                  values={values}
                  errors={operation.errors}
                  creating={!user}
                  change={change}
                />
                <div className="admin-actions admin-user-editor-actions">
                  <Button
                    density="compact"
                    type="submit"
                    icon={null}
                    loading={operation.pending}
                    loadingLabel={user ? 'Guardando…' : 'Creando usuario…'}
                  >
                    {user ? 'Guardar datos' : 'Crear usuario'}
                  </Button>
                  <Button
                    density="compact"
                    variant="secondary"
                    icon={null}
                    disabled={operation.pending}
                    onClick={cancel}
                  >
                    Cancelar
                  </Button>
                </div>
              </fieldset>
            </form>
          </section>
        )}

        {user && section === 'security' && (
          <section
            id="admin-user-editor-security"
            className="admin-user-editor-section"
            aria-label="Cambiar contraseña"
          >
            <div className="admin-user-editor-section-heading">
              <h3>Actualizar contraseña</h3>
              <p className="admin-muted">
                Define una nueva contraseña sin mostrar la actual. Esta acción revocará las sesiones
                anteriores.
              </p>
            </div>
            <UserPasswordAction user={user} embedded onPendingChange={setSecurityPending} />
          </section>
        )}

        {user && section === 'access' && (
          <section
            id="admin-user-editor-access"
            className="admin-user-editor-section"
            aria-label="Estado de la cuenta"
          >
            <div className="admin-user-editor-section-heading">
              <h3>Acceso y estado</h3>
              <p className="admin-muted">
                Estado actual: <strong>{user.isActive ? 'Activo' : 'Desactivado'}</strong>. Estos
                cambios requieren confirmación antes de guardarse.
              </p>
            </div>
            <div className="admin-user-editor-state-card">
              <div>
                <h4>{user.isActive ? 'Desactivar temporalmente' : 'Reactivar el acceso'}</h4>
                <p className="admin-muted">
                  {user.isActive
                    ? 'Impedirá nuevos inicios de sesión. Se conservarán los datos y el progreso.'
                    : 'Permitirá que esta cuenta vuelva a iniciar sesión.'}
                </p>
              </div>
              <UserStateAction user={user} onSaved={accountSaved} />
            </div>
            <div className="admin-user-editor-delete-card">
              <div>
                <h4>Eliminar cuenta</h4>
                <p className="admin-muted">
                  Acción excepcional con confirmación: revoca el acceso y conserva los registros
                  relacionados.
                </p>
              </div>
              <UserDeleteAction user={user} />
            </div>
          </section>
        )}
      </Dialog>
      {confirm && (
        <ConfirmationDialog
          title="¿Descartar los cambios?"
          confirm="Descartar cambios"
          onConfirm={leave}
          onCancel={() => setConfirm(false)}
        >
          Los datos que no has guardado se perderán.
        </ConfirmationDialog>
      )}
    </>
  );
}
