import {
  getContadorNotificaciones,
  getNotificacionesRecientes,
} from "@/features/notificaciones/queries";

import { NotificacionesBellClient } from "./notificaciones-bell-client";

export async function NotificacionesBell() {
  const [contador, recientes] = await Promise.all([
    getContadorNotificaciones(),
    getNotificacionesRecientes(5),
  ]);

  return (
    <NotificacionesBellClient
      noLeidas={contador.no_leidas}
      recientes={recientes}
    />
  );
}
