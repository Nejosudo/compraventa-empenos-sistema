import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Rol } from "@/types/domain";

export type UsuarioListItem = {
  id: string;
  local_id: string | null;
  nombres: string;
  apellidos: string;
  email: string;
  rol: Rol;
  activo: boolean;
  mfa_habilitado: boolean;
  debe_cambiar_password: boolean;
  created_at: string;
};

export type UsuariosFilters = {
  q?: string;
  rol?: Rol;
  activo?: "true" | "false";
  page: number;
};

const PAGE_SIZE = 20;

function cleanSearch(value: string): string {
  return value
    .replace(/[,()%]/g, " ")
    .trim()
    .slice(0, 80);
}

export async function getUsuarios(filters: UsuariosFilters) {
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("perfiles")
    .select(
      "id, local_id, nombres, apellidos, email, rol, activo, mfa_habilitado, debe_cambiar_password, created_at",
      { count: "exact" },
    );

  if (filters.q) {
    const q = cleanSearch(filters.q);
    if (q) {
      query = query.or(
        `nombres.ilike.%${q}%,apellidos.ilike.%${q}%,email.ilike.%${q}%`,
      );
    }
  }

  if (filters.rol) {
    query = query.eq("rol", filters.rol);
  }

  if (filters.activo) {
    query = query.eq("activo", filters.activo === "true");
  }

  const { data, count, error } = await query
    .order("nombres", { ascending: true })
    .order("apellidos", { ascending: true })
    .range(from, to);

  return {
    rows: (data ?? []) as UsuarioListItem[],
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getUsuario(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select(
      "id, local_id, nombres, apellidos, email, documento, telefono, rol, activo, mfa_habilitado, debe_cambiar_password, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  return { usuario: data ?? null, error: error?.message ?? null };
}
