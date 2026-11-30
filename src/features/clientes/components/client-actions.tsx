"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addContactoAction,
  addNotaAction,
  registrarAutorizacionAction,
} from "@/features/clientes/actions";
import { initialActionState } from "@/lib/action-state";

export function ContactoForm({ clienteId }: { clienteId: string }) {
  const [state, formAction, pending] = useActionState(
    addContactoAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="cliente_id" value={clienteId} />

      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos agregar el contacto</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="contacto_nombre">Nombre</Label>
          <Input id="contacto_nombre" name="nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="contacto_parentesco">Parentesco</Label>
          <Input id="contacto_parentesco" name="parentesco" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="contacto_telefono">Teléfono</Label>
          <Input id="contacto_telefono" name="telefono" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="contacto_email">Correo</Label>
          <Input id="contacto_email" name="email" type="email" className="h-9" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" name="es_principal" value="true" />
          Contacto principal
        </label>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : null}
          Agregar contacto
        </Button>
      </div>
    </form>
  );
}

export function NotaForm({ clienteId }: { clienteId: string }) {
  const [state, formAction, pending] = useActionState(
    addNotaAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="cliente_id" value={clienteId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="nota">Nota interna</Label>
        <textarea
          id="nota"
          name="nota"
          rows={3}
          required
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <Input name="etiqueta" placeholder="Etiqueta (opcional)" className="h-9" />
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : null}
          Agregar nota
        </Button>
      </div>
    </form>
  );
}

export function AutorizacionForm({ clienteId }: { clienteId: string }) {
  const [state, formAction, pending] = useActionState(
    registrarAutorizacionAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="cliente_id" value={clienteId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="version_politica">Versión de política</Label>
          <Input
            id="version_politica"
            name="version_politica"
            defaultValue="v1"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="medio">Medio</Label>
          <select
            id="medio"
            name="medio"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="presencial">Presencial</option>
            <option value="telefono">Teléfono</option>
            <option value="correo">Correo</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar autorización
      </Button>
    </form>
  );
}
