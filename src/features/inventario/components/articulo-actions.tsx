"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ajustarInventarioAction,
  updatePrecioAction,
} from "@/features/inventario/actions";
import { initialActionState } from "@/lib/action-state";

export function PrecioForm({ articuloId }: { articuloId: string }) {
  const [state, formAction, pending] = useActionState(
    updatePrecioAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="articulo_id" value={articuloId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="precio">Nuevo precio</Label>
          <Input
            id="precio"
            name="precio"
            type="number"
            min={0}
            step="0.01"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="motivo_precio">Motivo</Label>
          <Input id="motivo_precio" name="motivo" className="h-9" />
        </div>
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Actualizar precio
      </Button>
    </form>
  );
}

export function AjusteForm({ articuloId }: { articuloId: string }) {
  const [state, formAction, pending] = useActionState(
    ajustarInventarioAction,
    initialActionState,
  );

  return (
    <form
      action={formAction}
      className="space-y-3"
      noValidate
      onSubmit={(event) => {
        const form = event.currentTarget;
        const tipo = (form.elements.namedItem("tipo") as HTMLSelectElement)
          ?.value;
        if (
          tipo === "baja" &&
          !window.confirm("El artículo quedará dado de baja lógica. ¿Continuar?")
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="articulo_id" value={articuloId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="tipo_ajuste">Tipo</Label>
          <select
            id="tipo_ajuste"
            name="tipo"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="ajuste">Ajuste</option>
            <option value="baja">Baja lógica</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="motivo_ajuste">Motivo</Label>
          <Input id="motivo_ajuste" name="motivo" required className="h-9" />
        </div>
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar ajuste
      </Button>
    </form>
  );
}
