"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  escanearInconsistenciasAction,
  resolverAlertaAction,
} from "@/features/trazabilidad/actions";
import {
  etiquetaAlerta,
  etiquetaEstadoAlerta,
  estiloSeveridad,
} from "@/features/trazabilidad/format";
import type {
  Inconsistencia,
  InconsistenciasResumen,
} from "@/features/trazabilidad/queries";
import { formatDateTime } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

function enlaceInconsistencia(alerta: Inconsistencia): string | null {
  const datos = alerta.datos;

  switch (alerta.entidad_tipo) {
    case "venta":
      return `/ventas/${alerta.entidad_id}`;
    case "articulo":
      return `/inventario/${alerta.entidad_id}`;
    case "empeno":
      return `/empenos/${alerta.entidad_id}`;
    case "contrato":
      return `/contratos/${alerta.entidad_id}`;
    case "factura":
      return `/facturas/${alerta.entidad_id}`;
    case "caja_sesion":
      return "/caja";
    case "entrega":
      return typeof datos.venta_id === "string"
        ? `/ventas/${datos.venta_id}`
        : null;
    case "cuota":
      return typeof datos.financiamiento_id === "string"
        ? `/financiamientos/${datos.financiamiento_id}`
        : null;
    case "venta_pago":
      return typeof datos.venta_id === "string"
        ? `/ventas/${datos.venta_id}`
        : null;
    case "empeno_pago":
      return typeof datos.empeno_id === "string"
        ? `/empenos/${datos.empeno_id}`
        : null;
    case "financiamiento_pago":
      return typeof datos.financiamiento_id === "string"
        ? `/financiamientos/${datos.financiamiento_id}`
        : null;
    case "ahorro_movimiento":
      return typeof datos.plan_id === "string"
        ? `/ahorros/${datos.plan_id}`
        : null;
    default:
      return null;
  }
}

function evidencia(alerta: Inconsistencia): string[] {
  const datos = alerta.datos;
  const claves = [
    "numero",
    "codigo_interno",
    "serial",
    "placa",
    "fecha_efectiva",
    "fecha_vencimiento",
    "monto",
    "saldo",
    "estado",
    "total",
  ];

  return claves.flatMap((clave) => {
    const valor = datos[clave];

    if (
      typeof valor !== "string" &&
      typeof valor !== "number" &&
      typeof valor !== "boolean"
    ) {
      return [];
    }

    const esMonto = clave === "monto" || clave === "saldo" || clave === "total";
    const texto =
      esMonto && typeof valor !== "boolean"
        ? formatCOP(valor)
        : String(valor);

    return [`${clave.replaceAll("_", " ")}: ${texto}`];
  });
}

export function InconsistenciasPanel({
  items,
  resumen,
  esAdmin,
}: {
  items: Inconsistencia[];
  resumen: InconsistenciasResumen;
  esAdmin: boolean;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  function escanear() {
    setMensaje(null);
    startTransition(async () => {
      const resultado = await escanearInconsistenciasAction();

      if (!resultado.ok) {
        setMensaje({ tipo: "error", texto: resultado.message });
        return;
      }

      setMensaje({
        tipo: "ok",
        texto:
          resultado.data.nuevas === 0
            ? "Escaneo completado: no aparecieron inconsistencias nuevas."
            : `Escaneo completado: ${resultado.data.nuevas} inconsistencia(s) nueva(s).`,
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="border-border bg-surface-2 flex flex-wrap gap-4 rounded-xl border px-4 py-3 text-sm">
          <span>
            <span className="text-text-muted">Abiertas: </span>
            <strong>{resumen.abiertas}</strong>
          </span>
          <span>
            <span className="text-text-muted">Críticas: </span>
            <strong>{resumen.criticas}</strong>
          </span>
          <span>
            <span className="text-text-muted">Total: </span>
            <strong>{resumen.total}</strong>
          </span>
        </div>
        {esAdmin ? (
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={pendiente}
            onClick={escanear}
          >
            {pendiente ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            Escanear ahora
          </Button>
        ) : null}
      </div>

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

      {items.length === 0 ? (
        <div className="border-border-strong bg-card rounded-xl border border-dashed px-6 py-12 text-center">
          <p className="text-sm font-medium">
            No hay inconsistencias con los filtros actuales.
          </p>
          <p className="text-text-muted mt-1 text-sm">
            {esAdmin
              ? "Ejecuta el escaneo para revisar el estado operativo del local."
              : "El administrador aún no ha registrado inconsistencias."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((alerta) => (
            <li
              key={alerta.id}
              className="border-border bg-card space-y-2 rounded-xl border p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${estiloSeveridad(alerta.severidad)}`}
                >
                  {alerta.severidad}
                </span>
                <span className="text-sm font-medium">
                  {etiquetaAlerta(alerta.tipo)}
                </span>
                <span className="border-border text-text-muted inline-flex rounded-full border px-2 py-0.5 text-xs">
                  {etiquetaEstadoAlerta(alerta.estado)}
                </span>
                <span className="text-text-muted ml-auto text-xs">
                  {formatDateTime(alerta.created_at)}
                </span>
              </div>
              <p className="text-sm">{alerta.mensaje}</p>
              {evidencia(alerta).length > 0 ? (
                <p className="text-text-muted text-xs">
                  {evidencia(alerta).join(" · ")}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-3">
                {enlaceInconsistencia(alerta) ? (
                  <Link
                    href={enlaceInconsistencia(alerta) ?? "#"}
                    className="text-primary text-xs underline-offset-4 hover:underline"
                  >
                    Ver entidad
                  </Link>
                ) : null}
                {alerta.justificacion ? (
                  <span className="text-text-muted text-xs">
                    Justificación: {alerta.justificacion}
                  </span>
                ) : null}
              </div>
              {esAdmin &&
              alerta.estado !== "resuelta" &&
              alerta.estado !== "descartada" ? (
                <GestionAlerta alerta={alerta} />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GestionAlerta({ alerta }: { alerta: Inconsistencia }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [justificacion, setJustificacion] = useState("");
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function gestionar(estado: "revisada" | "resuelta" | "descartada") {
    setError(null);
    startTransition(async () => {
      const resultado = await resolverAlertaAction({
        alerta_id: alerta.id,
        estado,
        justificacion: justificacion.trim() || undefined,
      });

      if (!resultado.ok) {
        setError(resultado.message);
        return;
      }

      setAbierto(false);
      router.refresh();
    });
  }

  if (!abierto) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setAbierto(true)}
      >
        Gestionar
      </Button>
    );
  }

  return (
    <div className="border-border bg-surface-2 space-y-3 rounded-lg border p-3">
      <label className="block space-y-1 text-xs">
        <span className="text-text-muted">
          Justificación (obligatoria para resolver o descartar)
        </span>
        <textarea
          value={justificacion}
          onChange={(event) => setJustificacion(event.target.value)}
          rows={2}
          maxLength={500}
          className="border-input w-full rounded-lg border bg-transparent p-2 text-sm"
        />
      </label>
      {error ? (
        <p className="text-danger text-xs" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pendiente}
          onClick={() => gestionar("revisada")}
        >
          Marcar revisada
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={pendiente}
          onClick={() => gestionar("resuelta")}
        >
          Resolver
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pendiente}
          onClick={() => gestionar("descartada")}
        >
          Descartar
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pendiente}
          onClick={() => setAbierto(false)}
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}
