"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addInversionAction,
  anularCompraAction,
} from "@/features/compras/actions";
import { initialActionState } from "@/lib/action-state";
import { METODOS_PAGO, METODO_PAGO_LABELS } from "@/lib/pagos";

export function InversionForm({ compraId }: { compraId: string }) {
  const [state, formAction, pending] = useActionState(
    addInversionAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="compra_id" value={compraId} />
      {state.status === "error" && state.message ? (
        <p className="text-danger text-xs">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="text-success text-xs">{state.message}</p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="inv_tipo">Tipo</Label>
          <Input id="inv_tipo" name="tipo" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="inv_monto">Monto</Label>
          <Input
            id="inv_monto"
            name="monto"
            type="number"
            min={0.01}
            step="0.01"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="inv_descripcion">Descripción</Label>
          <Input id="inv_descripcion" name="descripcion" required className="h-9" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="inv_metodo">Método de pago</Label>
          <select
            id="inv_metodo"
            name="metodo_pago"
            className="border-input h-9 w-full rounded-lg border bg-transparent px-2 text-sm"
          >
            <option value="">Pendiente, no afecta caja</option>
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>
                {METODO_PAGO_LABELS[metodo]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="inv_fecha">Fecha efectiva</Label>
          <Input id="inv_fecha" name="fecha_efectiva" type="date" className="h-9" />
        </div>
      </div>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Registrar inversión
      </Button>
    </form>
  );
}

export function AnularCompraForm({ compraId }: { compraId: string }) {
  const [state, formAction, pending] = useActionState(
    anularCompraAction,
    initialActionState,
  );
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Anular compra
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="compra_id" value={compraId} />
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
