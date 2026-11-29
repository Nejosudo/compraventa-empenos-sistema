"use client";

import { CircleAlert } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Solo se registra el identificador; nunca datos sensibles del usuario.
    console.error("Error de aplicación", error.digest ?? error.name);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="bg-danger-surface flex size-12 items-center justify-center rounded-full">
        <CircleAlert className="text-danger size-5" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Algo salió mal
        </h1>
        <p className="text-text-secondary max-w-md text-sm">
          Ocurrió un error inesperado. Intenta de nuevo; si persiste, comparte
          el identificador con soporte.
        </p>
        {error.digest ? (
          <p className="text-text-muted font-mono text-xs">{error.digest}</p>
        ) : null}
      </div>
      <Button onClick={reset} className="h-10">
        Reintentar
      </Button>
    </div>
  );
}
