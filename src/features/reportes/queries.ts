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
  ventas_mes_anterior?: number;
  utilidad_mes_anterior?: number;
  variacion_ventas_pct?: number | null;
  variacion_utilidad_pct?: number | null;
  inventario_costo?: number;
  inventario_precio?: number;
  cartera_por_recuperar?: number;
  cuotas_vencidas?: number;
  clientes_en_mora?: number;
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

export type ReporteCarteraData = {
  desde: string;
  hasta: string;
  empenos: {
    activos: number;
    vencidos: number;
    en_recuperacion: number;
    capital_por_recuperar: number;
    interes_por_cobrar: number;
    colocados_periodo: number;
    capital_colocado_periodo: number;
    recuperado_periodo: number;
  };
  financiamientos: {
    activos: number;
    colocados_periodo: number;
    capital_colocado_periodo: number;
    saldo_capital: number;
    saldo_interes: number;
    mora: number;
    cuotas_vencidas: number;
    clientes_en_mora: number;
    recuperado_periodo: number;
  };
  ahorro: {
    planes_activos: number;
    saldo_total: number;
    aportes_periodo: number;
    retiros_periodo: number;
  };
};

export type ReporteInventarioData = {
  desde: string;
  hasta: string;
  inventario: {
    propio: { unidades: number; costo: number; precio: number };
    garantia: { unidades: number; costo: number; precio: number };
    adjudicado: { unidades: number; costo: number; precio: number };
    costo_total: number;
  };
  ventas: {
    count: number;
    total: number;
    costo: number;
    utilidad: number;
    margen_pct: number | null;
  };
  rotacion: {
    valor: number | null;
    inventario_inicial: number;
    inventario_promedio: number;
  };
  sin_movimiento: number;
  sin_costo: number;
  detalle_sin_costo: Array<{
    codigo_interno: string;
    descripcion: string;
    estado: string;
  }>;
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

export async function getReporteCartera(desde: string, hasta: string) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { data: null, error: "Sin permiso para ver la cartera." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_reporte_cartera", {
    p_desde: desde,
    p_hasta: hasta,
  });

  if (error || !data) {
    return { data: null, error: error?.message ?? "Sin datos" };
  }

  return { data: data as unknown as ReporteCarteraData, error: null };
}

export async function getReporteInventario(desde: string, hasta: string) {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { data: null, error: "Sin permiso para ver el inventario." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_reporte_inventario", {
    p_desde: desde,
    p_hasta: hasta,
  });

  if (error || !data) {
    return { data: null, error: error?.message ?? "Sin datos" };
  }

  return { data: data as unknown as ReporteInventarioData, error: null };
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

export type ExportacionRow = {
  id: string;
  modulo: string;
  formato: string;
  filtros: { desde?: string; hasta?: string } | null;
  nombre: string;
  storage_path: string | null;
  tamano: number;
  estado: string;
  error: string | null;
  created_at: string;
};

export async function getExportaciones(limit = 20): Promise<ExportacionRow[]> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return [];
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("exportaciones")
    .select(
      "id, modulo, formato, filtros, nombre, storage_path, tamano, estado, error, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []) as ExportacionRow[];
}
