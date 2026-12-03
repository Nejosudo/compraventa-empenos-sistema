import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export async function getPlanesFinanciamiento() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("planes_financiamiento")
    .select(
      "id, nombre, version, frecuencia, dias_periodo, tasa_ea, metodo_amortizacion, cuota_inicial_minima_pct, cuota_inicial_minima_valor, plazo_min, plazo_max, mora_mensual, dias_gracia, redondeo, penalidad_pct, activo, created_at",
    )
    .order("nombre")
    .order("version", { ascending: false });

  return { planes: data ?? [], error: error?.message ?? null };
}

export async function getPlanesFinanciamientoActivos() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("planes_financiamiento")
    .select(
      "id, nombre, version, frecuencia, dias_periodo, tasa_ea, metodo_amortizacion, cuota_inicial_minima_pct, cuota_inicial_minima_valor, plazo_min, plazo_max, mora_mensual, dias_gracia, redondeo, penalidad_pct",
    )
    .eq("activo", true)
    .order("nombre");

  return data ?? [];
}

export async function getFinanciamientos(filters: { page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  await supabase.rpc("fn_actualizar_estados_cuotas");

  const { data, count, error } = await supabase
    .from("financiamientos")
    .select(
      "id, numero, cliente_id, articulo_id, estado, monto_financiado, saldo_capital, saldo_interes, saldo_mora, numero_cuotas, cuotas_pagadas, cuotas_vencidas, fecha_inicio, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const rows = data ?? [];
  const clienteIds = [...new Set(rows.map((row) => row.cliente_id))];
  const articuloIds = [...new Set(rows.map((row) => row.articulo_id))];

  const clientesMap = new Map<
    string,
    {
      id: string;
      nombres: string | null;
      apellidos: string | null;
      razon_social: string | null;
    }
  >();
  const articulosMap = new Map<
    string,
    { id: string; codigo_interno: string; descripcion: string }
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

  if (articuloIds.length > 0) {
    if (ctx.app.rol === "colaborador") {
      const { data } = await supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of data ?? [])
        articulosMap.set(articulo.id, articulo);
    } else {
      const { data } = await supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of data ?? [])
        articulosMap.set(articulo.id, articulo);
    }
  }

  return {
    rows: rows.map((row) => ({
      ...row,
      cliente: clientesMap.get(row.cliente_id) ?? null,
      articulo: articulosMap.get(row.articulo_id) ?? null,
    })),
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getFinanciamientoDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const financiamientoResult = await supabase
    .from("financiamientos")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!financiamientoResult.data) {
    return {
      financiamiento: null,
      cliente: null,
      articulo: null,
      venta: null,
      plan: null,
      cuotas: [],
      pagos: [],
      eventos: [],
      liquidacion: null,
      entrega: null,
    };
  }

  const financiamiento = financiamientoResult.data;

  const clientePromise = esColaborador
    ? supabase
        .from("vw_clientes_colaborador")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion",
        )
        .eq("id", financiamiento.cliente_id)
        .maybeSingle()
    : supabase
        .from("clientes")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion",
        )
        .eq("id", financiamiento.cliente_id)
        .maybeSingle();

  const articuloPromise = esColaborador
    ? supabase
        .from("vw_articulos_colaborador")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado",
        )
        .eq("id", financiamiento.articulo_id)
        .maybeSingle()
    : supabase
        .from("articulos")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, costo_total_cache, precio_venta",
        )
        .eq("id", financiamiento.articulo_id)
        .maybeSingle();

  const [
    cliente,
    articulo,
    venta,
    plan,
    cuotas,
    pagos,
    eventos,
    liquidacion,
    entrega,
  ] = await Promise.all([
    clientePromise,
    articuloPromise,
    supabase
      .from("ventas")
      .select("id, numero, estado, estado_entrega, fecha_entrega, total")
      .eq("id", financiamiento.venta_id)
      .maybeSingle(),
    supabase
      .from("planes_financiamiento")
      .select(
        "id, nombre, version, frecuencia, dias_periodo, tasa_ea, metodo_amortizacion, cuota_inicial_minima_pct, cuota_inicial_minima_valor, plazo_min, plazo_max, mora_mensual, dias_gracia, redondeo, penalidad_pct",
      )
      .eq("id", financiamiento.plan_id)
      .maybeSingle(),
    supabase
      .from("financiamiento_cuotas")
      .select(
        "id, numero, fecha_vencimiento, capital, interes, cuota, saldo_capital, estado, monto_pagado, mora_calculada, interes_condonado, fecha_pago",
      )
      .eq("financiamiento_id", id)
      .order("numero", { ascending: true }),
    supabase
      .from("financiamiento_pagos")
      .select(
        "id, numero_recibo, fecha_efectiva, monto, metodo_pago, referencia, mora_aplicada, interes_aplicado, capital_aplicado, penalidad_aplicada, concepto, anulado, motivo_anulacion, created_at",
      )
      .eq("financiamiento_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("financiamiento_eventos")
      .select("id, tipo, fecha, datos")
      .eq("financiamiento_id", id)
      .order("fecha", { ascending: true }),
    supabase.rpc("fn_calcular_liquidacion_financiamiento", {
      p_fin_id: id,
    }),
    supabase
      .from("entregas")
      .select(
        "id, fecha, receptor_nombre, receptor_documento, receptor_telefono, observaciones",
      )
      .eq("venta_id", financiamiento.venta_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    financiamiento,
    cliente: cliente.data,
    articulo: articulo.data,
    venta: venta.data,
    plan: plan.data,
    cuotas: cuotas.data ?? [],
    pagos: pagos.data ?? [],
    eventos: eventos.data ?? [],
    liquidacion: liquidacion.data,
    entrega: entrega.data,
  };
}

export async function getCarteraFinanciamiento(desde?: string, hasta?: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_cartera_financiamiento", {
    p_desde: desde,
    p_hasta: hasta,
  });

  return { cartera: data, error: error?.message ?? null };
}
