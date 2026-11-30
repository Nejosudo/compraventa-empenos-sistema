import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export type ClienteOpcion = {
  id: string;
  tipo_documento: string;
  documento: string;
  nombres: string | null;
  apellidos: string | null;
  razon_social: string | null;
};

export async function getClientesOpciones(): Promise<ClienteOpcion[]> {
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

export type ArticuloComprable = {
  id: string;
  codigo_interno: string;
  descripcion: string;
  marca: string | null;
  modelo: string | null;
  serial: string | null;
  placa: string | null;
  estado: string;
  origen_tipo: string;
  precio_venta: number;
  valor_avaluo: number;
};

export async function getArticulosComprables(): Promise<ArticuloComprable[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vw_articulos_comprables")
    .select(
      "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, origen_tipo, precio_venta, valor_avaluo",
    )
    .order("descripcion");

  return data ?? [];
}

export async function getCompras(filters: { q?: string; page: number }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("compras")
    .select(
      "id, numero, cliente_id, articulo_id, precio_compra, fecha_efectiva, estado, metodo_pago, con_traspaso, created_at",
      { count: "exact" },
    );

  if (filters.q) {
    const q = filters.q.replace(/[,()%]/g, " ").trim();
    if (q) {
      query = query.or(`numero.ilike.%${q}%`);
    }
  }

  const { data, count, error } = await query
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
      const { data: clientes } = await supabase
        .from("vw_clientes_colaborador")
        .select("id, nombres, apellidos, razon_social")
        .in("id", clienteIds);
      for (const cliente of clientes ?? []) clientesMap.set(cliente.id, cliente);
    } else {
      const { data: clientes } = await supabase
        .from("clientes")
        .select("id, nombres, apellidos, razon_social")
        .in("id", clienteIds);
      for (const cliente of clientes ?? []) clientesMap.set(cliente.id, cliente);
    }
  }

  if (articuloIds.length > 0) {
    if (ctx.app.rol === "colaborador") {
      const { data: articulos } = await supabase
        .from("vw_articulos_colaborador")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of articulos ?? []) {
        articulosMap.set(articulo.id, articulo);
      }
    } else {
      const { data: articulos } = await supabase
        .from("articulos")
        .select("id, codigo_interno, descripcion")
        .in("id", articuloIds);
      for (const articulo of articulos ?? []) {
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
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getCompraDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const compraResult = await supabase
    .from("compras")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!compraResult.data) {
    return {
      compra: null,
      cliente: null,
      articulo: null,
      inversiones: [],
      error: compraResult.error?.message ?? null,
    };
  }

  const compra = compraResult.data;

  const clienteResult = esColaborador
    ? await supabase
        .from("vw_clientes_colaborador")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email")
        .eq("id", compra.cliente_id)
        .maybeSingle()
    : await supabase
        .from("clientes")
        .select("id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email")
        .eq("id", compra.cliente_id)
        .maybeSingle();

  const articuloResult = esColaborador
    ? await supabase
        .from("vw_articulos_colaborador")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, ubicacion, precio_venta, valor_avaluo",
        )
        .eq("id", compra.articulo_id)
        .maybeSingle()
    : await supabase
        .from("articulos")
        .select(
          "id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, ubicacion, precio_venta, valor_avaluo, costo_total_cache",
        )
        .eq("id", compra.articulo_id)
        .maybeSingle();

  const inversiones = esColaborador
    ? []
    : (
        await supabase
          .from("compra_inversiones")
          .select(
            "id, tipo, descripcion, monto, fecha_efectiva, metodo_pago, anulado, created_at",
          )
          .eq("compra_id", id)
          .order("created_at", { ascending: true })
      ).data ?? [];

  return {
    compra,
    cliente: clienteResult.data,
    articulo: articuloResult.data,
    inversiones,
    error: null,
  };
}
