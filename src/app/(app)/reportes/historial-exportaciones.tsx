"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { firmarExportacionAction } from "@/features/reportes/actions";
import type { ExportacionRow } from "@/features/reportes/queries";

function fecha(value: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Bogota",
  }).format(new Date(value));
}

function tamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function HistorialExportaciones({
  exportaciones,
}: {
  exportaciones: ExportacionRow[];
}) {
  const [pendiente, startTransition] = useTransition();
  const [activo, setActivo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function descargar(id: string) {
    setError(null);
    setActivo(id);
    startTransition(async () => {
      const resultado = await firmarExportacionAction(id);
      setActivo(null);

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      window.location.assign(resultado.url);
    });
  }

  if (exportaciones.length === 0) {
    return (
      <p className="text-text-muted text-sm">
        Todavía no hay exportaciones. Genera el primer archivo con los botones
        de arriba.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p className="text-danger text-xs" role="alert">
          {error}
        </p>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-border text-text-muted border-b text-left text-xs">
              <th className="pr-2 pb-2 font-medium">Archivo</th>
              <th className="pr-2 pb-2 font-medium">Módulo</th>
              <th className="pr-2 pb-2 font-medium">Período</th>
              <th className="pr-2 pb-2 font-medium">Estado</th>
              <th className="pr-2 pb-2 text-right font-medium">Tamaño</th>
              <th className="pr-2 pb-2 font-medium">Generado</th>
              <th className="pb-2 text-right font-medium">Acción</th>
            </tr>
          </thead>
          <tbody>
            {exportaciones.map((item) => (
              <tr key={item.id} className="border-border border-b">
                <td className="max-w-56 truncate py-1.5 pr-2 text-xs">
                  {item.nombre}
                </td>
                <td className="py-1.5 pr-2 text-xs capitalize">
                  {item.modulo} · {item.formato.toUpperCase()}
                </td>
                <td className="py-1.5 pr-2 text-xs">
                  {item.filtros?.desde && item.filtros?.hasta
                    ? `${item.filtros.desde} a ${item.filtros.hasta}`
                    : "—"}
                </td>
                <td className="py-1.5 pr-2 text-xs">
                  {item.estado === "generado" ? (
                    <span className="text-success">Generado</span>
                  ) : (
                    <span className="text-danger" title={item.error ?? ""}>
                      Error
                    </span>
                  )}
                </td>
                <td className="money py-1.5 pr-2 text-right text-xs">
                  {tamano(item.tamano)}
                </td>
                <td className="py-1.5 pr-2 text-xs">{fecha(item.created_at)}</td>
                <td className="py-1.5 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8"
                    disabled={pendiente || item.estado !== "generado"}
                    onClick={() => descargar(item.id)}
                  >
                    {pendiente && activo === item.id ? (
                      <LoaderCircle
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Download className="size-3.5" aria-hidden="true" />
                    )}
                    Descargar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-text-muted text-xs">
        Los enlaces firmados vencen a los 5 minutos. Descargar de nuevo desde
        el historial regenera el enlace sin volver a calcular el reporte.
      </p>
    </div>
  );
}
