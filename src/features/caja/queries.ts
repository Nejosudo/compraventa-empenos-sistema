import "server-only";

import { createClient } from "@/lib/supabase/server";

export type CajaActual = {
  abierta: boolean;
  sesion_id?: string;
  fecha?: string;
  saldo_apertura?: number;
  saldo_esperado?: number;
  ingresos_efectivo?: number;
  egresos_efectivo?: number;
  ingresos_otros?: number;
  egresos_otros?: number;
};

export async function getCajaActual(): Promise<CajaActual> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_caja_actual");

  if (error || !data) {
    return { abierta: false };
  }

  return data as CajaActual;
}

export type UltimoCierreCaja = {
  id: string;
  fecha: string;
  saldo_apertura: number;
  saldo_esperado: number | null;
  saldo_contado: number | null;
  diferencia: number | null;
  fecha_cierre: string | null;
  observaciones: string | null;
};

export async function getUltimoCierreCaja(): Promise<UltimoCierreCaja | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("caja_sesiones")
    .select(
      "id, fecha, saldo_apertura, saldo_esperado, saldo_contado, diferencia, fecha_cierre, observaciones",
    )
    .eq("estado", "cerrada")
    .order("fecha_cierre", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

export async function getMovimientosCaja(limit = 60) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_movimientos")
    .select(
      "id, sesion_id, tipo, categoria, monto, metodo_pago, afecta_caja, descripcion, fecha_efectiva, anulado, motivo_anulacion, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  return { movimientos: data ?? [], error: error?.message ?? null };
}

export async function getTiposGasto() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tipos_gasto")
    .select("id, nombre, categoria")
    .eq("activo", true)
    .order("nombre");

  return data ?? [];
}

export async function getPagosPendientesVerificacion() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vw_pagos_verificacion")
    .select(
      "id, origen, numero, monto, metodo_pago, estado_verificacion, nota_verificacion, created_at",
    )
    .in("estado_verificacion", ["pendiente", "rechazado"])
    .order("created_at", { ascending: false })
    .limit(20);

  return data ?? [];
}

export async function getGastos(limit = 40) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gastos")
    .select(
      "id, monto, fecha_efectiva, descripcion, metodo_pago, estado, anulado, motivo_anulacion, created_at, tipos_gasto(nombre)",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  return { gastos: data ?? [], error: error?.message ?? null };
}

export async function getHistorialCaja(limit = 12) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("caja_sesiones")
    .select(
      "id, fecha, estado, saldo_apertura, saldo_esperado, saldo_contado, diferencia, fecha_apertura, fecha_cierre, observaciones",
    )
    .eq("estado", "cerrada")
    .order("fecha_cierre", { ascending: false })
    .limit(limit);

  return data ?? [];
}
