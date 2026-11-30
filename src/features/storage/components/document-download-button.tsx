"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { getDocumentDownloadUrlAction } from "@/features/storage/actions";

export function DocumentDownloadButton({
  documentoId,
}: {
  documentoId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function descargar() {
    setError(null);
    const ventana = window.open("", "_blank", "noopener,noreferrer");

    startTransition(async () => {
      const result = await getDocumentDownloadUrlAction(documentoId);

      if (!result.ok) {
        ventana?.close();
        setError(result.message);
        return;
      }

      if (ventana) {
        ventana.location.href = result.url;
      } else {
        window.location.href = result.url;
      }
    });
  }

  return (
    <div className="space-y-1 text-right">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={descargar}
        disabled={pending}
      >
        {pending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <Download aria-hidden="true" />
        )}
        Descargar
      </Button>
      {error ? <p className="text-danger text-xs">{error}</p> : null}
    </div>
  );
}
