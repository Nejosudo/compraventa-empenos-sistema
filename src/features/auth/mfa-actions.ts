"use server";

import { revalidatePath } from "next/cache";
import { getSessionClaims } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type MfaActionResult = { ok: true } | { ok: false; message: string };

export async function markMfaEnabledAction(
  enabled: boolean,
): Promise<MfaActionResult> {
  const claims = await getSessionClaims();

  if (!claims?.sub) {
    return { ok: false, message: "La sesión expiró. Vuelve a iniciar sesión." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_marcar_mfa", {
    p_perfil_id: claims.sub,
    p_habilitado: enabled,
  });

  if (error) {
    return {
      ok: false,
      message: "No se pudo actualizar el estado de MFA.",
    };
  }

  revalidatePath("/perfil");
  revalidatePath("/mfa");

  return { ok: true };
}
