"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { exportarReporteAction } from "@/features/reportes/actions";
import type {
  ReporteFormato,
  ReporteVista,
} from "@/features/reportes/export";

export function ExportarReporte({
  vista,
  desde,
  hasta,
}: {
  vista: ReporteVista;
  desde: string;
  hasta: string;
}) {
  const [clave] = useState(() =>
    (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2))
      .replaceAll("-", "")
      .slice(0, 40),
  );
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function exportar(formato: ReporteFormato) {
    setError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("vista", vista);
      formData.set("formato", formato);
      formData.set("desde", desde);
      formData.set("hasta", hasta);
      formData.set("idempotency_key", `${clave}${formato}`);

      const resultado = await exportarReporteAction(formData);

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      const enlace = document.createElement("a");
      enlace.href = resultado.url;
      enlace.download = resultado.nombre;
      enlace.target = "_blank";
      enlace.rel = "noopener";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="h-10"
        disabled={pendiente}
        onClick={() => exportar("csv")}
      >
        {pendiente ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        Exportar CSV
      </Button>
      <Button
        type="button"
        variant="outline"
        className="h-10"
        disabled={pendiente}
        onClick={() => exportar("pdf")}
      >
        {pendiente ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        Exportar PDF
      </Button>
      {error ? (
        <p className="text-danger text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
