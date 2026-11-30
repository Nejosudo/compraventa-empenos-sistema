import "server-only";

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
