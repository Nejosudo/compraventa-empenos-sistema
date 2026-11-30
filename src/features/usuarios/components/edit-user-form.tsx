"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordReveal } from "@/components/forms/password-reveal";
import {
  resetUserMfaAction,
  resetUserPasswordAction,
  updateUserAction,
} from "@/features/usuarios/actions";
import { initialActionState } from "@/lib/action-state";
import { ROLE_LABELS, type Rol } from "@/types/domain";

type Usuario = {
  id: string;
  nombres: string;
  apellidos: string;
  email: string;
  documento: string | null;
  telefono: string | null;
  rol: Rol;
  activo: boolean;
};

function roleOptions(actorRol: Rol, targetRol: Rol): Rol[] {
  if (actorRol === "superadmin") {
    if (targetRol === "superadmin") {
      return ["superadmin"];
    }

    return ["administrador", "colaborador", "auditor"];
  }

  return ["colaborador", "auditor"];
}

export function EditUserForm({
  usuario,
  actorRol,
  isSelf = false,
}: {
  usuario: Usuario;
  actorRol: Rol;
  isSelf?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    updateUserAction,
    initialActionState,
  );
  const roles = isSelf ? [usuario.rol] : roleOptions(actorRol, usuario.rol);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="perfil_id" value={usuario.id} />

      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Usuario actualizado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos actualizar el usuario</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nombres">Nombres</Label>
          <Input
            id="nombres"
            name="nombres"
            defaultValue={usuario.nombres}
            required
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input
            id="apellidos"
            name="apellidos"
            defaultValue={usuario.apellidos}
            required
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="documento">Documento</Label>
          <Input
            id="documento"
            name="documento"
            defaultValue={usuario.documento ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            name="telefono"
            defaultValue={usuario.telefono ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label>Rol</Label>
          {isSelf ? (
            <p className="border-border bg-surface-2 text-text-secondary flex h-10 items-center rounded-lg border px-2.5 text-sm">
              {ROLE_LABELS[usuario.rol]}
            </p>
          ) : (
            <select
              id="rol"
              name="rol"
              defaultValue={usuario.rol}
              disabled={roles.length === 1}
              className="border-input focus-visible:ring-ring disabled:bg-surface-2 h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2"
            >
              {roles.map((rol) => (
                <option key={rol} value={rol}>
                  {ROLE_LABELS[rol]}
                </option>
              ))}
            </select>
          )}
          {!isSelf && roles.length === 1 ? (
            <input type="hidden" name="rol" value={usuario.rol} />
          ) : null}
        </div>

        <div className="space-y-2">
          <Label>Estado</Label>
          {isSelf ? (
            <p className="border-border bg-surface-2 text-text-secondary flex h-10 items-center rounded-lg border px-2.5 text-sm">
              {usuario.activo ? "Activo" : "Inactivo"}
            </p>
          ) : (
            <select
              id="activo"
              name="activo"
              defaultValue={String(usuario.activo)}
              className="border-input focus-visible:ring-ring h-10 w-full rounded-lg border bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2"
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          )}
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}

export function UserResetPanel({
  usuario,
  isSelf = false,
}: {
  usuario: Usuario;
  isSelf?: boolean;
}) {
  const [passwordState, passwordAction, passwordPending] = useActionState(
    resetUserPasswordAction,
    initialActionState,
  );
  const [mfaState, mfaAction, mfaPending] = useActionState(
    resetUserMfaAction,
    initialActionState,
  );

  return (
    <div className="space-y-5">
      {passwordState.status === "success" && passwordState.tempPassword ? (
        <PasswordReveal
          password={passwordState.tempPassword}
          email={passwordState.email}
        />
      ) : null}

      {passwordState.status === "error" && passwordState.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos resetear la clave</AlertTitle>
          <AlertDescription>{passwordState.message}</AlertDescription>
        </Alert>
      ) : null}

      {mfaState.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>MFA reseteado</AlertTitle>
          <AlertDescription className="text-success">
            {mfaState.message}
          </AlertDescription>
        </Alert>
      ) : null}

      {mfaState.status === "error" && mfaState.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos resetear el MFA</AlertTitle>
          <AlertDescription>{mfaState.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <form action={passwordAction}>
          <input type="hidden" name="perfil_id" value={usuario.id} />
          <Button type="submit" variant="outline" disabled={passwordPending}>
            {passwordPending ? "Reseteando…" : "Resetear contraseña"}
          </Button>
        </form>

        {!isSelf ? (
          <form
            action={mfaAction}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  "Se eliminarán los factores MFA y se cerrarán las sesiones del usuario. ¿Continuar?",
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <input type="hidden" name="perfil_id" value={usuario.id} />
            <Button type="submit" variant="outline" disabled={mfaPending}>
              {mfaPending ? "Reseteando…" : "Resetear MFA"}
            </Button>
          </form>
        ) : (
          <p className="text-text-muted self-center text-xs">
            Para resetear tu propio MFA, pide a otro superadministrador que lo
            haga.
          </p>
        )}
      </div>
    </div>
  );
}
