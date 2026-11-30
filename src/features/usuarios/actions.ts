"use server";

import { revalidatePath } from "next/cache";
import {
  AdminApiError,
  createAuthUser,
  deleteAuthUser,
  deleteMfaFactor,
  listMfaFactors,
  resetAuthPassword,
} from "@/lib/auth/admin";
import { requireAdminOrSuperadmin, type AuthContext } from "@/lib/auth/guards";
import { generateTemporaryPassword } from "@/lib/auth/password";
import { getProfileById, type Perfil } from "@/lib/auth/profile";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import { createUserSchema, resetUserSchema, updateUserSchema } from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "23505") {
    return "Ya existe un usuario con ese correo.";
  }

  if (error.code === "22023") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "Los datos enviados no son válidos."
    );
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

function puedeGestionar(ctx: AuthContext, target: Perfil): boolean {
  if (ctx.app.rol === "superadmin") {
    return true;
  }

  return (
    ctx.app.rol === "administrador" &&
    target.local_id === ctx.profile.local_id &&
    (target.rol === "colaborador" || target.rol === "auditor")
  );
}

export async function createUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminOrSuperadmin();
  const parsed = createUserSchema.safeParse({
    email: formData.get("email"),
    nombres: formData.get("nombres"),
    apellidos: formData.get("apellidos"),
    documento: formData.get("documento"),
    telefono: formData.get("telefono"),
    rol: formData.get("rol"),
    local_id: formData.get("local_id"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  let localId = parsed.data.local_id ?? null;
  const rol = parsed.data.rol;

  if (ctx.app.rol === "administrador") {
    if (rol !== "colaborador" && rol !== "auditor") {
      return {
        status: "error",
        message: "Solo puedes crear colaboradores o auditores.",
      };
    }

    localId = ctx.profile.local_id;
  } else if (rol === "superadmin") {
    localId = null;
  } else if (!localId) {
    return {
      status: "error",
      message: "Selecciona el local del nuevo usuario.",
      fields: { local_id: "Selecciona un local." },
    };
  }

  const tempPassword = generateTemporaryPassword();
  let authUserId: string;

  try {
    const user = await createAuthUser(parsed.data.email, tempPassword);
    authUserId = user.id;
  } catch (error) {
    const message =
      error instanceof AdminApiError &&
      error.message.toLowerCase().includes("registered")
        ? "Ya existe una cuenta con ese correo."
        : "No se pudo crear la cuenta de acceso.";

    return { status: "error", message };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_crear_perfil", {
    p_user_id: authUserId,
    p_local_id: localId as string,
    p_rol: rol,
    p_nombres: parsed.data.nombres,
    p_apellidos: parsed.data.apellidos,
    p_documento: parsed.data.documento,
    p_telefono: parsed.data.telefono,
  });

  if (error) {
    try {
      await deleteAuthUser(authUserId);
    } catch {
      // Si la compensación falla, se informa sin dejar el error original.
    }

    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/usuarios");
  revalidatePath("/auditoria");

  return {
    status: "success",
    message: "Usuario creado. Comparte la clave temporal una sola vez.",
    tempPassword,
    email: parsed.data.email,
    entityId: authUserId,
  };
}

export async function updateUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminOrSuperadmin();
  const parsed = updateUserSchema.safeParse({
    perfil_id: formData.get("perfil_id"),
    nombres: formData.get("nombres"),
    apellidos: formData.get("apellidos"),
    documento: formData.get("documento"),
    telefono: formData.get("telefono"),
    rol: formData.get("rol") ?? undefined,
    activo: formData.get("activo") ?? undefined,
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
    p_perfil_id: parsed.data.perfil_id,
    p_nombres: parsed.data.nombres,
    p_apellidos: parsed.data.apellidos,
    p_documento: parsed.data.documento,
    p_telefono: parsed.data.telefono,
    p_rol: parsed.data.rol,
    p_activo: parsed.data.activo,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/usuarios");
  revalidatePath(`/usuarios/${parsed.data.perfil_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Usuario actualizado." };
}

export async function resetUserPasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminOrSuperadmin();
  const parsed = resetUserSchema.safeParse({
    perfil_id: formData.get("perfil_id"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Usuario inválido." };
  }

  const target = await getProfileById(parsed.data.perfil_id);

  if (!target || !puedeGestionar(ctx, target)) {
    return {
      status: "error",
      message: "No puedes resetear la clave de este usuario.",
    };
  }

  const tempPassword = generateTemporaryPassword();

  try {
    await resetAuthPassword(target.id, tempPassword);
  } catch {
    return {
      status: "error",
      message: "No se pudo resetear la clave en Auth.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_marcar_password_temporal", {
    p_perfil_id: target.id,
  });

  if (error) {
    return {
      status: "error",
      message:
        "La clave se actualizó, pero no se pudo marcar el cambio obligatorio. Comparte la clave temporal y pide cambiarla.",
      tempPassword,
    };
  }

  revalidatePath("/usuarios");
  revalidatePath(`/usuarios/${target.id}`);
  revalidatePath("/auditoria");

  return {
    status: "success",
    message: "Clave reseteada. Compártela una sola vez.",
    tempPassword,
    email: target.email,
  };
}

export async function resetUserMfaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminOrSuperadmin();
  const parsed = resetUserSchema.safeParse({
    perfil_id: formData.get("perfil_id"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Usuario inválido." };
  }

  const target = await getProfileById(parsed.data.perfil_id);

  if (!target || !puedeGestionar(ctx, target)) {
    return {
      status: "error",
      message: "No puedes resetear el MFA de este usuario.",
    };
  }

  if (target.id === ctx.profile.id) {
    return {
      status: "error",
      message:
        "No puedes resetear tu propio MFA. Pide a otro superadministrador que lo haga.",
    };
  }

  try {
    const factors = await listMfaFactors(target.id);

    for (const factor of factors) {
      await deleteMfaFactor(target.id, factor.id);
    }
  } catch {
    return {
      status: "error",
      message: "No se pudieron eliminar los factores MFA.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_marcar_mfa", {
    p_perfil_id: target.id,
    p_habilitado: false,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/usuarios");
  revalidatePath(`/usuarios/${target.id}`);
  revalidatePath("/auditoria");

  return {
    status: "success",
    message:
      "MFA reseteado. El usuario deberá configurarlo de nuevo y sus sesiones fueron cerradas.",
  };
}
