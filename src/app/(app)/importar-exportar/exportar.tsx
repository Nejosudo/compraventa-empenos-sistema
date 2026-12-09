"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  exportarModuloAction,
  exportarTotalAction,
} from "@/features/exportacion/actions";

const MODULOS = [
  ["clientes", "Clientes"],
  ["inventario", "Inventario"],
  ["ventas", "Ventas"],
  ["compras", "Compras"],
  ["empenos", "Empeños"],
  ["financiamientos", "Financiamientos"],
  ["ahorros", "Ahorros"],
  ["caja", "Caja"],
  ["gastos", "Gastos"],
  ["facturas", "Facturas"],
  ["contratos", "Contratos"],
] as const;

function clave(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
  )
    .replaceAll("-", "")
    .slice(0, 40);
}

function descargar(url: string, nombre: string) {
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}

export function ExportarModulos({
  esSuperadmin,
  locales,
}: {
  esSuperadmin: boolean;
  locales: { id: string; nombre: string }[];
}) {
  const [modulo, setModulo] = useState<string>("clientes");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [alcance, setAlcance] = useState<"global" | "local">("local");
  const [localId, setLocalId] = useState(locales[0]?.id ?? "");
  const [confirmacion, setConfirmacion] = useState("");
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  function exportarModulo() {
    setMensaje(null);
    startTransition(async () => {
      const resultado = await exportarModuloAction({
        modulo,
        desde: desde || undefined,
        hasta: hasta || undefined,
        idempotency_key: clave(),
      });

      if (!resultado.ok) {
        setMensaje({ tipo: "error", texto: resultado.message });
        return;
      }

      descargar(resultado.url, resultado.nombre);
      setMensaje({
        tipo: "ok",
        texto: `Exportación generada con ${resultado.filas} fila(s).`,
      });
    });
  }

  function exportarTotal() {
    setMensaje(null);
    startTransition(async () => {
      const resultado = await exportarTotalAction({
        alcance,
        local_id: alcance === "local" ? localId : undefined,
        confirmacion,
      });

      if (!resultado.ok) {
        setMensaje({ tipo: "error", texto: resultado.message });
        return;
      }

      descargar(resultado.url, resultado.nombre);
      setMensaje({
        tipo: "ok",
        texto: `ZIP generado: ${resultado.tablas} tabla(s), ${resultado.documentos} documento(s), ${Math.round(resultado.bytes / 1024)} KB.`,
      });
    });
  }

  return (
    <div className="space-y-6">
      {esSuperadmin ? (
        <section className="border-border bg-card space-y-3 rounded-xl border p-4">
          <h2 className="text-sm font-semibold">Exportación total (ZIP)</h2>
          <p className="text-text-muted text-xs">
            Incluye CSV por tabla, documentos hasta 50 MB, manifiesto con hashes
            y README de restauración. Requiere MFA y doble confirmación.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">Alcance</span>
              <select
                value={alcance}
                onChange={(event) =>
                  setAlcance(event.target.value as "global" | "local")
                }
                className="border-input bg-background h-9 w-full rounded-lg border px-2 text-sm"
              >
                <option value="local">Un local</option>
                <option value="global">Toda la plataforma</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">Local</span>
              <select
                value={localId}
                disabled={alcance === "global"}
                onChange={(event) => setLocalId(event.target.value)}
                className="border-input bg-background h-9 w-full rounded-lg border px-2 text-sm disabled:opacity-50"
              >
                {locales.map((local) => (
                  <option key={local.id} value={local.id}>
                    {local.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">
                Escribe EXPORTAR TODO para confirmar
              </span>
              <Input
                value={confirmacion}
                onChange={(event) => setConfirmacion(event.target.value)}
                placeholder="EXPORTAR TODO"
                className="h-9"
              />
            </label>
          </div>
          <Button
            type="button"
            variant="destructive"
            className="h-10"
            disabled={pendiente}
            onClick={exportarTotal}
          >
            {pendiente ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Download className="size-4" aria-hidden="true" />
            )}
            Generar respaldo ZIP
          </Button>
        </section>
      ) : (
        <section className="border-border bg-card space-y-3 rounded-xl border p-4">
          <h2 className="text-sm font-semibold">Exportar por módulo</h2>
          <p className="text-text-muted text-xs">
            Genera un CSV con metadatos, filtros y hash. El archivo queda en el
            historial con enlace firmado de 5 minutos.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">Módulo</span>
              <select
                value={modulo}
                onChange={(event) => setModulo(event.target.value)}
                className="border-input bg-background h-9 w-full rounded-lg border px-2 text-sm"
              >
                {MODULOS.map(([valor, etiqueta]) => (
                  <option key={valor} value={valor}>
                    {etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">Desde</span>
              <Input
                type="date"
                value={desde}
                onChange={(event) => setDesde(event.target.value)}
                className="h-9"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-text-muted">Hasta</span>
              <Input
                type="date"
                value={hasta}
                min={desde || undefined}
                onChange={(event) => setHasta(event.target.value)}
                className="h-9"
              />
            </label>
          </div>
          <Button
            type="button"
            className="h-10"
            disabled={pendiente}
            onClick={exportarModulo}
          >
            {pendiente ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Download className="size-4" aria-hidden="true" />
            )}
            Exportar CSV
          </Button>
        </section>
      )}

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
