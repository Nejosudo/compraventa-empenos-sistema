import "server-only";

import { createClient } from "@/lib/supabase/server";

export type LocalListItem = {
  id: string;
  nombre: string;
  nit: string | null;
  ciudad: string | null;
  departamento: string | null;
  telefono: string | null;
  email: string | null;
  estado: "activo" | "suspendido" | "archivado";
  fecha_apertura: string | null;
  created_at: string;
};

const PAGE_SIZE = 20;

function cleanSearch(value: string): string {
  return value
    .replace(/[,()%]/g, " ")
    .trim()
    .slice(0, 80);
}

export async function getLocales(filters: {
  q?: string;
  estado?: string;
  page: number;
}) {
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("locales")
    .select(
      "id, nombre, nit, ciudad, departamento, telefono, email, estado, fecha_apertura, created_at",
      { count: "exact" },
    );

  if (filters.q) {
    const q = cleanSearch(filters.q);
    if (q) {
      query = query.or(`nombre.ilike.%${q}%,nit.ilike.%${q}%`);
    }
  }

  if (
    filters.estado === "activo" ||
    filters.estado === "suspendido" ||
    filters.estado === "archivado"
  ) {
    query = query.eq("estado", filters.estado);
  }

  const { data, count, error } = await query
    .order("nombre", { ascending: true })
    .range(from, to);

  return {
    rows: (data ?? []) as LocalListItem[],
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getLocal(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("locales")
    .select(
      "id, nombre, nit, direccion, ciudad, departamento, telefono, email, zona_horaria, moneda, estado, fecha_apertura, created_at, updated_at",
    )
    .eq("id", id)
    .maybeSingle();

  return { local: data ?? null, error: error?.message ?? null };
}

export async function getLocalUsers(localId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select("id, nombres, apellidos, email, rol, activo, mfa_habilitado")
    .eq("local_id", localId)
    .order("nombres", { ascending: true });

  return { users: data ?? [], error: error?.message ?? null };
}
