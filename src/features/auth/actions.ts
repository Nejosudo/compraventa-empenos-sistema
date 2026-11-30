"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { isSupabaseConfigured } from "@/lib/env";
import { getSiteUrl } from "@/lib/env/server";
import { createClient } from "@/lib/supabase/server";
import {
  fieldErrors,
  loginSchema,
  newPasswordSchema,
  recoverySchema,
} from "./schemas";
import type { FormState } from "./types";

const NOT_CONFIGURED =
  "Supabase no está configurado. Define las variables de entorno y reinicia el servidor.";

export async function loginAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Debes confirmar tu correo antes de ingresar."
        : error.code === "invalid_credentials"
          ? "Correo o contraseña incorrectos."
          : "No fue posible iniciar sesión. Intenta de nuevo.";

    return { status: "error", message };
  }

  const audit = await supabase.rpc("fn_registrar_acceso", {
    p_accion: "login",
  });

  if (audit.error) {
    await supabase.auth.signOut();

    return {
      status: "error",
      message:
        "No se pudo registrar el acceso en auditoría. Intenta de nuevo o contacta a soporte.",
    };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.rpc("fn_registrar_acceso", { p_accion: "logout" });
    await supabase.auth.signOut();
  }

  redirect("/login?mensaje=sesion-cerrada");
}

export async function requestPasswordResetAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED };
  }

  const parsed = recoverySchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el correo ingresado.",
      fields: fieldErrors(parsed.error),
    };
  }

  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin") ?? getSiteUrl();

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/restablecer`,
  });

  // Respuesta neutral a propósito: no se revela si el correo existe.
  return {
    status: "success",
    message:
      "Si el correo está registrado, recibirás un enlace para restablecer la contraseña.",
  };
}

export async function updatePasswordAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED };
  }

  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    return {
      status: "error",
      message:
        "El enlace de recuperación expiró. Solicita uno nuevo para continuar.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message:
        error.code === "same_password"
          ? "La nueva contraseña debe ser diferente a la anterior."
          : "No fue posible actualizar la contraseña. Solicita un enlace nuevo.",
    };
  }

  await supabase.auth.signOut();
  redirect("/login?mensaje=clave-actualizada");
}

export async function changeOwnPasswordAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED };
  }

  const claims = await getSessionClaims();

  if (!claims?.sub) {
    return {
      status: "error",
      message: "Tu sesión expiró. Vuelve a iniciar sesión.",
    };
  }

  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message:
        error.code === "same_password"
          ? "La nueva contraseña debe ser diferente a la anterior."
          : "No fue posible actualizar la contraseña. Intenta de nuevo.",
    };
  }

  const { error: flagError } = await supabase.rpc(
    "fn_marcar_password_cambiada",
  );

  if (flagError) {
    return {
      status: "error",
      message:
        "La contraseña se cambió, pero no se pudo actualizar el estado del perfil. Vuelve a iniciar sesión.",
    };
  }

  redirect("/dashboard");
}
