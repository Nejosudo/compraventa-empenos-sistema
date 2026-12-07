import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

type ClienteResumen = {
  id: string;
  tipo_documento?: string | null;
  documento?: string | null;
  nombres: string | null;
  apellidos: string | null;
  razon_social: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
};

function nombreCliente(cliente: ClienteResumen | null): string {
  if (!cliente) return "—";
  return (
    cliente.razon_social ??
    [cliente.nombres, cliente.apellidos].filter(Boolean).join(" ")
  );
}

export async function getFacturas(filters: {
  page: number;
  q?: string;
  tipo?: string;
  desde?: string;
  hasta?: string;
}) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const q = filters.q?.replace(/[,()%]/g, " ").trim();

  let query = supabase
    .from("facturas")
    .select(
      "id, numero, tipo, fecha_efectiva, cliente_id, venta_id, origen_tipo, origen_id, operacion_numero, total, estado, documento_id, impresiones, snapshot, created_at",
      { count: "exact" },
    );

  if (q) {
    let clienteIds: string[] = [];
    if (ctx.app.rol === "colaborador") {
      const { data } = await supabase
        .from("vw_clientes_colaborador")
        .select("id")
        .or(
          `nombres.ilike.%${q}%,apellidos.ilike.%${q}%,razon_social.ilike.%${q}%,documento.ilike.%${q}%`,
        )
        .limit(50);
      clienteIds = (data ?? []).map((row) => row.id);
    } else {
      const { data } = await supabase
        .from("clientes")
        .select("id")
        .or(
          `nombres.ilike.%${q}%,apellidos.ilike.%${q}%,razon_social.ilike.%${q}%,documento.ilike.%${q}%`,
        )
        .limit(50);
      clienteIds = (data ?? []).map((row) => row.id);
    }

    const filtros = [
      `numero.ilike.%${q}%`,
      `operacion_numero.ilike.%${q}%`,
    ];
    if (clienteIds.length > 0) {
      filtros.push(`cliente_id.in.(${clienteIds.join(",")})`);
    }
    query = query.or(filtros.join(","));
  }

  if (filters.tipo === "factura") {
    query = query.eq("tipo", "venta");
  } else if (filters.tipo === "recibo") {
    query = query.eq("tipo", "pago");
  }

  if (filters.desde) {
    query = query.gte("fecha_efectiva", filters.desde);
  }
  if (filters.hasta) {
    query = query.lte("fecha_efectiva", filters.hasta);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  const rows = data ?? [];
  const clienteIds = [...new Set(rows.map((row) => row.cliente_id))].filter(
    (id): id is string => Boolean(id),
  );
  const ventaIds = [...new Set(rows.map((row) => row.venta_id))].filter(
    (id): id is string => Boolean(id),
  );

  const clientesMap = new Map<string, ClienteResumen>();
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

  const ventasMap = new Map<string, string>();
  if (ventaIds.length > 0) {
    const { data: ventas } = await supabase
      .from("ventas")
      .select("id, numero")
      .in("id", ventaIds);
    for (const venta of ventas ?? []) ventasMap.set(venta.id, venta.numero);
  }

  return {
    rows: rows.map((row) => {
      const snapshot = (row.snapshot ?? {}) as Record<string, unknown>;
      const operacion = (snapshot.operacion ?? {}) as Record<string, unknown>;
      const venta = (snapshot.venta ?? {}) as Record<string, unknown>;
      return {
        ...row,
        cliente: clientesMap.get(row.cliente_id ?? "") ?? null,
        clienteNombre: nombreCliente(
          clientesMap.get(row.cliente_id ?? "") ?? null,
        ),
        operacionNumero:
          row.operacion_numero ??
          (row.venta_id && ventasMap.has(row.venta_id)
            ? ventasMap.get(row.venta_id)
            : (operacion.numero as string | undefined) ??
              (venta.numero as string | undefined) ??
              null),
      };
    }),
    count: count ?? 0,
    pageSize: PAGE_SIZE,
    error: error?.message ?? null,
  };
}

export async function getFacturaDetalle(id: string) {
  const ctx = await requireProfile();
  const supabase = await createClient();

  const { data: factura, error } = await supabase
    .from("facturas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !factura) {
    return { detalle: null, error: error?.message ?? "Factura no encontrada." };
  }

  const { data: documento } = factura.documento_id
    ? await supabase
        .from("documentos")
        .select(
          "id, nombre, storage_path, mime, tamano, hash_sha256, entidad_tipo, created_at",
        )
        .eq("id", factura.documento_id)
        .maybeSingle()
    : { data: null };

  const { data: local } = await supabase
    .from("locales")
    .select("nombre, nit, direccion, ciudad, departamento, telefono, email")
    .eq("id", factura.local_id)
    .maybeSingle();

  let cliente: ClienteResumen | null = null;
  if (factura.cliente_id) {
    if (ctx.app.rol === "colaborador") {
      const { data } = await supabase
        .from("vw_clientes_colaborador")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion, ciudad",
        )
        .eq("id", factura.cliente_id)
        .maybeSingle();
      cliente = data;
    } else {
      const { data } = await supabase
        .from("clientes")
        .select(
          "id, tipo_documento, documento, nombres, apellidos, razon_social, telefono, email, direccion, ciudad",
        )
        .eq("id", factura.cliente_id)
        .maybeSingle();
      cliente = data;
    }
  }

  let venta: {
    numero: string;
    estado: string;
    metodo_pago_principal: string | null;
  } | null = null;
  if (factura.venta_id) {
    const { data } = await supabase
      .from("ventas")
      .select("numero, estado, metodo_pago_principal")
      .eq("id", factura.venta_id)
      .maybeSingle();
    venta = data;
  }

  const { data: items } = await supabase
    .from("factura_items")
    .select(
      "id, descripcion, cantidad, valor_unitario, descuento, impuesto_pct, impuesto_valor, total",
    )
    .eq("factura_id", factura.id)
    .order("id");

  return {
    detalle: {
      factura,
      documento: documento ?? null,
      local,
      cliente,
      clienteNombre: nombreCliente(cliente),
      venta,
      items: items ?? [],
      snapshot: (factura.snapshot ?? {}) as Record<string, unknown>,
    },
    error: null,
  };
}

export async function getFacturaIdPorVenta(ventaId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("facturas")
    .select("id, numero, estado")
    .eq("venta_id", ventaId)
    .maybeSingle();

  return data;
}
