import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export async function getTrabajadores() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trabajadores")
    .select("id, nombre, documento, cargo, salario_base, activo")
    .order("activo", { ascending: false })
    .order("nombre");

  return { trabajadores: data ?? [], error: error?.message ?? null };
}

export async function getNominaPagos(filters: { page: number }) {
  await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, count, error } = await supabase
    .from("nomina_pagos")
    .select(
      "id, trabajador_id, periodo_inicio, periodo_fin, fecha_efectiva, monto_total, metodo_pago, estado, motivo_anulacion, created_at",
      { count: "exact" },
    )
    .order("fecha_efectiva", { ascending: false })
    .range(from, to);

  const rows = data ?? [];
  const trabajadorIds = [...new Set(rows.map((row) => row.trabajador_id))];
  const trabajadoresMap = new Map<string, string>();

  if (trabajadorIds.length > 0) {
    const { data: trabajadores } = await supabase
      .from("trabajadores")
      .select("id, nombre")
      .in("id", trabajadorIds);

    for (const trabajador of trabajadores ?? []) {
      trabajadoresMap.set(trabajador.id, trabajador.nombre);
    }
  }

  const pagoIds = rows.map((row) => row.id);
  const conceptosMap = new Map<string, number>();

  if (pagoIds.length > 0) {
    const { data: conceptos } = await supabase
      .from("nomina_pago_conceptos")
      .select("pago_id, monto")
      .in("pago_id", pagoIds);

    for (const concepto of conceptos ?? []) {
      conceptosMap.set(
        concepto.pago_id,
        (conceptosMap.get(concepto.pago_id) ?? 0) + 1,
      );
    }
  }

  return {
    rows: rows.map((row) => ({
      ...row,
      trabajador_nombre: trabajadoresMap.get(row.trabajador_id) ?? "—",
      conceptos_count: conceptosMap.get(row.id) ?? 0,
    })),
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}
