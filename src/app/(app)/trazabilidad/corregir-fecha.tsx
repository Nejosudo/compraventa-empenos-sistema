"use client";

import { LoaderCircle, Search, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  corregirFechaAction,
  previsualizarFechaAction,
  type PreviewFecha,
} from "@/features/trazabilidad/actions";
import type { OperacionCorregible } from "@/features/trazabilidad/queries";
import { formatBusinessDate } from "@/lib/dates";

const GRUPOS: {
  tipo: OperacionCorregible["tipo"];
  label: string;
}[] = [
  { tipo: "venta", label: "Ventas" },
  { tipo: "compra", label: "Compras" },
  { tipo: "gasto", label: "Gastos" },
  { tipo: "nomina_pago", label: "Nómina" },
];

function nuevaClave(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
  )
    .replaceAll("-", "")
    .slice(0, 40);
}

export function CorregirFecha({
  operaciones,
  hoy,
}: {
  operaciones: OperacionCorregible[];
  hoy: string;
}) {
  const router = useRouter();
  const [seleccion, setSeleccion] = useState("");
  const [nuevaFecha, setNuevaFecha] = useState("");
  const [motivo, setMotivo] = useState("");
  const [preview, setPreview] = useState<PreviewFecha | null>(null);
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [pendiente, startTransition] = useTransition();

  function limpiarResultado() {
    setPreview(null);
    setClave("");
    setError(null);
    setExito(null);
  }

  function previsualizar() {
    setError(null);
    setExito(null);
    setPreview(null);

    if (!seleccion) {
      setError("Selecciona la operación que quieres corregir.");
      return;
    }

    if (!nuevaFecha) {
      setError("Selecciona la nueva fecha.");
      return;
    }

    const [tipo, id] = seleccion.split(":");

    startTransition(async () => {
      const resultado = await previsualizarFechaAction({
        entidad_tipo: tipo ?? "",
        entidad_id: id ?? "",
        nueva_fecha: nuevaFecha,
      });

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      setPreview(resultado.data);
      setClave(nuevaClave());
    });
  }

  function confirmar() {
    if (!preview) {
      return;
    }

    setError(null);

    if (motivo.trim().length < 5) {
      setError("El motivo es obligatorio (mínimo 5 caracteres).");
      return;
    }

    startTransition(async () => {
      const resultado = await corregirFechaAction({
        entidad_tipo: preview.entidad_tipo,
        entidad_id: preview.entidad_id,
        fecha_actual: preview.fecha_actual,
        nueva_fecha: preview.fecha_nueva,
        motivo: motivo.trim(),
        idempotency_key: clave,
      });

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      setExito(
        `Fecha corregida a ${formatBusinessDate(resultado.data.fecha_nueva)}. Se actualizaron ${resultado.data.movimientos_caja} movimiento(s) de caja.`,
      );
      setPreview(null);
      setMotivo("");
      setNuevaFecha("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="border-info-border bg-info-surface text-info rounded-xl border p-3 text-sm">
        Solo se corrigen ventas, compras, gastos y pagos de nómina. La operación
        y sus movimientos de caja se mueven juntos, con motivo auditado. Si la
        caja ya está cerrada, la corrección se bloquea.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-text-muted text-xs">Operación</span>
          <select
            value={seleccion}
            onChange={(event) => {
              setSeleccion(event.target.value);
              limpiarResultado();
            }}
            className="border-input bg-background h-10 w-full rounded-lg border px-2 text-sm"
          >
            <option value="">Selecciona una operación</option>
            {GRUPOS.map((grupo) => {
              const opciones = operaciones.filter(
                (operacion) => operacion.tipo === grupo.tipo,
              );

              if (opciones.length === 0) {
                return null;
              }

              return (
                <optgroup key={grupo.tipo} label={grupo.label}>
                  {opciones.map((operacion) => (
                    <option
                      key={`${operacion.tipo}:${operacion.id}`}
                      value={`${operacion.tipo}:${operacion.id}`}
                    >
                      {formatBusinessDate(operacion.fecha_efectiva)} ·{" "}
                      {operacion.etiqueta}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="text-text-muted text-xs">Nueva fecha</span>
          <Input
            type="date"
            value={nuevaFecha}
            max={hoy}
            min="2000-01-01"
            onChange={(event) => {
              setNuevaFecha(event.target.value);
              limpiarResultado();
            }}
            className="h-10"
          />
        </label>
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-10"
        disabled={pendiente}
        onClick={previsualizar}
      >
        {pendiente ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Search className="size-4" aria-hidden="true" />
        )}
        Previsualizar impacto
      </Button>

      {error ? (
        <p
          className="border-danger-border bg-danger-surface text-danger rounded-lg border p-3 text-sm"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {exito ? (
        <p
          className="border-success-border bg-success-surface text-success rounded-lg border p-3 text-sm"
          role="status"
        >
          {exito}
        </p>
      ) : null}

      {preview ? (
        <div className="border-border bg-card space-y-3 rounded-xl border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <p className="text-sm font-medium">
              {preview.numero ?? "Operación seleccionada"}
            </p>
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
                preview.permitido
                  ? "border-success-border bg-success-surface text-success"
                  : "border-danger-border bg-danger-surface text-danger"
              }`}
            >
              {preview.permitido ? "Se puede corregir" : "Bloqueada"}
            </span>
          </div>

          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-text-muted text-xs">Fecha actual</dt>
              <dd>{formatBusinessDate(preview.fecha_actual)}</dd>
            </div>
            <div>
              <dt className="text-text-muted text-xs">Fecha nueva</dt>
              <dd>{formatBusinessDate(preview.fecha_nueva)}</dd>
            </div>
            <div>
              <dt className="text-text-muted text-xs">Rango permitido</dt>
              <dd>
                {formatBusinessDate(preview.rango.min)} a{" "}
                {formatBusinessDate(preview.rango.max)}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted text-xs">Impacto en caja</dt>
              <dd>
                {preview.movimientos_caja} movimiento(s);{" "}
                {preview.sesiones_cerradas} sesión(es) cerrada(s)
              </dd>
            </div>
          </dl>

          {preview.bloqueos.length > 0 ? (
            <ul className="border-danger-border bg-danger-surface text-danger space-y-1 rounded-lg border p-3 text-sm">
              {preview.bloqueos.map((bloqueo) => (
                <li key={bloqueo}>{bloqueo}</li>
              ))}
            </ul>
          ) : null}

          {preview.advertencias.length > 0 ? (
            <ul className="border-warning-border bg-warning-surface text-warning space-y-1 rounded-lg border p-3 text-sm">
              {preview.advertencias.map((advertencia) => (
                <li key={advertencia}>{advertencia}</li>
              ))}
            </ul>
          ) : null}

          {preview.permitido ? (
            <div className="border-border space-y-2 border-t pt-3">
              <label className="block space-y-1 text-sm">
                <span className="text-text-muted text-xs">
                  Motivo de la corrección (obligatorio)
                </span>
                <textarea
                  value={motivo}
                  onChange={(event) => setMotivo(event.target.value)}
                  rows={2}
                  maxLength={500}
                  className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
                />
              </label>
              <Button
                type="button"
                className="h-10"
                disabled={pendiente}
                onClick={confirmar}
              >
                {pendiente ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Confirmar corrección
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
