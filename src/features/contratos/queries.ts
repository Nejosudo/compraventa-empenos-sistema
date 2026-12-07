import "server-only";

import { requireProfile } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

export async function getPlantillasContrato() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plantillas_contrato")
    .select(
      "id, local_id, tipo, nombre, version, estado, revisada_legal, revisor_nombre, revisada_en, reemplaza_id, created_at",
    )
    .order("tipo")
    .order("version", { ascending: false });

  return { plantillas: data ?? [], error: error?.message ?? null };
}

export async function getPlantillaContrato(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plantillas_contrato")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return { plantilla: data, error: error?.message ?? null };
}

export async function hayPlantillaPublicada(tipo: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("plantillas_contrato")
    .select("id")
    .eq("tipo", tipo)
    .eq("estado", "publicada")
    .limit(1)
    .maybeSingle();

  return Boolean(data);
}

export async function getContratos(filters: { page: number; q?: string }) {
  const ctx = await requireProfile();
  const supabase = await createClient();
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const q = filters.q?.replace(/[,()%]/g, " ").trim();

  let query = supabase
    .from("contratos_generados")
    .select(
      "id, numero, tipo, cliente_id, entidad_tipo, entidad_id, valor, estado, plantilla_nombre, plantilla_version, generado_en, created_at, anulado, motivo_anulacion",
      { count: "exact" },
    );

  if (q) {
    query = query.or(`numero.ilike.%${q}%`);
  }

  const { data, count, error } = await query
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

export type ContratoDetalleData = {
  contrato: {
    id: string;
    local_id: string;
    numero: string;
    tipo: string;
    plantilla_id: string;
    plantilla_nombre: string;
    plantilla_version: number;
    cliente_id: string;
    entidad_tipo: string;
    entidad_id: string;
    valor: number;
    contenido: string;
    snapshot: Record<string, unknown>;
    snapshot_hash: string;
    aceptacion: Record<string, unknown>;
    evidencia_documento_id: string | null;
    estado: string;
    documento_id: string | null;
    hash: string | null;
    generado_por: string | null;
    generado_en: string | null;
    impresiones: number;
    anulado: boolean;
    motivo_anulacion: string | null;
    created_at: string;
  };
  documento: {
    id: string;
    nombre: string;
    storage_path: string;
    mime: string;
    tamano: number;
    hash_sha256: string;
    entidad_tipo: string;
    created_at: string;
  } | null;
  evidencia: {
    id: string;
    nombre: string;
    storage_path: string;
    mime: string;
    tamano: number;
    hash_sha256: string;
    entidad_tipo: string;
    created_at: string;
  } | null;
  impresiones: number;
};

export async function getContratoDetalle(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_contrato_detalle", {
    p_contrato_id: id,
  });

  if (error || !data) {
    return { detalle: null, error: error?.message ?? "Sin datos" };
  }

  return { detalle: data as unknown as ContratoDetalleData, error: null };
}

export async function getSignedDocumentUrl(
  storagePath: string,
  entidadTipo: string,
) {
  const bucket = entidadTipo === "contrato" ? "contratos" : "sensible";
  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(storagePath, 60);

  return { url: data?.signedUrl ?? null, error: error?.message ?? null };
}
