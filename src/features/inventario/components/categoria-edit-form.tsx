"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateCategoriaAction } from "@/features/inventario/actions";
import { initialActionState } from "@/lib/action-state";

export function CategoriaEditForm({
  categoria,
}: {
  categoria: { id: string; nombre: string; activo: boolean };
}) {
  const [state, formAction, pending] = useActionState(
    updateCategoriaAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="categoria_id" value={categoria.id} />
      <Input
        name="nombre"
        defaultValue={categoria.nombre}
        required
        aria-label="Nombre de la categoría"
        className="h-8 w-48"
      />
      <label className="flex items-center gap-1 text-xs">
        <input
          type="checkbox"
          name="activo"
          value="true"
          defaultChecked={categoria.activo}
        />
        Activa
      </label>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
