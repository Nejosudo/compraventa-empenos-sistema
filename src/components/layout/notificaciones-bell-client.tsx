"use client";

import { Bell } from "lucide-react";
import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  enlaceNotificacion,
  etiquetaTipo,
  formatearFechaNotificacion,
  type Notificacion,
} from "@/features/notificaciones/format";

export function NotificacionesBellClient({
  noLeidas,
  recientes,
}: {
  noLeidas: number;
  recientes: Notificacion[];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={
            noLeidas > 0
              ? `Notificaciones (${noLeidas} sin leer)`
              : "Notificaciones"
          }
          className="hover:bg-surface-2 focus-visible:ring-ring relative inline-flex size-9 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2"
        >
          <Bell className="size-4" aria-hidden="true" />
          {noLeidas > 0 ? (
            <span className="bg-danger absolute -top-0.5 -right-0.5 inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-semibold text-white">
              {noLeidas > 99 ? "99+" : noLeidas}
            </span>
          ) : null}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="text-sm font-medium">Notificaciones</span>
          <span className="text-text-muted text-xs">{noLeidas} sin leer</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {recientes.length === 0 ? (
          <div className="px-2 py-6 text-center">
            <p className="text-text-muted text-sm">No tienes notificaciones.</p>
          </div>
        ) : (
          recientes.map((notificacion) => {
            const enlace = enlaceNotificacion(
              notificacion.entidad_tipo,
              notificacion.entidad_id,
            );

            return (
              <DropdownMenuItem
                key={notificacion.id}
                asChild
                className="items-start gap-2 py-2"
              >
                <Link href={enlace ?? "/notificaciones"}>
                  <span
                    className={`mt-1 size-2 shrink-0 rounded-full ${
                      notificacion.leida ? "bg-border" : "bg-primary"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="block truncate text-xs font-medium">
                      {notificacion.titulo}
                    </span>
                    <span className="text-text-muted line-clamp-2 block text-xs">
                      {notificacion.mensaje}
                    </span>
                    <span className="text-text-muted block text-[11px]">
                      {etiquetaTipo(notificacion.tipo)} ·{" "}
                      {formatearFechaNotificacion(notificacion)}
                    </span>
                  </span>
                </Link>
              </DropdownMenuItem>
            );
          })
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href="/notificaciones"
            className="justify-center text-xs font-medium"
          >
            Ver todas
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
