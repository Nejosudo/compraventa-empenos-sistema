import "server-only";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type FoundationStatus = {
  supabaseConfigured: boolean;
  schemaReady: boolean;
  locales: number | null;
  schemaCode: string | null;
};

/**
 * Comprueba si el esquema base (F1) ya existe consultando la tabla `locales`.
 * Si la tabla no está expuesta o no existe, Data API devuelve un error.
 */
export async function getFoundationStatus(): Promise<FoundationStatus> {
  if (!isSupabaseConfigured()) {
    return {
      supabaseConfigured: false,
      schemaReady: false,
      locales: null,
      schemaCode: null,
    };
  }

  const supabase = await createClient();
  const { count, error } = await supabase
    .from("locales")
    .select("id", { count: "exact", head: true });

  if (error) {
    return {
      supabaseConfigured: true,
      schemaReady: false,
      locales: null,
      schemaCode: error.code ?? "desconocido",
    };
  }

  return {
    supabaseConfigured: true,
    schemaReady: true,
    locales: count ?? 0,
    schemaCode: null,
  };
}
