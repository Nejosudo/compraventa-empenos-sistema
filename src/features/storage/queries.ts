import "server-only";

import type { EntidadDocumento } from "@/features/storage/actions";
import { createClient } from "@/lib/supabase/server";

export type DocumentoItem = {
  id: string;
  nombre: string;
  mime: string;
  tamano: number;
  es_sensible: boolean;
  created_at: string;
};

export async function getDocumentos(localId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documentos")
    .select("id, nombre, mime, tamano, es_sensible, created_at")
    .eq("local_id", localId)
    .order("created_at", { ascending: false });

  return {
    documentos: (data ?? []) as DocumentoItem[],
    error: error?.message ?? null,
  };
}

export async function getDocumentosEntidad(
  entidadTipo: EntidadDocumento,
  entidadId: string,
): Promise<DocumentoItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("documentos")
    .select("id, nombre, mime, tamano, es_sensible, created_at")
    .eq("entidad_tipo", entidadTipo)
    .eq("entidad_id", entidadId)
    .order("created_at", { ascending: false });

  return (data ?? []) as DocumentoItem[];
}
