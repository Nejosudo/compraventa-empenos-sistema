"use client";

import Link from "next/link";
import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordReveal } from "@/components/forms/password-reveal";
import { createLocalAction } from "@/features/locales/actions";
import { initialActionState } from "@/lib/action-state";

export function CreateLocalForm() {
  const [state, formAction, pending] = useActionState(
    createLocalAction,
    initialActionState,
  );

  if (state.status === "success" && state.tempPassword) {
    return (
      <div className="space-y-5">
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Local creado</AlertTitle>
          <AlertDescription className="text-success">
            {state.message}
          </AlertDescription>
        </Alert>

        <PasswordReveal password={state.tempPassword} email={state.email} />

        <div className="flex flex-wrap gap-2">
          {state.entityId ? (
            <Button asChild className="h-10">
              <Link href={`/superadmin/locales/${state.entityId}`}>
                Ver local
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" className="h-10">
            <Link href="/superadmin/locales">Volver a la lista</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear el local</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">Datos del local</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nombre">Nombre comercial</Label>
            <Input id="nombre" name="nombre" required className="h-10" />
            {state.fields?.nombre ? (
              <p className="text-danger text-xs">{state.fields.nombre}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="nit">NIT</Label>
            <Input id="nit" name="nit" className="h-10" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input id="telefono" name="telefono" className="h-10" />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input id="direccion" name="direccion" className="h-10" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ciudad">Ciudad</Label>
            <Input id="ciudad" name="ciudad" className="h-10" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="departamento">Departamento</Label>
            <Input id="departamento" name="departamento" className="h-10" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Correo del local</Label>
            <Input id="email" name="email" type="email" className="h-10" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="zona_horaria">Zona horaria</Label>
            <Input
              id="zona_horaria"
              name="zona_horaria"
              defaultValue="America/Bogota"
              className="h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="moneda">Moneda</Label>
            <Input
              id="moneda"
              name="moneda"
              defaultValue="COP"
              maxLength={3}
              className="h-10 uppercase"
            />
          </div>
        </div>
      </section>

      <section className="border-border space-y-4 border-t pt-5">
        <h2 className="text-sm font-semibold">Administrador inicial</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="admin_email">Correo del administrador</Label>
            <Input
              id="admin_email"
              name="admin_email"
              type="email"
              required
              className="h-10"
            />
            {state.fields?.admin_email ? (
              <p className="text-danger text-xs">{state.fields.admin_email}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin_nombres">Nombres</Label>
            <Input
              id="admin_nombres"
              name="admin_nombres"
              required
              className="h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin_apellidos">Apellidos</Label>
            <Input
              id="admin_apellidos"
              name="admin_apellidos"
              required
              className="h-10"
            />
          </div>
        </div>
      </section>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Creando…" : "Crear local y administrador"}
      </Button>
    </form>
  );
}
