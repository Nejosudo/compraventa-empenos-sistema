"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileAction } from "@/features/perfil/actions";
import { initialActionState } from "@/lib/action-state";

type Perfil = {
  nombres: string;
  apellidos: string;
  documento: string | null;
  telefono: string | null;
  email: string;
};

export function ProfileForm({ perfil }: { perfil: Perfil }) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Perfil actualizado</AlertTitle>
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
          <AlertTitle>No pudimos guardar</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nombres">Nombres</Label>
          <Input
            id="nombres"
            name="nombres"
            defaultValue={perfil.nombres}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input
            id="apellidos"
            name="apellidos"
            defaultValue={perfil.apellidos}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="documento">Documento</Label>
          <Input
            id="documento"
            name="documento"
            defaultValue={perfil.documento ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            name="telefono"
            defaultValue={perfil.telefono ?? ""}
            className="h-10"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Correo</Label>
          <p className="border-border bg-surface-2 text-text-secondary flex h-10 items-center rounded-lg border px-2.5 text-sm">
            {perfil.email}
          </p>
          <p className="text-text-muted text-xs">
            El correo solo lo puede cambiar un administrador.
          </p>
        </div>
      </div>

      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Guardando…" : "Guardar perfil"}
      </Button>
    </form>
  );
}
