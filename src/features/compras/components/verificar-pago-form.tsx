"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verificarPagoCompraAction } from "@/features/compras/actions";
import { initialActionState } from "@/lib/action-state";

export function VerificarPagoCompraForm({ compraId }: { compraId: string }) {
  const [estado, formAction, pending] = useActionState(
    verificarPagoCompraAction,
    initialActionState,
  );
  const [resultado, setResultado] = useState("verificado");

  return (
    <form action={formAction} className="mt-2 flex flex-wrap items-end gap-2">
      <input type="hidden" name="compra_id" value={compraId} />
      <select
        name="estado"
        value={resultado}
        onChange={(event) => setResultado(event.target.value)}
        className="border-input h-8 rounded-lg border bg-transparent px-2 text-xs"
      >
        <option value="verificado">Verificar</option>
        <option value="rechazado">Rechazar</option>
      </select>
      <Input
        name="nota"
        required={resultado === "rechazado"}
        placeholder={
          resultado === "rechazado"
            ? "Motivo del rechazo (obligatorio)"
            : "Justificación si no hay comprobante"
        }
        className="h-8 min-w-56 flex-1"
      />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        Guardar
      </Button>
      {estado.status === "error" && estado.message ? (
        <p className="text-danger w-full text-xs">{estado.message}</p>
      ) : null}
      {estado.status === "success" ? (
        <p className="text-success w-full text-xs">{estado.message}</p>
      ) : null}
    </form>
  );
}
