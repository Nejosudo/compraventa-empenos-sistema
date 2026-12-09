import "server-only";

import { createClient } from "@/lib/supabase/server";
import { formatCOP } from "@/lib/money";

import { parseTimeline, type TimelineEvento } from "./format";

export type TimelineFiltros = {
  desde?: string;
  hasta?: string;
};

export async function getTimeline(
  entidadTipo: string,
  entidadId: string,
  filtros: TimelineFiltros = {},
): Promise<{ eventos: TimelineEvento[]; error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_timeline", {
    p_entidad_tipo: entidadTipo,
    p_entidad_id: entidadId,
    p_desde: filtros.desde,
    p_hasta: filtros.hasta,
  });

  return {
    eventos: parseTimeline(data),
    error: error?.message ?? null,
  };
}

export type Inconsistencia = {
  id: string;
  local_id: string;
  local_nombre: string | null;
  tipo: string;
  severidad: string;
  entidad_tipo: string;
  entidad_id: string;
  mensaje: string;
  estado: string;
  datos: Record<string, unknown>;
  created_at: string;
  revisada_en: string | null;
  resuelta_en: string | null;
  justificacion: string | null;
};

export type InconsistenciasResumen = {
  abiertas: number;
  criticas: number;
  total: number;
};

export type InconsistenciasFiltros = {
  estado?: string;
  severidad?: string;
  localId?: string;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function parseInconsistencias(data: unknown): Inconsistencia[] {
  const payload = asRecord(data);
  const items = Array.isArray(payload.items) ? payload.items : [];

  return items.flatMap((item) => {
    const raw = asRecord(item);

    if (typeof raw.id !== "string" || typeof raw.tipo !== "string") {
      return [];
    }

    return [
      {
        id: raw.id,
        local_id: String(raw.local_id ?? ""),
        local_nombre:
          typeof raw.local_nombre === "string" ? raw.local_nombre : null,
        tipo: raw.tipo,
        severidad: String(raw.severidad ?? "media"),
        entidad_tipo: String(raw.entidad_tipo ?? ""),
        entidad_id: String(raw.entidad_id ?? ""),
        mensaje: String(raw.mensaje ?? ""),
        estado: String(raw.estado ?? "abierta"),
        datos: asRecord(raw.datos),
        created_at: String(raw.created_at ?? ""),
        revisada_en:
          typeof raw.revisada_en === "string" ? raw.revisada_en : null,
        resuelta_en:
          typeof raw.resuelta_en === "string" ? raw.resuelta_en : null,
        justificacion:
          typeof raw.justificacion === "string" ? raw.justificacion : null,
      },
    ];
  });
}

function parseResumen(data: unknown): InconsistenciasResumen {
  const raw = asRecord(asRecord(data).resumen);

  return {
    abiertas: Number(raw.abiertas ?? 0),
    criticas: Number(raw.criticas ?? 0),
    total: Number(raw.total ?? 0),
  };
}

export async function getInconsistencias(
  filtros: InconsistenciasFiltros = {},
): Promise<{
  items: Inconsistencia[];
  resumen: InconsistenciasResumen;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_inconsistencias", {
    p_estado: filtros.estado,
    p_severidad: filtros.severidad,
    p_local_id: filtros.localId,
  });

  return {
    items: parseInconsistencias(data),
    resumen: parseResumen(data),
    error: error?.message ?? null,
  };
}

export type OperacionCorregible = {
  tipo: "venta" | "compra" | "gasto" | "nomina_pago";
  id: string;
  etiqueta: string;
  fecha_efectiva: string;
  anulada: boolean;
};

export async function getOperacionesCorregibles(): Promise<{
  items: OperacionCorregible[];
  error: string | null;
}> {
  const supabase = await createClient();

  const [ventas, compras, gastos, nomina] = await Promise.all([
    supabase
      .from("ventas")
      .select("id, numero, fecha_efectiva, total, anulado")
      .order("fecha_efectiva", { ascending: false })
      .limit(60),
    supabase
      .from("compras")
      .select("id, numero, fecha_efectiva, precio_compra, anulado")
      .order("fecha_efectiva", { ascending: false })
      .limit(60),
    supabase
      .from("gastos")
      .select("id, descripcion, fecha_efectiva, monto, anulado")
      .order("fecha_efectiva", { ascending: false })
      .limit(60),
    supabase
      .from("nomina_pagos")
      .select(
        "id, periodo_inicio, periodo_fin, fecha_efectiva, monto_total, anulado_en",
      )
      .order("fecha_efectiva", { ascending: false })
      .limit(60),
  ]);

  const error =
    ventas.error?.message ??
    compras.error?.message ??
    gastos.error?.message ??
    nomina.error?.message ??
    null;

  const items: OperacionCorregible[] = [
    ...(ventas.data ?? []).map((venta) => ({
      tipo: "venta" as const,
      id: venta.id,
      etiqueta: `Venta ${venta.numero} · ${formatCOP(venta.total)}${venta.anulado ? " · anulada" : ""}`,
      fecha_efectiva: venta.fecha_efectiva,
      anulada: venta.anulado,
    })),
    ...(compras.data ?? []).map((compra) => ({
      tipo: "compra" as const,
      id: compra.id,
      etiqueta: `Compra ${compra.numero} · ${formatCOP(compra.precio_compra)}${compra.anulado ? " · anulada" : ""}`,
      fecha_efectiva: compra.fecha_efectiva,
      anulada: compra.anulado,
    })),
    ...(gastos.data ?? []).map((gasto) => ({
      tipo: "gasto" as const,
      id: gasto.id,
      etiqueta: `Gasto: ${gasto.descripcion} · ${formatCOP(gasto.monto)}${gasto.anulado ? " · anulado" : ""}`,
      fecha_efectiva: gasto.fecha_efectiva,
      anulada: gasto.anulado,
    })),
    ...(nomina.data ?? []).map((pago) => ({
      tipo: "nomina_pago" as const,
      id: pago.id,
      etiqueta: `Nómina ${pago.periodo_inicio} a ${pago.periodo_fin} · ${formatCOP(pago.monto_total)}${pago.anulado_en !== null ? " · anulada" : ""}`,
      fecha_efectiva: pago.fecha_efectiva,
      anulada: pago.anulado_en !== null,
    })),
  ].sort((a, b) => b.fecha_efectiva.localeCompare(a.fecha_efectiva));

  return { items, error };
}
