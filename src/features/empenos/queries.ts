import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export async function getPlanesEmpeno() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("planes_empeno")
    .select(
      "id, nombre, version, tasa_interes_mensual, plazo_default_dias, dias_gracia, tasa_mora_mensual, cargo_admin, redondeo, porcentaje_max_avaluo, activo, created_at",
    )
    .order("nombre")
    .order("version", { ascending: false });

  return { planes: data ?? [], error: error?.message ?? null };
}

export async function getPlanesActivos() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("planes_empeno")
    .select(
      "id, nombre, version, tasa_interes_mensual, plazo_default_dias, dias_gracia, tasa_mora_mensual, cargo_admin, redondeo, porcentaje_max_avaluo",
    )
    .eq("activo", true)
    .order("nombre");

  return data ?? [];
}

export async function getEmpenos(filters: { page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  await supabase.rpc("fn_actualizar_estados_empenos");

  const { data, count, error } = await supabase
    .from("empenos")
    .select(
      "id, numero, cliente_id, articulo_id, estado, fecha_inicio, fecha_vencimiento, monto_prestado, saldo_capital_cache, interes_pendiente_cache, mora_pendiente_cache, cargo_pendiente_cache, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const rows = data ?? [];
  const clienteIds = [...new Set(rows.map((row) => row.cliente_id))];
  const articuloIds = [...new Set(rows.map((row) => row.articulo_id))];

  const clientesMap = new Map<
    string,
    { id: string; nombres: string | null; apellidos: string | null; razon_social: string | null }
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
      for (const c of data ?? []) clientesMap.set(c.id, c);
    } else {
      const { data } = await supabase
        .from("clientes")
        .select("id, nombres, apellidos, razon_social")
        .in("id", clienteIds);
      for (const c of data ?? []) clientesMap.set(c.id, c);
    }
  }

  if (articuloIds.length > 0) {
    if (ctx.app.rol === "colaborador") {
      const { data } = await supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const a of data ?? []) articulosMap.set(a.id, a);
    } else {
      const { data } = await supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const a of data ?? []) articulosMap.set(a.id, a);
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

export async function getEmpenoDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  await supabase.rpc("fn_actualizar_estados_empenos");

  const empenoResult = await supabase
    .from("empenos")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!empenoResult.data) {
    return {
      empeno: null,
      cliente: null,
      articulo: null,
      plan: null,
      liquidacion: null,
      pagos: [],
      prorrogas: [],
      recuperaciones: [],
      adjudicacion: null,
      eventos: [],
      entrega: null,
    };
  }

  const empeno = empenoResult.data;

  const clientePromise = esColaborador
    ? supabase
        .from("vw_clientes_colaborador")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion")
        .eq("id", empeno.cliente_id)
        .maybeSingle()
    : supabase
        .from("clientes")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion")
        .eq("id", empeno.cliente_id)
        .maybeSingle();

  const articuloPromise = esColaborador
    ? supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, valor_avaluo")
        .eq("id", empeno.articulo_id)
        .maybeSingle()
    : supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, valor_avaluo, costo_total_cache, precio_venta")
        .eq("id", empeno.articulo_id)
        .maybeSingle();

  const [cliente, articulo, plan, liquidacion, pagos, prorrogas, recuperaciones, adjudicacion, eventos, entrega] =
    await Promise.all([
      clientePromise,
      articuloPromise,
      supabase
        .from("planes_empeno")
        .select("id, nombre, version, tasa_interes_mensual, plazo_default_dias, dias_gracia, tasa_mora_mensual, cargo_admin, porcentaje_max_avaluo")
        .eq("id", empeno.plan_id)
        .maybeSingle(),
      supabase.rpc("fn_liquidar_empeno", { p_empeno_id: id }),
      supabase
        .from("empeno_pagos")
        .select(
          "id, numero_recibo, fecha_efectiva, monto, metodo_pago, aplicado_mora, aplicado_interes, aplicado_cargo, aplicado_capital, saldo_capital_despues, saldo_total_despues, anulado, motivo_anulacion, created_at",
        )
        .eq("empeno_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("empeno_prorrogas")
        .select("id, fecha_anterior, fecha_nueva, interes_pagado, monto_pagado, created_at")
        .eq("empeno_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("empeno_recuperaciones")
        .select("id, fecha, monto_pagado, monto_extra, total, metodo_pago, recibo, created_at")
        .eq("empeno_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("empeno_adjudicaciones")
        .select("id, fecha, valor_avaluo, saldo_condonado, precio_venta, observaciones, created_at")
        .eq("empeno_id", id)
        .maybeSingle(),
      supabase
        .from("empeno_eventos")
        .select("id, tipo, fecha, datos")
        .eq("empeno_id", id)
        .order("fecha", { ascending: true }),
      supabase
        .from("entregas")
        .select("id, fecha, receptor_nombre, receptor_documento, receptor_telefono, observaciones")
        .eq("empeno_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  return {
    empeno,
    cliente: cliente.data,
    articulo: articulo.data,
    plan: plan.data,
    liquidacion: liquidacion.data,
    pagos: pagos.data ?? [],
    prorrogas: prorrogas.data ?? [],
    recuperaciones: recuperaciones.data ?? [],
    adjudicacion: adjudicacion.data,
    eventos: eventos.data ?? [],
    entrega: entrega.data,
  };
}
