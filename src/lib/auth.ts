import "server-only";

import type { JwtPayload } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { isRol, type AppClaims } from "@/types/domain";

/**
 * Verifica el JWT contra Supabase. Nunca usar getSession() en servidor:
 * lee la cookie sin revalidar la firma.
 *
 * Se deduplica por request con cache() de React: el layout, la página y las
 * consultas comparten una sola verificación.
 */
export const getSessionClaims = cache(async (): Promise<JwtPayload | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  return data.claims;
});

/** Igual que getSessionClaims, pero redirige al login si no hay sesión. */
export async function requireSessionClaims(): Promise<JwtPayload> {
  const claims = await getSessionClaims();

  if (!claims) {
    redirect("/login");
  }

  return claims;
}

/** Normaliza los claims a los datos de autorización que usa la app. */
export function toAppClaims(claims: JwtPayload): AppClaims {
  const appMetadata = (claims.app_metadata ?? {}) as Record<string, unknown>;

  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    rol: isRol(appMetadata.rol) ? appMetadata.rol : null,
    localId:
      typeof appMetadata.local_id === "string" ? appMetadata.local_id : null,
    activo: appMetadata.activo !== false,
    aal: typeof claims.aal === "string" ? claims.aal : null,
  };
}

export async function getAppClaims(): Promise<AppClaims | null> {
  const claims = await getSessionClaims();
  return claims ? toAppClaims(claims) : null;
}
