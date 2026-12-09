"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { descargarExportacionAction } from "@/features/exportacion/actions";

export function DescargarExportacion({
  exportacionId,
}: {
  exportacionId: string;
}) {
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function descargar() {
    setError(null);
    startTransition(async () => {
      const resultado = await descargarExportacionAction(exportacionId);

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      const enlace = document.createElement("a");
      enlace.href = resultado.url;
      enlace.target = "_blank";
      enlace.rel = "noopener";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pendiente}
        onClick={descargar}
      >
        {pendiente ? (
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-3.5" aria-hidden="true" />
        )}
        Descargar
      </Button>
      {error ? (
        <span className="text-danger text-xs" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
