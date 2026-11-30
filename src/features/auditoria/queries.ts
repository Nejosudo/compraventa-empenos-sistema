import "server-only";

import { createClient } from "@/lib/supabase/server";

export type AuditoriaFilters = {
  desde?: string;
  hasta?: string;
  tabla?: string;
  accion?: string;
  localId?: string;
  q?: string;
  page: number;
};

const PAGE_SIZE = 25;

function cleanSearch(value: string): string {
  return value
    .replace(/[,()%]/g, " ")
    .trim()
    .slice(0, 80);
}

function startOfDay(date: string): string | null {
  const parsed = new Date(`${date}T00:00:00-05:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function endOfDay(date: string): string | null {
  const parsed = new Date(`${date}T23:59:59.999-05:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export async function getAuditoria(filters: AuditoriaFilters) {
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("auditoria")
    .select(
      "id, created_at, local_id, actor_id, actor_email, actor_rol, actor_tipo, accion, tabla, registro_id, datos_antes, datos_despues, campos_cambiados, motivo, ip, user_agent, request_id",
      { count: "exact" },
    );

  const desde = filters.desde ? startOfDay(filters.desde) : null;
  const hasta = filters.hasta ? endOfDay(filters.hasta) : null;

  if (desde) {
    query = query.gte("created_at", desde);
  }

  if (hasta) {
    query = query.lte("created_at", hasta);
  }

  if (filters.tabla) {
    query = query.eq("tabla", filters.tabla);
  }

  if (filters.localId) {
    query = query.eq("local_id", filters.localId);
  }

  if (filters.accion) {
    query = query.eq(
      "accion",
      filters.accion as
        | "insert"
        | "update"
        | "delete"
        | "anulacion"
        | "login"
        | "logout"
        | "download"
        | "export"
        | "import"
        | "print"
        | "view"
        | "job",
    );
  }

  if (filters.q) {
    const q = cleanSearch(filters.q);
    if (q) {
      query = query.or(
        `actor_email.ilike.%${q}%,registro_id.ilike.%${q}%,motivo.ilike.%${q}%`,
      );
    }
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  return {
    rows: data ?? [],
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}
