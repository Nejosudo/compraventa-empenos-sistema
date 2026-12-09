"use client";

import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { aplicarImportacionAction } from "@/features/importacion/actions";

export function AplicarImportacion({
  importacionId,
}: {
  importacionId: string;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  function aplicar() {
    setMensaje(null);
    startTransition(async () => {
      const resultado = await aplicarImportacionAction(importacionId);

      if (!resultado.ok) {
        setMensaje({ tipo: "error", texto: resultado.message });
        return;
      }

      const creados = Number(resultado.resumen.creados ?? 0);
      const duplicados = Number(resultado.resumen.duplicados ?? 0);

      setMensaje({
        tipo: "ok",
        texto: resultado.repetida
          ? "Esta importación ya estaba aplicada; no se duplicó nada."
          : `Importación aplicada: ${creados} creada(s), ${duplicados} duplicada(s) omitida(s).`,
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        className="h-10"
        disabled={pendiente}
        onClick={aplicar}
      >
        {pendiente ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="size-4" aria-hidden="true" />
        )}
        Aplicar importación
      </Button>
      {mensaje ? (
        <p
          className={
            mensaje.tipo === "ok"
              ? "text-success text-sm"
              : "text-danger text-sm"
          }
          role="status"
        >
          {mensaje.texto}
        </p>
      ) : null}
    </div>
  );
}
