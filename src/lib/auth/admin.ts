import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export class AdminApiError extends Error {
  code: string;

  constructor(message: string, code = "ADMIN_API") {
    super(message);
    this.name = "AdminApiError";
    this.code = code;
  }
}

export async function createAuthUser(email: string, password: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !data.user) {
    throw new AdminApiError(
      error?.message ?? "No se pudo crear el usuario de Auth.",
      error?.code,
    );
  }

  return data.user;
}

export async function deleteAuthUser(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    throw new AdminApiError(
      error.message ?? "No se pudo eliminar el usuario de Auth.",
      error.code,
    );
  }
}

export async function resetAuthPassword(
  userId: string,
  password: string,
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, { password });

  if (error) {
    throw new AdminApiError(
      error.message ?? "No se pudo resetear la contraseña.",
      error.code,
    );
  }
}

export async function listMfaFactors(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });

  if (error) {
    throw new AdminApiError(
      error.message ?? "No se pudieron listar los factores MFA.",
      error.code,
    );
  }

  return data?.factors ?? [];
}

export async function deleteMfaFactor(
  userId: string,
  factorId: string,
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.mfa.deleteFactor({
    id: factorId,
    userId,
  });

  if (error) {
    throw new AdminApiError(
      error.message ?? "No se pudo eliminar el factor MFA.",
      error.code,
    );
  }
}
