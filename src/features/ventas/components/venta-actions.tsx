"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  anularVentaAction,
  registrarEntregaAction,
} from "@/features/ventas/actions";
import { initialActionState } from "@/lib/action-state";

export function EntregaForm({ ventaId }: { ventaId: string }) {
  const [state, formAction, pending] = useActionState(
    registrarEntregaAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="venta_id" value={ventaId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="entrega_nombre">Receptor</Label>
          <Input id="entrega_nombre" name="receptor_nombre" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_documento">Documento</Label>
          <Input id="entrega_documento" name="receptor_documento" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_telefono">Teléfono</Label>
          <Input id="entrega_telefono" name="receptor_telefono" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="entrega_observaciones">Observaciones</Label>
          <Input id="entrega_observaciones" name="observaciones" className="h-9" />
        </div>
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar entrega
      </Button>
    </form>
  );
}

export function AnularVentaForm({ ventaId }: { ventaId: string }) {
  const [state, formAction, pending] = useActionState(
    anularVentaAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular venta
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="venta_id" value={ventaId} />
      <Input
        name="motivo"
        placeholder="Motivo de anulación"
        required
        className="h-9 min-w-56 flex-1"
      />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "…" : "Confirmar anulación"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-danger w-full text-xs">{state.message}</p>
      ) : null}
    </form>
  );
}
