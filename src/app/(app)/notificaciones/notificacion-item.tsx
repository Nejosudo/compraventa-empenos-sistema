"use client";

import { Archive, ArchiveRestore, Check, MailOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  archivarNotificacionAction,
  marcarLeidaAction,
} from "@/features/notificaciones/actions";
import {
  enlaceNotificacion,
  estiloSeveridad,
  etiquetaTipo,
  formatearFechaNotificacion,
  type Notificacion,
} from "@/features/notificaciones/format";

export function NotificacionItem({
  notificacion,
}: {
  notificacion: Notificacion;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const enlace = enlaceNotificacion(
    notificacion.entidad_tipo,
    notificacion.entidad_id,
  );

  function ejecutar(accion: () => Promise<{ ok: boolean; message?: string }>) {
    setError(null);
    startTransition(async () => {
      const resultado = await accion();

      if (!resultado.ok) {
        setError(resultado.message ?? "No se pudo completar la acción.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <li
      className={`border-border bg-card space-y-2 rounded-xl border p-4 ${
        notificacion.leida ? "" : "border-l-primary border-l-4"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${estiloSeveridad(notificacion.severidad)}`}
        >
          {notificacion.severidad}
        </span>
        <span className="text-text-muted text-xs">
          {etiquetaTipo(notificacion.tipo)}
        </span>
        {notificacion.archivada ? (
          <span className="border-border text-text-muted inline-flex rounded-full border px-2 py-0.5 text-xs">
            Archivada
          </span>
        ) : null}
        <span className="text-text-muted ml-auto text-xs">
          {formatearFechaNotificacion(notificacion)}
        </span>
      </div>

      <p className="text-sm font-medium">{notificacion.titulo}</p>
      <p className="text-text-secondary text-sm">{notificacion.mensaje}</p>

      <div className="flex flex-wrap items-center gap-3">
        {enlace ? (
          <Link
            href={enlace}
            className="text-primary text-xs underline-offset-4 hover:underline"
          >
            Ver entidad
          </Link>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pendiente}
          onClick={() =>
            ejecutar(() =>
              marcarLeidaAction({
                notificacion_id: notificacion.id,
                leida: !notificacion.leida,
              }),
            )
          }
        >
          {notificacion.leida ? (
            <MailOpen className="size-3.5" aria-hidden="true" />
          ) : (
            <Check className="size-3.5" aria-hidden="true" />
          )}
          {notificacion.leida ? "Marcar no leída" : "Marcar leída"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pendiente}
          onClick={() =>
            ejecutar(() =>
              archivarNotificacionAction({
                notificacion_id: notificacion.id,
                archivada: !notificacion.archivada,
              }),
            )
          }
        >
          {notificacion.archivada ? (
            <ArchiveRestore className="size-3.5" aria-hidden="true" />
          ) : (
            <Archive className="size-3.5" aria-hidden="true" />
          )}
          {notificacion.archivada ? "Desarchivar" : "Archivar"}
        </Button>
      </div>

      {error ? (
        <p className="text-danger text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}
