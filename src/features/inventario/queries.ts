import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type CategoriaItem = {
  id: string;
  nombre: string;
  padre_id: string | null;
  tipo_control: "general" | "serializado" | "vehiculo";
  requiere_serial: boolean;
  requiere_placa: boolean;
  requiere_traspaso: boolean;
  requiere_soat: boolean;
  requiere_tecnomecanica: boolean;
  activo: boolean;
};

export async function getCategorias(soloActivas = true) {
  const supabase = await createClient();
  let query = supabase
    .from("categorias_articulo")
    .select(
      "id, nombre, padre_id, tipo_control, requiere_serial, requiere_placa, requiere_traspaso, requiere_soat, requiere_tecnomecanica, activo",
    )
    .order("nombre", { ascending: true });

  if (soloActivas) {
    query = query.eq("activo", true);
  }

  const { data, error } = await query;
  return { categorias: (data ?? []) as CategoriaItem[], error: error?.message ?? null };
}

const PAGE_SIZE = 20;

export async function getArticulos(filters: {
  q?: string;
  estado?: string;
  categoria?: string;
  page: number;
}) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  if (esColaborador) {
    let query = supabase
      .from("vw_articulos_colaborador")
      .select(
        "id, categoria_id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, precio_venta, ubicacion, fecha_ingreso",
        { count: "exact" },
      );

    if (filters.q) {
      const q = filters.q.replace(/[,()%]/g, " ").trim();
      if (q) {
        query = query.or(
          `codigo_interno.ilike.%${q}%,descripcion.ilike.%${q}%,serial.ilike.%${q}%,placa.ilike.%${q}%`,
        );
      }
    }
    if (filters.estado) {
      query = query.eq(
        "estado",
        filters.estado as
          | "disponible"
          | "reservado"
          | "en_empeno"
          | "en_custodia"
          | "financiado"
          | "vendido_pendiente_entrega"
          | "entregado"
          | "devuelto"
          | "adjudicado"
          | "en_reparacion"
          | "dado_de_baja",
      );
    }
    if (filters.categoria) {
      query = query.eq("categoria_id", filters.categoria);
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    return { rows: data ?? [], count: count ?? 0, pageSize: PAGE_SIZE, error: error?.message ?? null };
  }

  let query = supabase
    .from("articulos")
    .select(
      "id, categoria_id, codigo_interno, descripcion, marca, modelo, serial, placa, estado, precio_venta, ubicacion, fecha_ingreso",
      { count: "exact" },
    );

  if (filters.q) {
    const q = filters.q.replace(/[,()%]/g, " ").trim();
    if (q) {
      query = query.or(
        `codigo_interno.ilike.%${q}%,descripcion.ilike.%${q}%,serial.ilike.%${q}%,placa.ilike.%${q}%`,
      );
    }
  }
  if (filters.estado) {
    query = query.eq(
      "estado",
      filters.estado as
        | "disponible"
        | "reservado"
        | "en_empeno"
        | "en_custodia"
        | "financiado"
        | "vendido_pendiente_entrega"
        | "entregado"
        | "devuelto"
        | "adjudicado"
        | "en_reparacion"
        | "dado_de_baja",
    );
  }
  if (filters.categoria) {
    query = query.eq("categoria_id", filters.categoria);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  return { rows: data ?? [], count: count ?? 0, pageSize: PAGE_SIZE, error: error?.message ?? null };
}

export async function getArticuloDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const esColaborador = ctx.app.rol === "colaborador";

  const articuloResult = esColaborador
    ? await supabase
        .from("vw_articulos_colaborador")
        .select("*")
        .eq("id", id)
        .maybeSingle()
    : await supabase.from("articulos").select("*").eq("id", id).maybeSingle();

  if (!articuloResult.data) {
    return { articulo: null, categoria: null, vehiculo: null, movimientos: [], precios: [], error: null };
  }

  const articulo = articuloResult.data;
  const [categoria, vehiculo, movimientos, precios] = await Promise.all([
    supabase
      .from("categorias_articulo")
      .select("id, nombre, tipo_control")
      .eq("id", articulo.categoria_id)
      .maybeSingle(),
    supabase.from("vehiculos").select("*").eq("articulo_id", id).maybeSingle(),
    supabase
      .from("movimientos_inventario")
      .select("id, tipo, cantidad, estado_anterior, estado_nuevo, fecha_efectiva, observacion, created_at")
      .eq("articulo_id", id)
      .order("created_at", { ascending: false }),
    esColaborador
      ? Promise.resolve({ data: [], error: null })
      : supabase
          .from("precio_historial")
          .select("id, precio, vigente_desde, vigente_hasta, motivo")
          .eq("articulo_id", id)
          .order("vigente_desde", { ascending: false }),
  ]);

  return {
    articulo,
    categoria: categoria.data,
    vehiculo: vehiculo.data,
    movimientos: movimientos.data ?? [],
    precios: precios.data ?? [],
    error: null,
  };
}

export async function getChecklists(page = 1) {
  const supabase = await createClient();
  const from = (page - 1) * 20;
  const { data, count, error } = await supabase
    .from("checklists_inventario")
    .select("id, nombre, estado, fecha_inicio, fecha_cierre, total_esperado, total_contado, diferencias", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + 19);

  return { rows: data ?? [], count: count ?? 0, error: error?.message ?? null };
}

export async function getChecklistDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const checklistResult = await supabase
    .from("checklists_inventario")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!checklistResult.data) {
    return { checklist: null, items: [], resoluciones: [], articulos: [] };
  }

  const itemsResult = await supabase
    .from("checklist_items")
    .select("id, articulo_id, esperado, contado, estado, observacion")
    .eq("checklist_id", id)
    .order("estado", { ascending: true });

  const items = itemsResult.data ?? [];
  const itemIds = items.map((item) => item.id);
  const articleIds = items.map((item) => item.articulo_id);

  const [resoluciones, articulos] = await Promise.all([
    itemIds.length
      ? supabase
          .from("checklist_resoluciones")
          .select("id, checklist_item_id, accion, motivo, created_at")
          .in("checklist_item_id", itemIds)
      : Promise.resolve({ data: [], error: null }),
    articleIds.length
      ? ctx.app.rol === "colaborador"
        ? supabase
            .from("vw_articulos_colaborador")
            .select("id, codigo_interno, descripcion")
            .in("id", articleIds)
        : supabase
            .from("articulos")
            .select("id, codigo_interno, descripcion")
            .in("id", articleIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  return {
    checklist: checklistResult.data,
    items,
    resoluciones: resoluciones.data ?? [],
    articulos: articulos.data ?? [],
  };
}
