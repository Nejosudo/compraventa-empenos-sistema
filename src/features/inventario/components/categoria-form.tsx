"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCategoriaAction } from "@/features/inventario/actions";
import { initialActionState } from "@/lib/action-state";

export function CategoriaForm({
  categorias,
}: {
  categorias: Array<{ id: string; nombre: string }>;
}) {
  const [state, formAction, pending] = useActionState(
    createCategoriaAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <Alert
          variant="destructive"
          className="border-danger-border bg-danger-surface"
        >
          <AlertTitle>No pudimos crear la categoría</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="cat_nombre">Nombre</Label>
          <Input id="cat_nombre" name="nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cat_padre">Categoría padre</Label>
          <select
            id="cat_padre"
            name="padre_id"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="">Sin padre</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cat_tipo">Tipo de control</Label>
          <select
            id="cat_tipo"
            name="tipo_control"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="general">General</option>
            <option value="serializado">Serializado</option>
            <option value="vehiculo">Vehículo</option>
          </select>
        </div>
      </div>

      <div className="grid gap-2 text-xs sm:grid-cols-2">
        {[
          ["requiere_serial", "Requiere serial"],
          ["requiere_placa", "Requiere placa"],
          ["requiere_traspaso", "Requiere traspaso"],
          ["requiere_soat", "Requiere SOAT"],
          ["requiere_tecnomecanica", "Requiere tecnomecánica"],
        ].map(([name, label]) => (
          <label key={name} className="flex items-center gap-2">
            <input type="checkbox" name={name} value="true" />
            {label}
          </label>
        ))}
      </div>

      <Button type="submit" className="h-9" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Crear categoría
      </Button>
    </form>
  );
}
