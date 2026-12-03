import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export type AhorroMetricas = {
  saldo_actual: number;
  faltante: number;
  avance: number;
  aportes_count: number;
  proximo_aporte: string | null;
  fecha_estimada_meta: string;
  proyeccion_meta: string | null;
};

export async function getAhorros(filters: { page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  await supabase.rpc("fn_actualizar_intereses_ahorro");

  const { data, count, error } = await supabase
    .from("planes_ahorro")
    .select(
      "id, numero, cliente_id, meta_monto, cuota, frecuencia, dias_periodo, fecha_inicio, fecha_estimada_meta, estado, saldo_actual, total_aportado, total_retirado, total_aplicado, interes_acumulado, tasa_ea, penalidad_retiro_pct, articulo_objetivo_id, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const rows = data ?? [];
  const clienteIds = [...new Set(rows.map((row) => row.cliente_id))];

  const clientesMap = new Map<
    string,
    {
      id: string;
      nombres: string | null;
      apellidos: string | null;
      razon_social: string | null;
    }
  >();

  if (clienteIds.length > 0) {
    if (ctx.app.rol === "colaborador") {
      const { data } = await supabase
        .from("vw_clientes_colaborador")
        .select("id, nombres, apellidos, razon_social")
        .in("id", clienteIds);
      for (const cliente of data ?? []) clientesMap.set(cliente.id, cliente);
    } else {
      const { data } = await supabase
        .from("clientes")
        .select("id, nombres, apellidos, razon_social")
        .in("id", clienteIds);
      for (const cliente of data ?? []) clientesMap.set(cliente.id, cliente);
    }
  }

  return {
    rows: rows.map((row) => ({
      ...row,
      cliente: clientesMap.get(row.cliente_id) ?? null,
    })),
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getAhorroDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  await supabase.rpc("fn_actualizar_intereses_ahorro");

  const planResult = await supabase
    .from("planes_ahorro")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!planResult.data) {
    return {
      plan: null,
      cliente: null,
      articuloObjetivo: null,
      metricas: null,
      movimientos: [],
      aplicaciones: [],
      capacidad: null,
    };
  }

  const plan = planResult.data;

  const clientePromise = esColaborador
    ? supabase
        .from("vw_clientes_colaborador")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion",
        )
        .eq("id", plan.cliente_id)
        .maybeSingle()
    : supabase
        .from("clientes")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion",
        )
        .eq("id", plan.cliente_id)
        .maybeSingle();

  const articuloPromise = plan.articulo_objetivo_id
    ? esColaborador
      ? supabase
          .from("vw_articulos_colaborador")
          .select("id, codigo_interno, descripcion, placa")
          .eq("id", plan.articulo_objetivo_id)
          .maybeSingle()
      : supabase
          .from("articulos")
          .select("id, codigo_interno, descripcion, placa, precio_venta")
          .eq("id", plan.articulo_objetivo_id)
          .maybeSingle()
    : Promise.resolve({ data: null, error: null });

  const [
    cliente,
    articuloObjetivo,
    detalle,
    movimientos,
    aplicaciones,
    capacidad,
  ] = await Promise.all([
    clientePromise,
    articuloPromise,
    supabase.rpc("rpc_ahorro_detalle", { p_plan_id: id }),
    supabase
      .from("ahorro_movimientos")
      .select(
        "id, tipo, monto, penalidad, neto_pagado, fecha_efectiva, metodo_pago, recibo, referencia, observacion, anulado, motivo_anulacion, created_at",
      )
      .eq("plan_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("ahorro_aplicaciones")
      .select(
        "id, venta_id, financiamiento_id, monto_aplicado, fecha, anulado, created_at",
      )
      .eq("plan_id", id)
      .order("created_at", { ascending: true }),
    supabase.rpc("fn_capacidad_compra", { p_plan_id: id }),
  ]);

  const metricas = (detalle.data ?? null) as AhorroMetricas | null;
  const aplicacionesRows = aplicaciones.data ?? [];
  const ventaIds = aplicacionesRows
    .map((aplicacion) => aplicacion.venta_id)
    .filter((value): value is string => Boolean(value));
  const financiamientoIds = aplicacionesRows
    .map((aplicacion) => aplicacion.financiamiento_id)
    .filter((value): value is string => Boolean(value));

  const [ventas, financiamientos] = await Promise.all([
    ventaIds.length > 0
      ? supabase.from("ventas").select("id, numero").in("id", ventaIds)
      : Promise.resolve({ data: [], error: null }),
    financiamientoIds.length > 0
      ? supabase
          .from("financiamientos")
          .select("id, numero")
          .in("id", financiamientoIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const ventasMap = new Map(
    (ventas.data ?? []).map((venta) => [venta.id, venta.numero]),
  );
  const financiamientosMap = new Map(
    (financiamientos.data ?? []).map((fin) => [fin.id, fin.numero]),
  );

  return {
    plan,
    cliente: cliente.data,
    articuloObjetivo: articuloObjetivo.data,
    metricas,
    movimientos: movimientos.data ?? [],
    aplicaciones: aplicacionesRows.map((aplicacion) => ({
      ...aplicacion,
      venta_numero: aplicacion.venta_id
        ? (ventasMap.get(aplicacion.venta_id) ?? null)
        : null,
      financiamiento_numero: aplicacion.financiamiento_id
        ? (financiamientosMap.get(aplicacion.financiamiento_id) ?? null)
        : null,
    })),
    capacidad: capacidad.data,
  };
}

export async function getCalendarioAhorro(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_calendario_ahorro", {
    p_plan_id: id,
  });

  return {
    calendario: data as {
      plan_id: string;
      meta_monto: number;
      cuota: number;
      frecuencia: string;
      dias_periodo: number;
      fecha_inicio: string;
      fecha_estimada_meta: string;
      cuotas_estimadas: number;
      cuotas: Array<{
        numero: number;
        fecha: string;
        monto: number;
        acumulado: number;
      }>;
    } | null,
    error: error?.message ?? null,
  };
}
