import "server-only";

import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import { getSecretKey } from "@/lib/env/server";
import type { Database } from "@/types/database";

/**
 * Cliente con service role. Omite RLS: úsalo solo en jobs, migraciones,
 * tareas administrativas y operaciones puntuales del servidor. Nunca lo
 * importes desde un componente cliente.
 */
export function createAdminClient() {
  return createClient<Database>(publicEnv.supabaseUrl, getSecretKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
