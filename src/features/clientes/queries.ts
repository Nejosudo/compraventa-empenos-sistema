import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ClienteRow =
  Database["public"]["Views"]["vw_clientes_colaborador"]["Row"];

export type ClientesFilters = {
  q?: string;
  estado?: "activo" | "inactivo" | "bloqueado";
  page: number;
};

const PAGE_SIZE = 20;

function cleanSearch(value: string): string {
  return value.replace(/[,()%]/g, " ").trim().slice(0, 80);
}

export async function getClientes(filters: ClientesFilters) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const esColaborador = ctx.app.rol === "colaborador";

  if (esColaborador) {
    let query = supabase
      .from("vw_clientes_colaborador")
      .select(
        "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, tipo_cliente, estado, created_at",
        { count: "exact" },
      );

    if (filters.q) {
      const q = cleanSearch(filters.q);
      if (q) {
        query = query.or(
          `documento.ilike.%${q}%,nombres.ilike.%${q}%,apellidos.ilike.%${q}%,razon_social.ilike.%${q}%,telefono.ilike.%${q}%,email.ilike.%${q}%`,
        );
      }
    }

    if (filters.estado) {
      query = query.eq("estado", filters.estado);
    }

    const { data, count, error } = await query
      .order("nombres", { ascending: true, nullsFirst: true })
      .range(from, to);

    return {
      rows: data ?? [],
      count: count ?? 0,
      pageSize: PAGE_SIZE,
      error: error?.message ?? null,
    };
  }

  let query = supabase
    .from("clientes")
    .select(
      "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, tipo_cliente, estado, created_at",
      { count: "exact" },
    );

  if (filters.q) {
    const q = cleanSearch(filters.q);
    if (q) {
      query = query.or(
        `documento.ilike.%${q}%,nombres.ilike.%${q}%,apellidos.ilike.%${q}%,razon_social.ilike.%${q}%,telefono.ilike.%${q}%,email.ilike.%${q}%`,
      );
    }
  }

  if (filters.estado) {
    query = query.eq("estado", filters.estado);
  }

  const { data, count, error } = await query
    .order("nombres", { ascending: true, nullsFirst: true })
    .range(from, to);

  return {
    rows: data ?? [],
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getClienteDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const clienteResult = esColaborador
    ? await supabase
        .from("vw_clientes_colaborador")
        .select(
          "id, local_id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, telefono_alt, email, direccion, ciudad, departamento, fecha_nacimiento, tipo_cliente, estado, autorizacion_datos, fecha_autorizacion, created_at, updated_at",
        )
        .eq("id", id)
        .maybeSingle()
    : await supabase
        .from("clientes")
        .select(
          "id, local_id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, telefono_alt, email, direccion, ciudad, departamento, fecha_nacimiento, tipo_cliente, estado, autorizacion_datos, fecha_autorizacion, created_at, updated_at",
        )
        .eq("id", id)
        .maybeSingle();

  if (!clienteResult.data) {
    return { cliente: null, contactos: [], notas: [], autorizaciones: [], error: clienteResult.error?.message ?? null };
  }

  const [contactos, notas, autorizaciones] = await Promise.all([
    supabase
      .from("cliente_contactos")
      .select("id, nombre, parentesco, telefono, email, es_principal")
      .eq("cliente_id", id)
      .order("es_principal", { ascending: false }),
    esColaborador
      ? Promise.resolve({ data: [], error: null })
      : supabase
          .from("cliente_notas")
          .select("id, nota, etiqueta, created_at")
          .eq("cliente_id", id)
          .order("created_at", { ascending: false }),
    supabase
      .from("cliente_autorizaciones")
      .select("id, version_politica, medio, autorizado_en, revocado_en")
      .eq("cliente_id", id)
      .order("autorizado_en", { ascending: false }),
  ]);

  return {
    cliente: clienteResult.data,
    contactos: contactos.data ?? [],
    notas: notas.data ?? [],
    autorizaciones: autorizaciones.data ?? [],
    error: null,
  };
}
