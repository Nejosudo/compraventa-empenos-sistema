"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import { profileSchema } from "./schemas";

export async function updateProfileAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();
  const parsed = profileSchema.safeParse({
    nombres: formData.get("nombres"),
    apellidos: formData.get("apellidos"),
    documento: formData.get("documento"),
    telefono: formData.get("telefono"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_perfil", {
    p_perfil_id: ctx.profile.id,
    p_nombres: parsed.data.nombres,
    p_apellidos: parsed.data.apellidos,
    p_documento: parsed.data.documento,
    p_telefono: parsed.data.telefono,
  });

  if (error) {
    return {
      status: "error",
      message:
        error.code === "42501"
          ? "No tienes permiso para actualizar tu perfil."
          : "No se pudo actualizar el perfil. Intenta de nuevo.",
    };
  }

  revalidatePath("/perfil");
  revalidatePath("/dashboard");

  return { status: "success", message: "Perfil actualizado." };
}
