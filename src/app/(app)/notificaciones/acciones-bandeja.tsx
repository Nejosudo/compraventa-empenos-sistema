"use client";

import { LoaderCircle, RefreshCw, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  generarRecordatoriosAction,
  marcarTodasLeidasAction,
} from "@/features/notificaciones/actions";

export function AccionesBandeja({
  esAdmin,
  noLeidas,
}: {
  esAdmin: boolean;
  noLeidas: number;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  function ejecutar(accion: () => Promise<{ ok: boolean; message?: string }>) {
    setMensaje(null);
    startTransition(async () => {
      const resultado = await accion();

      if (!resultado.ok) {
        setMensaje({
          tipo: "error",
          texto: resultado.message ?? "No se pudo completar la acción.",
        });
        return;
      }

      setMensaje({
        tipo: "ok",
        texto: resultado.message ?? "Acción completada.",
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10"
          disabled={pendiente || noLeidas === 0}
          onClick={() => ejecutar(marcarTodasLeidasAction)}
        >
          <CheckCheck className="size-4" aria-hidden="true" />
          Marcar todas como leídas
        </Button>
        {esAdmin ? (
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={pendiente}
            onClick={() => ejecutar(generarRecordatoriosAction)}
          >
            {pendiente ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            Revisar vencimientos
          </Button>
        ) : null}
      </div>

      {mensaje ? (
        <p
          className={
            mensaje.tipo === "ok"
              ? "border-success-border bg-success-surface text-success rounded-lg border p-3 text-sm"
              : "border-danger-border bg-danger-surface text-danger rounded-lg border p-3 text-sm"
          }
          role="status"
        >
          {mensaje.texto}
        </p>
      ) : null}
    </div>
  );
}
