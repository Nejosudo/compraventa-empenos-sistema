"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Cliente Supabase para componentes cliente. Úsalo solo para lecturas simples
 * con RLS, realtime de alertas o auth. Las escrituras de negocio van por
 * Server Actions + RPC.
 */
export function createClient() {
  if (browserClient) {
    return browserClient;
  }

  const { supabaseUrl, supabasePublishableKey } = requireSupabaseConfig();
  browserClient = createBrowserClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
  );

  return browserClient;
}
