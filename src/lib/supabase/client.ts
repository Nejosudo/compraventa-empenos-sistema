"use client";

import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "@/lib/env";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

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
  browserClient = createBrowserClient(supabaseUrl, supabasePublishableKey);

  return browserClient;
}
