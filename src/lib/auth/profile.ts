import "server-only";

import { cache } from "react";
import { getSessionClaims } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Perfil = Database["public"]["Tables"]["perfiles"]["Row"];

const PERFIL_COLUMNS =
  "id, local_id, rol, nombres, apellidos, documento, telefono, email, activo, mfa_habilitado, debe_cambiar_password, password_changed_at, ultimo_acceso, created_at, updated_at";

export const getCurrentProfile = cache(async (): Promise<Perfil | null> => {
  const claims = await getSessionClaims();

  if (!claims?.sub) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select(PERFIL_COLUMNS)
    .eq("id", claims.sub)
    .maybeSingle();

  if (error) {
    return null;
  }

  return data;
});

export async function getProfileById(id: string): Promise<Perfil | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select(PERFIL_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return null;
  }

  return data;
}
