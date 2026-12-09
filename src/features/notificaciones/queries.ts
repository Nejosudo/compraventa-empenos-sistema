import "server-only";

import { createClient } from "@/lib/supabase/server";

import {
  parseNotificaciones,
  parsePreferencias,
  parseResumen,
  type Notificacion,
  type NotificacionesResumen,
  type PreferenciaNotificacion,
} from "./format";

export type NotificacionesFiltros = {
  estado?: string;
  tipo?: string;
  limite?: number;
};

export async function getNotificaciones(
  filtros: NotificacionesFiltros = {},
): Promise<{
  items: Notificacion[];
  resumen: NotificacionesResumen;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_notificaciones", {
    p_estado: filtros.estado,
    p_tipo: filtros.tipo,
    p_limite: filtros.limite,
  });

  return {
    items: parseNotificaciones(data),
    resumen: parseResumen(
      data && typeof data === "object"
        ? (data as { resumen?: unknown }).resumen
        : null,
    ),
    error: error?.message ?? null,
  };
}

export async function getContadorNotificaciones(): Promise<NotificacionesResumen> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("rpc_contador_notificaciones");

  return parseResumen(data);
}

export async function getNotificacionesRecientes(
  limite = 5,
): Promise<Notificacion[]> {
  const { items } = await getNotificaciones({ limite });

  return items;
}

export async function getPreferenciasNotificacion(): Promise<{
  items: PreferenciaNotificacion[];
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_preferencias_notificacion");

  return {
    items: parsePreferencias(data),
    error: error?.message ?? null,
  };
}
