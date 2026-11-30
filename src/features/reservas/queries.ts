import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export async function getReservas(filters: { page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // Vencimiento perezoso: no hay cron en esta fase.
  await supabase.rpc("fn_vencer_reservas");

  const { data, count, error } = await supabase
    .from("reservas")
    .select(
      "id, articulo_id, cliente_id, monto_abono, metodo_pago, fecha_reserva, fecha_limite, estado, resultado_abono, estado_verificacion, venta_id, created_at",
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
    const source =
      ctx.app.rol === "colaborador" ? "vw_clientes_colaborador" : "clientes";
    if (source === "vw_clientes_colaborador") {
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
    const source =
      ctx.app.rol === "colaborador" ? "vw_articulos_colaborador" : "articulos";
    if (source === "vw_articulos_colaborador") {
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

export async function getReservaDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const reservaResult = await supabase
    .from("reservas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!reservaResult.data) {
    return {
      reserva: null,
      cliente: null,
      articulo: null,
      venta: null,
      error: reservaResult.error?.message ?? null,
    };
  }

  const reserva = reservaResult.data;

  const clienteResult = esColaborador
    ? await supabase
        .from("vw_clientes_colaborador")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email")
        .eq("id", reserva.cliente_id)
        .maybeSingle()
    : await supabase
        .from("clientes")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email")
        .eq("id", reserva.cliente_id)
        .maybeSingle();

  const articuloResult = esColaborador
    ? await supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, precio_venta")
        .eq("id", reserva.articulo_id)
        .maybeSingle()
    : await supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, precio_venta, costo_total_cache")
        .eq("id", reserva.articulo_id)
        .maybeSingle();

  const ventaResult = reserva.venta_id
    ? await supabase
        .from("ventas")
        .select("id, numero, total, estado, estado_entrega")
        .eq("id", reserva.venta_id)
        .maybeSingle()
    : { data: null };

  return {
    reserva,
    cliente: clienteResult.data,
    articulo: articuloResult.data,
    venta: ventaResult.data,
    error: null,
  };
}

export async function getArticulosReservables() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vw_articulos_vendibles")
    .select(
      "id, codigo_interno, descripcion, marca, modelo, serial, placa, precio_venta, ubicacion",
    )
    .order("descripcion");

  return data ?? [];
}
