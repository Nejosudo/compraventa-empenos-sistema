import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import type { ClienteOpcion } from "@/features/compras/queries";

const PAGE_SIZE = 20;

export type ArticuloVendible = {
  id: string;
  codigo_interno: string;
  descripcion: string;
  marca: string | null;
  modelo: string | null;
  serial: string | null;
  placa: string | null;
  precio_venta: number;
  ubicacion: string | null;
};

export async function getClientesVenta(): Promise<ClienteOpcion[]> {
  const ctx = await requireProfile();
  const supabase = await createClient();

  if (ctx.app.rol === "colaborador") {
    const { data } = await supabase
      .from("vw_clientes_colaborador")
      .select("id, tipo_documento, documento, nombres, apellidos, razon_social")
      .order("nombres", { ascending: true, nullsFirst: true })
      .limit(500);
    return data ?? [];
  }

  const { data } = await supabase
    .from("clientes")
    .select("id, tipo_documento, documento, nombres, apellidos, razon_social")
    .order("nombres", { ascending: true, nullsFirst: true })
    .limit(500);

  return data ?? [];
}

export async function getArticulosVendibles(): Promise<ArticuloVendible[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vw_articulos_vendibles")
    .select(
      "id, codigo_interno, descripcion, marca, modelo, serial, placa, precio_venta, ubicacion",
    )
    .order("descripcion");

  return data ?? [];
}

export async function getVentas(filters: { q?: string; page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const q = filters.q?.replace(/[,()%]/g, " ").trim();

  let rows: Array<{
    id: string;
    numero: string;
    cliente_id: string;
    articulo_id: string;
    total: number;
    fecha_efectiva: string;
    estado: string;
    estado_entrega: string;
    metodo_pago_principal: string | null;
    factura_id: string | null;
    created_at: string;
  }> = [];
  let count = 0;
  let error: string | null = null;

  if (esColaborador) {
    let query = supabase
      .from("vw_ventas_colaborador")
      .select(
        "id, numero, cliente_id, articulo_id, total, fecha_efectiva, estado, estado_entrega, metodo_pago_principal, factura_id, created_at",
        { count: "exact" },
      );

    if (q) query = query.or(`numero.ilike.%${q}%`);

    const result = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    rows = result.data ?? [];
    count = result.count ?? 0;
    error = result.error?.message ?? null;
  } else {
    let query = supabase
      .from("ventas")
      .select(
        "id, numero, cliente_id, articulo_id, total, fecha_efectiva, estado, estado_entrega, metodo_pago_principal, factura_id, created_at",
        { count: "exact" },
      );

    if (q) query = query.or(`numero.ilike.%${q}%`);

    const result = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    rows = result.data ?? [];
    count = result.count ?? 0;
    error = result.error?.message ?? null;
  }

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
    if (esColaborador) {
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
    if (esColaborador) {
      const { data } = await supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of data ?? []) {
        articulosMap.set(articulo.id, articulo);
      }
    } else {
      const { data } = await supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of data ?? []) {
        articulosMap.set(articulo.id, articulo);
      }
    }
  }

  return {
    rows: rows.map((row) => ({
      ...row,
      cliente: clientesMap.get(row.cliente_id) ?? null,
      articulo: articulosMap.get(row.articulo_id) ?? null,
    })),
    count,
    pageSize: PAGE_SIZE,
    error,
  };
}

