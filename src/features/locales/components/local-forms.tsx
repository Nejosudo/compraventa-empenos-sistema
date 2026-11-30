"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateLocalAction,
  updateLocalStateAction,
} from "@/features/locales/actions";
import { initialActionState } from "@/lib/action-state";

type Local = {
  id: string;
  nombre: string;
  nit: string | null;
  direccion: string | null;
  ciudad: string | null;
  departamento: string | null;
  telefono: string | null;
  email: string | null;
  zona_horaria: string;
  moneda: string;
  estado: "activo" | "suspendido" | "archivado";
};

export function EditLocalForm({ local }: { local: Local }) {
  const [state, formAction, pending] = useActionState(
    updateLocalAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="local_id" value={local.id} />

      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Local actualizado</AlertTitle>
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
          <AlertTitle>No pudimos actualizar el local</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="nombre">Nombre comercial</Label>
          <Input
            id="nombre"
            name="nombre"
            defaultValue={local.nombre}
            required
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nit">NIT</Label>
          <Input
            id="nit"
            name="nit"
            defaultValue={local.nit ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            name="telefono"
            defaultValue={local.telefono ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="direccion">Dirección</Label>
          <Input
            id="direccion"
            name="direccion"
            defaultValue={local.direccion ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ciudad">Ciudad</Label>
          <Input
            id="ciudad"
            name="ciudad"
            defaultValue={local.ciudad ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="departamento">Departamento</Label>
          <Input
            id="departamento"
            name="departamento"
            defaultValue={local.departamento ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Correo</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={local.email ?? ""}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="zona_horaria">Zona horaria</Label>
          <Input
            id="zona_horaria"
            name="zona_horaria"
            defaultValue={local.zona_horaria}
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="moneda">Moneda</Label>
          <Input
            id="moneda"
            name="moneda"
            defaultValue={local.moneda}
            maxLength={3}
            className="h-10 uppercase"
          />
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

export function LocalStateActions({ local }: { local: Local }) {
  const [state, formAction, pending] = useActionState(
    updateLocalStateAction,
    initialActionState,
  );

  const estados: Array<{
    estado: Local["estado"];
    label: string;
    confirmar?: string;
  }> = [
    { estado: "activo", label: "Reactivar" },
    {
      estado: "suspendido",
      label: "Suspender",
      confirmar: "El local no podrá operar hasta reactivarlo. ¿Continuar?",
    },
    {
      estado: "archivado",
      label: "Archivar",
      confirmar: "El local quedará archivado. ¿Continuar?",
    },
  ];

  return (
    <div className="space-y-4">
      {state.status === "success" ? (
        <Alert className="border-success-border bg-success-surface text-success">
          <AlertTitle>Estado actualizado</AlertTitle>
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
          <AlertTitle>No pudimos cambiar el estado</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {estados
          .filter((item) => item.estado !== local.estado)
          .map((item) => (
            <form
              key={item.estado}
              action={formAction}
              onSubmit={(event) => {
                if (item.confirmar && !window.confirm(item.confirmar)) {
                  event.preventDefault();
                }
              }}
            >
              <input type="hidden" name="local_id" value={local.id} />
              <input type="hidden" name="estado" value={item.estado} />
              <Button type="submit" variant="outline" disabled={pending}>
                {pending ? "Guardando…" : item.label}
              </Button>
            </form>
          ))}
      </div>
    </div>
  );
}
