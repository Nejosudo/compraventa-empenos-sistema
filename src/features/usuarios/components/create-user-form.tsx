"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordReveal } from "@/components/forms/password-reveal";
import { createUserAction } from "@/features/usuarios/actions";
import type { LocalOption } from "@/lib/queries/locales";
import { initialActionState } from "@/lib/action-state";
import { ROLES, ROLE_LABELS, type Rol } from "@/types/domain";

const ADMIN_ROLES: Rol[] = ["colaborador", "auditor"];
const SUPER_ROLES: Rol[] = [...ROLES];

type FormValues = {
  email: string;
  nombres: string;
  apellidos: string;
  documento: string;
  telefono: string;
  rol: Rol;
  local_id: string;
};

const initialValues: FormValues = {
  email: "",
  nombres: "",
  apellidos: "",
  documento: "",
  telefono: "",
  rol: "colaborador",
  local_id: "",
};

export function CreateUserForm({
  actorRol,
  locales,
  fixedLocalName,
}: {
  actorRol: Rol;
  locales: LocalOption[];
  fixedLocalName?: string;
}) {
  const [state, formAction, pending] = useActionState(
    createUserAction,
    initialActionState,
  );
  const [values, setValues] = useState<FormValues>(initialValues);
  const roles = actorRol === "superadmin" ? SUPER_ROLES : ADMIN_ROLES;

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  if (state.status === "success" && state.tempPassword) {
    return (
      <div className="space-y-5">
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Usuario creado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>

        <PasswordReveal password={state.tempPassword} email={state.email} />

        <div className="flex flex-wrap gap-2">
          {state.entityId ? (
            <Button asChild className="h-10">
              <Link href={`/usuarios/${state.entityId}`}>Ver usuario</Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" className="h-10">
            <Link href="/usuarios">Volver a la lista</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear el usuario</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            className="h-10"
            aria-invalid={Boolean(state.fields?.email) || undefined}
          />
          {state.fields?.email ? (
            <p className="text-xs text-danger">{state.fields.email}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="nombres">Nombres</Label>
          <Input
            id="nombres"
            name="nombres"
            required
            value={values.nombres}
            onChange={(event) => setField("nombres", event.target.value)}
            className="h-10"
            aria-invalid={Boolean(state.fields?.nombres) || undefined}
          />
          {state.fields?.nombres ? (
            <p className="text-xs text-danger">{state.fields.nombres}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input
            id="apellidos"
            name="apellidos"
            required
            value={values.apellidos}
            onChange={(event) => setField("apellidos", event.target.value)}
            className="h-10"
            aria-invalid={Boolean(state.fields?.apellidos) || undefined}
          />
          {state.fields?.apellidos ? (
            <p className="text-xs text-danger">{state.fields.apellidos}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="documento">Documento</Label>
          <Input
            id="documento"
            name="documento"
            value={values.documento}
            onChange={(event) => setField("documento", event.target.value)}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            name="telefono"
            value={values.telefono}
            onChange={(event) => setField("telefono", event.target.value)}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="rol">Rol</Label>
          <select
            id="rol"
            name="rol"
            value={values.rol}
            onChange={(event) => setField("rol", event.target.value as Rol)}
            className="h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
          <p className="text-xs text-text-muted">
            El colaborador registra operaciones; el auditor solo consulta.
          </p>
        </div>

        {actorRol === "superadmin" && values.rol !== "superadmin" ? (
          <div className="space-y-2">
            <Label htmlFor="local_id">Local</Label>
            <select
              id="local_id"
              name="local_id"
              required
              value={values.local_id}
              onChange={(event) => setField("local_id", event.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Selecciona un local</option>
              {locales.map((local) => (
                <option key={local.id} value={local.id}>
                  {local.nombre}
                </option>
              ))}
            </select>
            {state.fields?.local_id ? (
              <p className="text-xs text-danger">{state.fields.local_id}</p>
            ) : null}
          </div>
        ) : null}

        {actorRol === "administrador" ? (
          <div className="space-y-2">
            <Label>Local</Label>
            <p className="flex h-10 items-center rounded-lg border border-border bg-surface-2 px-2.5 text-sm text-text-secondary">
              {fixedLocalName ?? "Tu local"}
            </p>
          </div>
        ) : null}
      </div>

      <p className="text-xs text-text-muted">
        Se generará una clave temporal de 16 caracteres. Se mostrará una sola
        vez y el usuario deberá cambiarla al ingresar.
      </p>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Creando…" : "Crear usuario"}
      </Button>
    </form>
  );
}
