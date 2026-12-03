import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type DashboardData = {
  es_admin: boolean;
  caja_abierta: boolean;
  caja_saldo: number;
  caja_sin_cerrar: boolean;
  ventas_hoy: number;
  ventas_hoy_count: number;
  ventas_mes?: number;
  utilidad_mes?: number;
  inventario_costo?: number;
  inventario_precio?: number;
  ventas_sin_entrega: number;
  pagos_pendientes: number;
  reservas_activas: number;
  reservas_vencidas: number;
  empenos_proximos: number;
  empenos_vencidos: number;
  empenos_recuperacion: number;
  financiamientos_activos: number;
  financiamientos_vencidos: number;
  ahorros_activos: number;
  ahorro_saldo: number;
};

export type ReporteData = {
  desde: string;
  hasta: string;
  ventas_count: number;
  ventas_total: number;
  costo_ventas: number;
  utilidad_bruta: number;
  compras_count: number;
  compras_total: number;
  gastos_total: number;
  nomina_total: number;
  utilidad_neta: number;
  flujo_total: number;
  flujo_efectivo: number;
  ahorro_aportes: number;
  ahorro_retiros: number;
  ahorro_neto: number;
  flujo_caja_total: number;
  pagos_pendientes_count: number;
  pagos_pendientes_total: number;
  por_metodo: Array<{
    metodo_pago: string;
    ingresos: number;
    egresos: number;
  }>;
  por_metodo_ahorro: Array<{
    metodo_pago: string;
    ingresos: number;
    egresos: number;
  }>;
  caja_abierta: boolean;
};

export async function getDashboard(): Promise<{
  data: DashboardData | null;
  error: string | null;
}> {
  await requireProfile();
  const supabase = await createClient();
  await supabase.rpc("fn_actualizar_intereses_ahorro");
  const { data, error } = await supabase.rpc("rpc_dashboard_local");

  if (error || !data) {
    return { data: null, error: error?.message ?? "Sin datos" };
  }

  return { data: data as DashboardData, error: null };
}

export async function getReporte(desde: string, hasta: string) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { data: null, error: "Sin permiso para ver el reporte." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_reporte_periodo", {
    p_desde: desde,
    p_hasta: hasta,
  });

  if (error || !data) {
    return { data: null, error: error?.message ?? "Sin datos" };
  }

  return { data: data as ReporteData, error: null };
}

export async function getReporteDetalle(desde: string, hasta: string) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      ventas: [],
      compras: [],
      caja: [],
      gastos: [],
      nomina: [],
    };
  }

  const supabase = await createClient();

  const [ventas, compras, caja, gastos, nomina] = await Promise.all([
    supabase
      .from("ventas")
      .select("id, numero, total, fecha_efectiva, estado")
      .gte("fecha_efectiva", desde)
      .lte("fecha_efectiva", hasta)
      .order("fecha_efectiva", { ascending: false })
      .limit(100),
    supabase
      .from("compras")
      .select("id, numero, precio_compra, fecha_efectiva, estado")
      .gte("fecha_efectiva", desde)
      .lte("fecha_efectiva", hasta)
      .order("fecha_efectiva", { ascending: false })
      .limit(100),
    supabase
      .from("caja_movimientos")
      .select(
        "id, tipo, categoria, monto, metodo_pago, fecha_efectiva, descripcion, anulado",
      )
      .gte("fecha_efectiva", desde)
      .lte("fecha_efectiva", hasta)
      .order("fecha_efectiva", { ascending: false })
      .limit(100),
    supabase
      .from("gastos")
      .select("id, descripcion, monto, fecha_efectiva, anulado")
      .gte("fecha_efectiva", desde)
      .lte("fecha_efectiva", hasta)
      .order("fecha_efectiva", { ascending: false })
      .limit(100),
    supabase
      .from("nomina_pagos")
      .select("id, monto_total, fecha_efectiva, estado, motivo_anulacion")
      .gte("fecha_efectiva", desde)
      .lte("fecha_efectiva", hasta)
      .order("fecha_efectiva", { ascending: false })
      .limit(100),
  ]);

  return {
    ventas: ventas.data ?? [],
    compras: compras.data ?? [],
    caja: caja.data ?? [],
    gastos: gastos.data ?? [],
    nomina: nomina.data ?? [],
  };
}
