import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  ExportacionResumen,
  ImportacionResumen,
} from "@/features/importacion/queries";
import { formatDateTime } from "@/lib/dates";

import { DescargarExportacion } from "./descargar-exportacion";

export function HistorialImportExport({
  importaciones,
  exportaciones,
}: {
  importaciones: ImportacionResumen[];
  exportaciones: ExportacionResumen[];
}) {
  return (
    <div className="space-y-6">
      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Importaciones</CardTitle>
          <CardDescription>
            Cargas recientes con su estado, filas y resultado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {importaciones.length === 0 ? (
            <p className="text-text-muted text-sm">Sin importaciones.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-text-muted border-border border-b text-xs">
                  <tr>
                    <th className="py-2 pr-3">Archivo</th>
                    <th className="py-2 pr-3">Módulo</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Filas</th>
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {importaciones.map((importacion) => (
                    <tr key={importacion.id} className="border-border border-b">
                      <td className="py-2 pr-3">
                        {importacion.archivo_nombre}
                        {importacion.local_nombre
                          ? ` · ${importacion.local_nombre}`
                          : ""}
                      </td>
                      <td className="py-2 pr-3">{importacion.modulo}</td>
                      <td className="py-2 pr-3">{importacion.estado}</td>
                      <td className="py-2 pr-3">
                        {importacion.filas_validas}/{importacion.total_filas}
                        {importacion.filas_error > 0
                          ? ` · ${importacion.filas_error} error(es)`
                          : ""}
                      </td>
                      <td className="text-text-muted py-2 pr-3 text-xs">
                        {formatDateTime(importacion.created_at)}
                      </td>
                      <td className="py-2">
                        <Link
                          href={`/importar-exportar?vista=importar&importacion=${importacion.id}`}
                          className="text-primary text-xs underline-offset-4 hover:underline"
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="ring-border">
        <CardHeader>
          <CardTitle>Exportaciones</CardTitle>
          <CardDescription>
            Archivos generados con hash y enlace firmado de 5 minutos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {exportaciones.length === 0 ? (
            <p className="text-text-muted text-sm">Sin exportaciones.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-text-muted border-border border-b text-xs">
                  <tr>
                    <th className="py-2 pr-3">Módulo</th>
                    <th className="py-2 pr-3">Formato</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Hash</th>
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {exportaciones.map((exportacion) => (
                    <tr key={exportacion.id} className="border-border border-b">
                      <td className="py-2 pr-3">
                        {exportacion.tipo}
                        {exportacion.local_nombre
                          ? ` · ${exportacion.local_nombre}`
                          : ""}
                      </td>
                      <td className="py-2 pr-3">{exportacion.formato}</td>
                      <td className="py-2 pr-3">{exportacion.estado}</td>
                      <td className="text-text-muted py-2 pr-3 text-xs">
                        {exportacion.hash
                          ? `${exportacion.hash.slice(0, 12)}…`
                          : "—"}
                      </td>
                      <td className="text-text-muted py-2 pr-3 text-xs">
                        {formatDateTime(exportacion.created_at)}
                      </td>
                      <td className="py-2">
                        <DescargarExportacion exportacionId={exportacion.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
