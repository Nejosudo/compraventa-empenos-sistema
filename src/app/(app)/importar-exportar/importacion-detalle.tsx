import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ImportacionFila } from "@/features/importacion/queries";

import { AplicarImportacion } from "./aplicar-importacion";

export function ImportacionDetalle({
  importacion,
  filas,
}: {
  importacion: {
    id: string;
    modulo: string;
    archivo_nombre: string;
    estado: string;
    total_filas: number;
    filas_validas: number;
    filas_error: number;
    resumen: Record<string, unknown>;
  };
  filas: ImportacionFila[];
}) {
  const puedeAplicar =
    importacion.estado === "validada" && importacion.filas_error === 0;

  return (
    <Card className="ring-border">
      <CardHeader>
        <CardTitle>Previsualización · {importacion.archivo_nombre}</CardTitle>
        <CardDescription>
          {importacion.modulo} · {importacion.total_filas} fila(s) ·{" "}
          {importacion.filas_validas} válida(s) · {importacion.filas_error} con
          error · estado {importacion.estado}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <a href={`/api/importar/errores?id=${importacion.id}`}>
              Descargar reporte de errores
            </a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/importar-exportar?vista=importar">Nueva carga</Link>
          </Button>
        </div>

        {puedeAplicar ? (
          <AplicarImportacion importacionId={importacion.id} />
        ) : importacion.estado === "aplicada" ? (
          <p className="border-success-border bg-success-surface text-success rounded-lg border p-3 text-sm">
            Importación aplicada: {String(importacion.resumen.creados ?? 0)}{" "}
            creada(s), {String(importacion.resumen.duplicados ?? 0)}{" "}
            duplicada(s).
          </p>
        ) : (
          <p className="border-warning-border bg-warning-surface text-warning rounded-lg border p-3 text-sm">
            Corrige las filas con error y vuelve a cargar el archivo. No se
            aplicó nada.
          </p>
        )}

        <div className="max-h-96 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-text-muted border-border border-b">
              <tr>
                <th className="py-2 pr-3">Fila</th>
                <th className="py-2 pr-3">Estado</th>
                <th className="py-2 pr-3">Datos</th>
                <th className="py-2">Errores</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.numero_fila} className="border-border border-b">
                  <td className="py-2 pr-3">{fila.numero_fila}</td>
                  <td className="py-2 pr-3">{fila.estado}</td>
                  <td className="text-text-secondary py-2 pr-3">
                    {Object.entries(fila.datos)
                      .filter(([, valor]) => String(valor ?? "") !== "")
                      .slice(0, 4)
                      .map(([clave, valor]) => `${clave}: ${String(valor)}`)
                      .join(" · ")}
                  </td>
                  <td className="text-danger py-2">
                    {fila.errores.join(" · ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