export async function getVentaDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const ventaResult = esColaborador
    ? await supabase
        .from("vw_ventas_colaborador")
        .select("*")
        .eq("id", id)
        .maybeSingle()
    : await supabase.from("ventas").select("*").eq("id", id).maybeSingle();

  if (!ventaResult.data) {
    return {
      venta: null,
      cliente: null,
      articulo: null,
      pagos: [],
      factura: null,
      items: [],
      entrega: null,
      devolucion: null,
      financiamientoActivo: false,
      ahorroAplicado: false,
    };
  }

  const venta = ventaResult.data;
  const facturaId = venta.factura_id;

  const clienteResult = esColaborador
    ? await supabase
        .from("vw_clientes_colaborador")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion")
        .eq("id", venta.cliente_id)
        .maybeSingle()
    : await supabase
        .from("clientes")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion")
        .eq("id", venta.cliente_id)
        .maybeSingle();

  const articuloResult = esColaborador
    ? await supabase
        .from("vw_articulos_colaborador")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, ubicacion, precio_venta",
        )
        .eq("id", venta.articulo_id)
        .maybeSingle()
    : await supabase
        .from("articulos")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, ubicacion, precio_venta, costo_total_cache",
        )
        .eq("id", venta.articulo_id)
        .maybeSingle();

  const pagosResult = await supabase
    .from("venta_pagos")
    .select(
      "id, monto, metodo_pago, referencia, fecha_efectiva, anulado, created_at, comprobante_documento_id, estado_verificacion, verificado_por, verificado_en, nota_verificacion",
    )
    .eq("venta_id", id)
    .order("created_at", { ascending: true });

  const facturaResult = facturaId
    ? await supabase
        .from("facturas")
        .select(
          "id, numero, tipo, fecha_efectiva, subtotal, descuento, impuestos, total, estado, anulado",
        )
        .eq("id", facturaId)
        .maybeSingle()
    : { data: null };

  const itemsResult = facturaId
    ? await supabase
        .from("factura_items")
        .select(
          "id, descripcion, cantidad, valor_unitario, descuento, impuesto_valor, total",
        )
        .eq("factura_id", facturaId)
    : { data: [] };

  const entregaResult = await supabase
    .from("entregas")
    .select(
      "id, fecha, receptor_nombre, receptor_documento, receptor_telefono, observaciones, created_at",
    )
    .eq("venta_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const [{ data: financiamiento }, { data: ahorroAplicacion }] =
    await Promise.all([
      supabase
        .from("financiamientos")
        .select("id")
        .eq("venta_id", id)
        .eq("anulado", false)
        .limit(1)
        .maybeSingle(),
      supabase
        .from("ahorro_aplicaciones")
        .select("id")
        .eq("venta_id", id)
        .eq("anulado", false)
        .limit(1)
        .maybeSingle(),
    ]);

  const devolucionResult = await supabase
    .from("devoluciones_venta")
    .select(
      "id, numero, fecha_efectiva, motivo, receptor_nombre, receptor_documento, receptor_telefono, inspeccion, observaciones, estado_articulo, monto_reembolso, pagos_snapshot, created_at",
    )
    .eq("venta_id", id)
    .maybeSingle();

  return {
    venta,
    cliente: clienteResult.data,
    articulo: articuloResult.data,
    pagos: pagosResult.data ?? [],
    factura: facturaResult.data,
    items: itemsResult.data ?? [],
    entrega: entregaResult.data,
    devolucion: devolucionResult.data,
    financiamientoActivo: Boolean(financiamiento),
    ahorroAplicado: Boolean(ahorroAplicacion),
  };
}


export async function getDevolucionDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();

  const { data: devolucion, error } = await supabase
    .from("devoluciones_venta")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !devolucion) {
    return { detalle: null, error: error?.message ?? "Devolución no encontrada." };
  }

  const [{ data: venta }, { data: cliente }, { data: articulo }, { data: local }, { data: factura }] =
    await Promise.all([
      supabase
        .from("ventas")
        .select("id, numero, total, fecha_efectiva, estado")
        .eq("id", devolucion.venta_id)
        .maybeSingle(),
      (ctx.app.rol === "colaborador"
        ? supabase
            .from("vw_clientes_colaborador")
            .select(
              "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, direccion",
            )
            .eq("id", devolucion.cliente_id)
            .maybeSingle()
        : supabase
            .from("clientes")
            .select(
              "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, direccion",
            )
            .eq("id", devolucion.cliente_id)
            .maybeSingle()),
      supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion, marca, modelo, serial, placa")
        .eq("id", devolucion.articulo_id)
        .maybeSingle(),
      supabase
        .from("locales")
        .select("nombre, nit, direccion, ciudad, departamento, telefono, email")
        .eq("id", devolucion.local_id)
        .maybeSingle(),
      devolucion.factura_id
        ? supabase
            .from("facturas")
            .select("id, numero, estado, total")
            .eq("id", devolucion.factura_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  return {
    detalle: {
      devolucion,
      venta,
      cliente,
      articulo,
      local,
      factura,
      pagos: Array.isArray(devolucion.pagos_snapshot)
        ? (devolucion.pagos_snapshot as Record<string, unknown>[])
        : [],
    },
    error: null,
  };
}
